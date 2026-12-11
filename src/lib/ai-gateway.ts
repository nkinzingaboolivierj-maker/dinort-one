// DINORT ONE AI Gateway: primary + failover providers and true token streaming.
import type { ChatCompletionChunk } from "openai";

export type AiProvider = "mock" | "openai" | "anthropic" | "google";
export interface AiRequest { agent: string; taskType: string; input: any; userId?: string; }
export interface AiResponse {
  output: any; model: string; modelVersion: string; promptVersion: string;
  confidence: number; costMinor: number; latencyMs: number; provider?: AiProvider;
}
export interface AiTextStream {
  provider: AiProvider;
  model: string;
  stream: AsyncIterable<string>;
}

const PROVIDERS: AiProvider[] = ["openai", "google", "anthropic"];

function providerKey(provider: AiProvider, env: NodeJS.ProcessEnv = process.env): string | undefined {
  if (provider === "openai") return env.OPENAI_API_KEY || undefined;
  if (provider === "google") return env.GOOGLE_AI_API_KEY || env.GEMINI_API_KEY || undefined;
  if (provider === "anthropic") return env.ANTHROPIC_API_KEY || undefined;
  return undefined;
}

export function resolveAiProviderChain(env: NodeJS.ProcessEnv = process.env): AiProvider[] {
  const primary = (env.AI_PROVIDER || "mock").toLowerCase().trim();
  if (primary === "mock") return ["mock"];
  const fallbackNames = (env.AI_PROVIDER_FALLBACKS || "google,anthropic")
    .split(",").map((x) => x.trim().toLowerCase()).filter(Boolean);
  const requested = primary === "auto" ? [...PROVIDERS] : [primary, ...fallbackNames];
  const unique = [...new Set(requested)];
  return unique.filter((name): name is AiProvider =>
    (PROVIDERS as string[]).includes(name) && Boolean(providerKey(name as AiProvider, env))
  );
}

export function providerModel(provider: AiProvider, env: NodeJS.ProcessEnv = process.env): string {
  if (provider === "google") return env.GEMINI_MODEL || "gemini-3.8-flash";
  if (provider === "anthropic") return env.ANTHROPIC_MODEL || "claude-haiku-4-5-20251001";
  return env.AI_MODEL_DEFAULT || "gpt-4o-mini";
}

function promptParts(req: AiRequest) {
  const system = [
    "You are DINORT ONE's " + req.agent + " agent.",
    "Task: " + req.taskType + ".",
    "Be accurate, practical, evidence-based and clear. Reply in the language used by the learner.",
    "Never invent facts, citations, credentials, completed work, or guaranteed outcomes.",
    "DINORT ONE verification is human-reviewed and is never for sale. Never issue a final competency, hiring, grading or certification decision.",
  ].join("\n");
  const user = typeof req.input === "string" ? req.input : JSON.stringify(req.input);
  return { system, user };
}

function mockResponse(req: AiRequest, started: number): AiResponse {
  return {
    output: { mock: true, agent: req.agent, taskType: req.taskType, echo: typeof req.input === "string" ? req.input.slice(0, 500) : req.input, note: "AI mock mode is active. Configure a real provider to generate model responses." },
    model: "mock-1", modelVersion: "1.0.0", promptVersion: "v2",
    confidence: 0.5, costMinor: 0, latencyMs: Date.now() - started, provider: "mock",
  };
}

function providerError(provider: AiProvider, status: number, detail: string): Error {
  const safe = detail.replace(/sk-[A-Za-z0-9_-]+/g, "[redacted]").replace(/AIza[A-Za-z0-9_-]+/g, "[redacted]").slice(0, 500);
  return new Error(provider + " API returned " + status + ": " + safe);
}

async function runOpenAI(req: AiRequest): Promise<AiResponse> {
  const OpenAI = (await import("openai")).default;
  const model = providerModel("openai");
  const { system, user } = promptParts(req);
  const client = new OpenAI({ apiKey: providerKey("openai") });
  const completion = await client.chat.completions.create({
    model,
    messages: [{ role: "system", content: system }, { role: "user", content: user }],
    temperature: 0.4,
  });
  const text = completion.choices[0]?.message?.content ?? "";
  return { output: { text }, model, modelVersion: "live", promptVersion: "v2", confidence: 0.8, costMinor: 0, latencyMs: 0, provider: "openai" };
}

