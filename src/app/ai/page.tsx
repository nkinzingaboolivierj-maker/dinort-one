"use client";

import { useRef, useState } from "react";
import { AppShell } from "@/components/layout/AppShell";
import { Card, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Send, Sparkles, Volume2 } from "lucide-react";

type Msg = {
  id: string;
  role: "user" | "assistant";
  text: string;
  agent?: string;
  model?: string;
  provider?: string;
  mock?: boolean;
};

function applyStreamEvent(
  raw: string,
  responseId: string,
  update: (fn: (messages: Msg[]) => Msg[]) => void
) {
  const dataLine = raw.split("\n").find((line) => line.startsWith("data:"));
  if (!dataLine) return;
  let event: any;
  try { event = JSON.parse(dataLine.slice(5).trim()); } catch { return; }

  update((messages) => messages.map((message) => {
    if (message.id !== responseId) return message;
    if (event.type === "meta") {
      return { ...message, agent: event.agent, provider: event.provider, model: event.model, mock: event.provider === "mock" };
    }
    if (event.type === "token") return { ...message, text: message.text + String(event.text ?? "") };
    if (event.type === "error") return { ...message, text: message.text + (message.text ? "\n\n" : "") + String(event.message ?? "AI stream failed.") };
    return message;
  }));
}

export default function AiPage() {
  const [messages, setMessages] = useState<Msg[]>([]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [audioBusy, setAudioBusy] = useState(false);
  const [audioError, setAudioError] = useState("");
  const [sessionId] = useState(() => "web-" + Math.random().toString(36).slice(2, 10));
  const audioRef = useRef<HTMLAudioElement | null>(null);

  async function send(e: React.FormEvent) {
    e.preventDefault();
    if (!input.trim() || busy) return;

    const text = input.trim();
    const responseId = "assistant-" + Date.now() + "-" + Math.random().toString(36).slice(2, 8);
    setMessages((current) => [
      ...current,
      { id: "user-" + responseId, role: "user", text },
      { id: responseId, role: "assistant", text: "" },
    ]);
    setInput("");
    setBusy(true);

    try {
      const response = await fetch("/api/v1/ai/chat/stream", {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "text/event-stream" },
        body: JSON.stringify({ message: text, sessionId }),
      });

      if (!response.ok || !response.body) {
        const data = await response.json().catch(() => null);
        const message = data?.error?.message || data?.message || "AI ntiyabashije gusubiza ubu.";
        setMessages((current) => current.map((item) => item.id === responseId ? { ...item, text: message } : item));
        return;
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";
      while (true) {
        const { value, done } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true }).replace(/\r\n/g, "\n");
        let boundary = buffer.indexOf("\n\n");
        while (boundary >= 0) {
          const frame = buffer.slice(0, boundary);
          buffer = buffer.slice(boundary + 2);
          applyStreamEvent(frame, responseId, setMessages);
          boundary = buffer.indexOf("\n\n");
        }
      }
      buffer += decoder.decode();
      if (buffer.trim()) applyStreamEvent(buffer, responseId, setMessages);
    } catch {
      setMessages((current) => current.map((item) => item.id === responseId
        ? { ...item, text: item.text || "Ikibazo cy'ihuriro. Ongera ugerageze." }
        : item));
    } finally {
      setBusy(false);
    }
  }

  async function listenTo(text: string) {
    if (!text.trim() || audioBusy) return;
    setAudioError("");
    setAudioBusy(true);
    try {
      const response = await fetch("/api/v1/ai/voice", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text }),
      });
      if (!response.ok) {
        const data = await response.json().catch(() => null);
        throw new Error(data?.error?.message || data?.message || "Ijwi ntiryabashije gukorwa.");
      }
      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      const audio = new Audio(url);
      audioRef.current = audio;
      audio.onended = () => { URL.revokeObjectURL(url); audioRef.current = null; };
      audio.onerror = () => { URL.revokeObjectURL(url); audioRef.current = null; };
      await audio.play();
    } catch (error) {
      setAudioError(error instanceof Error ? error.message : "Serivisi y'ijwi ntibashije gukora.");
    } finally {
      setAudioBusy(false);
    }
  }

  return (
    <AppShell>
      <div className="mb-6">
        <h1 className="text-3xl font-bold tracking-tight">DINORT AI</h1>
        <p className="mt-2 max-w-2xl text-muted">
          Umufasha umwe uhuza Career, Learning, Skill, Assessment, Employer, Creator, Vision, Video na Document agents.
          Ibitekerezo bya AI si ibyemezo bya nyuma.
        </p>
      </div>

      <Card className="flex min-h-[480px] flex-col">
        <div className="flex-1 space-y-3 overflow-auto">
          {messages.length === 0 && (
            <CardDescription>
              Gerageza kubaza uti: “Ndashaka kuba umuhanga mu gukora filime.” cyangwa “Mfasha kubona akazi ka video editing.”
            </CardDescription>
          )}
          {messages.map((message) => (
            <div
              key={message.id}
              className={message.role === "user"
                ? "ml-auto max-w-[85%] rounded-2xl bg-brand p-3 text-sm text-brand-fg"
                : "max-w-[90%] rounded-2xl bg-line/40 p-3 text-sm"}
            >
              <p className="whitespace-pre-wrap">{message.text || (busy && message.role === "assistant" ? "DINORT AI iratekereza..." : "")}</p>
              {message.role === "assistant" && message.text && (
                <div className="mt-2 flex flex-wrap items-center gap-3">
                  {(message.agent || message.model) && (
                    <p className="text-[11px] text-muted">
                      {message.agent ?? "assistant"} · {message.provider ?? ""} · {message.model ?? ""}
                      {message.mock ? " · mock" : ""}
                    </p>
                  )}
                  <button
                    type="button"
                    onClick={() => listenTo(message.text)}
                    disabled={audioBusy}
                    className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs text-muted hover:bg-line disabled:opacity-50"
                  >
                    <Volume2 className="h-3.5 w-3.5" />
                    {audioBusy ? "Gutegura ijwi..." : "Umva igisubizo"}
                  </button>
                </div>
              )}
            </div>
          ))}
          {busy && <p className="text-sm text-muted">DINORT AI irimo kugusubiza...</p>}
        </div>

        {audioError && <p className="mt-2 text-sm text-red-600">{audioError}</p>}

        <form onSubmit={send} className="mt-4 flex gap-2 border-t border-line pt-4">
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Baza DINORT AI ikibazo..."
            className="h-12 min-w-0 flex-1 rounded-input border border-line-strong px-4"
            maxLength={4000}
          />
          <Button type="submit" disabled={busy || !input.trim()}>
            <Send className="h-4 w-4" /> Ohereza
          </Button>
        </form>
      </Card>

      <div className="mt-4 flex flex-wrap gap-2">
        {[
          "Ndashaka kuba umuhanga mu gukora filime",
          "Mfasha kubona akazi ka kure",
          "Ni ubuhe buhanga niga ubu?",
          "Nsobanurira uko DINORT ONE ikora",
        ].map((suggestion) => (
          <button key={suggestion} type="button" onClick={() => setInput(suggestion)}>
            <Badge className="cursor-pointer px-3 py-1.5">
              <Sparkles className="mr-1 inline h-3 w-3" />{suggestion}
            </Badge>
          </button>
        ))}
      </div>
    </AppShell>
  );
}
