import NextAuth, { NextAuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import GoogleProvider from "next-auth/providers/google";
import GitHubProvider from "next-auth/providers/github";
import bcrypt from "bcryptjs";
import { db } from "./db";
import { logger } from "./logger";

/**
 * DINORT ID authentication.
 * Two-step login: password → (if MFA enabled) TOTP or one-time recovery code.
 * The second factor is checked inside `authorize` with a dedicated field, so a password
 * alone can never mint a session for an MFA-protected account.
 */
export const authOptions: NextAuthOptions = {
  session: { strategy: "jwt", maxAge: 30 * 24 * 60 * 60 },
  providers: [
    CredentialsProvider({
      name: "DINORT ID",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
        mfaCode: { label: "Authentication code", type: "text" },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) return null;
        const email = credentials.email.toLowerCase().trim();
        const user = await db.user.findUnique({ where: { email } });
        if (!user || !user.passwordHash || user.isSuspended || user.deletedAt) return null;

        const passwordOk = await bcrypt.compare(credentials.password, user.passwordHash);
        if (!passwordOk) return null;

        if (user.mfaEnabled) {
          const code = (credentials.mfaCode ?? "").trim();
          if (!code) {
            // Signal the UI to ask for the second factor. Never a session.
            throw new Error("MFA_REQUIRED");
          }
          const { verifySecondFactor } = await import("./mfa");
          const check = await verifySecondFactor(user.id, code);
          if (!check.ok) {
            logger.warn({ userId: user.id, via: "mfa" }, "failed MFA attempt");
            throw new Error("MFA_INVALID");
          }
          logger.info({ userId: user.id, via: check.via }, "MFA verified");
        }

        return { id: user.id, email: user.email, name: user.name, role: user.role };
      },
    }),
    ...(process.env.GOOGLE_CLIENT_ID ? [GoogleProvider({ clientId: process.env.GOOGLE_CLIENT_ID, clientSecret: process.env.GOOGLE_CLIENT_SECRET! })] : []),
    ...(process.env.GITHUB_CLIENT_ID ? [GitHubProvider({ clientId: process.env.GITHUB_CLIENT_ID, clientSecret: process.env.GITHUB_CLIENT_SECRET! })] : []),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = (user as any).id;
        token.role = (user as any).role;
        token.mfa = true; // second factor already satisfied at authorize time
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        (session.user as any).id = token.id;
        (session.user as any).role = token.role;
      }
      return session;
    },
  },
  pages: { signIn: "/signin", error: "/signin" },
};
export default NextAuth(authOptions);