async function runAnthropic(req: AiRequest): Promise<AiResponse> {
  const { system, user } = promptParts(req);
  const model = providerModel("anthropic");
  const response = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: { "content-type": "application/json", "x-api-key": providerKey("anthropic")!, "anthropic-version": "2023-06-01" },
    body: JSON.stringify({ model, max_tokens: 2048, system, messages: [{ role: "user", content: user }] }),
    signal: AbortSignal.timeout(60000),
  });
  if (!response.ok) throw providerError("anthropic", response.status, await response.text());
  const body: any = await response.json();
  const text = (body.content ?? []).filter((x: any) => x.type === "text").map((x: any) => x.text).join("");
  return { output: { text }, model, modelVersion: "live", promptVersion: "v2", confidence: 0.8, costMinor: 0, latencyMs: 0, provider: "anthropic" };
}

async function runGoogle(req: AiRequest): Promise<AiResponse> {
  const { system, user } = promptParts(req);
  const model = providerModel("google");
  const key = providerKey("google")!;
  const response = await fetch("https://generativelanguage.googleapis.com/v1beta/models/" + encodeURIComponent(model) + ":generateContent?key=" + encodeURIComponent(key), {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: system }] },
      contents: [{ role: "user", parts: [{ text: user }] }],
      generationConfig: { temperature: 0.4, maxOutputTokens: 2048 },
    }),
    signal: AbortSignal.timeout(60000),
  });
  if (!response.ok) throw providerError("google", response.status, await response.text());
  const body: any = await response.json();
  const text = (body.candidates?.[0]?.content?.parts ?? []).map((x: any) => x.text ?? "").join("");
  return { output: { text }, model, modelVersion: "live", promptVersion: "v2", confidence: 0.8, costMinor: 0, latencyMs: 0, provider: "google" };
}

async function runProvider(provider: AiProvider, req: AiRequest): Promise<AiResponse> {
  if (provider === "openai") return runOpenAI(req);
  if (provider === "google") return runGoogle(req);
  if (provider === "anthropic") return runAnthropic(req);
  return mockResponse(req, Date.now());
}

export async function runAi(req: AiRequest): Promise<AiResponse> {
  const started = Date.now();
  const chain = resolveAiProviderChain();
  if (chain[0] === "mock") return mockResponse(req, started);
  if (!chain.length) throw new Error("No configured AI provider has a usable key. Check OPENAI_API_KEY, GEMINI_API_KEY/GOOGLE_AI_API_KEY and ANTHROPIC_API_KEY.");
  let lastError: unknown;
  for (const provider of chain) {
    try {
      const result = await runProvider(provider, req);
      return { ...result, latencyMs: Date.now() - started };
    } catch (error) {
      lastError = error;
      console.error("[DINORT AI] provider failed; trying next configured provider:", provider, error instanceof Error ? error.message : "unknown error");
    }
  }
  throw new Error("All configured AI providers failed. Check provider key validity, model access, billing and Railway logs. " + (lastError instanceof Error ? lastError.message : ""));
}

async function* parseSseJson(body: ReadableStream<Uint8Array>): AsyncGenerator<any> {
  const reader = body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";
  try {
    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      buffer += decoder.decode(value, { stream: true }).replace(/\r\n/g, "\n");
      let boundary = buffer.indexOf("\n\n");
      while (boundary >= 0) {
        const event = buffer.slice(0, boundary);
        buffer = buffer.slice(boundary + 2);
        for (const line of event.split("\n")) {
          if (!line.startsWith("data:")) continue;
          const data = line.slice(5).trim();
          if (!data || data === "[DONE]") continue;
          try { yield JSON.parse(data); } catch { /* ignore non-JSON SSE comments */ }
        }
        boundary = buffer.indexOf("\n\n");
      }
    }
    buffer += decoder.decode();
    if (buffer.trim()) {
      for (const line of buffer.split("\n")) {
        if (!line.startsWith("data:")) continue;
        const data = line.slice(5).trim();
        if (data && data !== "[DONE]") {
          try { yield JSON.parse(data); } catch { /* ignore incomplete final frame */ }
        }
      }
    }
  } finally {
    reader.releaseLock();
  }
}

async function openAiTextStream(req: AiRequest): Promise<AsyncIterable<string>> {
  const OpenAI = (await import("openai")).default;
  const { system, user } = promptParts(req);
  const client = new OpenAI({ apiKey: providerKey("openai") });
  const stream = await client.chat.completions.create({
    model: providerModel("openai"),
    messages: [{ role: "system", content: system }, { role: "user", content: user }],
    temperature: 0.4,
    stream: true,
  });
  return (async function* () {
    for await (const chunk of stream as AsyncIterable<ChatCompletionChunk>) {
      const delta = chunk.choices?.[0]?.delta?.content;
      if (typeof delta === "string" && delta) yield delta;
    }
  })();
}

