#!/usr/bin/env node
/**
 * Download and cache the local AI models (Whisper + sentence embeddings).
 *
 *   npm run models:fetch            # default: tiny.en + all-MiniLM-L6-v2  (~65 MB)
 *   npm run models:fetch -- base    # a better Whisper (base ~145 MB quantised)
 *
 * Run this once at build/deploy time. After that the app needs no network for
 * transcription or embeddings and no audio leaves the machine.
 */
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);

const MODELS_DIR = process.env.MODELS_DIR || path.join(process.cwd(), ".models");
fs.mkdirSync(MODELS_DIR, { recursive: true });

const WHISPER_MODELS = {
  "tiny.en": "Xenova/whisper-tiny.en",
  tiny: "Xenova/whisper-tiny",
  "base.en": "Xenova/whisper-base.en",
  base: "Xenova/whisper-base",
};

const arg = (process.argv[2] || "tiny.en").toLowerCase();
const whisper = WHISPER_MODELS[arg] || WHISPER_MODELS["tiny.en"];
const embedder = process.env.LOCAL_EMBEDDING_MODEL || "Xenova/all-MiniLM-L6-v2";

const { pipeline, env } = require("@xenova/transformers");
env.cacheDir = MODELS_DIR;
env.allowRemoteModels = true;
env.allowLocalModels = true;

const t0 = Date.now();
console.log(`models dir: ${MODELS_DIR}`);

process.env.TRANSCRIPTION_PROVIDER = "local";

const asr = await pipeline("automatic-speech-recognition", whisper, { quantized: true });
console.log(`✓ speech-to-text ready  ${whisper}  (${((Date.now() - t0) / 1000).toFixed(1)}s)`);

const t1 = Date.now();
const emb = await pipeline("feature-extraction", embedder, { quantized: true });
const out = await emb("warmup", { pooling: "mean", normalize: true });
console.log(`✓ embeddings ready      ${embedder}  (${out.data.length}d, ${((Date.now() - t1) / 1000).toFixed(1)}s)`);

function dirSize(dir) {
  let total = 0;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, entry.name);
    total += entry.isDirectory() ? dirSize(p) : fs.statSync(p).size;
  }
  return total;
}

console.log(`total on disk: ${(dirSize(MODELS_DIR) / 1024 / 1024).toFixed(0)} MB`);
console.log("Done. Set MODELS_DIR to this path in production so containers share the cache.");
