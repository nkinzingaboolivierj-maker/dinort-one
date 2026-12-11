# AI policy, as code

Four rules, each with a test in `verify-asteacher.mjs`.

1. **Citation or nothing.** Every claim in a grounded answer carries a `sourceId` that exists in the
   corpus. `hasUncitedClaims()` blocks anything else before display.
2. **No grounding, no answer.** A question the corpus does not cover returns `NO_GROUNDED_ANSWER`
   with `answer: null`. The assistant does not improvise.
3. **The AI never decides.** `suggestGrade()` returns `notFinal: true`. `recordFinalGrade()` requires
   a `LECTURER` or `ASSESSOR` user, a numeric score and a reason. The AI cannot be the author of a
   grade, a competency decision or a certificate; questions that ask for one are refused by pattern,
   with a plain-language explanation.
4. **Offline is not AI.** See `OFFLINE_SYNC.md`.

## Provenance of teaching material

AI-drafted material is created with `status: "AI_DRAFT"` and `aiGenerated: true`. It reaches
`PUBLISHED` only through `PENDING_APPROVAL → APPROVED → PUBLISHED`, and the flag survives every
transition, so a reader can always tell that a model helped.

## Data

No student text leaves the device in this demo, because there is no network call at all. A real
deployment must decide retention and must not train on learner work without a lawful basis; that is a
policy decision for the institution, not a checkbox in the code.
