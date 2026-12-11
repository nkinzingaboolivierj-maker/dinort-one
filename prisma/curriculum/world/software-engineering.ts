/**
 * Software engineering.
 *
 * Deliberately not "learn a language". The material is about change: version
 * control as a safety net, tests as the definition of correct, and interfaces
 * as the thing other people are allowed to depend on.
 */

import type { Course } from "../index";

export const SOFTWARE_ENGINEERING: Course = {
  slug: "world-software-engineering",
  title: "Software Engineering: Change Without Breaking Things",
  description:
    "Version control, tests and interfaces — the three practices that let one person change code that other people depend on, and still sleep.",
  skill: "Software Engineering",
  level: "INTERMEDIATE",
  hours: 8,
  modules: [
    {
      title: "Make change safe",
      lessons: [
        {
          title: "Version control is a safety net, not a filing cabinet",
          type: "READING",
          readingMinutes: 12,
          summary:
            "Git's value is not that it stores history — it is that it lets you try something risky and get back to a known-good state in seconds. Used that way, it changes how boldly you work.",
          objectives: [
            "Explain a commit as a snapshot with a parent, not a diff of a file",
            "Use branches to isolate work and a merge to integrate it",
            "Recover from a mistaken change using revert or reset deliberately",
          ],
          keyTerms: [
            { term: "Commit", definition: "An immutable snapshot of the whole tree with a pointer to its parent and a message." },
            { term: "Branch", definition: "A movable label pointing at a commit — cheap, not a copy of the code." },
            { term: "Merge", definition: "Combining two lines of history, with conflicts where the same lines changed." },
            { term: "Revert", definition: "A new commit that undoes an earlier one; safe because it preserves history." },
          ],
          workedExample: {
            title: "A risky refactor, undone in one command",
            steps: [
              "Create a branch: git switch -c refactor-parser. The main line is untouched.",
              "Commit in small steps with messages that say why, not what.",
              "The refactor breaks an edge case. You do not debug on the main branch — you compare: git diff main.",
              "If it is hopeless: git switch main and delete the branch. The code is exactly as it was; nothing was risked.",
            ],
            result: "The branch made the experiment free. That, not archival, is what version control buys.",
          },
          commonMistakes: [
            {
              mistake: "Committing everything in one 40-file change called 'updates'",
              why: "It cannot be reviewed, understood or reverted selectively.",
              fix: "One logical change per commit, with a message stating the reason.",
            },
            {
              mistake: "Using git reset --hard on shared history",
              why: "It rewrites commits other people already have, causing exactly the damage you were trying to avoid.",
              fix: "Use git revert on anything already pushed; reset only on your own local commits.",
            },
          ],
          body: `## Snapshots, not deltas

A commit is a **snapshot of the entire tree** plus a pointer to its parent. Git stores it efficiently by content, so a snapshot is cheap — but the mental model matters: checking out an old commit gives you the whole project as it was, not a set of patches to apply.

That is why recovery is trivial. You are never reconstructing; you are returning to a state that still exists.

### The three places your work lives

\`\`\`
working directory  --add-->  staging area  --commit-->  history
     (edited)                  (chosen)                  (snapshots)
\`\`\`

The staging area is the part people skip, and it is the useful part: it lets you commit **part** of your edits, so a commit can be one coherent idea even if you touched four files while thinking.

### Branches are labels

A branch is a movable pointer to a commit — 40 bytes, not a copy of your project. Creating one is instant and has no cost. Therefore: **branch for anything you are not certain about.** The main line stays shippable, and experiments can be abandoned without regret.

### The five commands that cover 90% of work

\`\`\`bash
git status                 # what changed, what is staged
git diff                   # the actual lines, before you commit
git add -p                 # stage deliberately, hunk by hunk
git commit -m "why, not what"
git log --oneline --graph  # where you are in history
\`\`\`

And the two escapes:

\`\`\`bash
git revert <commit>        # safe undo — a new commit that reverses an old one
git reset --hard <commit>  # destructive; local-only, never on shared history
\`\`\`

### What a good commit message contains

Not "fixed bug". Instead: *"Retry uploads once on 5xx, because mobile networks drop the first attempt"* — the change is visible in the diff; the **reason** is not, and the reason is what a future reader needs.

> The habit that separates people who use git from people who are protected by it: **commit before you experiment, and branch when you are not sure.** Both cost seconds and remove most of the fear from the work.
`,
          resources: [
            { title: "Pro Git (free book)", kind: "BOOK", href: "https://git-scm.com/book/en/v2", citation: "Chacon S., Straub B., Pro Git, 2nd ed., Apress, 2014.", free: true },
            { title: "Git — reference manual", kind: "REFERENCE", href: "https://git-scm.com/docs", citation: "Git project documentation.", free: true },
          ],
          quiz: {
            title: "Version control",
            passMark: 75,
            questions: [
              {
                prompt: "What is a commit?",
                kind: "SINGLE",
                options: [
                  { key: "a", label: "A diff of the lines you changed", why: "Diffs are computed for display; the commit stores a tree snapshot." },
                  { key: "b", label: "A snapshot of the project tree with a parent pointer and message", correct: true, why: "That structure is what makes returning to any state possible." },
                  { key: "c", label: "A push to the server", why: "Committing is local; pushing is a separate step." },
                  { key: "d", label: "A backup of your whole disk", why: "Only the project tree." },
                ],
                explanation: "Snapshot plus parent pointer = history you can return to.",
              },
              {
                prompt: "Your risky refactor is a mess and it is already pushed. What is the safe undo?",
                kind: "SINGLE",
                options: [
                  { key: "a", label: "git reset --hard on the shared branch", why: "Rewrites history others depend on." },
                  { key: "b", label: "git revert — a new commit that reverses the change", correct: true, why: "It preserves history, so everyone else's copy still makes sense." },
                  { key: "c", label: "Delete the repository and re-clone", why: "Destroys local work and does not fix shared history." },
                  { key: "d", label: "Force push the previous commit", why: "Same problem as reset: shared history rewritten." },
                ],
                explanation: "Revert for anything already shared; reset only for local commits.",
              },
              {
                prompt: "Why stage changes in hunks with git add -p?",
                kind: "SINGLE",
                options: [
                  { key: "a", label: "It makes commits larger", why: "It makes them smaller and coherent." },
                  { key: "b", label: "It lets one commit contain one idea even if several files changed", correct: true, why: "Reviewable, revertable history is built from coherent commits." },
                  { key: "c", label: "It is required by git", why: "It is optional." },
                  { key: "d", label: "It bypasses tests", why: "It has nothing to do with tests." },
                ],
                explanation: "Coherent commits are the unit of review and of undo.",
              },
            ],
          },
          task: {
            title: "Practise the escape hatches",
            brief:
              "In a throwaway repository: make three commits; create a branch, break something, and abandon the branch; on the main line, make a bad commit, revert it, and confirm the code returns to the previous state. Show the git log graph at each stage and write one sentence per command on when you would use it in real work.",
            deliverable: "The log output at three stages plus the command notes.",
            effortMins: 40,
            rubric: [
              { criterion: "Branch abandoned cleanly and main untouched", weight: 35, levels: ["Not done", "Partial", "Done", "Done with log shown"] },
              { criterion: "Revert demonstrated with history preserved", weight: 35, levels: ["Not done", "Attempted", "Done", "Done and explained why revert over reset"] },
              { criterion: "Notes are usable in real work", weight: 30, levels: ["Definitions copied", "Vague", "Specific", "Specific with a decision rule"] },
            ],
          },
        },
        {
          title: "Tests are the definition of correct",
          type: "READING",
          readingMinutes: 13,
          summary:
            "A test is not proof that code is right — it is a statement of what 'right' means that a machine will re-check forever. Written at the boundary of a behaviour, tests let you change code without re-reading all of it.",
          objectives: [
            "Write a test that fails for the right reason before making it pass",
            "Distinguish a unit test from an integration test by what it is allowed to touch",
            "Recognise a brittle test and rewrite it around behaviour",
          ],
          keyTerms: [
            { term: "Assertion", definition: "The claim a test makes about the result." },
            { term: "Regression", definition: "Something that used to work and now does not." },
            { term: "Brittle test", definition: "A test that fails for reasons unrelated to behaviour — usually because it asserts on internals." },
            { term: "Fixture", definition: "The known input state a test starts from." },
          ],
          workedExample: {
            title: "A test that earns its place",
            steps: [
              "Behaviour: a score is clamped to the range 0..1.",
              "Test: expect(clamp(1.4)).toBe(1) and expect(clamp(-0.2)).toBe(0) — two boundaries, no internals.",
              "It fails first (the function does not exist), then passes once written.",
              "Refactor the function freely afterwards: the test does not care how clamping is implemented, only that the boundary holds.",
            ],
            result: "Assert on behaviour and the test survives refactoring; assert on internals and every refactor becomes a test rewrite.",
          },
          commonMistakes: [
            {
              mistake: "Writing tests that mirror the implementation line by line",
              why: "They pass whether or not the behaviour is right, and break on every refactor.",
              fix: "Name the test after a rule, and assert on inputs and outputs.",
            },
            {
              mistake: "Testing only the happy path",
              why: "Errors, empty inputs, and boundaries are where the bugs are.",
              fix: "For every rule, test the boundary and one invalid input.",
            },
          ],
          body: `## Tests are executable specification

A written requirement drifts. A test does not: if it passes, the machine just re-confirmed the behaviour, every time, without opinion. That is why a small suite of honest tests is worth more than a large document of intentions.

### The three properties of a useful test

1. **It fails for the right reason first.** Write the assertion, watch it fail, then implement. A test that has never failed has never proved anything.
2. **It describes behaviour, not structure.** \`clamps a score above 1\` survives a refactor; \`calls the private helper\` does not.
3. **It is fast enough to run constantly.** A test you avoid running is documentation, not protection.

### Unit vs integration

| | Unit | Integration |
|---|---|---|
| Scope | One function or module | Several parts plus a real dependency |
| Speed | Milliseconds | Seconds |
| Failure signal | Precise | Ambiguous but realistic |
| Best at | Rules and boundaries | Wiring, queries, serialisation |

You need both, in that proportion: many unit tests for the rules, a few integration tests to prove the parts actually meet. A codebase with only integration tests is slow and its failures point everywhere; one with only unit tests can pass while the app is broken.

### What to test, when you cannot test everything

- **Boundaries:** 0, 1, one more than the maximum, one less than the minimum.
- **Errors:** invalid input, missing record, the third party that times out.
- **Money and permissions:** anything where being wrong is expensive or unsafe.
- **Bugs you have fixed:** every fixed bug gets a test, so it stays fixed. That is the highest-value test in the suite, because it encodes real pain.

### Brittleness has a signature

A test fails, you change nothing, and it passes on the next run. Or a test breaks every time someone renames a variable. Both mean the test is asserting on something that is not the behaviour. The fix is not "make the test more lenient" — it is to move the assertion out to the boundary of the thing you actually care about.

> Rule worth adopting: **a test suite that nobody trusts is worse than no tests,** because it teaches the team to ignore red.
`,
          resources: [
            { title: "Martin Fowler — testing guide", kind: "READING", href: "https://martinfowler.com/testing/", citation: "Fowler M., collection on test strategy, mocks and test pyramids.", free: true },
            { title: "Vitest documentation", kind: "REFERENCE", href: "https://vitest.dev/", citation: "Vitest, API and assertion reference.", free: true },
          ],
          quiz: {
            title: "Testing",
            passMark: 75,
            questions: [
              {
                prompt: "Why write the test before the implementation?",
                kind: "SINGLE",
                options: [
                  { key: "a", label: "It is faster to type", why: "Speed is not the argument." },
                  { key: "b", label: "Seeing it fail proves the test actually checks the behaviour", correct: true, why: "A test that has never failed may be asserting nothing." },
                  { key: "c", label: "It removes the need to refactor", why: "The opposite: it makes refactoring safe." },
                  { key: "d", label: "It is required by CI", why: "CI runs whatever exists; order is a human choice." },
                ],
                explanation: "A red first run is the proof that the test has teeth.",
              },
              {
                prompt: "Which test is most likely brittle?",
                kind: "SINGLE",
                options: [
                  { key: "a", label: "clamp(1.4) returns 1", why: "Behaviour at a boundary — robust." },
                  { key: "b", label: "The function calls an internal helper exactly twice", correct: true, why: "Asserts on structure, so any refactor breaks it." },
                  { key: "c", label: "An empty list returns an empty list", why: "Behaviour on an edge case." },
                  { key: "d", label: "An invalid decision returns 422", why: "Behaviour at a boundary." },
                ],
                explanation: "Internal call counts are structure, not behaviour.",
              },
              {
                prompt: "Every time you fix a production bug, what should you add?",
                kind: "SINGLE",
                options: [
                  { key: "a", label: "A comment in the code", why: "Comments do not re-check anything." },
                  { key: "b", label: "A test that reproduces the bug and now passes", correct: true, why: "It encodes the real failure so it cannot silently return." },
                  { key: "c", label: "A larger test suite in general", why: "Generic additions do not cover the specific failure." },
                  { key: "d", label: "A note in the changelog only", why: "Records the fix but does not protect it." },
                ],
                explanation: "Regression tests are the highest-value tests you will ever write.",
              },
            ],
          },
          task: {
            title: "Write three tests for a rule you own",
            brief:
              "Pick one rule from your own work (a validation, a price calculation, a permission check). Write three tests: a normal case, a boundary, and an invalid input. Run them before the code is correct so you can show one failing, then make them pass. Include a sentence on what would have to break for each test to catch a real bug.",
            deliverable: "The test code, one failing run and one passing run, and the three 'what this catches' sentences.",
            effortMins: 45,
            rubric: [
              { criterion: "Normal, boundary and invalid case all present", weight: 40, levels: ["One", "Two", "Three", "Three with named boundaries"] },
              { criterion: "Assertions describe behaviour, not internals", weight: 35, levels: ["Internals", "Mixed", "Behaviour", "Behaviour and readable names"] },
              { criterion: "Failure shown, then pass", weight: 25, levels: ["Only pass", "Described only", "Both shown", "Both shown with the failing reason stated"] },
            ],
          },
        },
      ],
    },
  ],
};
