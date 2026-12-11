# Digital Human — integrated experience

`/digital-human` is an authenticated-chat interface with a guide, a lesson tutor and a fictional twin-preference mode. Its original 3D character is built with Three.js procedural geometry, with blinking, gentle idle motion and mouth movement during browser speech. A realistic AI-generated still portrait is also available. The 3D character is stylised, not photorealistic. The mouth movement is a simple speech-active animation, **not phoneme-accurate lip-sync**. Reduced-motion browser settings suppress idle and mouth motion. WebGL failure falls back to the static portrait.

## What works

- `Your guide` and `My digital twin` call `/api/v1/ai/chat` with a session. Model and mock state are visible; high-impact decisions still need a human. The chat endpoint stores requests and replies in tenant-scoped `AiTask` records and can send them to the configured model provider.
- `Learning companion` lists published lessons the learner is enrolled in or that are marked free, within the current tenant context. `/api/v1/digital-human/tutor` rechecks access on every request, reads the selected lesson, and cites its original URL. The mock mode is extractive: it shows a matched passage, not a generated answer. A live provider is instructed to use lesson content, but model grounding is not guaranteed and needs independent evaluation.
- Browser speech synthesis is opt-in. Browser speech recognition depends on browser support and permission and may send audio to a browser-controlled service. The speech recognizer requests English. No microphone audio is sent by application code itself. Users can always type.
- Twin preferences stay in React page memory; only after explicit opt-in are they sent with twin-mode requests. Requests are logged on the server and may be sent to a configured model provider. Clearing local preferences does not delete server records. The twin is fictional: no photo or voice cloning.
- The application does not create a real person's likeness, voice, memories or identity. Use with children, deployment security, data deletion, retention and moderation require further work before production.

## Configuration

The database requires migrations and a non-superuser runtime role with row-level security as described in `DATABASE_AND_RLS.md`. `AI_PROVIDER=mock` gives labelled mock responses; `AI_PROVIDER=openai` and `OPENAI_API_KEY` enables the existing provider adapter. No API key is included. Set `NEXTAUTH_URL` to the actual public application origin and provide a strong `NEXTAUTH_SECRET` in deployment. Never use the synthetic demo credentials in production.

## Verification and outstanding work

This feature includes 3D animation, real tenant-scoped lesson selection and a source-citing tutor, but is not a complete production-grade human twin. Phoneme-based lip sync, richer rig/model, accurate 3D likeness, multilingual speech testing, persistent consent management, a server deletion workflow, rate limiting, live-provider testing, security/accessibility audits and integration evaluation are not complete. Treat lesson text as untrusted: even with instructions, an LLM can follow malicious content or hallucinate; the extractive fallback makes fewer claims but isn't a substitute for an educator.

## Design references

- https://threejs.org/docs/ — Three.js scene, renderer and animation fundamentals.
- https://www.w3.org/TR/WCAG22/ — text alternatives and keyboard accessibility.
- https://techehlacom.org/designing-real-time-ai-avatars-that-people-can-trust/ — disclosure, human handoff, consent and limits.

## Conversational update inspired by the Emma reference

- The last six visible messages (up to 1,000 characters each) are included in subsequent requests as context. The guide endpoint records that context with the request. Lesson tutor context is sent to the model provider if configured; do not enter sensitive data. Mock replies are templates/extracts and do not demonstrate meaningful memory.
- An interruption control cancels the local request or speech output. Cancellation cannot guarantee server-side processing or logging stopped. Microphone input is push-to-dictate, not always-on or full duplex; users review and send the transcript. Browser support varies. The English, French and Kinyarwanda selection requests a browser voice/language but does not guarantee recognition or pronunciation quality.
- The procedural 3D character tilts when listening and changes mouth opening during spoken output. Browser word-boundary events inform the coarse animation; the browser may not emit these events. It is not viseme/phoneme-accurate lip-sync and is not a realistic full-duplex talking video.
- Inspiration: https://www.youtube.com/watch?v=DihUQZNIPfU and https://www.nuancelabs.ai/research/meet-emma-the-first-nuplex-persona . We do not reproduce Emma's face or voice. No measured comparison with Emma is available; do not claim parity or superiority.
- Web research and external citations are not implemented in the guide; it explicitly says it cannot browse. The model can brainstorm but its unsourced claims must be verified separately.
