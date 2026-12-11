/**
 * DINORT Academy — authored curriculum.
 *
 * Rule for this file: a lesson is not a heading. Every lesson carries a summary,
 * a markdown body with a worked example, objectives, key terms, the mistakes
 * people actually make, cited resources, a scored quiz, and a practice task with
 * a rubric. If a field would be filler, it is omitted rather than faked.
 *
 * Resources follow an honesty rule: `href` is only set when a stable canonical
 * URL is certain. Otherwise the citation string carries the reference and the UI
 * renders an unlinked citation rather than a broken link.
 */

import { EXTRA, NEW_COURSES } from "./lessons";
import { WORLD_COURSES } from "./world/courses";
import { MORE_WORLD_COURSES } from "./world/more";
import { markAuthored } from "./world/atlas";

export type QuizOption = { key: string; label: string; correct?: boolean; why?: string };
export type Question = {
  prompt: string;
  kind?: "SINGLE" | "MULTI" | "SHORT";
  options?: QuizOption[];
  answerKey?: string[];
  explanation: string;
};
export type Resource = {
  title: string;
  kind?: "READING" | "VIDEO" | "TOOL" | "DATASET" | "BOOK" | "REFERENCE";
  href?: string;
  citation?: string;
  note?: string;
  free?: boolean;
};
export type Task = {
  title: string;
  brief: string;
  deliverable: string;
  effortMins: number;
  rubric: { criterion: string; weight: number; levels: string[] }[];
};
export type Lesson = {
  title: string;
  type?: "VIDEO" | "READING" | "QUIZ" | "PROJECT";
  summary: string;
  body: string;
  objectives: string[];
  keyTerms?: { term: string; definition: string }[];
  workedExample?: { title: string; steps: string[]; result: string };
  commonMistakes?: { mistake: string; why: string; fix: string }[];
  readingMinutes?: number;
  resources?: Resource[];
  quiz?: { title: string; passMark?: number; questions: Question[] };
  task?: Task;
};
export type Module = { title: string; lessons: Lesson[] };
export type Course = {
  slug: string;
  title: string;
  description: string;
  skill: string;
  level: "BEGINNER" | "INTERMEDIATE" | "ADVANCED";
  hours: number;
  modules: Module[];
};

