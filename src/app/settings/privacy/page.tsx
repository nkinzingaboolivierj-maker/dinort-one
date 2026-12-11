import { Card, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
export default function PrivacySettings() {
  return <div className="space-y-6"><Card><CardTitle>AI Memory</CardTitle><CardDescription>Inspect, remove, disable or export memory layers: session, project, learning, career, preferences, organization context. Not every conversation becomes permanent memory.</CardDescription><div className="mt-3 flex gap-2"><Button variant="secondary">Inspect memory</Button><Button variant="secondary">Export memory</Button></div></Card><Card><CardTitle>Profile visibility</CardTitle><CardDescription>Private, employers-only, public, or shared for a specific purpose — per field.</CardDescription></Card><Card><CardTitle>Data governance</CardTitle><CardDescription>Data classes: Public, Internal, Private, Sensitive, Restricted — each with retention, access logging and sharing rules.</CardDescription></Card></div>;
}
