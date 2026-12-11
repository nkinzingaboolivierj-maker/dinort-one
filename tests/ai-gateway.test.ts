import { describe, it, expect } from "vitest";
import { routeAgent, resolveAiProviderChain, providerModel } from "@/lib/ai-gateway";

describe("ai gateway routing", () => {
  it("routes learning", () => { expect(routeAgent("I want to learn Blender")).toBe("learning"); });
  it("routes career", () => { expect(routeAgent("Find me work remotely")).toBe("career"); });
  it("routes assessment", () => { expect(routeAgent("Assess this video")).toBe("assessment"); });
});

describe("AI provider configuration", () => {
  it("keeps mock mode explicit", () => {
    expect(resolveAiProviderChain({ AI_PROVIDER: "mock" } as NodeJS.ProcessEnv)).toEqual(["mock"]);
  });

  it("uses OpenAI first and configured Gemini/Claude as fallbacks", () => {
    const env = {
      AI_PROVIDER: "openai",
      AI_PROVIDER_FALLBACKS: "google,anthropic",
      OPENAI_API_KEY: "test-openai-key",
      GEMINI_API_KEY: "test-gemini-key",
      ANTHROPIC_API_KEY: "test-claude-key",
    } as NodeJS.ProcessEnv;
    expect(resolveAiProviderChain(env)).toEqual(["openai", "google", "anthropic"]);
  });

  it("accepts the documented Google canonical key name too", () => {
    const env = {
      AI_PROVIDER: "google",
      GOOGLE_AI_API_KEY: "test-google-key",
    } as NodeJS.ProcessEnv;
    expect(resolveAiProviderChain(env)).toEqual(["google"]);
  });

  it("does not silently claim a live provider when its key is absent", () => {
    const env = { AI_PROVIDER: "openai", AI_PROVIDER_FALLBACKS: "" } as NodeJS.ProcessEnv;
    expect(resolveAiProviderChain(env)).toEqual([]);
  });

  it("resolves the selected model IDs", () => {
    expect(providerModel("openai", { AI_MODEL_DEFAULT: "gpt-4o-mini" } as NodeJS.ProcessEnv)).toBe("gpt-4o-mini");
    expect(providerModel("google", { GEMINI_MODEL: "gemini-3.8-flash" } as NodeJS.ProcessEnv)).toBe("gemini-3.8-flash");
    expect(providerModel("anthropic", { ANTHROPIC_MODEL: "claude-haiku-4-5-20251001" } as NodeJS.ProcessEnv)).toBe("claude-haiku-4-5-20251001");
  });
});
