/**
 * Communication.
 *
 * Not "soft skills". Every lesson here is a technique that can be practised,
 * recorded, scored and improved: structure, brevity, listening under pressure,
 * and writing that a busy reader will act on.
 */

import type { Course } from "../index";

export const COMMUNICATION: Course = {
  slug: "world-communication",
  title: "Communication That Lands: Speak, Write, Listen",
  description:
    "Structure that survives a busy reader, writing that produces action, and listening that finds the real problem — practised on real messages rather than described in the abstract.",
  skill: "Communication",
  level: "BEGINNER",
  hours: 6,
  modules: [
    {
      title: "Say it so it can be acted on",
      lessons: [
        {
          title: "Lead with the point: structure that survives a busy reader",
          type: "READING",
          readingMinutes: 11,
          summary:
            "Most writing fails not because it is wrong but because the reader never finds the point. Inverted structure — conclusion first, then reasons, then detail — is the single change that makes writing usable at work.",
          objectives: [
            "Reorder a rambling message into conclusion-first structure",
            "Write a one-sentence summary a reader can act on without reading further",
            "Explain why context-first ordering loses readers under time pressure",
          ],
          keyTerms: [
            { term: "Bottom line up front (BLUF)", definition: "State the conclusion or request in the first sentence." },
            { term: "Inverted pyramid", definition: "Most important first, supporting detail after, background last." },
            { term: "So-what test", definition: "Does each paragraph tell the reader what to do or know? If not, cut it." },
            { term: "Ask", definition: "The specific action you want, with an owner and a date." },
          ],
          workedExample: {
            title: "Rewriting a message nobody will act on",
            steps: [
              "Original: 'Hi, as you know we've been working on the supplier issue and there have been some delays, and we spoke last week about the delivery, and the team has been looking into it, and we think there may be a problem with the order for next month…'",
              "The reader stops at line two: no ask, no decision, no date.",
              "Rewrite: 'Decision needed by Friday: we should switch the March order to Supplier B. Supplier A has moved delivery to 14 April, which misses our launch.'",
              "Then: two reasons with figures, then the alternatives considered, then background.",
            ],
            result: "First sentence = decision needed, deadline, recommendation. Everything after it is support for a reader who is already oriented.",
          },
          commonMistakes: [
            {
              mistake: "Building up to the point for politeness",
              why: "It reads as courtesy to the writer and as a delay to the reader; under time pressure the message is skipped.",
              fix: "Open with the point, then use tone and hedging inside the detail where they belong.",
            },
            {
              mistake: "Writing 'let me know' as the ask",
              why: "It leaves the reader to invent the action, the owner and the deadline.",
              fix: "Name the action, the person and the date: 'Can you confirm by Thursday?'",
            },
          ],
          body: `## The reader is not reading carefully

Assume your reader is on a phone, between two meetings, and will give you fifteen seconds. That is not an insult; it is the condition you are writing in. Good professional writing is built for that condition.

### The shape that works

1. **Conclusion or request** — first sentence. What do you want, or what do they need to know?
2. **Why** — two or three reasons, each with a number or a fact.
3. **What happens next** — the action, the owner, the date.
4. **Background** — only for readers who need it, at the end, where it can be skipped.

This is the **inverted pyramid** from journalism, and it exists because readers leave at different points. A well-built message can be abandoned after the first sentence and still have worked.

### Three tests to run before sending

**The one-sentence test.** Can you write the whole message in one sentence? If you cannot, you do not yet know what you are saying. Write that sentence first, then build.

**The so-what test.** For every paragraph ask: what does the reader do differently after reading this? If nothing, delete it. Most drafts shrink by 40% and get clearer.

**The stranger test.** Would someone who was not in the meeting understand the ask? Names, dates and specifics survive; "the thing we discussed" does not.

### Length is a choice about respect

A 300-word message that could be 90 words costs the reader 3 minutes and their attention for the rest of your message. Brevity is not bluntness — you can be warm and short in the same message: *"Thanks for chasing this. Short answer: no, we can't ship in March. Here's why, and here's what I'd do instead."*

### When to use which channel

| Goal | Channel | Why |
|---|---|---|
| Decision needed | Short message with a clear ask | Needs a reply, not a document |
| Record of what was agreed | Written summary, same day | Memory is not a record |
| Disagreement | Call, then write the summary | Tone does not travel in text |
| Complex reasoning | Document with headings | Readers need to skim and return |

> Practical rule: **if it needs a decision, it needs a deadline.** "By Thursday" turns a message into a task.
`,
          resources: [
            { title: "Purdue OWL — professional and technical writing", kind: "REFERENCE", href: "https://owl.purdue.edu/owl/subject_specific_writing/professional_technical_writing/index.html", citation: "Purdue Online Writing Lab, Professional and Technical Writing.", free: true },
            { title: "Minto — The Pyramid Principle", kind: "BOOK", citation: "Minto B., The Pyramid Principle: Logic in Writing and Thinking, 3rd ed., Pearson, 2008.", free: false },
          ],
          quiz: {
            title: "Structure",
            passMark: 70,
            questions: [
              {
                prompt: "What belongs in the first sentence of a professional message?",
                kind: "SINGLE",
                options: [
                  { key: "a", label: "Background so the reader has context", why: "Context first loses readers who leave early." },
                  { key: "b", label: "The conclusion or the specific request", correct: true, why: "BLUF: the reader is oriented immediately and can act." },
                  { key: "c", label: "A polite apology for writing", why: "It spends the reader's scarcest attention on nothing." },
                  { key: "d", label: "All the relevant history", why: "History belongs at the end, if anywhere." },
                ],
                explanation: "Conclusion first, support after.",
              },
              {
                prompt: "Which ask is actionable?",
                kind: "SINGLE",
                options: [
                  { key: "a", label: "Let me know your thoughts", why: "No action, owner or deadline." },
                  { key: "b", label: "Can you approve the March order by Thursday?", correct: true, why: "Names the action, the person and the date." },
                  { key: "c", label: "We should probably talk", why: "No purpose stated." },
                  { key: "d", label: "Any update?", why: "Vague and puts the work on the reader." },
                ],
                explanation: "Action + owner + date is what makes a request real.",
              },
              {
                prompt: "A paragraph passes the 'so-what' test when:",
                kind: "SINGLE",
                options: [
                  { key: "a", label: "It is grammatically correct", why: "Correctness is necessary, not sufficient." },
                  { key: "b", label: "It changes what the reader knows or does", correct: true, why: "If nothing changes, the paragraph is cost without benefit." },
                  { key: "c", label: "It is longer than three lines", why: "Length is not a virtue." },
                  { key: "d", label: "It includes a figure", why: "Figures help but are not the test." },
                ],
                explanation: "Every paragraph must earn its space by changing something.",
              },
            ],
          },
          task: {
            title: "Rewrite five real messages you sent",
            brief:
              "Find five messages you actually sent in the last month that got ignored or needed a follow-up. Rewrite each conclusion-first with an explicit ask and a date. For each, note the original length and the new length, and whether the ask was previously present at all.",
            deliverable: "Five before/after pairs with word counts and a one-line note on what changed.",
            effortMins: 40,
            rubric: [
              { criterion: "Point in the first sentence in all five", weight: 40, levels: ["Two or fewer", "Three", "Four", "All five"] },
              { criterion: "Explicit ask with owner and date", weight: 35, levels: ["Missing", "Some", "Most", "All, and specific"] },
              { criterion: "Length reduced without losing information", weight: 25, levels: ["Longer", "Same", "Shorter", "Shorter with word counts shown"] },
            ],
          },
        },
        {
          title: "Listening for the problem underneath the question",
          type: "READING",
          readingMinutes: 12,
          summary:
            "People rarely state their problem accurately the first time. The technique is not empathy theatre — it is a specific loop of paraphrase, question and confirm that finds the real constraint before anyone starts solving.",
          objectives: [
            "Use paraphrase to confirm understanding before responding",
            "Distinguish a stated request from the underlying need",
            "Ask open questions that reveal constraints rather than yes/no answers",
          ],
          keyTerms: [
            { term: "Paraphrase", definition: "Restating the other person's meaning in your own words for confirmation." },
            { term: "Stated request", definition: "What the person asked for." },
            { term: "Underlying need", definition: "What the request is meant to achieve; often achievable another way." },
            { term: "Constraint", definition: "The limit — time, money, authority, skill — that shapes the real answer." },
          ],
          workedExample: {
            title: "The client who asked for a website",
            steps: [
              "Stated request: 'I need a new website.' A junior supplier quotes a full rebuild.",
              "Paraphrase and probe: 'So the goal is that customers can find your prices and call you?'",
              "Underlying need: phone enquiries from people who cannot find opening hours.",
              "Constraint found: the existing site is fine but the listing on a maps app shows wrong hours.",
              "Solution: fix the listing and add a price page. A tenth of the cost, and it addresses the actual need.",
            ],
            result: "The stated request was a solution someone had already chosen. The need was smaller and cheaper to meet.",
          },
          commonMistakes: [
            {
              mistake: "Answering the first question asked",
              why: "It treats a guess as a specification, and produces work that gets rejected.",
              fix: "Paraphrase first, then ask one question about purpose before answering.",
            },
            {
              mistake: "Asking 'does that make sense?'",
              why: "People say yes to avoid embarrassment, so you learn nothing.",
              fix: "Ask them to restate the plan in their own words, or ask 'what would make this fail?'",
            },
          ],
          body: `## Most misunderstandings are never discovered

Two people leave a meeting believing they agreed. The gap was not dishonesty; nobody checked. Listening well is mostly the discipline of **checking on purpose**.

### The loop

1. **Let them finish.** Not to be polite — because a solution offered at second five stops the disclosure at second six.
2. **Paraphrase.** "So the problem is X, and it's costing you Y, and the deadline is Z. Have I got that right?"
3. **Ask one purpose question.** "What happens if this isn't fixed by then?" This is where the real priority appears.
4. **Ask one constraint question.** "What have you already tried?" and "What can't change?" Constraints define the solution space and are the most commonly unasked thing in the room.
5. **Confirm and write it down.** A two-line summary sent after the conversation has caught more errors than any amount of careful listening.

### Open questions beat closed ones

"Can you send the file?" gives yes or no. "What do you need in order to send the file?" gives you the reason it has not happened — permissions, a missing detail, or a person you had not considered.

Useful openers that work in almost any setting: *What would good look like? What's the constraint? What have you tried? Who else is affected?*

### Silence is a tool

After someone answers, wait three seconds before speaking. Most people fill the gap with the thing they were hesitating about — the doubt, the budget problem, the fact that the person who owns the decision has not agreed. The first answer is rehearsed; the second is often true.

### Listening does not mean agreeing

You can paraphrase an objection and then disagree with it, and the disagreement lands far better because the person first felt understood. **"If I understand you, you're saying the deadline is impossible without a third driver. I think we can still hit it, and here's how"** is a sentence that can end a conflict rather than start one.

> Test of whether you listened: can you state the other person's position well enough that they would sign it?
`,
          resources: [
            { title: "Harvard Business Review — the power of listening", kind: "READING", citation: "HBR, articles on listening and inquiry in management practice.", free: false },
            { title: "Mind Tools — active listening", kind: "READING", href: "https://www.mindtools.com/az2yq3h/active-listening", citation: "Mind Tools, Active Listening technique guide.", free: true },
          ],
          quiz: {
            title: "Listening",
            passMark: 70,
            questions: [
              {
                prompt: "A client asks for a full website rebuild. What is the first useful move?",
                kind: "SINGLE",
                options: [
                  { key: "a", label: "Quote the rebuild", why: "It prices a solution nobody has checked against the need." },
                  { key: "b", label: "Paraphrase the goal and ask what the site must achieve", correct: true, why: "It separates the stated request from the underlying need." },
                  { key: "c", label: "Explain why rebuilds are expensive", why: "It answers a question not yet understood." },
                  { key: "d", label: "Ask for a written brief", why: "Useful later, but it does not resolve the ambiguity now." },
                ],
                explanation: "Find the need before pricing the solution.",
              },
              {
                prompt: "Which question reveals a constraint?",
                kind: "SINGLE",
                options: [
                  { key: "a", label: "Do you agree?", why: "Invites a yes to end the conversation." },
                  { key: "b", label: "What can't change?", correct: true, why: "It names the boundary the solution must fit inside." },
                  { key: "c", label: "Does that make sense?", why: "People say yes to avoid embarrassment." },
                  { key: "d", label: "Is now a good time?", why: "Scheduling, not substance." },
                ],
                explanation: "Constraints define the solution space.",
              },
              {
                prompt: "Why pause for three seconds after an answer?",
                kind: "SINGLE",
                options: [
                  { key: "a", label: "To appear thoughtful", why: "Appearance is not the point." },
                  { key: "b", label: "People often add the doubt or caveat they hesitated to say first", correct: true, why: "The rehearsed answer comes first; the honest addition follows." },
                  { key: "c", label: "To let them finish a sentence", why: "That is a different, shorter pause." },
                  { key: "d", label: "To take notes", why: "Notes can be taken while listening." },
                ],
                explanation: "Silence invites the second, truer answer.",
              },
            ],
          },
          task: {
            title: "Record one real conversation and score it",
            brief:
              "With permission, in your next real conversation (work, family business, client), use the loop: let finish, paraphrase, one purpose question, one constraint question, confirmed summary in writing. Afterwards rate yourself 1–5 on each step and note the moment your understanding changed. No recording of another person without consent — notes are enough.",
            deliverable: "A short write-up: the paraphrase you used, the two questions, what changed in your understanding, and the written confirmation you sent.",
            effortMins: 35,
            rubric: [
              { criterion: "All five steps attempted", weight: 40, levels: ["Two", "Three", "Four", "Five"] },
              { criterion: "Understanding visibly changed", weight: 35, levels: ["Nothing new", "Minor detail", "Real constraint found", "Constraint found and response changed because of it"] },
              { criterion: "Written confirmation sent", weight: 25, levels: ["Not sent", "Drafted", "Sent", "Sent and replied to"] },
            ],
          },
        },
      ],
    },
  ],
};
