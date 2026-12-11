"use client";

import { useEffect, useRef, useState } from "react";
import { AppShell } from "@/components/layout/AppShell";
import { Card, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Mic, Send, Sparkles, Square, Volume2 } from "lucide-react";

type Msg = {
  id: string;
  role: "user" | "assistant";
  text: string;
  agent?: string;
  model?: string;
  provider?: string;
  mock?: boolean;
};

function applyStreamEvent(raw: string, responseId: string, update: (fn: (messages: Msg[]) => Msg[]) => void) {
  const dataLine = raw.split("\n").find((line) => line.startsWith("data:"));
  if (!dataLine) return;
  let event: any;
  try { event = JSON.parse(dataLine.slice(5).trim()); } catch { return; }
  update((messages) => messages.map((message) => {
    if (message.id !== responseId) return message;
    if (event.type === "meta") return { ...message, agent: event.agent, provider: event.provider, model: event.model, mock: event.provider === "mock" };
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
  const [recording, setRecording] = useState(false);
  const [transcribing, setTranscribing] = useState(false);
  const [voiceLanguage, setVoiceLanguage] = useState("rw");
  const [microphoneError, setMicrophoneError] = useState("");
  const [sessionId] = useState(() => "web-" + Math.random().toString(36).slice(2, 10));
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const chunksRef = useRef<BlobPart[]>([]);

  useEffect(() => () => {
    if (recorderRef.current && recorderRef.current.state !== "inactive") recorderRef.current.stop();
    streamRef.current?.getTracks().forEach((track) => track.stop());
    if (audioRef.current) audioRef.current.pause();
  }, []);

  async function send(e: React.FormEvent) {
    e.preventDefault();
    if (!input.trim() || busy) return;
    const text = input.trim();
    const responseId = "assistant-" + Date.now() + "-" + Math.random().toString(36).slice(2, 8);
    setMessages((current) => [...current, { id: "user-" + responseId, role: "user", text }, { id: responseId, role: "assistant", text: "" }]);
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
          applyStreamEvent(buffer.slice(0, boundary), responseId, setMessages);
          buffer = buffer.slice(boundary + 2);
          boundary = buffer.indexOf("\n\n");
        }
      }
      buffer += decoder.decode();
      if (buffer.trim()) applyStreamEvent(buffer, responseId, setMessages);
    } catch {
      setMessages((current) => current.map((item) => item.id === responseId ? { ...item, text: item.text || "Ikibazo cy'ihuriro. Ongera ugerageze." } : item));
    } finally {
      setBusy(false);
    }
  }

  async function startRecording() {
    setMicrophoneError("");
    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === "undefined") {
      setMicrophoneError("Browser yawe ntishyigikira microphone. Gerageza Chrome cyangwa Edge ukoresheje HTTPS.");
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true },
      });
      streamRef.current = stream;
      chunksRef.current = [];
      const preferredMime = ["audio/webm;codecs=opus", "audio/webm", "audio/mp4"].find((mime) => MediaRecorder.isTypeSupported(mime));
      const recorder = new MediaRecorder(stream, preferredMime ? { mimeType: preferredMime } : undefined);
      recorderRef.current = recorder;
      recorder.ondataavailable = (event) => { if (event.data.size > 0) chunksRef.current.push(event.data); };
      recorder.onerror = () => {
        setMicrophoneError("Habaye ikibazo mu gufata amajwi. Ongera ugerageze.");
        setRecording(false);
        stream.getTracks().forEach((track) => track.stop());
      };
      recorder.onstop = async () => {
        stream.getTracks().forEach((track) => track.stop());
        streamRef.current = null;
        recorderRef.current = null;
        setRecording(false);
        const mime = recorder.mimeType || "audio/webm";
        const blob = new Blob(chunksRef.current, { type: mime });
        chunksRef.current = [];
        if (blob.size < 512) {
          setMicrophoneError("Amajwi yafashwe ni make cyane. Vuga igihe gito wongere ugerageze.");
          return;
        }
        setTranscribing(true);
        try {
          const form = new FormData();
          const extension = mime.includes("mp4") ? "m4a" : mime.includes("ogg") ? "ogg" : "webm";
          form.append("file", blob, "dinort-voice." + extension);
          form.append("language", voiceLanguage);
          const response = await fetch("/api/v1/ai/transcribe", { method: "POST", body: form });
          const result = await response.json().catch(() => null);
          if (!response.ok || !result?.success) throw new Error(result?.error?.message || "Amajwi ntiyashoboye guhindurwa inyandiko.");
          const transcript = String(result.data?.text ?? "").trim();
          if (!transcript) throw new Error("Nta mvugo yumvikanye. Ongera uvuge neza.");
          setInput((current) => current ? current + " " + transcript : transcript);
        } catch (error) {
          setMicrophoneError(error instanceof Error ? error.message : "Guhindura ijwi mu nyandiko byanze.");
        } finally {
          setTranscribing(false);
        }
      };
      recorder.start(250);
      setRecording(true);
    } catch (error) {
      setMicrophoneError(error instanceof Error && error.name === "NotAllowedError"
        ? "Wanze uburenganzira bwa microphone. Yemerere muri browser."
        : "Microphone ntiyafungutse. Reba ko ihujwe kandi ko browser yemerewe kuyikoresha.");
    }
  }

  function stopRecording() {
    const recorder = recorderRef.current;
    if (recorder && recorder.state !== "inactive") recorder.stop();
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
          Umufasha wa DINORT ONE ushobora kuganira mu nyandiko no mu ijwi, agasubiza buhoro buhoro kandi akagufasha kwiga, gukora no kubona amahirwe.
          Ibyemezo bya nyuma ku buhanga biguma mu maboko y&apos;abantu babifitiye ububasha.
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
            <div key={message.id} className={message.role === "user" ? "ml-auto max-w-[85%] rounded-2xl bg-brand p-3 text-sm text-brand-fg" : "max-w-[90%] rounded-2xl bg-line/40 p-3 text-sm"}>
              <p className="whitespace-pre-wrap">{message.text || (busy && message.role === "assistant" ? "DINORT AI iratekereza..." : "")}</p>
              {message.role === "assistant" && message.text && (
                <div className="mt-2 flex flex-wrap items-center gap-3">
                  {(message.agent || message.model) && (
                    <p className="text-[11px] text-muted">
                      {message.agent ?? "assistant"} · {message.provider ?? ""} · {message.model ?? ""}{message.mock ? " · mock" : ""}
                    </p>
                  )}
                  <button type="button" onClick={() => listenTo(message.text)} disabled={audioBusy} className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs text-muted hover:bg-line disabled:opacity-50">
                    <Volume2 className="h-3.5 w-3.5" />{audioBusy ? "Gutegura ijwi..." : "Umva igisubizo"}
                  </button>
                </div>
              )}
            </div>
          ))}
          {busy && <p className="text-sm text-muted">DINORT AI irimo kugusubiza...</p>}
        </div>
        {audioError && <p className="mt-2 text-sm text-red-600">{audioError}</p>}
        {microphoneError && <p className="mt-2 text-sm text-red-600">{microphoneError}</p>}
        <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-line pt-4">
          <select value={voiceLanguage} onChange={(event) => setVoiceLanguage(event.target.value)} className="h-10 rounded-input border border-line-strong bg-transparent px-2 text-sm" aria-label="Ururimi rw'amajwi" disabled={recording || transcribing}>
            <option value="rw">Kinyarwanda</option>
            <option value="en">English</option>
            <option value="fr">Français</option>
            <option value="sw">Kiswahili</option>
          </select>
          <Button type="button" variant="secondary" disabled={busy || transcribing} onClick={recording ? stopRecording : startRecording}>
            {recording ? <Square className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
            {recording ? "Hagarika gufata ijwi" : transcribing ? "Guhindura ijwi..." : "Baza ukoresheje ijwi"}
          </Button>
          {transcribing && <span className="text-xs text-muted">DINORT irimo kumva ibyo wavuze...</span>}
        </div>
        <form onSubmit={send} className="mt-3 flex gap-2 border-t border-line pt-4">
          <input value={input} onChange={(e) => setInput(e.target.value)} placeholder="Baza DINORT AI ikibazo..." className="h-12 min-w-0 flex-1 rounded-input border border-line-strong px-4" maxLength={4000} />
          <Button type="submit" disabled={busy || !input.trim()}><Send className="h-4 w-4" /> Ohereza</Button>
        </form>
      </Card>
      <div className="mt-4 flex flex-wrap gap-2">
        {["Ndashaka kuba umuhanga mu gukora filime", "Mfasha kubona akazi ka kure", "Ni ubuhe buhanga niga ubu?", "Nsobanurira uko DINORT ONE ikora"].map((suggestion) => (
          <button key={suggestion} type="button" onClick={() => setInput(suggestion)}>
            <Badge className="cursor-pointer px-3 py-1.5"><Sparkles className="mr-1 inline h-3 w-3" />{suggestion}</Badge>
          </button>
        ))}
      </div>
    </AppShell>
  );
}