async function anthropicTextStream(req: AiRequest): Promise<AsyncIterable<string>> {
  const { system, user } = promptParts(req);
  const response = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: { "content-type": "application/json", "x-api-key": providerKey("anthropic")!, "anthropic-version": "2023-06-01" },
    body: JSON.stringify({ model: providerModel("anthropic"), max_tokens: 2048, system, messages: [{ role: "user", content: user }], stream: true }),
    signal: AbortSignal.timeout(120000),
  });
  if (!response.ok) throw providerError("anthropic", response.status, await response.text());
  if (!response.body) throw new Error("Anthropic returned an empty stream.");
  return (async function* () {
    for await (const event of parseSseJson(response.body!)) {
      if (event.type === "content_block_delta" && event.delta?.type === "text_delta" && event.delta.text) yield event.delta.text as string;
      if (event.type === "error") throw new Error("Anthropic streaming response failed.");
    }
  })();
}

async function googleTextStream(req: AiRequest): Promise<AsyncIterable<string>> {
  const { system, user } = promptParts(req);
  const model = providerModel("google");
  const key = providerKey("google")!;
  const response = await fetch("https://generativelanguage.googleapis.com/v1beta/models/" + encodeURIComponent(model) + ":streamGenerateContent?alt=sse&key=" + encodeURIComponent(key), {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: system }] },
      contents: [{ role: "user", parts: [{ text: user }] }],
      generationConfig: { temperature: 0.4, maxOutputTokens: 2048 },
    }),
    signal: AbortSignal.timeout(120000),
  });
  if (!response.ok) throw providerError("google", response.status, await response.text());
  if (!response.body) throw new Error("Google Gemini returned an empty stream.");
  return (async function* () {
    for await (const event of parseSseJson(response.body!)) {
      const text = (event.candidates?.[0]?.content?.parts ?? []).map((x: any) => x.text ?? "").join("");
      if (text) yield text;
    }
  })();
}

export async function createAiTextStream(req: AiRequest): Promise<AiTextStream> {
  const chain = resolveAiProviderChain();
  if (chain[0] === "mock") {
    const mock = mockResponse(req, Date.now());
    return { provider: "mock", model: mock.model, stream: (async function* () { yield mock.output.note; })() };
  }
  if (!chain.length) throw new Error("No configured AI provider has a usable key.");
  let lastError: unknown;
  for (const provider of chain) {
    try {
      const stream = provider === "openai" ? await openAiTextStream(req)
        : provider === "google" ? await googleTextStream(req)
        : await anthropicTextStream(req);
      return { provider, model: providerModel(provider), stream };
    } catch (error) {
      lastError = error;
      console.error("[DINORT AI stream] provider connection failed; trying next provider:", provider, error instanceof Error ? error.message : "unknown error");
    }
  }
  throw new Error("All configured AI streaming providers failed. Check keys, model access and billing. " + (lastError instanceof Error ? lastError.message : ""));
}

/**
 * Agent briefs are guardrails shared by chat, learning and task-specific agents.
 * Final verification and consequential decisions always require an authorised human.
 */
export const AGENT_BRIEFS: Record<string, string> = {
  tutor: "Teach from the supplied lesson only. If the answer is not in the lesson, say so. Never invent facts, citations or tool names. Never promise a pass or a job.",
  learning: "Explain concepts and point at practice, but never claim a skill is verified.",
  career: "Suggest next steps grounded in the learner's recorded evidence, never in assumed experience.",
  skill: "Describe what evidence would prove a skill, and refuse to grade work you cannot see.",
  assessment: "Evaluate only against the stated rubric. Withhold a score rather than guess one.",
  vision: "Describe what is visible and say explicitly what is uncertain.",
  creator: "Help structure curriculum; never fabricate a source or a statistic.",
  employer: "Summarise candidate evidence as recorded; never embellish.",
  director: "Act as a product guide; state limits plainly.",
};

export function routeAgent(message: string): string {
  const m = message.toLowerCase();
  if (m.includes("tutor") || m.includes("explain") || m.includes("lesson")) return "tutor";
  if (m.includes("learn") || m.includes("course")) return "learning";
  if (m.includes("job") || m.includes("hire") || m.includes("work")) return "career";
  if (m.includes("skill")) return "skill";
  if (m.includes("video") || m.includes("assess")) return "assessment";
  if (m.includes("image")) return "vision";
  if (m.includes("course") && m.includes("build")) return "creator";
  if (m.includes("company") || m.includes("employer")) return "employer";
  return "director";
}