const BASE: Course[] = [
  // ═══════════════════════════════════════════════════════════════════════
  {
    slug: "video-editing-fundamentals",
    title: "Video Editing Fundamentals",
    description:
      "Timeline craft, pacing, transitions and delivery — taught through worked cuts, then proven on a real mission.",
    skill: "Video Editing",
    level: "BEGINNER",
    hours: 9,
    modules: [
      {
        title: "Timeline & Organisation",
        lessons: [
          {
            title: "How a professional timeline is actually built",
            type: "READING",
            readingMinutes: 11,
            summary:
              "Organisation is not tidiness — it is speed. A well-built timeline lets you make the tenth revision in minutes instead of hours, which is the difference between a director trusting you with the cut and not.",
            objectives: [
              "Structure a project into bins before the first clip touches the timeline",
              "Explain why an assembly cut and a rough cut are different objects",
              "Name the six tracks a documentary timeline typically needs and what each holds",
            ],
            body: `## Why organisation is a craft skill

Every editor eventually learns this the hard way: the cost of a badly organised project is not paid at the start, it is paid at revision seven, at 2am, when the director says *"can we try the other take of that line?"* and you cannot find it.

Professional editors optimise for **revision speed**, not for how the timeline looks. That single reframe changes how you name files, order bins, and lay out tracks.

### The three cuts

They are not the same object, and conflating them is the most common beginner mistake.

| Cut | What it is | Who sees it |
|---|---|---|
| **Assembly** | Every usable take, in script order, no trimming. Long. | Nobody but you |
| **Rough cut** | Selected takes, trimmed for story and pacing. Rough sound. | Director / producer |
| **Fine cut** | Locked picture, graded, mixed, titled. | Client, audience |

The assembly cut exists so you never search for a shot twice. Do not delete it — move it to a bin called \`_assembly\` and treat it as your quarry.

### The six-track layout

A documentary timeline that survives review usually has:

1. **V1 — primary picture.** The story spine. Never put B-roll here.
2. **V2 — B-roll and overlays.** Everything that decorates V1.
3. **V3 — titles and graphics.** Kept separate so one toggle removes all text.
4. **A1 — dialogue.** Interview audio, always the reference.
5. **A2 — music.** Scored, ducked against dialogue.
6. **A3 — ambience and foley.** Room tone, footsteps, river beds.

Keeping audio and picture in parallel, aligned columns means you can mute or solo an entire layer in one keystroke.

### Naming, because search is how you find things

\`\`\`
2024-06-12_scene04_interview_amina_take02_ok.mov
│          │       │            │      │      │   │
│          │       │            │      │      │   └─ status (ok / ng / raw)
│          │       │            │      │      └───── take number
│          │       │            │      └──────────── subject
│          │       │            └─────────────────── scene type
│          │       └──────────────────────────────── scene number
│          └──────────────────────────────────────── shoot date
└─────────────────────────────────────────────────── always ISO, always sorts
\`\`\`

ISO dates sort correctly in any file browser, which means your media bin is chronological without you touching it.`,
            keyTerms: [
              { term: "Assembly cut", definition: "Every usable take in script order, untrimmed. A quarry, not a deliverable." },
              { term: "Rough cut", definition: "Selected and trimmed takes with approximately correct pacing. Shown for feedback." },
              { term: "Room tone", definition: "Silence recorded on location, used to fill gaps in dialogue so the audio bed never drops to true silence." },
            ],
            workedExample: {
              title: "Building the spine of a 30-second documentary sequence",
              steps: [
                "Drop the A-roll interview in script order onto V1. Do not trim yet — this is the assembly.",
                "Play it back at 1× and mark (M) every moment where the speaker changes thought. Those marks are your potential cut points.",
                "Move to the rough cut stage: for each mark, ask 'does the sequence still make sense without these three seconds?' Delete when it does.",
                "Drag the B-roll that illustrates each surviving line onto V2, but only where the A-roll holds a single face for more than four seconds.",
                "Drop one music bed on A2 at −18 LUFS under dialogue, and add room tone from the same scene on A3 wherever the cut lands inside a sentence.",
              ],
              result:
                "An eight-cut, thirty-second spine that reads as one continuous thought. The assembly stays in a bin, so if the director asks for the deleted line on Tuesday, it is one drag away.",
            },
            commonMistakes: [
              {
                mistake: "Trimming while you assemble.",
                why: "You make editorial decisions before you have seen the material, which means you re-litigate them later with less patience.",
                fix: "Assemble everything first, then cut in a single focused pass.",
              },
              {
                mistake: "Putting B-roll on V1.",
                why: "When the story changes — and it always changes — you cannot lift the B-roll without destroying the spine.",
                fix: "Spine on V1, decoration on V2. Always.",
              },
              {
                mistake: "Importing camera audio and mixer audio as separate clips without syncing.",
                why: "Dual-system sound drifts, and a 6-frame drift is audible as a lisp.",
                fix: "Sync by waveform or timecode at ingest, then group and lock the pair.",
              },
            ],
            resources: [
              {
                title: "Avid Media Composer — editing basics (official user guide)",
                kind: "READING",
                citation: "Avid Technology. Media Composer User Guide, 'Basic Editing' chapter.",
                note: "The terminology in this lesson (assembly, rough cut, spine) is Avid-native and used industry-wide.",
                free: true,
              },
              {
                title: "DaVinci Resolve — free certified training",
                kind: "TOOL",
                href: "https://www.blackmagicdesign.com/products/davinciresolve/training",
                note: "Blackmagic publishes free official lesson books; the Edit page covers everything in this module.",
                free: true,
              },
              {
                title: "Walter Murch — In the Blink of an Eye (2nd ed.)",
                kind: "BOOK",
                citation: "Murch, W. (2001). In the Blink of an Eye: A Perspective on Film Editing. Silman-James Press.",
                note: "Still the clearest short text on why cuts work. Chapters 1–3 cover this module.",
                free: false,
              },
            ],
            quiz: {
              title: "Timeline & organisation",
              passMark: 70,
              questions: [
                {
                  prompt: "What is the primary purpose of an assembly cut?",
                  options: [
                    { key: "a", label: "To show the director an early version of the story" },
                    { key: "b", label: "To make every usable take findable without searching again", correct: true, why: "The assembly is a quarry. Its value is retrieval speed, not narrative." },
                    { key: "c", label: "To lock picture before sound design" },
                    { key: "d", label: "To deliver to the client" },
                  ],
                  explanation:
                    "The assembly cut holds every usable take in order so you never have to go back to the source footage. It is deliberately long and unwatchable; its job is to be complete.",
                },
                {
                  prompt: "Which track should carry B-roll?",
                  options: [
                    { key: "a", label: "V1, interleaved with the A-roll" },
                    { key: "b", label: "V2, above the primary picture", correct: true, why: "Keeping the spine on V1 means decoration can be lifted without damaging the story." },
                    { key: "c", label: "A3" },
                    { key: "d", label: "Wherever it fits best" },
                  ],
                  explanation:
                    "V1 is the story spine. B-roll on V2 can be removed, replaced or reordered without touching the A-roll edits below it.",
                },
                {
                  prompt: "Why does the ISO date prefix in a filename matter?",
                  kind: "SHORT",
                  answerKey: ["sorts chronologically", "alphabetical sort", "sort", "chronological"],
                  explanation:
                    "ISO dates (YYYY-MM-DD) sort chronologically under plain alphabetical sorting, so the media bin is automatically in shoot order in any file browser or NLE.",
                },
                {
                  prompt: "Select every item that belongs on the audio tracks of a documentary timeline.",
                  kind: "MULTI",
                  options: [
                    { key: "a", label: "Dialogue", correct: true },
                    { key: "b", label: "Music bed", correct: true },
                    { key: "c", label: "Room tone", correct: true },
                    { key: "d", label: "Scene numbers", why: "Metadata, not audio." },
                  ],
                  explanation:
                    "Dialogue, music and ambience/room tone occupy separate audio layers so each can be soloed or ducked independently.",
                },
              ],
            },
            task: {
              title: "Assemble and rough-cut a 30-second sequence",
              brief:
                "Using three or more clips you have shot yourself (phone footage is fine), build an assembly cut of every usable take, then reduce it to a 30-second rough cut with at least four cuts. Keep the assembly in a separate bin.",
              deliverable:
                "A 30-second MP4 (H.264, 1080p) plus a screenshot of your timeline showing the named bins and layered tracks.",
              effortMins: 90,
              rubric: [
                { criterion: "Timeline structure (bins, layer discipline)", weight: 30, levels: ["No bins, single track", "Some organisation", "Named bins, V1/V2 separation", "Layered exactly as taught, revision-ready"] },
                { criterion: "Pacing — the cut holds a single thought", weight: 40, levels: ["Jarring or inert", "Uneven", "Mostly fluid", "Every cut motivated; nothing drags"] },
                { criterion: "Audio continuity", weight: 30, levels: ["Audible gaps at cuts", "Some level jumps", "Mostly continuous", "Room tone fills every in-sentence cut"] },
              ],
            },
          },
          {
            title: "Codecs, containers and why your export looks wrong",
            type: "READING",
            readingMinutes: 9,
            summary:
              "Most 'my export looks bad' problems are not export problems. They are a mismatch between frame rate, bitrate and the codec's internal colour handling — and all three are decided before you press export.",
            objectives: [
              "Distinguish a container from a codec",
              "Choose a bitrate that fits the delivery channel",
              "Diagnose the four most common export faults",
            ],
            body: `## Container ≠ codec

A **container** (\`.mp4\`, \`.mov\`, \`.mkv\`) is a box. A **codec** (H.264, ProRes, DNxHR) is what is inside. Confusing them is why people say "MP4 is bad quality" — MP4 is a box, and a box does not have quality.

| Container | Typical codecs | Where it goes |
|---|---|---|
| .mp4 | H.264, H.265 | Web, social, delivery |
| .mov | ProRes, DNxHR, H.264 | Editorial, archive, mastering |
| .mxf | DNxHR, XDCAM | Broadcast |

## Bitrate, in one table

For 1080p25, H.264, the useful ranges are:

| Use | Bitrate | Notes |
|---|---|---|
| Review link | 4–6 Mbps | Fast upload, visible banding in gradients |
| Web delivery | 10–16 Mbps | The default good answer |
| YouTube upload | **40–60 Mbps** | YouTube re-encodes; give it data to work with |
| Archive / master | ProRes 422 or DNxHR HQ | Intra-frame, no generation loss |

The counter-intuitive rule: **upload to platforms at a high bitrate.** YouTube re-encodes everything, so a 60 Mbps upload survives its encoder better than a 12 Mbps one.

## The four export faults

**1. Blocky motion.** Bitrate too low for the amount of movement. Fix: raise bitrate, not resolution.

**2. Colour shift (log footage looks washed out).** You exported without a colour transform. Fix: apply the camera's log→Rec.709 LUT *before* export, or export a graded master.

**3. Audio out of sync after export.** Frame-rate mismatch — 23.976 timeline exported as 24. Fix: match the timeline frame rate exactly; if source is 29.97, conform rather than "nearest".

**4. Stutter on pans.** Exporting at 30 fps from a 25 fps timeline duplicates frames unevenly. Fix: match project and export frame rate.

## The check that catches most of them

Before delivering anything, open the exported file — not the timeline — in a player and scrub the two most difficult moments: the fastest pan, and the darkest scene. If both survive, the export is sound.`,
            keyTerms: [
              { term: "Container", definition: "The file wrapper (.mp4, .mov). Holds video, audio and metadata streams." },
              { term: "Intra-frame codec", definition: "Every frame is compressed independently (ProRes, DNxHR). Large files, no generation loss, fast scrubbing." },
              { term: "Inter-frame codec", definition: "Frames reference each other (H.264, H.265). Small files, needs re-encoding to edit smoothly." },
            ],
            workedExample: {
              title: "Diagnosing a 'washed out' export in 3 steps",
              steps: [
                "Check the source clip's colour space in the NLE's clip properties (look for 'S-Log3', 'LogC', 'V-Log').",
                "Check whether the timeline has a colour-management transform applied, or whether you dropped a LUT on the clip in the grade tab.",
                "Export a 5-second test at the same settings and inspect the scopes: if the blacks sit around 20–25 IRE instead of 0, no transform was applied anywhere in the chain.",
              ],
              result:
                "Either the LUT/transform was missing (fix in the grade, then re-export) or it was applied twice (blacks crushed to 0, highlights clipped — remove one).",
            },
            commonMistakes: [
              { mistake: "Exporting at a lower bitrate to make the file smaller for review.", why: "Reviewers judge motion and gradients, which are exactly what low bitrate destroys.", fix: "Send a 10–16 Mbps H.264 for review; send ProRes only when someone must grade it." },
              { mistake: "Assuming 4K fixes a soft image.", why: "Resolution does not add detail that was never captured; it usually adds noise.", fix: "Fix focus, exposure and lens first. 1080p sharp beats 4K muddy." },
            ],
            resources: [
              { title: "FFmpeg — official documentation", kind: "TOOL", href: "https://ffmpeg.org/documentation.html", note: "The reference for every codec and container question in this lesson. Local, free, no account.", free: true },
              { title: "Apple ProRes white paper", kind: "REFERENCE", citation: "Apple Inc. Apple ProRes: A Codec for High-Quality Post-Production.", note: "Explains why intra-frame codecs avoid generation loss.", free: true },
              { title: "YouTube — recommended upload encoding settings", kind: "READING", citation: "YouTube Help. 'Recommended upload encoding settings'.", note: "Confirms the high-bitrate-upload rule from the platform's own side.", free: true },
            ],
            quiz: {
              title: "Codecs & export",
              questions: [
                { prompt: "Which statement is true?", options: [ { key: "a", label: "MP4 is a codec" }, { key: "b", label: "MP4 is a container that can hold H.264 video", correct: true, why: "Container and codec are different layers." }, { key: "c", label: "ProRes is a container" }, { key: "d", label: "Containers determine image quality" } ], explanation: "MP4 is a wrapper. H.264, H.265, AV1 and others can live inside it." },
                { prompt: "Your log footage looks flat and grey after export. Most likely cause?", options: [ { key: "a", label: "Bitrate too high" }, { key: "b", label: "No colour transform or LUT was applied", correct: true, why: "Log is intentionally low-contrast; it must be transformed to Rec.709." }, { key: "c", label: "Wrong container" }, { key: "d", label: "Audio sample rate mismatch" } ], explanation: "Log recording stores a flat image to preserve dynamic range. Without a transform it stays flat." },
                { prompt: "Why upload to YouTube at 40–60 Mbps when it re-encodes anyway?", kind: "SHORT", answerKey: ["give the encoder more data", "more data", "better source", "higher quality source"], explanation: "The platform's encoder produces better output from a higher-quality input — garbage in, garbage out applies to transcoding." },
              ],
            },
            task: {
              title: "Export the same 10 seconds four ways",
              brief: "Export one 10-second clip at 6, 12, 40 Mbps and as ProRes. Watch all four on the same screen and write three sentences on what actually changed.",
              deliverable: "The four files plus a short written comparison (under 150 words).",
              effortMins: 45,
              rubric: [
                { criterion: "Exports correct (4 files, correct settings)", weight: 40, levels: ["Missing files", "Some wrong", "All present", "All present and labelled clearly"] },
                { criterion: "Observation quality", weight: 60, levels: ["Generic", "Notices size only", "Notices banding/motion", "Identifies exactly where artefacts appear and why"] },
              ],
            },
          },
        ],
      },
      {
        title: "Editing Rhythm",
        lessons: [
          {
            title: "Cutting on motion, on emotion, and on the beat",
            type: "READING",
            readingMinutes: 12,
            summary:
              "A cut is invisible when the viewer's attention is already moving. The three reliable ways to arrange that are motion, emotion and rhythm — and they can be combined.",
            objectives: [
              "Explain why motion hides a cut",
              "Choose between an L-cut and a J-cut deliberately",
              "Pace a sequence against a music bed without becoming a music video",
            ],
            body: `## Why cuts are invisible

A cut is a request for attention to jump. It succeeds when the viewer's eye is already jumping — that is, when something in the frame is moving, when an emotion has just resolved, or when a rhythm has just completed a cycle.

### Cutting on motion

If a subject's hand leaves frame left, the audience's eye follows the hand. Cut **during** the movement and the eye lands where you want it in the next shot. Cut after the movement stops and the attention snaps back to the frame, exposing the edit.

The practical rule: cut 2–4 frames *before* the action completes, not after.

### L-cuts and J-cuts

| Cut | Audio | Effect |
|---|---|---|
| **J-cut** | Next scene's audio arrives *before* its picture | Pulls the viewer forward — they hear the future |
| **L-cut** | Previous scene's audio continues *over* the new picture | Holds them back — the past lingers |

J-cuts make a sequence feel curious. L-cuts make it feel reflective. Documentaries lean on J-cuts into a new subject and L-cuts out of an emotional beat.

### Rhythm without a music video

If every cut lands on a beat, the edit becomes wallpaper: pleasant, weightless, and impossible to remember. Use the beat for **structure**, not for every cut:

- Land a cut on the beat at the **start and end of a sequence**.
- Between them, cut on **breath and thought**, which sit off the grid.
- Drop music out entirely for the most important line. Silence is the strongest accent available.

### The pause test

Watch your cut with the sound off. If you can still follow the story, the picture editing is doing its job. If you cannot, you are hiding a picture problem behind music.`,
            keyTerms: [
              { term: "J-cut", definition: "The incoming scene's audio starts before its picture. Named for the shape of the edit in an audio waveform view." },
              { term: "L-cut", definition: "The outgoing scene's audio continues under the incoming picture." },
            ],
            workedExample: {
              title: "Turning a flat 4-shot interview into a sequence",
              steps: [
                "Identify the sentence carrying the emotional turn — usually the shorter, quieter one.",
                "Place a J-cut two seconds *before* that picture arrives, bringing the speaker's next line in early over the previous shot.",
                "Drop music out on the beat immediately before the line, hold silence through it, and bring music back one beat after.",
                "On the exit, use an L-cut: let the speaker's room tone run 12 frames over the cutaway to the hands.",
              ],
              result: "The line lands with no music to prop it up, which makes it feel true rather than scored.",
            },
            commonMistakes: [
              { mistake: "Cutting on every beat.", why: "Uniform rhythm removes emphasis; everything matters so nothing does.", fix: "Save beat-locked cuts for sequence boundaries." },
              { mistake: "Using an L-cut on dialogue-heavy scenes.", why: "Two people's audio overlapping makes the scene muddy and hard to follow.", fix: "L-cuts work best from a person to an object, or between environments." },
            ],
            resources: [
              { title: "Walter Murch — In the Blink of an Eye", kind: "BOOK", citation: "Murch, W. (2001). Silman-James Press. Chapter 4: 'The Rule of Six'.", note: "Ranks what matters in a cut: emotion first, story second, rhythm third, eye-trace fourth, 2D plane fifth, 3D space last.", free: false },
              { title: "DaVinci Resolve — Edit page reference", kind: "TOOL", href: "https://www.blackmagicdesign.com/products/davinciresolve/training", note: "Trim modes for J/L cuts are covered in the official free training.", free: true },
            ],
            quiz: {
              title: "Cutting rhythm",
              questions: [
                { prompt: "A J-cut…", options: [ { key: "a", label: "continues the previous scene's audio over new picture" }, { key: "b", label: "brings the next scene's audio in before its picture", correct: true, why: "Audio leads picture — it pulls the viewer forward." }, { key: "c", label: "cuts on the musical beat" }, { key: "d", label: "removes all audio for a beat" } ], explanation: "In a J-cut the sound of what is coming arrives first, creating anticipation." },
                { prompt: "Why cut 2–4 frames before an action completes?", options: [ { key: "a", label: "To satisfy broadcast loudness rules" }, { key: "b", label: "Because the eye is following the movement, so the jump is not noticed", correct: true, why: "Attention is already travelling when the cut lands." }, { key: "c", label: "To avoid flash frames" }, { key: "d", label: "To make the export smaller" } ], explanation: "Motion carries attention across the edit point; cutting after the movement stops exposes it." },
                { prompt: "When should music be removed?", kind: "SHORT", answerKey: ["important line", "emotional line", "key moment", "most important"], explanation: "Silence under the most important line is the strongest accent an editor has." },
              ],
            },
            task: {
              title: "Recut the same 20 seconds three ways",
              brief: "Take one 20-second sequence and produce three versions: all cuts on the beat, cuts on breath, and one that uses a J-cut plus a silent beat. Watch all three with a friend and note which they remember.",
              deliverable: "Three 20-second files and a note on which version was remembered and why.",
              effortMins: 75,
              rubric: [
                { criterion: "Three distinct rhythms achieved", weight: 50, levels: ["Not distinct", "Two similar", "Three clearly different", "Three different and each fits its intended feeling"] },
                { criterion: "Correct use of J-cut and silence", weight: 30, levels: ["Missing", "Attempted, mistimed", "Correct", "Correct and motivated by the content"] },
                { criterion: "Written reflection", weight: 20, levels: ["Absent", "Descriptive only", "Notices a pattern", "Identifies why memory differed"] },
              ],
            },
          },
        ],
      },
    ],
  },

  // ═══════════════════════════════════════════════════════════════════════
  {
    slug: "python-for-beginners",
    title: "Python for Beginners",
    description: "Variables, control flow, functions, files and small projects — with exercises you actually run.",
    skill: "Python",
    level: "BEGINNER",
    hours: 12,
    modules: [
      {
        title: "Basics",
        lessons: [
          {
            title: "Variables, types and the one bug everyone writes first",
            type: "READING",
            readingMinutes: 10,
            summary:
              "Python has no declarations, but it does have types — they live on values, not on names. Understanding that one sentence prevents the most common beginner bug.",
            objectives: [
              "Explain dynamic typing in Python",
              "Predict the output of integer vs float arithmetic",
              "Recognise and fix the mutable-default-argument bug",
            ],
            body: `## Names point at values

\`\`\`python
score = 10          # int
ratio = score / 4   # float — true division always returns float
whole = score // 4  # int — floor division
\`\`\`

The name \`score\` has no type. The *value* \`10\` does. Reassigning a name to a different type is legal:

\`\`\`python
score = 10
score = "ten"      # legal, and usually a bug
\`\`\`

That freedom is why type hints exist for larger projects, and why tests matter more than in a statically typed language.

## The bug everyone writes first

\`\`\`python
def add_item(item, bucket=[]):   # ← the default is created ONCE
    bucket.append(item)
    return bucket

print(add_item("a"))   # ['a']
print(add_item("b"))   # ['a', 'b']  ← not what anyone expects
\`\`\`

Default arguments are evaluated **once**, when the function is defined — not on each call. The fix is the standard idiom:

\`\`\`python
def add_item(item, bucket=None):
    if bucket is None:
        bucket = []
    bucket.append(item)
    return bucket
\`\`\`

This is not trivia. It is the most common Python bug reported by beginners and it appears in production code too.

## Truthiness, briefly

\`\`\`python
if []:        # False
if "":        # False
if 0:         # False
if "0":       # True  ← a non-empty string is truthy
\`\`\`

Prefer \`if items:\` to \`if len(items) > 0:\`. Prefer \`if value is None:\` for None specifically, because \`0\` and \`""\` are falsy but not None.`,
            keyTerms: [
              { term: "Dynamic typing", definition: "Types belong to values at runtime, not to names at compile time." },
              { term: "Truthiness", definition: "Empty containers, 0, '' and None are falsy; almost everything else is truthy." },
            ],
            workedExample: {
              title: "Finding the bug in a score calculator",
              steps: [
                "Read the function signature: `def average(scores, seen=[])`.",
                "Ask: is `seen` mutated inside? Yes — `seen.append(score)`.",
                "Ask: is the default a mutable object? Yes, a list.",
                "Therefore the list is shared across every call.",
              ],
              result:
                "Fix: default to `None`, create the list inside. The function then behaves identically on call 1 and call 1,000.",
            },
            commonMistakes: [
              { mistake: "Using `is` to compare strings.", why: "`is` compares identity, not equality; small-string interning makes it *sometimes* work, which is worse than never working.", fix: "Use `==` for equality, `is` only for `None`/`True`/`False`." },
              { mistake: "Shadowing built-ins (`list`, `dict`, `id`, `type`).", why: "Later code that needs the built-in gets your variable instead.", fix: "Suffix names: `item_list`, `user_id`." },
            ],
            resources: [
              { title: "The Python Tutorial (official)", kind: "READING", href: "https://docs.python.org/3/tutorial/", note: "Sections 3–4 cover this lesson exactly; it is the canonical source and free.", free: true },
              { title: "Python Data Model", kind: "REFERENCE", href: "https://docs.python.org/3/reference/datamodel.html", note: "Why default arguments behave as they do.", free: true },
            ],
            quiz: {
              title: "Variables & types",
              questions: [
                { prompt: "What does `7 // 2` evaluate to?", options: [ { key: "a", label: "3.5" }, { key: "b", label: "3", correct: true, why: "`//` is floor division and returns an int for int operands." }, { key: "c", label: "4" }, { key: "d", label: "TypeError" } ], explanation: "Floor division discards the remainder. `7 / 2` would give 3.5." },
                { prompt: "Why is `def f(x, acc=[])` risky?", options: [ { key: "a", label: "Lists cannot be defaults" }, { key: "b", label: "The default list is created once and shared across calls", correct: true, why: "Defaults are evaluated at definition time." }, { key: "c", label: "It makes the function slower" }, { key: "d", label: "It raises a SyntaxError" } ], explanation: "Mutating the default leaks state between calls — the classic Python trap." },
                { prompt: "Which check correctly tests for None?", options: [ { key: "a", label: "`if value == None:`" }, { key: "b", label: "`if value is None:`", correct: true, why: "None is a singleton; identity is the correct and fastest test." }, { key: "c", label: "`if not value:`" }, { key: "d", label: "`if value == 0:`" } ], explanation: "`is None` is correct because None is a singleton. `not value` would also catch 0 and empty strings." },
              ],
            },
            task: {
              title: "Write a score calculator that survives 1,000 calls",
              brief: "Write a function that accepts a list of scores and returns mean, median and pass-rate (≥ 70). It must behave identically on the first and thousandth call.",
              deliverable: "A .py file plus a short test file that calls the function twice and asserts the answers are identical.",
              effortMins: 60,
              rubric: [
                { criterion: "Correctness of the three statistics", weight: 45, levels: ["Fails on basic input", "Works for some inputs", "Correct for all listed inputs", "Correct + handles empty list explicitly"] },
                { criterion: "No shared mutable state", weight: 30, levels: ["Bug present", "Partially avoided", "Clean signature", "Clean and explained in a comment"] },
                { criterion: "Test proves the claim", weight: 25, levels: ["No test", "Test runs", "Two calls asserted equal", "Test covers empty list and single item too"] },
              ],
            },
          },
          {
            title: "Control flow that reads like prose",
            type: "READING",
            readingMinutes: 8,
            summary:
              "Python's control flow can be written to read as a sentence. Doing so is not style — it is how you find the branch you forgot.",
            objectives: [
              "Use guard clauses instead of nested ifs",
              "Choose between a for-loop and a comprehension deliberately",
              "Use early return to flatten logic",
            ],
            body: `## Guard clauses flatten depth

Nested logic hides the happy path. Invert the conditions and return early:

\`\`\`python
# Before — the happy path is 3 levels deep
def charge(user, amount):
    if user:
        if user.active:
            if amount > 0:
                return do_charge(user, amount)
    return None

# After — the guards are first, the action is last
def charge(user, amount):
    if not user:
        raise ValueError("no user")
    if not user.active:
        raise PermissionError("inactive account")
    if amount <= 0:
        raise ValueError("amount must be positive")
    return do_charge(user, amount)
\`\`\`

Both are correct. The second one tells you *what went wrong* and keeps the interesting line at column zero.

## Loops vs comprehensions

A comprehension builds a list. It should not do anything else.

\`\`\`python
squares = [n * n for n in range(10)]           # fine — building
results = [process(u) for u in users if u.ok]   # fine — filtering + building

for u in users:                                 # use a loop
    db.save(u)                                  # because this is a side effect
\`\`\`

If the body calls a network, writes a file, or mutates something outside the list, write a loop. A comprehension with side effects is a loop wearing a disguise.

## The forgotten branch

The most common control-flow bug is an \`if/elif\` with no \`else\`, where the remaining case silently does nothing. Either handle it or make its absence explicit:

\`\`\`python
if status == "paid":
    ...
elif status == "pending":
    ...
else:
    raise ValueError(f"unhandled status: {status!r}")
\`\`\`

Raising is better than passing. A silent fall-through is a bug that waits three months to appear in production.`,
            keyTerms: [
              { term: "Guard clause", definition: "An early return or raise that removes a condition from the rest of the function body." },
              { term: "Side effect", definition: "Anything a function does besides returning a value — writing, printing, mutating arguments." },
            ],
            resources: [
              { title: "PEP 8 — Style Guide for Python Code", kind: "REFERENCE", href: "https://peps.python.org/pep-0008/", free: true, note: "The canonical style reference; read the sections on compound statements and blank lines." },
              { title: "The Python Tutorial — More Control Flow Tools", kind: "READING", href: "https://docs.python.org/3/tutorial/controlflow.html", free: true },
            ],
            quiz: {
              title: "Control flow",
              questions: [
                { prompt: "When should you NOT use a list comprehension?", options: [ { key: "a", label: "When filtering a list" }, { key: "b", label: "When the body has side effects like writing to a database", correct: true, why: "Comprehensions build values; side effects belong in a loop." }, { key: "c", label: "When transforming each item" }, { key: "d", label: "When the list is long" } ], explanation: "Comprehensions are for building a new collection. Anything else belongs in an explicit loop." },
                { prompt: "What is the main benefit of guard clauses?", options: [ { key: "a", label: "Fewer lines of code" }, { key: "b", label: "The happy path stays at the end and is readable at a glance", correct: true, why: "Guards remove nesting so the main action is unobstructed." }, { key: "c", label: "They run faster" }, { key: "d", label: "They remove the need for types" } ], explanation: "Every guard you add removes one level of indentation from the work that actually matters." },
                { prompt: "Why prefer raising in a final `else` over silently doing nothing?", kind: "SHORT", answerKey: ["surfaces the bug", "fail fast", "shows the unhandled case", "catch"], explanation: "A raise turns a silent, delayed failure into an immediate, located one." },
              ],
            },
            task: {
              title: "Refactor a nested function into guards",
              brief: "Take any function you have written with two or more nested ifs and rewrite it with guard clauses. Keep the behaviour identical — then prove it with three test cases.",
              deliverable: "Both versions side by side in one file, with three assertions proving identical behaviour.",
              effortMins: 45,
              rubric: [
                { criterion: "Behaviour preserved", weight: 50, levels: ["Changed behaviour", "One case differs", "Identical on tested cases", "Identical + documented edge cases"] },
                { criterion: "Readability actually improved", weight: 50, levels: ["Still nested", "Partially flattened", "Fully flattened", "Flattened with informative error messages"] },
              ],
            },
          },
        ],
      },
      {
        title: "Functions",
        lessons: [
          {
            title: "Arguments, returns and the contract of a function",
            type: "READING",
            readingMinutes: 9,
            summary:
              "A function's signature is a promise. The clearer the promise, the fewer the bugs — and Python gives you four ways to make arguments say what they mean.",
            objectives: [
              "Use keyword-only, positional-only and default arguments correctly",
              "Return one meaningful value rather than a tuple of maybes",
              "Write a docstring that states the contract",
            ],
            body: `## Four kinds of parameter

\`\`\`python
def render(text, /, width=80, *, lang="en"):
    ...
\`\`\`

| Syntax | Name | Means |
|---|---|---|
| \`text\` | positional | Passed by position |
| \`/\` | positional-only | Callers may not use \`text=\` |
| \`width=80\` | default | Optional, positional or keyword |
| \`*\` | keyword-only | Everything after must be named |

Keyword-only arguments are how you make a signature self-documenting at the call site:

\`\`\`python
render("hello", lang="fr")     # readable
render("hello", 80, "fr")      # legal-looking, unreadable
\`\`\`

## One return, one meaning

Returning \`(value, error)\` tuples forces every caller to unpack and check. Prefer one of:

- **Return the value, raise on failure.** Callers that expect success stay linear.
- **Return \`None\` explicitly and document it.** Acceptable for "not found", dangerous for "error".

\`\`\`python
def find_user(email):
    """Return the User or None if not found. Raises on database errors."""
    ...
\`\`\`

The docstring is the contract: *what* is returned, *when* it is None, and *what* raises.

## Pure functions are testable functions

A function that depends only on its arguments and returns without side effects can be tested with one line and trusted everywhere. Push I/O to the edges:

\`\`\`python
# hard to test
def average_from_db(user_id):
    rows = db.query(...)      # I/O inside the calculation
    return sum(rows) / len(rows)

# easy to test
def average(values):          # pure
    return sum(values) / len(values)

def average_for_user(user_id):
    return average(fetch_scores(user_id))   # I/O at the edge
\`\`\`

The split is not architectural purity for its own sake — the pure function is the one you can prove correct in a test that runs in a millisecond.`,
            keyTerms: [
              { term: "Keyword-only argument", definition: "A parameter after `*` that must be passed by name." },
              { term: "Pure function", definition: "Same inputs always produce the same output, with no side effects." },
            ],
            resources: [
              { title: "PEP 570 — Positional-Only Parameters", kind: "REFERENCE", href: "https://peps.python.org/pep-0570/", free: true },
              { title: "Python Functional Programming HOWTO", kind: "READING", href: "https://docs.python.org/3/howto/functional.html", free: true },
            ],
            quiz: {
              title: "Functions",
              questions: [
                { prompt: "What does `*` in a signature enforce?", options: [ { key: "a", label: "Arguments after it must be passed by keyword", correct: true, why: "'*' marks the start of keyword-only parameters." }, { key: "b", label: "Arguments after it are optional" }, { key: "c", label: "The function accepts any number of arguments" }, { key: "d", label: "Arguments after it cannot be modified" } ], explanation: "Keyword-only parameters must be named at the call site, which makes calls self-documenting." },
                { prompt: "Which is easier to unit-test?", options: [ { key: "a", label: "A function that queries the database and averages the rows" }, { key: "b", label: "A pure function that averages a list, with I/O pushed to the caller", correct: true, why: "No I/O means the test is one line and runs instantly." }, { key: "c", label: "A function with global state" }, { key: "d", label: "A function that prints results" } ], explanation: "Purity is what makes a test fast and deterministic." },
                { prompt: "Name one reason to prefer raising over returning a tuple of (value, error).", kind: "SHORT", answerKey: ["callers do not check", "unpacking", "linear", "forget to check"], explanation: "Every caller that unpacks must remember to check the error branch; a raise cannot be ignored." },
              ],
            },
            task: {
              title: "Turn a script into three pure functions",
              brief: "Take a script that reads a file, computes something and prints it. Split it into: a reader (I/O), a pure calculator, and a printer (I/O). Write two tests for the calculator.",
              deliverable: "Three functions in one .py file plus two passing tests.",
              effortMins: 60,
              rubric: [
                { criterion: "Correct separation", weight: 50, levels: ["Still monolithic", "Two of three", "All three separated", "All three + calculator takes only data"] },
                { criterion: "Tests pass and are meaningful", weight: 50, levels: ["No tests", "Tests fail", "Two pass", "Two pass and cover an edge case"] },
              ],
            },
          },
        ],
      },
    ],
  },

  // ═══════════════════════════════════════════════════════════════════════
  {
    slug: "ui-design-principles",
    title: "UI Design Principles",
    description: "Layout, type, spacing and hierarchy — the mechanics that make an interface feel considered rather than decorated.",
    skill: "UI Design",
    level: "INTERMEDIATE",
    hours: 10,
    modules: [
      {
        title: "Hierarchy",
        lessons: [
          {
            title: "Spacing is the design system",
            type: "READING",
            readingMinutes: 11,
            summary:
              "Colour and type get the credit, but most interfaces fail on spacing. A consistent 4- or 8-point scale, applied to proximity, does more for perceived quality than any palette.",
            objectives: [
              "Apply a 4-point spacing scale",
              "Use proximity to group without drawing boxes",
              "Identify the three spacing faults that make UI look amateur",
            ],
            body: `## Proximity does the grouping

The eye groups by distance before anything else. If two things are closer to each other than to their neighbours, they are read as a unit — no border, card or background required.

\`\`\`
Label
  ↓ 4px          ← tight: belongs to the input
Input field
  ↓ 24px         ← loose: next block
Label
  ↓ 4px
Input field
\`\`\`

Getting this ratio right (tight inside a group, loose between groups) fixes more "it feels cluttered" complaints than adding whitespace everywhere.

## The 4-point scale

Pick one scale and use only its values:

\`\`\`
4 · 8 · 12 · 16 · 24 · 32 · 48 · 64 · 96
\`\`\`

Anything off-scale is a decision you will have to defend forever. \`padding: 17px\` is never the answer.

## The three faults

**1. Uniform spacing.** If every gap is 16px, nothing is grouped. Rhythm requires contrast: 4 next to 24 reads as structure; 16 next to 16 reads as a list.

**2. Padding smaller than the text.** A button whose horizontal padding is less than half its font size looks cramped and untrustworthy. For 14px text, 16–20px horizontal padding is the floor.

**3. Line-height measured in one place.** Body text at 1.5 line-height and headings at 1.5 produce floating headings. Display text needs *tighter* leading (1.05–1.2), body needs looser (1.5–1.65).

## Optical alignment

Mathematical centring is not visual centring. A circular icon next to a text label needs about 1px more space above than below, because circles read as sitting low. Nobody notices when you correct it; everybody notices when you don't.`,
            keyTerms: [
              { term: "Proximity", definition: "The Gestalt principle that items close together are perceived as a group." },
              { term: "Optical alignment", definition: "Adjusting position so the element *looks* aligned even if the measurement is uneven." },
            ],
            workedExample: {
              title: "Fixing a cluttered settings form",
              steps: [
                "Measure every gap: the current form uses 16px everywhere.",
                "Group into three blocks — Profile, Security, Notifications.",
                "Set label→input to 4px, input→input to 12px, block→block to 32px.",
                "Remove the three card borders that were doing the grouping by hand.",
              ],
              result: "Same content, same colours, one third fewer pixels of chrome — and the form now reads as three sections at a glance.",
            },
            commonMistakes: [
              { mistake: "Adding a card around every group.", why: "Borders are a heavy tool for a job proximity does for free; enough of them and the page looks like a spreadsheet.", fix: "Group with space first; add a border only when the group must survive a scroll." },
              { mistake: "Centring everything.", why: "Centred body text has no consistent left edge, so the eye cannot scan ahead.", fix: "Centre headings only; left-align anything longer than one line." },
            ],
            resources: [
              { title: "WCAG 2.2 — Understanding Success Criterion 1.4.12 (Text Spacing)", kind: "REFERENCE", href: "https://www.w3.org/WAI/WCAG22/Understanding/text-spacing.html", note: "The accessibility floor for line-height and paragraph spacing.", free: true },
              { title: "Refactoring UI (Adam Wathan & Steve Schoger)", kind: "BOOK", citation: "Wathan, A. & Schoger, S. Refactoring UI. Self-published, 2018.", note: "Chapters on spacing, hierarchy and depth are the practical companion to this module.", free: false },
            ],
            quiz: {
              title: "Spacing",
              questions: [
                { prompt: "Which gap belongs between a label and its input?", options: [ { key: "a", label: "24px" }, { key: "b", label: "4–8px", correct: true, why: "Tight proximity binds the label to its field." }, { key: "c", label: "32px" }, { key: "d", label: "Equal to the gap between fields" } ], explanation: "Label and field are one unit; the gap between units should be several times larger." },
                { prompt: "Why is uniform 16px spacing a problem?", options: [ { key: "a", label: "16 is not on the scale" }, { key: "b", label: "Equal gaps remove the grouping cue, so structure disappears", correct: true, why: "Grouping depends on contrast between within-group and between-group distances." }, { key: "c", label: "It breaks on mobile" }, { key: "d", label: "It makes pages too tall" } ], explanation: "Without contrast in spacing, everything reads as one undifferentiated list." },
                { prompt: "Display headings need — leading than body text.", kind: "SHORT", answerKey: ["tighter", "less", "smaller"], explanation: "Large type already has visual weight; 1.05–1.2 leading keeps it from floating, while body text needs 1.5–1.65 for comfortable reading." },
              ],
            },
            task: {
              title: "Rebuild one screen on a 4-point scale",
              brief: "Take any screen you have built and rebuild its spacing using only 4/8/12/16/24/32/48. Remove at least two borders that were doing grouping by hand.",
              deliverable: "Before and after screenshots plus a note on what you removed and why.",
              effortMins: 75,
              rubric: [
                { criterion: "Only on-scale values used", weight: 40, levels: ["Many off-scale", "Some off-scale", "All on-scale", "All on-scale and documented"] },
                { criterion: "Grouping works without borders", weight: 40, levels: ["Still needs borders", "Partially", "Clear grouping", "Obvious structure at a glance"] },
                { criterion: "Explanation", weight: 20, levels: ["Absent", "Vague", "Names the removals", "Explains the proximity ratio used"] },
              ],
            },
          },
        ],
      },
    ],
  },

  // ═══════════════════════════════════════════════════════════════════════
  {
    slug: "colour-grading",
    title: "Colour Grading",
    description: "Colour theory, scopes, shot matching and building a look that survives delivery.",
    skill: "Color Grading",
    level: "INTERMEDIATE",
    hours: 8,
    modules: [
      {
        title: "Scopes",
        lessons: [
          {
            title: "Reading a waveform, vectorscope and parade",
            type: "READING",
            readingMinutes: 10,
            summary:
              "Your eyes adapt to whatever is on screen; scopes do not. Three graphs will catch every exposure and colour error you will make for the next two years.",
            objectives: [
              "Read exposure from a waveform",
              "Detect a colour cast from a parade",
              "Use a vectorscope to protect skin tones",
            ],
            body: `## The waveform

The waveform plots **luminance against horizontal position**. Width is the frame's width; height is brightness (0 = black, 100 IRE = white).

- **Crushed blacks:** the trace sits *on* the 0 line with no detail. Detail is gone, not hidden.
- **Clipped whites:** the trace flattens against 100 and disappears.
- **A healthy image:** shadow detail around 2–5 IRE, highlights reaching 95–100 only in speculars.

Read the *width* of the trace at any x-position to see contrast at that point in the frame.

## The RGB parade

Three waveforms side by side. Where one channel's trace sits consistently higher than the others, you have a **colour cast**:

| Parade shape | Meaning |
|---|---|
| Red high across the whole frame | Warm cast |
| Blue high in shadows only | Cool shadows — very common, usually fine for night |
| Green spikes in bright areas | Fluorescent spill |

The neutral test: a white or grey object should have its three channels *even*. If red sits at 60 and blue at 45, that object is not neutral — and nothing in the frame is.

## The vectorscope

Plots hue (angle) and saturation (distance from centre). Two practical uses:

1. **Skin tone line.** There is a marked line around 11 o'clock. Real skin from every ethnicity varies in *saturation* along that line, not in hue. If faces sit off the line, they will look slightly ill.
2. **Broadcast limits.** A legal Rec.709 target keeps most saturated colour inside the 75% ring; beyond it, broadcasters may reject the file.

## The order of operations

Grade in this order, and never reorder:

1. **Balance** — neutralise the whole image with the parade.
2. **Exposure** — set black and white points on the waveform.
3. **Contrast** — shape the curve.
4. **Look** — the creative grade (LUTs, split toning, film emulation).
5. **Match** — make shots in the same scene sit together.

Applying a look before balancing is why graded footage often looks "expressive" but wrong: you are stacking a creative decision on top of an error.`,
            keyTerms: [
              { term: "IRE", definition: "A unit of video signal level. 0 is black, 100 is peak white in standard broadcast range." },
              { term: "Skin tone line", definition: "The vectorscope reference where all healthy skin tones fall, regardless of ethnicity." },
            ],
            workedExample: {
              title: "Neutralising a tungsten-lit interview",
              steps: [
                "Open the parade. Expect blue pulled low and red/orange high across the frame.",
                "Find a neutral reference in shot — a white shirt or a grey card.",
                "Adjust temperature until that object's three channels sit at the same IRE.",
                "Check the waveform: if blacks now float above 5 IRE, pull them down with lift while watching that shadow detail remains visible.",
                "Only now apply the look.",
              ],
              result: "A neutral base. The look — if any — is then a choice rather than a correction of a mistake.",
            },
            commonMistakes: [
              { mistake: "Grading to taste with no scopes on a bright monitor.", why: "A bright room makes you over-darken; your eyes adapt within 30 seconds.", fix: "Grade in a dim room at fixed brightness, with the waveform open on every shot." },
              { mistake: "Applying the same LUT to every shot.", why: "A LUT encodes a transformation for a specific starting point; shots exposed differently will diverge.", fix: "Balance first, then apply the look per shot and match." },
            ],
            resources: [
              { title: "DaVinci Resolve — Color page training", kind: "TOOL", href: "https://www.blackmagicdesign.com/products/davinciresolve/training", note: "Blackmagic's official free training covers scopes and matching in the Color lessons.", free: true },
              { title: "ITU-R BT.709 — Parameter values for HDTV", kind: "REFERENCE", citation: "ITU-R. Recommendation BT.709: Parameter values for the HDTV standards for production and international programme exchange.", note: "The actual specification behind 'Rec.709'.", free: true },
            ],
            quiz: {
              title: "Scopes",
              questions: [
                { prompt: "A trace resting on the 0 IRE line with no spread means…", options: [ { key: "a", label: "The image is correctly exposed" }, { key: "b", label: "Shadow detail has been crushed and is unrecoverable", correct: true, why: "Information below 0 was clipped at capture or in the grade." }, { key: "c", label: "The image is too bright" }, { key: "d", label: "There is a colour cast" } ], explanation: "Once detail is clipped below black, no amount of lift brings it back." },
                { prompt: "On the vectorscope, skin tones from every ethnicity cluster…", options: [ { key: "a", label: "Along the skin tone line, varying in saturation", correct: true, why: "Hue stays constant; only saturation varies." }, { key: "b", label: "At the exact centre" }, { key: "c", label: "On the 75% ring" }, { key: "d", label: "Randomly" } ], explanation: "This is why the skin tone line is a useful reference across all subjects." },
                { prompt: "In what order should you grade?", kind: "SHORT", answerKey: ["balance exposure contrast look match", "balance, exposure, contrast, look, match", "balance first"], explanation: "Balance → exposure → contrast → look → match. Creative choices always come after correction." },
              ],
            },
            task: {
              title: "Match three shots from one scene",
              brief: "Take three shots of the same scene with slightly different exposure and white balance. Grade them until they match, using only the parade and waveform to decide.",
              deliverable: "A single clip with the three shots in sequence plus a screenshot of the scopes for each.",
              effortMins: 90,
              rubric: [
                { criterion: "Neutrality achieved", weight: 40, levels: ["Colour cast remains", "Partially neutral", "Neutral across all three", "Neutral and proven on the parade"] },
                { criterion: "Match quality", weight: 40, levels: ["Clearly different", "Roughly similar", "Closely matched", "Indistinguishable cut"] },
                { criterion: "Scopes used as evidence", weight: 20, levels: ["No scopes", "Scopes open but not referenced", "Shown per shot", "Shown and explained"] },
              ],
            },
          },
        ],
      },
    ],
  },

  // ═══════════════════════════════════════════════════════════════════════
  {
    slug: "cinematography-basics",
    title: "Cinematography Basics",
    description: "Camera, lenses, composition, movement and light — with practice missions that produce evidence.",
    skill: "Cinematography",
    level: "BEGINNER",
    hours: 10,
    modules: [
      {
        title: "Framing",
        lessons: [
          {
            title: "The exposure triangle, without the mystique",
            type: "READING",
            readingMinutes: 10,
            summary:
              "Aperture, shutter and ISO are three taps on the same pipe. Learn what each costs you, and exposure stops being guesswork.",
            objectives: [
              "State what each corner of the triangle controls",
              "Choose a shutter angle for a look, not by default",
              "Diagnose a shot that is correctly exposed but still wrong",
            ],
            body: `## Three taps, one pipe

Light enters through the **aperture**, is exposed for a **duration** (shutter), and is amplified by **ISO**. Each changes brightness — but each also changes something else, and that something else is the actual decision.

| Control | Changes brightness by | Also changes |
|---|---|---|
| Aperture | f-stop (halving / doubling) | Depth of field |
| Shutter | Exposure time | Motion blur |
| ISO | Signal amplification | Noise |

## Shutter is a look, not a default

The 180-degree rule: shutter speed ≈ **1 / (2 × frame rate)**. At 25 fps that is 1/50 s. This produces motion blur that matches how the human eye integrates movement.

Deviating is a *choice*, and each direction has a use:

- **Faster (1/250)** — crisp, jittery, documentary urgency, or for extracting stills.
- **Slower (1/25)** — smeared, dreamlike; needs a tripod and careful movement.

## Depth of field in one diagram

\`\`\`
f/1.4   ├──●───────────────┤     subject sharp, background cream
f/4     ├─────●─────────────┤
f/16    ├───────────●───────┤     everything sharp, diffraction waiting
\`\`\`

Large aperture (small number) = shallow focus = isolation. Small aperture (large number) = deep focus = context. Beyond about f/11 on most sensors, diffraction starts softening everything — the opposite of what people expect.

## Correctly exposed, still wrong

Three faults that no histogram will flag:

1. **Flicker** — shooting under mains-powered light at an incompatible shutter (50 Hz light + 1/60 s gives a band that rolls). Fix: match shutter to mains frequency (1/50 or 1/100 in 50 Hz countries).
2. **Bloomed highlights** — a window blown to pure white with no recoverable detail. Fix: expose for the window and lift the interior, or add light to the interior.
3. **Mixed colour temperature** — daylight through a window and tungsten interior in the same shot. Fix: gel one source to match, or embrace the split deliberately.`,
            keyTerms: [
              { term: "Shutter angle", definition: "Exposure duration expressed relative to the frame interval; 180° means half the frame time." },
              { term: "Diffraction", definition: "Light bending at a small aperture, softening the whole frame." },
            ],
            workedExample: {
              title: "Lighting a day-interior interview",
              steps: [
                "Meter the window: note its IRE on the waveform (likely clipped at 100).",
                "Either reduce the window (ND gel, net curtains) or raise the interior with a key light until the subject's face sits at 55–65 IRE.",
                "Set aperture for the face, not the window; check the waveform shows the window holding detail.",
                "Set shutter to 1/50 s for 25 fps — and confirm no banding from practical lights.",
              ],
              result: "A face with modelling, a window with detail, and no rolling band. All three are visible on the waveform before you shoot a frame of the take.",
            },
            commonMistakes: [
              { mistake: "Raising ISO to 'fix' darkness.", why: "ISO amplifies signal and noise together; you gain brightness and lose detail.", fix: "Add light or open the aperture first; use ISO only when the first two are exhausted." },
              { mistake: "Shooting everything at f/1.4 because it looks cinematic.", why: "One eye sharp and the other soft is a focusing error, not a style.", fix: "Use shallow focus to isolate, deep focus to give context — and stop down half a stop for safety on moving subjects." },
            ],
            resources: [
              { title: "American Cinematographer Manual (ASC)", kind: "BOOK", citation: "American Society of Cinematographers. American Cinematographer Manual, 10th ed.", note: "The technical reference professionals actually carry.", free: false },
              { title: "ARRI — camera & lens fundamentals", kind: "READING", citation: "ARRI Academy technical notes on exposure and dynamic range.", note: "Manufacturer documentation on how sensors respond to light.", free: true },
            ],
            quiz: {
              title: "Exposure",
              questions: [
                { prompt: "At 25 fps, the 180-degree rule gives a shutter speed of…", options: [ { key: "a", label: "1/25 s" }, { key: "b", label: "1/50 s", correct: true, why: "Half the frame interval: 1 ÷ (2 × 25)." }, { key: "c", label: "1/100 s" }, { key: "d", label: "1/1000 s" } ], explanation: "180° of a 1/25 s frame is 1/50 s, matching natural motion blur." },
                { prompt: "Which control changes depth of field?", options: [ { key: "a", label: "ISO" }, { key: "b", label: "Aperture", correct: true, why: "Aperture physically restricts the light cone, changing the plane of focus." }, { key: "c", label: "Shutter" }, { key: "d", label: "White balance" } ], explanation: "Aperture is the only one of the three exposure controls that changes focus depth." },
                { prompt: "Banding that rolls down the frame under practical lights is usually caused by…", kind: "SHORT", answerKey: ["shutter", "flicker", "mains frequency", "shutter speed"], explanation: "The shutter is not synchronised with the mains frequency; set it to 1/50 or 1/100 where mains is 50 Hz." },
              ],
            },
            task: {
              title: "Shoot the same subject at three apertures",
              brief: "Record one static subject at f/1.8, f/4 and f/11 with identical framing. Write which aperture suits an isolation shot and which suits a context shot, and why.",
              deliverable: "Three short clips plus a written comparison.",
              effortMins: 60,
              rubric: [
                { criterion: "Three distinct depth-of-field results", weight: 50, levels: ["Not distinct", "Two distinct", "Three distinct", "Three distinct with matching exposure"] },
                { criterion: "Reasoning", weight: 50, levels: ["Absent", "Names the apertures only", "Links DOF to intent", "Links DOF, diffraction and narrative purpose"] },
              ],
            },
          },
        ],
      },
    ],
  },

  // ═══════════════════════════════════════════════════════════════════════
  {
    slug: "storytelling-for-documentary",
    title: "Storytelling for Documentary",
    description: "Structure, character, tension and truth — how a real story becomes a film without becoming fiction.",
    skill: "Storytelling",
    level: "INTERMEDIATE",
    hours: 8,
    modules: [
      {
        title: "Structure",
        lessons: [
          {
            title: "A story is a change plus a cost",
            type: "READING",
            readingMinutes: 9,
            summary:
              "Every watchable documentary can be described in one sentence containing a change and a cost. If yours cannot, the film has no engine yet.",
            objectives: [
              "Write a one-sentence premise containing change and cost",
              "Distinguish a topic from a story",
              "Identify the moment a film is actually about",
            ],
            body: `## Topic is not story

| Topic | Story |
|---|---|
| Water scarcity in northern Kenya | A herder walks 14 km daily until a borehole opens — and discovers the water is saline |
| A community radio station | Two presenters compete for the same hour, and one of them is about to be fired |

A topic has no change. A story has a **before**, an **after**, and something **lost** in between.

## The one-sentence engine

Write this sentence before you shoot anything:

> *[Character] wants [goal], but [obstacle], and if they fail [cost].*

If you cannot fill all four blanks, you do not yet have a film — you have a subject. That sentence becomes the filter for every decision: does this shot serve the goal, the obstacle, or the cost?

## The moment a film is about

Almost every documentary has one moment — often 20 seconds long — where the character chooses. The rest of the film is context, consequence and aftermath arranged around it.

Finding it early does two things: it tells you what to shoot, and it tells you what to cut. Editors routinely discover that 70% of a shoot does not serve that moment.

## Truth, not neutrality

Documentary is an argument made from evidence. Pretending otherwise produces films that are boring *and* dishonest. What you owe the audience is:

- Every claim traceable to something that happened on record
- No manufactured stakes
- Disagreement shown, not smoothed away

That is a standard you can state up front and be judged against — which is exactly what this platform asks of you.`,
            keyTerms: [
              { term: "Premise", definition: "One sentence containing character, goal, obstacle and cost — the film's engine." },
              { term: "The turn", definition: "The moment the character makes a choice that cannot be unmade." },
            ],
            resources: [
              { title: "Sheila Curran Bernard — Documentary Storytelling", kind: "BOOK", citation: "Bernard, S. C. Documentary Storytelling: Creative Nonfiction on Screen. 4th ed., Routledge.", note: "The standard text on structure; chapters 2–4 cover premise and the turn.", free: false },
              { title: "International Documentary Association — resources", kind: "REFERENCE", href: "https://www.documentary.org/", note: "Craft interviews and ethics discussions from working documentarians.", free: true },
            ],
            quiz: {
              title: "Structure",
              questions: [
                { prompt: "Which of these is a story rather than a topic?", options: [ { key: "a", label: "Fishing in Lake Victoria" }, { key: "b", label: "A fisher whose catch halves each year must decide whether to leave the lake his father worked", correct: true, why: "It has a character, a goal, an obstacle and a cost." }, { key: "c", label: "The history of fishing" }, { key: "d", label: "Fish species of East Africa" } ], explanation: "Only option b contains a change and a cost, which is what makes it filmable." },
                { prompt: "The four blanks in the premise sentence are…", kind: "SHORT", answerKey: ["character goal obstacle cost", "character, goal, obstacle, cost"], explanation: "Character wants goal, but obstacle, and if they fail cost." },
                { prompt: "Why is 'neutrality' the wrong goal for a documentary?", options: [ { key: "a", label: "Because audiences prefer opinions" }, { key: "b", label: "Because a documentary is an argument from evidence; false neutrality hides the argument and dulls the film", correct: true, why: "Honesty about the argument is compatible with rigorous evidence." }, { key: "c", label: "Because broadcasters require opinions" }, { key: "d", label: "Neutrality is not achievable technically" } ], explanation: "Declaring the argument and grounding it in record is more honest than pretending to have none." },
              ],
            },
            task: {
              title: "Write three premises and pick one",
              brief: "Write three one-sentence premises in the four-blank form. For each, name the moment the film would be about. Choose one and write 150 words on why it is filmable with what you have access to.",
              deliverable: "Three premises, three named turns, one 150-word justification.",
              effortMins: 60,
              rubric: [
                { criterion: "Premises complete (all four blanks)", weight: 40, levels: ["Topics not stories", "Two complete", "All three complete", "All three complete and distinct in stakes"] },
                { criterion: "Turn identified credibly", weight: 30, levels: ["Absent", "Vague", "Plausible", "Specific and shootable"] },
                { criterion: "Access argument", weight: 30, levels: ["Absent", "Optimistic", "Realistic", "Realistic with named risks and backups"] },
              ],
            },
          },
        ],
      },
    ],
  },

  // ═══════════════════════════════════════════════════════════════════════
  {
    slug: "customer-support-excellence",
    title: "Customer Support Excellence",
    description: "Empathy, clarity, escalation and measuring satisfaction without gaming it.",
    skill: "Customer Support",
    level: "BEGINNER",
    hours: 6,
    modules: [
      {
        title: "Empathy",
        lessons: [
          {
            title: "Acknowledge, then solve — in that order",
            type: "READING",
            readingMinutes: 8,
            summary:
              "Most support failures are not knowledge failures. They are a solution delivered before the person felt heard, which reads as dismissal no matter how correct it is.",
            objectives: [
              "Write an acknowledgement that is specific rather than scripted",
              "Separate the emotional problem from the technical one",
              "Recognise the three phrases that escalate anger",
            ],
            body: `## Why order matters

A customer writes: *"I have been charged twice and nobody answers."*

Two replies:

> **A:** "Duplicate charges are refunded within 3–5 business days. Please provide the transaction ID."
>
> **B:** "Two charges on one order is our error, and I can see why being ignored made it worse. I've found both charges. One is being reversed now — you'll see it within 3–5 business days, and I'll confirm by email when it lands."

B is not longer because it is softer. It is longer because it **names the specific harm** — being ignored — before solving. A reads as a form letter; B reads as a person who looked.

## Specific, not scripted

| Scripted | Specific |
|---|---|
| "I understand your frustration." | "Two charges in one week, and no reply for three days." |
| "We apologise for any inconvenience." | "We cancelled the wrong delivery address — that's on us." |
| "Your call is important to us." | "You've called twice. I'm the person who can fix this today." |

The rule: acknowledge the **specific thing that happened**, not the general category of feeling.

## Three phrases that escalate

1. **"Calm down."** — Instantly reads as contempt, however intended.
2. **"As I already said…"** — Implies the customer is stupid for not retaining it.
3. **"Unfortunately, our policy…"** — Places the policy above the person; say what you *can* do first.

## Escalation as a service, not a failure

Escalate when: the request exceeds your authority, the customer asks to, or you have failed twice on the same issue. Say *what happens next* and *who* owns it — never "someone will contact you."

\`\`\`
"I can't reverse this charge myself — that's above my limit.
I'm passing it to Amara in billing, who can. She has the full
thread and will reply today before 18:00."
\`\`\`

Ambiguity is what makes people escalate again.`,
            keyTerms: [
              { term: "Acknowledgement", definition: "Naming the specific harm before offering a solution." },
              { term: "Ownership transfer", definition: "An escalation that names the next owner and a deadline, rather than promising contact." },
            ],
            resources: [
              { title: "Zendesk — Customer Experience Trends Report", kind: "REFERENCE", citation: "Zendesk. CX Trends (annual report).", note: "Longitudinal data on what customers say matters in support interactions.", free: true },
              { title: "Nonviolent Communication — Marshall Rosenberg", kind: "BOOK", citation: "Rosenberg, M. B. (1999). Nonviolent Communication: A Language of Life. PuddleDancer Press.", note: "The observation-feeling-need-request structure underlies every good acknowledgement.", free: false },
            ],
            quiz: {
              title: "Empathy",
              questions: [
                { prompt: "The correct order in a support reply is…", options: [ { key: "a", label: "Solve, then acknowledge" }, { key: "b", label: "Acknowledge the specific harm, then solve", correct: true, why: "A solution before acknowledgement reads as dismissal." }, { key: "c", label: "Apologise three times, then solve" }, { key: "d", label: "Ask for a review, then solve" } ], explanation: "Acknowledgement first makes the solution land as care rather than procedure." },
                { prompt: "Which is a specific acknowledgement?", options: [ { key: "a", label: 'I understand your frustration.' }, { key: "b", label: 'Two charges in one week, and no reply for three days.', correct: true, why: "It names exactly what happened." }, { key: "c", label: 'We apologise for any inconvenience.' }, { key: "d", label: 'Your call is important to us.' } ], explanation: "Naming the specific event proves a human read the message." },
                { prompt: "A good escalation always names…", kind: "SHORT", answerKey: ["the next owner", "who", "a deadline", "owner and deadline"], explanation: "Name the person who owns it and when they will reply — ambiguity is what causes repeat escalations." },
              ],
            },
            task: {
              title: "Rewrite three bad replies",
              brief: "Find three real or realistic bad support replies. Rewrite each so it acknowledges specifically before solving, and state what you changed.",
              deliverable: "Three before/after pairs with a short note per pair.",
              effortMins: 40,
              rubric: [
                { criterion: "Acknowledgement is specific in all three", weight: 50, levels: ["Scripted", "One specific", "Two specific", "All three specific and short"] },
                { criterion: "Solution clarity", weight: 30, levels: ["Vague", "Partly clear", "Clear action", "Clear action plus deadline and owner"] },
                { criterion: "Notes explain the change", weight: 20, levels: ["Absent", "Generic", "Names the change", "Names the change and the effect on the reader"] },
              ],
            },
          },
        ],
      },
    ],
  },

];


/**
 * The catalogue is BASE plus the expansion modules. Merging here rather than
 * renumbering by hand means a new course can be added without touching the
 * existing modules, and ORDER is still explicit inside each course.
 */
export const COURSES: Course[] = [
  ...BASE.map((c) => ({ ...c, modules: [...c.modules, ...(EXTRA[c.slug] ?? [])] })),
  ...NEW_COURSES,
  ...WORLD_COURSES,
  ...MORE_WORLD_COURSES,
];

// Mark Atlas subjects that now have a real course behind them. Computed from
// COURSES, so adding a course automatically closes its gap in the Atlas — and
// deleting one reopens it. No hand-maintained list to drift.
markAuthored(COURSES);

export const TOTAL_LESSONS = COURSES.reduce(
  (n, c) => n + c.modules.reduce((m, mod) => m + mod.lessons.length, 0),
  0,
);
