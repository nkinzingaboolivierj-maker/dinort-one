import { describe, it, expect } from "vitest";
import { routeAgent, resolveAiProviderChain, providerModel } from "@/lib/ai-gateway";

const testEnv = (values: Record<string, string>): NodeJS.ProcessEnv => ({
  NODE_ENV: "test",
  ...values,
});

describe("ai gateway routing", () => {
  it("routes learning", () => { expect(routeAgent("I want to learn Blender")).toBe("learning"); });
  it("routes career", () => { expect(routeAgent("Find me work remotely")).toBe("career"); });
  it("routes assessment", () => { expect(routeAgent("Assess this video")).toBe("assessment"); });
});

describe("AI provider configuration", () => {
  it("keeps mock mode explicit", () => {
    expect(resolveAiProviderChain(testEnv({ AI_PROVIDER: "mock" }))).toEqual(["mock"]);
  });

  it("uses OpenAI first and configured Gemini/Claude as fallbacks", () => {
    const env = testEnv({
      AI_PROVIDER: "openai",
      AI_PROVIDER_FALLBACKS: "google,anthropic",
      OPENAI_API_KEY: "test-openai-key",
      GEMINI_API_KEY: "test-gemini-key",
      ANTHROPIC_API_KEY: "test-claude-key",
    });
    expect(resolveAiProviderChain(env)).toEqual(["openai", "google", "anthropic"]);
  });

  it("accepts the documented Google canonical key name too", () => {
    const env = testEnv({ AI_PROVIDER: "google", GOOGLE_AI_API_KEY: "test-google-key" });
    expect(resolveAiProviderChain(env)).toEqual(["google"]);
  });

  it("does not silently claim a live provider when its key is absent", () => {
    const env = testEnv({ AI_PROVIDER: "openai", AI_PROVIDER_FALLBACKS: "" });
    expect(resolveAiProviderChain(env)).toEqual([]);
  });

  it("resolves the configured model IDs", () => {
    expect(providerModel("openai", testEnv({ AI_MODEL_DEFAULT: "gpt-4o-mini" }))).toBe("gpt-4o-mini");
    expect(providerModel("google", testEnv({ GEMINI_MODEL: "gemini-3.8-flash" }))).toBe("gemini-3.8-flash");
    expect(providerModel("anthropic", testEnv({ ANTHROPIC_MODEL: "claude-haiku-5-5" }))).toBe("claude-haiku-5-5");
  });
});
