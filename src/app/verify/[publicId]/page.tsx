import Link from "next/link";
import { db } from "@/lib/db";
import { Badge } from "@/components/ui/badge";
import { Card, CardTitle, CardDescription } from "@/components/ui/card";
import { ShieldCheck, ShieldAlert, Clock } from "lucide-react";

export const dynamic = "force-dynamic";

type Verification = {
  publicId: string;
  title: string;
  issuer: string;
  issueDate: Date;
  status: string;
  verificationUrl: string | null;
  holder: string | null;
};

/**
 * Public credential verification.
 *
 * Reads the `credential_verification` view rather than the Credential table: the view is the one
 * surface the runtime role is allowed to read across institutions, and it carries no contact
 * details, wallet address or evidence link. A revoked credential is reported as revoked, which is
 * the whole point of being able to check one.
 */
export default async function VerifyPage({ params }: { params: { publicId: string } }) {
  const rows = await db.$queryRaw<Verification[]>`
    SELECT "publicId", title, issuer, "issueDate", status, "verificationUrl", holder
      FROM credential_verification
     WHERE "publicId" = ${params.publicId}
     LIMIT 1`;
  const cred = rows[0];

  return (
    <div className="flex min-h-screen items-center justify-center bg-line/40 p-4">
      <Card className="w-full max-w-lg">
        <Link href="/" className="text-sm text-muted hover:underline">
          DINORT ONE
        </Link>
        {!cred ? (
          <>
            <div className="mt-4 flex items-center gap-2">
              <ShieldAlert className="h-6 w-6 text-red-600" />
              <CardTitle>Credential not found</CardTitle>
            </div>
            <CardDescription className="mt-2">
              No DINORT credential exists with ID <code>{params.publicId}</code>. This may be a fake
              document.
            </CardDescription>
          </>
        ) : (
          <>
            <div className="mt-4 flex items-center gap-2">
              {cred.status === "ACTIVE" ? (
                <ShieldCheck className="h-6 w-6 text-emerald-600" />
              ) : (
                <ShieldAlert className="h-6 w-6 text-red-600" />
              )}
              <CardTitle>
                {cred.status === "ACTIVE" ? "Verified credential" : `Credential ${cred.status.toLowerCase()}`}
              </CardTitle>
            </div>
            <dl className="mt-4 space-y-2 text-sm">
              <div className="flex justify-between">
                <dt className="text-muted">Title</dt>
                <dd className="font-medium">{cred.title}</dd>
              </div>
              {cred.holder ? (
                <div className="flex justify-between">
                  <dt className="text-muted">Holder</dt>
                  <dd className="font-medium">{cred.holder}</dd>
                </div>
              ) : null}
              <div className="flex justify-between">
                <dt className="text-muted">Issuer</dt>
                <dd className="font-medium">{cred.issuer}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-muted">Issued</dt>
                <dd className="font-medium">{new Date(cred.issueDate).toLocaleDateString()}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-muted">Public ID</dt>
                <dd className="font-mono text-xs">{cred.publicId}</dd>
              </div>
            </dl>
            <div className="mt-4">
              <Badge variant={cred.status === "ACTIVE" ? "success" : "danger"}>{cred.status}</Badge>
            </div>
            <p className="mt-4 flex items-center gap-2 text-xs text-muted">
              <Clock className="h-3.5 w-3.5" />
              Status is live from the DINORT registry — printed copies can be outdated. Credentials
              are revocable.
            </p>
          </>
        )}
      </Card>
    </div>
  );
}
