import type { Metadata, Viewport } from "next";
import "./globals.css";
import { CommandPalette } from "@/components/CommandPalette";
import { MobileNav } from "@/components/layout/MobileNav";
import { ServiceWorker } from "@/components/ServiceWorker";
import { ThemeScript } from "./theme-script";
import { cookies } from "next/headers";
import { LanguageProvider } from "@/components/i18n/LanguageProvider";
import { DEFAULT_LOCALE, LOCALE_COOKIE, isLocale, translate } from "@/lib/i18n";

export const metadata: Metadata = {
  title: {
    default: "DINORT ONE — One Platform. Infinite Opportunities.",
    template: "%s · DINORT ONE",
  },
  description:
    "Learn → Build → Prove → Verify → Connect → Work → Grow. Global human capability, learning, career, opportunity and AI ecosystem.",
  metadataBase: new URL(process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"),
  applicationName: "DINORT ONE",
  manifest: "/manifest.webmanifest",
  appleWebApp: { capable: true, statusBarStyle: "default", title: "DINORT ONE" },
  icons: {
    icon: [{ url: "/icons/icon-192.png", sizes: "192x192", type: "image/png" }, { url: "/icons/icon-512.png", sizes: "512x512", type: "image/png" }],
    apple: [{ url: "/icons/apple-touch-icon.png", sizes: "180x180" }],
  },
  openGraph: {
    title: "DINORT ONE",
    description: "One Platform. Infinite Opportunities.",
    siteName: "DINORT ONE",
    type: "website",
  },
  twitter: { card: "summary_large_image", title: "DINORT ONE", description: "One Platform. Infinite Opportunities." },
  formatDetection: { telephone: false },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  themeColor: "#0B1320",
  colorScheme: "light dark",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  // Read the language cookie on the server so the first paint is already in the
  // right language — a client-only switch would flash English first.
  const cookieLocale = cookies().get(LOCALE_COOKIE)?.value;
  const locale = isLocale(cookieLocale) ? cookieLocale : DEFAULT_LOCALE;

  return (
    <html lang={locale} suppressHydrationWarning>
      <head>
        <ThemeScript />
      </head>
      <body>
        <a href="#main" className="skip">{translate(locale, "action.skipToContent")}</a>
        <LanguageProvider initial={locale}>
          <CommandPalette />
          <ServiceWorker />
          {children}
          <MobileNav />
        </LanguageProvider>
      </body>
    </html>
  );
}
