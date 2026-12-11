"use client";
import { Card, CardTitle, CardDescription } from "@/components/ui/card";
import { useState } from "react";
const PREFS = ["In-app", "Email", "Push", "Mentorship", "Opportunities", "Learning", "Payments", "Marketing"];
export default function NotificationSettings() {
  const [state, setState] = useState<Record<string, boolean>>({ "In-app": true, Email: true, Push: false, Mentorship: true, Opportunities: true, Learning: true, Payments: true, Marketing: false });
  return <Card><CardTitle>Notification preferences</CardTitle><CardDescription>You control every channel. Saved searches and alerts respect these settings.</CardDescription><div className="mt-4 space-y-3">{PREFS.map((p) => <label key={p} className="flex items-center justify-between rounded-xl border border-line px-4 py-3"><span className="text-sm font-medium">{p}</span><input type="checkbox" className="h-5 w-5 accent-[#0B1320]" checked={state[p]} onChange={() => setState({ ...state, [p]: !state[p] })} /></label>)}</div></Card>;
}
