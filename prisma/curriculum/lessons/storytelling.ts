import type { Module } from "./types";

/** Documentary storytelling — structure, interviews, and the ethics of editing a real person. */
export const storytelling: Module[] = [
  {
    title: "Structure",
    lessons: [
      {
        title: "Finding the story in the footage, not the brief",
        type: "READING",
        readingMinutes: 13,
        summary:
          "Documentary structure is discovered in the material. This lesson covers logging for story rather than for content, the three things every documentary scene must establish, and how to build a spine you can defend.",
        objectives: [
          "Log footage for change and conflict rather than topic",
          "Build a story spine that survives losing your best scene",
          "Test whether a sequence has a turn",
        ],
        keyTerms: [
          { term: "Spine", definition: "The single question the film answers, that every scene serves." },
          { term: "Turn", definition: "The moment where the situation changes direction or meaning." },
          { term: "Scene", definition: "A unit with a place, a want, and a change." },
          { term: "B-roll", definition: "Supplementary footage that illustrates or contradicts the spoken track." },
        ],
        body: `## Log for change, not for topic

Most beginners log by subject: "interview — childhood", "interview — the factory". That produces a transcript index, not a film.

The useful log records when something *changes*:

- Someone changes their mind.
- A plan fails or succeeds.
- A relationship shifts.
- A fact turns out to be wrong.

Write these on cards, one change per card, with the timecode. A film built from change-cards has a shape. A film built from topic-cards has chapters.

## The spine

Before you assemble anything, finish this sentence: *This film is about whether ______.*

If you cannot, you have footage but not a story — and no amount of editing will supply the missing question. And once you have the spine, test it: if you remove your favourite scene and the answer to that question is unchanged, that scene is decoration.

## Three things a documentary scene must establish

1. **Where we are** — a place, established once, cheaply.
2. **What someone wants** — a concrete want in this moment, not an abstract need.
3. **What changes** — a measurable difference between the start and end of the scene.

A scene missing the third is an illustration. Those have their place in a montage, but not in the spine.

## The turn

Play your sequence. Ask: at what timecode does the meaning change? If there isn't one, the sequence is flat and no score will fix it.

A turn can be tiny: a person finally answers a question they had been avoiding; someone stops defending a decision; a fact arrives that recontextualises everything before it. Find it, and edit toward it — cut everything that delays it.

## Structure that survives production problems

The structure to avoid is one that depends on a single perfect moment. Build from *behaviour* and *change*, of which you will have many, rather than from the one line you hope will land.

### The test before you lock

- Read the spine sentence aloud. Does every scene serve it?
- Name the turn. Give its timecode.
- Remove your favourite scene. Does the film still answer the question? If yes, cut it.`,
        workedExample: {
          title: "Building a spine from twenty hours of footage",
          steps: [
            "Log every change on a card with a timecode; ignore topics.",
            "Group cards into candidate scenes: place, want, change.",
            "Draft the spine sentence from the strongest change cluster.",
            "Cut towards the strongest turn, not towards the best quotes.",
            "Test by removing your favourite scene; if the question is still answered, leave it out.",
          ],
          result: "A rough cut that answers one question in a straight line, built from the material rather than from the brief.",
        },
        commonMistakes: [
          {
            mistake: "Logging by topic",
            why: "It produces chapter headings, not story beats.",
            fix: "Log changes with timecodes.",
          },
          {
            mistake: "Building around one perfect line",
            why: "Losing that line removes the film's reason to exist.",
            fix: "Build on behaviour and change you have in quantity.",
          },
          {
            mistake: "Including every good scene",
            why: "Good scenes that do not serve the spine dilute it.",
            fix: "Cut anything that does not change the answer.",
          },
        ],
        resources: [
          {
            title: "Sheila Curran Bernard — Documentary Storytelling",
            kind: "BOOK",
            citation: "Bernard, S.C. (2010). Documentary Storytelling, 3rd ed. Focal Press.",
            note: "Structure and story development from a working producer.",
          },
          {
            title: "Michael Rabiger — Directing the Documentary",
            kind: "BOOK",
            citation: "Rabiger, M. (2014). Directing the Documentary, 6th ed. Focal Press.",
            note: "The chapters on story shape and the rough cut are especially concrete.",
          },
        ],
        quiz: {
          title: "Documentary structure",
          passMark: 70,
          questions: [
            {
              prompt: "How should footage be logged for documentary story?",
              kind: "SINGLE",
              options: [
                { key: "a", label: "By topic", why: "That yields chapters, not beats." },
                { key: "b", label: "By moments where something changes", correct: true, why: "Change is what builds a shape." },
                { key: "c", label: "Chronologically", why: "Sometimes useful, but not the story principle." },
                { key: "d", label: "By camera angle", why: "Technical, not narrative." },
              ],
              explanation: "Change-cards with timecodes produce a film with a spine.",
            },
            {
              prompt: "Select every element a documentary scene must establish.",
              kind: "MULTI",
              options: [
                { key: "a", label: "Where we are", correct: true, why: "Place grounds the scene." },
                { key: "b", label: "What someone wants in this moment", correct: true, why: "A concrete want gives the scene tension." },
                { key: "c", label: "What changes between start and end", correct: true, why: "Without change it is an illustration." },
                { key: "d", label: "The budget", why: "Not a narrative element." },
              ],
              explanation: "Place, want, change — the minimum viable scene.",
            },
            {
              prompt: "complete this: 'This film is about whether ______.'",
              kind: "SHORT",
              answerKey: ["question", "spine", "answer", "changes", "she"],
              explanation: "The spine is a question the film answers; filling the blank is the structural test.",
            },
          ],
        },
        task: {
          title: "Write and test a spine",
          brief:
            "Take a body of footage you have (or one scene you can shoot). Log changes only, then write the spine sentence and name the turn with a timecode. Then remove your favourite moment and check the film still answers.",
          deliverable: "The change log, the spine sentence, the turn timecode, and what survived removing the favourite.",
          effortMins: 55,
          rubric: [
            { criterion: "Log records change, not topic", weight: 35, levels: ["changes only", "mixed", "topics"] },
            { criterion: "Spine is a single answerable question", weight: 35, levels: ["clear", "vague", "missing"] },
            { criterion: "Turn identified with timecode", weight: 30, levels: ["named and timed", "named", "absent"] },
          ],
        },
      },
    ],
  },
  {
    title: "The Interview",
    lessons: [
      {
        title: "Questions that produce scenes",
        type: "READING",
        readingMinutes: 12,
        summary:
          "The question determines the answer. This lesson covers the difference between questions that produce explanations and questions that produce behaviour, and how to interview someone without extracting a performance.",
        objectives: [
          "Replace explanatory questions with experience questions",
          "Handle a subject who gives polished answers",
          "Interview ethically: consent, power and the edit",
        ],
        keyTerms: [
          { term: "Open question", definition: "A question that cannot be answered with yes, no or a statistic." },
          { term: "Experience question", definition: "A question about a specific moment rather than a general practice." },
          { term: "Informed consent", definition: "Agreement given with understanding of how the material will be used." },
          { term: "Reconstruction", definition: "Re-enacting an event; must be labelled if presented as film." },
        ],
        body: `## Explanations vs experience

- **Explanatory:** "Why is the factory important to you?" → produces a summary.
- **Experiential:** "Tell me about the last day you walked out of it." → produces a scene.

The explanatory question asks a person to analyse themselves, which most people do badly and politely. The experiential question asks for a moment, which is what you can cut.

Three patterns that reliably produce usable material:

1. **Specific moment** — "the last time", "the first time", "that day".
2. **Sensory** — "what did it smell like", "what could you hear".
3. **Contradiction** — "what do people misunderstand about it". This one is unusual because it asks for an opinion the subject has rarely been invited to state.

## The polished subject

Executives, academics and anyone media-trained will answer in paragraphs beginning "Well, I think the key thing is…". Three ways through:

- Ask for the specific instance behind the statement: "Can you give me the day that showed you that?"
- Ask about failure: "When did it not work?"
- Stop asking and let the room be quiet. Most people cannot sustain a press release through ten seconds of silence.

## Consent and power

The interview is not an equal exchange. You have a camera and the edit; the subject has their life. Minimum practice:

- Explain where the film will go before recording.
- Ask again if the story changes materially, especially if it moves in a direction they did not anticipate.
- Do not record someone you have not told you are recording.
- Tell them what the edit does to their words. Being cut mid-sentence is normal; being cut to mean the opposite is not.

## What to do with a lie

If a subject tells you something you know to be false, record it — and then get the evidence. The film's job is not to be a prosecutor, but it also cannot repeat a falsehood as fact. Show both, and let the audience see the contradiction. Structure, not narration, is how documentaries argue.`,
        workedExample: {
          title: "Turning a press release into a scene",
          steps: [
            "Record the polished answer without interrupting; let it finish.",
            "Ask for the specific day behind it.",
            "Stay silent for ten seconds after the first answer arrives.",
            "Ask the contradiction question: 'what do people usually get wrong about this?'",
            "Log the two moments where the tone changed — those are the usable ones.",
          ],
          result: "A transcript with two genuine scenes in it, where before there were only statements.",
        },
        commonMistakes: [
          {
            mistake: "Asking 'why' questions",
            why: "They invite self-analysis and produce summaries.",
            fix: "Ask for a specific moment instead.",
          },
          {
            mistake: "Filling silence with another question",
            why: "The best answer usually follows the pause.",
            fix: "Wait ten seconds after a hard answer.",
          },
          {
            mistake: "Not re-confirming consent after the story changes",
            why: "The subject agreed to a different film than the one being made.",
            fix: "Ask again when direction changes materially.",
          },
        ],
        resources: [
          {
            title: "Michael Rabiger — Directing the Documentary",
            kind: "BOOK",
            citation: "Rabiger, M. (2014). Directing the Documentary, 6th ed. Focal Press.",
            note: "Interview technique chapters, including silence and open questions.",
          },
          {
            title: "International Documentary Association — ethics resources",
            kind: "REFERENCE",
            citation: "IDA, ethics and consent guidance for documentary production.",
            note: "Discussion of informed consent in real productions.",
          },
        ],
        quiz: {
          title: "Interviewing",
          passMark: 70,
          questions: [
            {
              prompt: "Which question is most likely to produce a usable scene?",
              kind: "SINGLE",
              options: [
                { key: "a", label: "Why is this important to you?", why: "Invites analysis, produces a summary." },
                { key: "b", label: "What do you remember from the day it closed?", correct: true, why: "A specific moment produces concrete detail." },
                { key: "c", label: "How would you summarise your work?", why: "Produces a press release." },
                { key: "d", label: "What are your key achievements?", why: "Produces a CV." },
              ],
              explanation: "Specific moments give you scenes; general questions give you statements.",
            },
            {
              prompt: "Select every interview practice that respects the subject's power.",
              kind: "MULTI",
              options: [
                { key: "a", label: "Explaining where the film will be shown before recording", correct: true, why: "Consent must be informed." },
                { key: "b", label: "Re-confirming if the story changes direction", correct: true, why: "They agreed to a different film." },
                { key: "c", label: "Disclosing that recording is happening", correct: true, why: "Covert recording is a different ethical act." },
                { key: "d", label: "Promising final approval of the edit", why: "Often impractical; honesty about that is better than a promise." },
              ],
              explanation: "Informed consent, disclosure and honesty about the edit.",
            },
          ],
        },
        task: {
          title: "One interview, three question types",
          brief:
            "Record a five-minute interview with someone about their work. Ask one explanatory question, one experiential question, and one contradiction question. Log which produced the most usable material.",
          deliverable: "The three questions, timecoded notes on the answers, and a short verdict on which pattern worked.",
          effortMins: 45,
          rubric: [
            { criterion: "All three question types asked", weight: 30, levels: ["three", "two", "one"] },
            { criterion: "Experiential answer contains concrete detail", weight: 45, levels: ["specific moment", "partial", "abstract"] },
            { criterion: "Consent explained before recording", weight: 25, levels: ["explained", "unclear", "not done"] },
          ],
        },
      },
    ],
  },
];
