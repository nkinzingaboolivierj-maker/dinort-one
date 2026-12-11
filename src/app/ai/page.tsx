"use client";
import { useState } from "react";
import { AppShell } from "@/components/layout/AppShell";
import { Card, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Send, Sparkles } from "lucide-react";

type Msg = { role: "user" | "assistant"; text: string; agent?: string; model?: string; confidence?: number; mock?: boolean };

export default function AiPage() {
  const [messages, setMessages] = useState<Msg[]>([]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [sessionId] = useState(() => "web-" + Math.random().toString(36).slice(2, 10));

  async function send(e: React.FormEvent) {
    e.preventDefault();
    if (!input.trim() || busy) return;
    const text = input;
    setMessages((m) => [...m, { role: "user", text }]);
    setInput(""); setBusy(true);
    try {
      const res = await fetch("/api/v1/ai/chat", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ message: text, sessionId }) });
      const json = await res.json();
      if (json.success) {
        const d = json.data;
        setMessages((m) => [...m, { role: "assistant", text: d.output?.reply ?? d.output?.text ?? JSON.stringify(d.output), agent: d.agent, model: d.model, confidence: d.confidence, mock: Boolean(d.output?.mock) }]);
      } else setMessages((m) => [...m, { role: "assistant", text: json?.error?.message ?? "AI unavailable" }]);
    } catch { setMessages((m) => [...m, { role: "assistant", text: "Network error" }]); }
    setBusy(false);
  }

  return (
    <AppShell>
      <div className="mb-6"><h1 className="text-3xl font-bold tracking-tight">DINORT AI</h1><p className="mt-2 max-w-2xl text-muted">One AI brain routes your request to Career, Learning, Skill, Mission, Assessment, Employer, Creator, Vision, Video or Document agents. Recommendations, not destiny.</p></div>
      <Card className="flex min-h-[420px] flex-col">
        <div className="flex-1 space-y-3 overflow-auto">
          {messages.length === 0 && <CardDescription>Try: “I want to become a professional filmmaker.” / “Ndashaka akazi ka video editing.”</CardDescription>}
          {messages.map((m, i) => (
            <div key={i} className={m.role === "user" ? "ml-auto max-w-[85%] rounded-2xl bg-brand p-3 text-sm text-brand-fg" : "max-w-[85%] rounded-2xl bg-line/40 p-3 text-sm"}>
              <p className="whitespace-pre-wrap">{m.text}</p>
              {m.role === "assistant" && (m.agent || m.model) && <p className="mt-2 text-[11px] text-muted">{m.agent} · {m.model} · confidence {Math.round((m.confidence ?? 0) * 100)}%{m.mock ? " · mock provider (set AI_PROVIDER + key)" : ""}</p>}
            </div>
          ))}
          {busy && <p className="text-sm text-muted">Thinking…</p>}
        </div>
        <form onSubmit={send} className="mt-4 flex gap-2 border-t border-line pt-4">
          <input value={input} onChange={(e) => setInput(e.target.value)} placeholder="Ask DINORT anything…" className="h-12 flex-1 rounded-input border border-line-strong px-4" />
          <Button type="submit" disabled={busy}><Send className="h-4 w-4" /> Send</Button>
        </form>
      </Card>
      <div className="mt-4 flex flex-wrap gap-2">
        {["I want to become a professional filmmaker", "Find remote editing work", "Assess my latest submission", "What skill should I learn next?"].map((s) => (
          <button key={s} onClick={() => setInput(s)}><Badge className="cursor-pointer px-3 py-1.5"><Sparkles className="mr-1 inline h-3 w-3" />{s}</Badge></button>
        ))}
      </div>
    </AppShell>
  );
}
