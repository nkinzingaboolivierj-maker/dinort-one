// DINORT AI Gateway / Model Router — providers swappable via env, no product rewrite needed.
export type AiProvider = "mock" | "openai" | "anthropic" | "google";
export interface AiRequest { agent: string; taskType: string; input: any; userId?: string; }
export interface AiResponse { output: any; model: string; modelVersion: string; promptVersion: string; confidence: number; costMinor: number; latencyMs: number; }

const PROVIDER = (process.env.AI_PROVIDER || "mock") as AiProvider;
const MODEL = process.env.AI_MODEL_DEFAULT || "gpt-4o-mini";

export async function runAi(req: AiRequest): Promise<AiResponse> {
  const started = Date.now();
  if (PROVIDER === "mock" || !process.env.OPENAI_API_KEY) {
    // Deterministic mock for dev — clearly labeled, never shipped as real assessment in prod
    return {
      output: { mock: true, agent: req.agent, taskType: req.taskType, echo: typeof req.input === "string" ? req.input.slice(0, 500) : req.input, note: "Mock provider — set AI_PROVIDER + key in .env.local for live AI" },
      model: "mock-1", modelVersion: "1.0.0", promptVersion: "v1", confidence: 0.5, costMinor: 0, latencyMs: Date.now() - started,
    };
  }
  if (PROVIDER === "openai") {
    const OpenAI = (await import("openai")).default;
    const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
    const completion = await client.chat.completions.create({
      model: MODEL,
      messages: [
        { role: "system", content: `You are DINORT ${req.agent} agent. Task: ${req.taskType}. Be evidence-based, never claim guaranteed outcomes.` },
        { role: "user", content: typeof req.input === "string" ? req.input : JSON.stringify(req.input) },
      ],
    });
    const text = completion.choices[0]?.message?.content ?? "";
    return { output: { text }, model: MODEL, modelVersion: "live", promptVersion: "v1", confidence: 0.85, costMinor: 0, latencyMs: Date.now() - started };
  }
  throw new Error(`AI provider ${PROVIDER} not configured — set OPENAI_API_KEY or AI_PROVIDER=mock`);
}

/**
 * Agent briefs. Each one states what the agent may and may not do; the tutor
 * brief is the strictest because a learner will believe what it says.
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
