import Link from "next/link";
import { Card, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { WifiOff } from "lucide-react";

export const metadata = { title: "Offline" };

export default function OfflinePage() {
  return (
    <div className="flex min-h-screen items-center justify-center p-6">
      <Card className="w-full max-w-md text-center">
        <WifiOff className="mx-auto h-8 w-8 text-heading" strokeWidth={2} />
        <CardTitle className="mt-3">You are offline</CardTitle>
        <CardDescription className="mt-2">
          DINORT ONE keeps an offline shell so the app stays installable and readable. Your work — drafts, notes and queued submissions — syncs when you reconnect.
        </CardDescription>
        <div className="mt-5 flex justify-center gap-2">
          <Link href="/dashboard"><Button>Try again</Button></Link>
          <Link href="/offline"><Button variant="secondary">What works offline?</Button></Link>
        </div>
        <ul className="mt-6 space-y-1 text-left text-xs text-muted">
          <li>• App shell and last-visited static pages</li>
          <li>• Read-only cached course and mission lists</li>
          <li>• Offline drafts saved locally on this device</li>
          <li>• Private API responses are never cached</li>
        </ul>
      </Card>
    </div>
  );
}
