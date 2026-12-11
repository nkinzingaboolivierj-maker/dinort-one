import type { Module } from "./types";

/**
 * Video editing — the long middle of the craft.
 *
 * These lessons deliberately avoid tool tutorials. A lesson that teaches which
 * menu item to click ages out in one release; a lesson about why a cut feels
 * late is still true in twenty years.
 */
export const videoEditing: Module[] = [
  {
    title: "The Cut",
    lessons: [
      {
        title: "Cutting on action, and when not to",
        type: "READING",
        readingMinutes: 13,
        summary:
          "Action cuts hide the edit because the eye is already moving. This lesson shows where the motion carries a cut, where it betrays one, and the three cases where holding past the action is the better choice.",
        objectives: [
          "Place a cut at the frame where motion is fastest rather than where it starts",
          "Identify when an action cut will read as a flinch instead of a continuation",
          "Decide deliberately between hiding a cut and admitting it",
        ],
        keyTerms: [
          { term: "Action axis", definition: "The line a moving subject travels across the frame; cuts land best along it." },
          { term: "Match on action", definition: "Cutting while a gesture is in progress so the viewer's attention skips the seam." },
          { term: "Cut point", definition: "The exact frame where the out-point ends and the in-point begins." },
          { term: "Overlap", definition: "Material intentionally kept on both sides of a cut so the motion can be matched." },
        ],
        body: `## Why the eye forgives motion

The visual system is built to track movement. When attention locks onto a hand reaching for a cup, it stops scrutinising the rest of the frame — and a cut is a change in the rest of the frame. Put the cut in the middle of the reach and the eye, still following the hand, does not notice that the room changed.

This is why editors say *cut on action* — but the useful version of the rule is narrower than most tutorials make it. Cut where the **velocity** is highest, not where the action begins.

A reach has three phases: the wind-up (slow, deliberate), the travel (fast), the arrival (decelerating). Cutting during the wind-up reads as hesitation. Cutting during arrival reads as a click. Cutting in the middle of travel, when the hand is a blur, is the cut that disappears — you can change angle, lens, even location, and the viewer will resolve it as one continuous gesture.

## When the cut should be visible

Hiding every cut produces a scene that feels weightless and slightly dishonest. Three cases want the seam to show:

1. **A change in power.** If one character takes control of the conversation, cutting so the audience *feels* the edit asserts that change. A hidden cut implies continuity; a visible one implies a break.
2. **A change in time.** If thirty minutes pass, an invisible cut lies. The viewer should register the jump.
3. **A deliberate shock.** A cut that lands early — before an action completes — creates a small unresolved tension the audience reads as urgency.

The craft is choosing per cut, not defaulting. An editor who hides every cut is a technician; an editor who decides is a storyteller.

## The mechanics that actually matter

- **Leave overlap.** Give yourself six to twelve frames on both sides of any intended cut point. Without overlap, matching motion is guesswork.
- **Cut on the frame, not between them.** Waveforms and thumbnails lie; step frame by frame through the transition at full resolution.
- **Check the audio seam.** Even a perfect visual match breaks if the room tone steps between shots. Crossfade ambience for two frames and the ear stops noticing.

### A worked check

Take the same gesture covered by two angles. Cut at 40% through the travel, then at 85%. Watch both with sound off, both at full speed and at 25%. The 40% version usually plays as one action; the 85% version usually plays as two — the hand arrives in the first angle and starts arriving again in the second.`,
        workedExample: {
          title: "Matching a cup lift across two angles",
          steps: [
            "Mark both angles with a 12-frame overlap before and after the lift.",
            "Step through the wide angle and note the frame where the hand is highest and most motion-blurred.",
            "Find the equivalent frame in the close angle — same hand height, same direction.",
            "Cut there. Play the seam three times: sound off, 25% speed, then full speed with dialogue.",
            "If it reads as one lift, keep it. If the close angle's hand is lower, slide the in-point later by two frames and re-check.",
          ],
          result:
            "One continuous lift with no visible seam, using two completely different lens sizes — the audience reads it as a single take.",
        },
        commonMistakes: [
          {
            mistake: "Cutting at the start of the action",
            why: "The wind-up is slow and legible, so the eye is still scanning the whole frame when it changes.",
            fix: "Slide the cut later until the gesture is at peak speed.",
          },
          {
            mistake: "Relying on the timeline waveform to find the match",
            why: "Waveforms show audio, not the frame you are matching; the visible hand position is what the eye tracks.",
            fix: "Step the program monitor frame by frame instead.",
          },
          {
            mistake: "Hiding every cut for smoothness",
            why: "Uniform invisibility removes the editor's ability to signal a change of power or time.",
            fix: "Decide per cut whether continuity or rupture serves the scene.",
          },
        ],
        resources: [
          {
            title: "Walter Murch — In the Blink of an Eye",
            kind: "BOOK",
            citation: "Murch, W. (2001). In the Blink of an Eye, 2nd ed. Silman-James Press.",
            note: "The chapter on why cuts work is still the clearest writing on the subject.",
          },
          {
            title: "The Editors' Lounge — match-on-action breakdowns",
            kind: "VIDEO",
            citation: "The Editors' Lounge, match-cut and match-on-action analyses (YouTube channel).",
            note: "Watch the analyses at quarter speed; the cut points are only visible then.",
          },
        ],
        quiz: {
          title: "Cutting on action",
          passMark: 70,
          questions: [
            {
              prompt: "Where should a match-on-action cut generally land?",
              kind: "SINGLE",
              options: [
                { key: "a", label: "At the start of the gesture, before motion begins", why: "The wind-up is slow and legible, so the seam shows." },
                { key: "b", label: "At peak velocity, mid-travel", correct: true, why: "Attention is locked on the moving subject, so a change elsewhere goes unnoticed." },
                { key: "c", label: "As the gesture decelerates into arrival", why: "Arrival reads as a click — the hand appears to arrive twice." },
                { key: "d", label: "Exactly on the audio transient", why: "Audio landmarks help, but the eye tracks the frame, not the waveform." },
              ],
              explanation:
                "The cut hides inside the fastest part of the motion, because that is when the viewer's attention is narrowest.",
            },
            {
              prompt: "Select every case where a visible cut is the better choice.",
              kind: "MULTI",
              options: [
                { key: "a", label: "A character takes power in a conversation", correct: true, why: "A visible break asserts a change in control." },
                { key: "b", label: "Thirty minutes pass between shots", correct: true, why: "An invisible cut would imply continuity in time that does not exist." },
                { key: "c", label: "You need the audience to feel urgency", correct: true, why: "Cutting early leaves an unresolved tension that reads as hurry." },
                { key: "d", label: "You want a scene to feel effortless and smooth", why: "That is the case for hiding the cut, not exposing it." },
              ],
              explanation:
                "Expose a cut when you need to signal a change of power, a change of time, or deliberate urgency.",
            },
            {
              prompt: "in one sentence, why do you keep overlap frames around a cut point?",
              kind: "SHORT",
              answerKey: ["match", "motion", "alternative", "room to move", "adjust"],
              explanation:
                "Overlap gives you material on both sides so the incoming motion can be matched, and so you can slide the cut without re-ripping footage.",
            },
          ],
        },
        task: {
          title: "Cut one gesture three ways",
          brief:
            "Take any two angles of the same simple action — even filmed on a phone. Build three versions: a cut at the wind-up, a cut at peak velocity, and a cut at arrival. Watch all three back to back with the sound off.",
          deliverable:
            "One file containing the three versions in order, plus two sentences on which read as a single action and why.",
          effortMins: 45,
          rubric: [
            { criterion: "All three cut points are genuinely different", weight: 30, levels: ["three distinct points", "two distinct", "one point repeated"] },
            { criterion: "Peak-velocity version reads as continuous", weight: 40, levels: ["seamless", "slightly visible", "reads as two actions"] },
            { criterion: "Explanation names what the eye was tracking", weight: 30, levels: ["specific", "general", "none"] },
          ],
        },
      },
      {
        title: "The invisible cut: transitions that earn their keep",
        type: "READING",
        readingMinutes: 12,
        summary:
          "Dissolves, wipes, speed ramps and match cuts all cost something. This lesson prices them: what each transition claims about time, and how to use one without the sequence looking like a template.",
        objectives: [
          "State what a dissolve claims about time that a cut does not",
          "Recognise the transition that is being used to hide a weak edit",
          "Choose a transition because of its meaning, not its motion",
        ],
        keyTerms: [
          { term: "Hard cut", definition: "An instantaneous change of shot, implying continuous time." },
          { term: "Dissolve", definition: "A gradual overlap of two shots, implying elapsed time or a shift in thought." },
          { term: "Match cut", definition: "A cut that links two shots through a shared shape, motion or sound." },
          { term: "Speed ramp", definition: "A change of playback rate inside a shot, used to compress or stretch a moment." },
        ],
        body: `## Every transition is a sentence

A hard cut says *and then*. A dissolve says *later, and differently*. A wipe says *meanwhile, over there*. A fade to black says *the chapter is over*.

Once you read transitions as grammar, the question stops being "which one looks good" and becomes "which sentence do I mean". Most scenes are a chain of *and then* — which is why the default is a cut, and why a dissolve in a chain of *and then* reads as a writer clearing their throat.

## The three legitimate reasons for a dissolve

1. **Time passes and nothing needs to be shown.** A dissolve is a compression of uninteresting time. Two days, no events worth a scene.
2. **A thought changes.** Dissolving from a face to what the person is remembering is an edit inside a mind, not inside a room.
3. **A tone shift.** Ending an act on a dissolve lets the audience exhale. Used once per film, it lands; used twice in a scene, it smears.

Everything else is probably a cut you are trying to soften because the two shots do not match. That is worth naming plainly: **a dissolve is often a note to yourself that one of the two shots is wrong**. Fix the shot, and the dissolve becomes unnecessary.

## Match cuts: the expensive kind

A match cut links two unrelated spaces through one shared form — a bone becoming a satellite, a hand becoming a wing. It is the most literary transition available, and it works once per sequence. The mechanics:

- **Match the dominant shape, not the whole composition.** The eye needs one continuous line.
- **Keep motion direction identical.** Reversing direction breaks the match even when the shape is perfect.
- **Carry one sound across the seam.** Audio is the glue nobody credits.

## Speed ramps and what they cost

Speeding footage up compresses duration and makes the world feel mechanical; slowing it down expands duration and makes the world feel significant. A ramp that does both in one shot says *this moment is simultaneously trivial and important*, which is why so many ramps feel like decoration.

Use a ramp when the change of rate is itself the point — a stunt, a realisation, a process you want the audience to inspect. Otherwise, cut to a closer shot at normal speed and you will usually get the emphasis for free.

### The test

Play the sequence with every transition replaced by a hard cut. Then play the original. If the original is better, the transitions were doing work. If it is not, they were doing makeup.`,
        workedExample: {
          title: "Replacing a dissolve with a better shot",
          steps: [
            "Find a dissolve you added because two shots did not sit together.",
            "Play around it. Identify whether the mismatch is screen direction, exposure or energy.",
            "Look for an unused take that solves that specific mismatch.",
            "Replace the dissolve with a hard cut on the new take.",
            "Watch again: if the cut now feels abrupt rather than wrong, you have found the real problem — usually pacing, not transition.",
          ],
          result:
            "A sequence with fewer transitions that reads faster, because each cut finishes a thought instead of apologising for one.",
        },
        commonMistakes: [
          {
            mistake: "Using a dissolve to cover a bad match",
            why: "The mismatch is still visible, just slower; the audience registers it as fog.",
            fix: "Replace one of the two shots rather than blending them.",
          },
          {
            mistake: "Putting a match cut in every act",
            why: "The device is rhetorical; repeating it makes it decorative.",
            fix: "One match cut per sequence, placed at the turn.",
          },
          {
            mistake: "Ramping speed to make a boring shot interesting",
            why: "Rate change does not add information; it announces the absence of it.",
            fix: "Cut to a different shot with more happening in it.",
          },
        ],
        resources: [
          {
            title: "Vashi Nedomansky — editing resources and cut analyses",
            kind: "REFERENCE",
            citation: "Nedomansky, V. (2019). VashiMorphic40 and editing analyses, vashivisuals.com.",
            note: "Practical breakdowns of how transitions are used in released films.",
          },
          {
            title: "Adobe — dissolve and transition reference",
            kind: "TOOL",
            citation: "Adobe Premiere Pro user guide, 'Transitions' reference pages.",
            note: "Use for exact parameter behaviour; not a guide to meaning.",
          },
        ],
        quiz: {
          title: "Transitions",
          passMark: 70,
          questions: [
            {
              prompt: "What does a dissolve claim that a hard cut does not?",
              kind: "SINGLE",
              options: [
                { key: "a", label: "That the scene is more important", why: "Importance is not what a dissolve encodes." },
                { key: "b", label: "That time has passed or a thought has shifted", correct: true, why: "The gradual overlap reads as elapsed time or an interior change." },
                { key: "c", label: "That the footage was shot on film", why: "A stylistic association at best, not the meaning." },
                { key: "d", label: "That the director is signalling the ending", why: "That is closer to a fade to black." },
              ],
              explanation: "A dissolve compresses or interiorises time; a cut asserts continuous time.",
            },
            {
              prompt: "Complete the sentence: a dissolve is often a note to yourself that ______.",
              kind: "SHORT",
              answerKey: ["a shot is wrong", "one of the shots", "mismatch", "the shots do not match", "cover a bad"],
              explanation:
                "Most dissolves applied mid-scene are covering a mismatch between two shots, not expressing time.",
            },
            {
              prompt: "Select every true statement about match cuts.",
              kind: "MULTI",
              options: [
                { key: "a", label: "They link two spaces through a shared shape", correct: true, why: "The continuous line is what carries the eye across the seam." },
                { key: "b", label: "Motion direction must stay consistent", correct: true, why: "Reversing direction breaks the perceived match." },
                { key: "c", label: "They bear repeating within one sequence", why: "Repetition turns rhetoric into decoration." },
                { key: "d", label: "Carrying a sound across the cut strengthens them", correct: true, why: "Audio glues the two shots together." },
              ],
              explanation: "Shape, direction and sound are the technical requirements; restraint is the aesthetic one.",
            },
          ],
        },
        task: {
          title: "Audit your transitions",
          brief:
            "Take a sequence you have already cut and remove every transition you cannot justify with one of the three legitimate reasons. Keep the file, then cut a version with no transitions at all. Watch both.",
          deliverable:
            "The no-transition version, plus a short list of which transitions you restored and which sentence each one says.",
          effortMins: 40,
          rubric: [
            { criterion: "Every restored transition has a stated meaning", weight: 45, levels: ["all stated", "some stated", "none"] },
            { criterion: "The stripped version still makes sense", weight: 35, levels: ["fully coherent", "mostly coherent", "falls apart"] },
            { criterion: "Judgement about which cuts were weak", weight: 20, levels: ["specific", "vague", "absent"] },
          ],
        },
      },
    ],
  },
  {
    title: "Sound",
    lessons: [
      {
        title: "Sound is half the edit, and usually the half that is missing",
        type: "READING",
        readingMinutes: 14,
        summary:
          "Audiences forgive soft focus and punish bad sound. This lesson covers the three layers every cut needs — dialogue, ambience and effect — and how to build them so a sequence sounds like a place rather than a track.",
        objectives: [
          "Build a three-layer sound bed for any sequence",
          "Diagnose why a technically clean mix still sounds empty",
          "Use silence deliberately rather than as an accident",
        ],
        keyTerms: [
          { term: "Room tone", definition: "The ambient sound of a location with no one speaking; the glue between shots." },
          { term: "Diegetic", definition: "Sound that exists inside the world of the scene." },
          { term: "Foley", definition: "Performed sound effects recorded in sync to picture." },
          { term: "Level", definition: "The loudness of a signal, usually measured in dBFS." },
        ],
        body: `## Three layers, always

A scene sounds real when three things are true at once: someone is talking, the room is breathing, and the objects are behaving like objects.

1. **Dialogue** — carries information. Target around −12 to −6 dBFS on peaks for a reference mix, with consistency between cuts more important than absolute loudness.
2. **Ambience** — carries place. A room tone bed under every shot; without it, cuts sound like buttons being pressed.
3. **Effects** — carry physics. A cup set down must meet a table. These do not need to be loud; they need to *exist* at the moments the eye expects them.

If your edit sounds thin, the cause is almost always layer two. Editors spend hours on dialogue and forget the room keeps making noise between lines.

## Why bad sound is worse than bad picture

The eye is tolerant: it will accept a soft shot, a slight colour mismatch, a jump in grain. The ear is not. A change in room tone between two shots registers as an error even when the viewer could not name it — they will say the edit "feels amateur" and blame the picture.

Three failures account for most of it:

- **Room tone discontinuity.** Two takes recorded in the same place still differ; patch with a bed of clean tone from the location.
- **Level jumps between speakers.** Even a 3 dB step reads as a different person. Ride the dialogue, do not normalise per clip.
- **Music covering dialogue.** If you cannot hear a line without concentrating, the music is 2–4 dB too loud, no matter how good it sounds solo.

## Silence as a tool

Silence is not an absence; it is a claim. Drop everything for half a second before a reveal and the audience leans in. Do it three times in a minute and it becomes a tic.

The practical version: keep a full ambient bed running under silence. True digital silence sounds like a technical fault, while a room with no dialogue sounds like a room.

### Building the bed

- Record 30 seconds of clean room tone on location. Every location. Always.
- Lay tone under the entire scene at −30 dBFS, then cut holes only where dialogue needs air.
- Add effects for anything the frame shows being handled. If it moves, it makes a sound.
- Check the sequence on a phone speaker. If the dialogue survives that, it survives anything.`,
        workedExample: {
          title: "Rescuing a dialogue scene that sounds empty",
          steps: [
            "Solo the dialogue track and listen to a single shot. Note the room tone underneath it.",
            "Cut to the next shot with dialogue soloed. Listen for the tone step at the seam.",
            "Lay location room tone beneath the whole scene at −30 dBFS.",
            "Add two effects where hands contact objects, timed frame-accurately.",
            "Re-check on a phone speaker, then in headphones.",
          ],
          result:
            "The same cuts, the same dialogue, but the scene now sounds like one continuous place — the seams stop being audible.",
        },
        commonMistakes: [
          {
            mistake: "Treating music as the fix for a thin mix",
            why: "Music adds a layer on top; the missing layer is underneath, and the emptiness remains audible through the music.",
            fix: "Add ambience first, then decide whether music is needed at all.",
          },
          {
            mistake: "Normalising every clip to the same peak",
            why: "Peak normalisation ignores perceived loudness, so quiet speech still sounds quiet.",
            fix: "Ride dialogue by ear against the scene average.",
          },
          {
            mistake: "Using digital silence for dramatic effect",
            why: "Zero signal reads as a dropout or a broken file, not as a moment.",
            fix: "Keep room tone running under the pause.",
          },
        ],
        resources: [
          {
            title: "David Sonnenschein — Sound Design: The Expressive Power of Music, Voice and Sound Effects",
            kind: "BOOK",
            citation: "Sonnenschein, D. (2001). Sound Design. Michael Wiese Productions.",
            note: "The chapters on narrative function of sound, not on plugin settings.",
          },
          {
            title: "BBC Academy — sound for video guides",
            kind: "READING",
            citation: "BBC Academy, 'Sound' production guides, bbc.co.uk/academy.",
            note: "Broadcast-grade practical advice on room tone and levels.",
          },
        ],
        quiz: {
          title: "Sound layers",
          passMark: 70,
          questions: [
            {
              prompt: "A sequence is cut correctly but sounds amateur. Which layer is most often missing?",
              kind: "SINGLE",
              options: [
                { key: "a", label: "Dialogue", why: "Dialogue is the layer editors never forget." },
                { key: "b", label: "Ambience / room tone", correct: true, why: "Missing tone makes every cut audible as a seam." },
                { key: "c", label: "Music", why: "Music is usually over-present, not missing." },
                { key: "d", label: "Voiceover", why: "A narrative layer, not a requirement of a scene." },
              ],
              explanation: "Room tone is the glue between shots; without it the ear hears the edit.",
            },
            {
              prompt: "Select every true statement about silence in a mix.",
              kind: "MULTI",
              options: [
                { key: "a", label: "Digital silence reads as a technical fault", correct: true, why: "Zero signal sounds like a dropout, not a pause." },
                { key: "b", label: "Keeping ambience under a pause sells it as a room", correct: true, why: "The world keeps breathing even when nobody speaks." },
                { key: "c", label: "Silence loses force if used repeatedly", correct: true, why: "It becomes a tic rather than a claim." },
                { key: "d", label: "Silence should always be filled with music", why: "That removes the tool entirely." },
              ],
              explanation: "Silence works when it is a room without dialogue, not an absence of signal.",
            },
            {
              prompt: "how loud should the ambient bed run under a dialogue scene, in dBFS?",
              kind: "SHORT",
              answerKey: ["-30", "30", "minus 30"],
              explanation: "Around −30 dBFS: present enough to bind the cuts, quiet enough to stay under dialogue.",
            },
          ],
        },
        task: {
          title: "Build a sound bed from scratch",
          brief:
            "Take a 30-second dialogue scene and rebuild its sound: room tone bed, two foley effects, and a level ride on the dialogue. Do not add music.",
          deliverable: "The rebuilt scene plus a note listing every layer you added and its level.",
          effortMins: 50,
          rubric: [
            { criterion: "Ambience is continuous with no audible seam", weight: 40, levels: ["seamless", "one seam", "audible seams"] },
            { criterion: "Effects are frame-accurate to the picture", weight: 30, levels: ["accurate", "close", "drifting"] },
            { criterion: "Dialogue levels ride consistently", weight: 30, levels: ["even", "occasionally uneven", "jumping"] },
          ],
        },
      },
    ],
  },
  {
    title: "Delivery",
    lessons: [
      {
        title: "Export settings that do not destroy your work",
        type: "READING",
        readingMinutes: 10,
        summary:
          "A finished cut can still arrive broken: wrong colour space, crushed blacks, audio out of phase, a file the client's machine will not open. This lesson covers the delivery checks that catch it before they do.",
        objectives: [
          "Choose codec, bitrate and colour settings from the destination, not from a preset",
          "Run a delivery checklist that catches the four most common failures",
          "Deliver a master plus a review copy without confusion",
        ],
        keyTerms: [
          { term: "Bitrate", definition: "Data per second of video; the main driver of visible compression artefacts." },
          { term: "Colour space", definition: "The gamut and transfer function a file is encoded in, e.g. Rec.709 or Rec.2020." },
          { term: "Master", definition: "The highest-quality reference file from which other versions are made." },
          { term: "Review copy", definition: "A lightweight file for approval, never for broadcast or final use." },
        ],
        body: `## Start from where it will be seen

Delivery is a reverse-engineering problem. Ask, in order:

1. Where will this play — broadcast, cinema, web, phone?
2. What does that destination accept — codec, container, bitrate, colour space?
3. What will the client actually open to review it?

Only then open the export dialog. Choosing a preset first is how people end up with 4:2:0 web files sent to a broadcaster.

## The four failures that catch people

**Colour space mismatch.** Graded in Rec.709 and delivered tagged as sRGB (or worse, untagged) and the shadows lift or crush on the client's screen. Always check the tag on the file you actually exported, not the timeline.

**Crushed blacks from a bitrate too low.** Flat grades fall apart first. If your grade has subtle shadow detail, budget 2–3× the bitrate a tutorial suggests.

**Audio out of phase.** A stereo track built from two mics a few centimetres apart can cancel in mono. Check a mono fold-down before you send anything.

**The master treated as a review copy.** Someone compresses the master to send it, then that copy becomes the file everyone uses. Name them differently and keep the master read-only.

## Two files, always

- **Master** — highest quality, correct colour tag, full audio, never re-encoded. Named with the project and version.
- **Review copy** — H.264, sensible bitrate, small enough to email, clearly labelled "review".

Adding a third file — a still frame or a five-second clip — for a colour sanity check saves an entire round of revisions, because the client can see the frame they are worried about before the argument starts.

### The pre-send checklist

- Play the whole file start to finish, once, out loud, in the delivered format.
- Check the last frame is not black unless intended.
- Check audio is in phase in mono.
- Confirm the colour tag.
- Confirm the filename contains the version.`,
        workedExample: {
          title: "Delivering to three destinations from one master",
          steps: [
            "Export a high-bitrate master in the grade's native colour space, audio untouched.",
            "Export a web review copy at H.264, matching the master's colour tag.",
            "Export a broadcast version only if required, applying the correct legal range and levels.",
            "Run the checklist on each file, in the format it will be watched in.",
            "Name each file with the version, then lock the master read-only.",
          ],
          result: "Three files with identical content and no accidental colour shifts; the master stays the only source of truth.",
        },
        commonMistakes: [
          {
            mistake: "Exporting straight to a web preset for a broadcast client",
            why: "The preset's colour space and bit depth are wrong for the destination.",
            fix: "Derive settings from the delivery spec, then save that as your own preset.",
          },
          {
            mistake: "Sending a low-bitrate file as a master",
            why: "Compression artefacts are baked in and cannot be graded out later.",
            fix: "Always export a high-bitrate master and derive review copies from it.",
          },
          {
            mistake: "Assuming the audio is fine because it played in the edit",
            why: "Phase cancellation only appears on a mono fold-down.",
            fix: "Check a mono sum before delivery.",
          },
        ],
        resources: [
          {
            title: "Adobe — export settings and colour management reference",
            kind: "TOOL",
            citation: "Adobe, Premiere Pro 'Export settings' and 'Color management' documentation.",
            note: "Read the colour-space section twice; it is where most mistakes live.",
          },
          {
            title: "European Broadcasting Union — delivery specifications",
            kind: "REFERENCE",
            citation: "EBU, technical delivery specifications (Tech 3320 / R 103 series).",
            note: "Example of a real delivery spec; useful to see how specific these are.",
          },
        ],
        quiz: {
          title: "Delivery",
          passMark: 70,
          questions: [
            {
              prompt: "What should decide your export settings?",
              kind: "SINGLE",
              options: [
                { key: "a", label: "The preset you always use", why: "Presets encode one destination's assumptions." },
                { key: "b", label: "The destination's specs and the grade's colour space", correct: true, why: "Delivery is reverse-engineered from where the file will play." },
                { key: "c", label: "The largest file size you can afford", why: "Size is a consequence, not a starting point." },
                { key: "d", label: "What the editing software recommends by default", why: "Defaults target generic web use." },
              ],
              explanation: "Start from the destination, then choose codec, bitrate and colour to suit it.",
            },
            {
              prompt: "Select every failure a pre-send checklist should catch.",
              kind: "MULTI",
              options: [
                { key: "a", label: "Colour space tagged incorrectly", correct: true, why: "Wrong tags lift or crush shadows on the client's display." },
                { key: "b", label: "Audio cancelling in mono", correct: true, why: "Phase problems only appear on a mono fold-down." },
                { key: "c", label: "Accidental black tail frames", correct: true, why: "Easy to miss and reads as a broken file." },
                { key: "d", label: "A creative decision you personally disagree with", why: "That is an editorial conversation, not a delivery check." },
              ],
              explanation: "The checklist is technical: colour tag, phase, tail, and version in the filename.",
            },
          ],
        },
        task: {
          title: "Write your own delivery checklist",
          brief:
            "Take a real project you have delivered, or a short sequence you have cut. Produce a master and a review copy, then run a written checklist against both files — not the timeline.",
          deliverable: "The two files plus the completed checklist, with any failures found and fixed.",
          effortMins: 35,
          rubric: [
            { criterion: "Settings follow stated destination requirements", weight: 40, levels: ["justified", "partly", "preset copied"] },
            { criterion: "Colour tag and mono phase verified on the files", weight: 35, levels: ["both verified", "one verified", "neither"] },
            { criterion: "Master and review copy clearly distinguished", weight: 25, levels: ["clear naming", "ambiguous", "interchangeable"] },
          ],
        },
      },
    ],
  },
];
