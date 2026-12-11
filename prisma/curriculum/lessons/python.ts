import type { Module } from "./types";

/**
 * Python — taught as a tool that survives contact with real data.
 *
 * The lessons assume the reader will be handed a messy CSV at work, not a
 * greenfield project. Everything here is aimed at that day.
 */
export const python: Module[] = [
  {
    title: "Data That Fights Back",
    lessons: [
      {
        title: "Reading a messy CSV without losing your afternoon",
        type: "READING",
        readingMinutes: 15,
        summary:
          "Real files have inconsistent quoting, missing values, mixed types and a stray footer. This lesson walks through reading one defensively, then proving what you loaded is what the file actually said.",
        objectives: [
          "Read a CSV with explicit encoding and dialect rather than guessing",
          "Separate parsing errors from missing data",
          "Prove row counts reconcile after cleaning",
        ],
        keyTerms: [
          { term: "Encoding", definition: "How bytes map to characters; wrong guesses produce mojibake or hard errors." },
          { term: "Dialect", definition: "Delimiter, quote character and line terminator of a specific file." },
          { term: "Sentinel value", definition: "A string like 'N/A' or '-999' used in place of a real missing value." },
          { term: "Reconciliation", definition: "Proving the count/values you loaded match the source file." },
        ],
        body: `## Never let the reader guess

\`\`\`python
import csv

with open("export.csv", "r", encoding="utf-8-sig", newline="") as f:
    reader = csv.DictReader(f, delimiter=";", quotechar='"')
    rows = list(reader)
\`\`\`

Four decisions are explicit here and each one is a bug if left implicit:

- **\`encoding="utf-8-sig"\`** strips a byte-order mark if present. Without it, your first column name becomes \`"\\ufeffid"\` and every lookup fails with a KeyError that looks like a phantom.
- **\`newline=""\`** lets the csv module handle line endings. Omitting it produces blank rows on Windows exports.
- **\`delimiter=";"\`** because European spreadsheet exports often use semicolons. Guessing commas silently produces one giant column.
- **\`csv\` rather than splitting on commas**, because quoted fields can contain commas — including in the address column of every customer file you will ever receive.

## Prove what you loaded

After reading, before cleaning:

\`\`\`python
print(len(rows))
print(rows[0])
print({k: type(v).__name__ for k, v in rows[0].items()})
\`\`\`

This is not debugging decoration. It is the evidence that the file parsed the way you think it did. Three checks catch most failures:

1. **Row count** against a word-processor line count (subtract one for the header).
2. **First row** rendered as a dict — you can see if names are shifted by one.
3. **Types** — everything from a CSV is a string, so seeing \`str\` for a price column is correct, not wrong.

## Missing data is not an error

A \`None\` in a numeric column is information. A \`ValueError\` during conversion is a message about the file. Keep them separate:

\`\`\`python
def to_float(v):
    if v is None or v.strip() in {"", "N/A", "-"}:
        return None
    return float(v.replace(",", ""))
\`\`\`

The difference matters because missing values can be counted and reported, while a crash tells you nothing. Count them and put the count in your output — "1,204 rows, 37 missing prices" is a result; a traceback is a delay.

## Reconcile

At the end of cleaning, assert the invariant:

\`\`\`python
loaded = len(rows)
kept = len(clean)
dropped = loaded - kept - missing
assert dropped == 0, f"{dropped} rows unaccounted for"
\`\`\`

If your cleaning step silently drops rows, every number downstream is wrong and nobody will know. This assertion is the difference between a script and an instrument.`,
        workedExample: {
          title: "A supplier file with three defects",
          steps: [
            "Open the file in a text editor and confirm the delimiter and any BOM.",
            "Read with csv.DictReader using explicit encoding and dialect.",
            "Print row count, first row and field types; compare to a manual count.",
            "Normalise missing sentinels to None, counting each one.",
            "Assert loaded == kept + dropped and report all three numbers.",
          ],
          result:
            "A loaded dataset where every row is accounted for and every missing value is counted rather than silently converted to zero.",
        },
        commonMistakes: [
          {
            mistake: "Reading with pandas' default and moving on",
            why: "Defaults guess encoding and dialect; when the guess is wrong you get a plausible-looking wrong table.",
            fix: "Read explicitly once, print the shapes, then trust the defaults.",
          },
          {
            mistake: "Filling missing numbers with zero",
            why: "Zero is a value. Averages, sums and ratios all become wrong in a way that looks right.",
            fix: "Keep None and report the count.",
          },
          {
            mistake: "Splitting on commas instead of using the csv module",
            why: "Any quoted field containing a comma shifts every column after it.",
            fix: "Always use csv.reader or csv.DictReader.",
          },
        ],
        resources: [
          {
            title: "Python documentation — csv module",
            kind: "REFERENCE",
            href: "https://docs.python.org/3/library/csv.html",
            note: "The 'Dialects and formatting parameters' section is the one worth reading.",
          },
          {
            title: "Python documentation — codecs and encodings",
            kind: "REFERENCE",
            href: "https://docs.python.org/3/library/codecs.html",
            note: "Explains utf-8-sig and why the BOM exists.",
          },
        ],
        quiz: {
          title: "Reading messy CSVs",
          passMark: 70,
          questions: [
            {
              prompt: "What does encoding='utf-8-sig' prevent?",
              kind: "SINGLE",
              options: [
                { key: "a", label: "Commas inside quoted fields splitting columns", why: "That is the csv module's job." },
                { key: "b", label: "A byte-order mark becoming part of the first column name", correct: true, why: "The BOM otherwise appears as \\ufeff before the first header." },
                { key: "c", label: "Blank rows caused by Windows line endings", why: "newline='' handles that." },
                { key: "d", label: "Unicode characters being lost", why: "It affects only the leading BOM." },
              ],
              explanation: "utf-8-sig strips a leading BOM so the first header name is clean.",
            },
            {
              prompt: "Why is filling a missing price with 0 dangerous?",
              kind: "SINGLE",
              options: [
                { key: "a", label: "It raises a TypeError", why: "It does not; that is why it is dangerous." },
                { key: "b", label: "It makes sums and averages wrong while looking plausible", correct: true, why: "Zero participates in arithmetic as a real observation." },
                { key: "c", label: "It uses more memory", why: "Irrelevant to correctness." },
                { key: "d", label: "It changes the file encoding", why: "Nothing to do with encoding." },
              ],
              explanation: "Zero is a value. Missing is not; conflating them corrupts every aggregate.",
            },
            {
              prompt: "in one sentence, what should you assert after cleaning a file?",
              kind: "SHORT",
              answerKey: ["loaded", "accounted", "rows", "reconcile", "count"],
              explanation:
                "Assert that every loaded row is accounted for as kept or explicitly dropped, and report the three counts.",
            },
          ],
        },
        task: {
          title: "Load a real file defensively",
          brief:
            "Find a real CSV — a bank export, an open dataset, anything messy. Read it with explicit encoding and dialect, count missing values across each column, and reconcile row counts.",
          deliverable: "The script plus a short output showing row counts, missing-value counts per column, and the reconciliation assertion passing.",
          effortMins: 50,
          rubric: [
            { criterion: "Encoding and dialect are explicit", weight: 30, levels: ["both explicit", "one explicit", "defaults"] },
            { criterion: "Missing values counted, not filled", weight: 40, levels: ["counted by column", "counted total", "filled with 0"] },
            { criterion: "Reconciliation assertion present and passing", weight: 30, levels: ["present", "partial", "absent"] },
          ],
        },
      },
      {
        title: "Functions that fail loudly",
        type: "READING",
        readingMinutes: 12,
        summary:
          "A function that returns None on failure hides bugs for months. This lesson covers explicit errors, narrow exceptions, and the difference between a value error and a programming error.",
        objectives: [
          "Raise a specific exception type for a specific failure",
          "Catch only what you can actually handle",
          "Distinguish user error from programmer error",
        ],
        keyTerms: [
          { term: "Exception", definition: "A signal that a normal code path cannot continue." },
          { term: "Bare except", definition: "`except:` catches everything, including KeyboardInterrupt; almost always a bug." },
          { term: "Fail fast", definition: "Detect and report a problem at the point it occurs, not downstream." },
          { term: "Invariant", definition: "A condition that must always hold; violating it is a programmer error." },
        ],
        body: `## Returning None is a silent lie

\`\`\`python
def find_user(email):
    for u in users:
        if u.email == email:
            return u
    return None   # caller will forget to check
\`\`\`

The caller writes \`u.plan\`, gets \`AttributeError: 'NoneType' object has no attribute 'plan'\` sixty lines later, and the traceback points at innocent code. A worse version: the caller writes \`if u:\` and treats "user has no plan" and "user does not exist" as the same case.

If absence is exceptional, raise:

\`\`\`python
class UserNotFound(LookupError):
    pass

def find_user(email):
    for u in users:
        if u.email == email:
            return u
    raise UserNotFound(f"no user with email {email!r}")
\`\`\`

Now the failure carries a name, a message and a location. If absence is *normal* — a search box, an optional lookup — return \`None\` and document it. The decision is about whether the caller can proceed, and it should be deliberate.

## Catch only what you can handle

\`\`\`python
try:
    total = int(raw)
except ValueError:
    total = 0
    errors.append(f"{raw!r} is not a number")
\`\`\`

This catches one thing, converts it to a decision, and keeps a record. Compare:

\`\`\`python
try:
    do_everything()
except Exception:
    pass
\`\`\`

That second form catches a typo in a variable name, a network outage, a disk-full error and a \`KeyboardInterrupt\` attempt, and throws all of them away. The bug rate of code like this approaches one per line.

## Names matter more than classes

The built-ins are usually enough: \`ValueError\` for a right type with a wrong value, \`TypeError\` for a wrong type, \`KeyError\`/\`LookupError\` for absence, \`PermissionError\` for access. Reach for a custom exception when callers need to handle a *domain* failure differently — \`PaymentDeclined\` is worth its own class; \`InvalidQuantity\` is a \`ValueError\` with a good message.

## Messages are part of the interface

\`raise ValueError("bad input")\` tells a future reader nothing. Include the value, what was expected, and where it came from:

\`\`\`python
raise ValueError(f"quantity must be 1-99, got {qty!r} for order {order_id}")
\`\`\`

That message is what someone will read at 3am. Write it for them.`,
        workedExample: {
          title: "Turning a silent None into a diagnosed failure",
          steps: [
            "Find a function that returns None to indicate failure.",
            "Ask: can the caller proceed without the value? If no, it is exceptional.",
            "Define an exception class named for the domain failure.",
            "Raise it with the value and the context in the message.",
            "Update callers to catch that specific class, and nothing broader.",
          ],
          result: "Failures appear at the point of cause with a message that identifies the input, instead of surfacing later as an AttributeError.",
        },
        commonMistakes: [
          {
            mistake: "except Exception: pass",
            why: "It swallows programmer errors and real outages identically.",
            fix: "Catch the narrowest type you can handle and log the rest.",
          },
          {
            mistake: "Raising Exception('error')",
            why: "Callers cannot distinguish it from anything else and the message carries no diagnosis.",
            fix: "Use a specific built-in or a named custom class, with the offending value in the message.",
          },
          {
            mistake: "Validating input in five places",
            why: "Scattered checks mean the rules drift apart and none is authoritative.",
            fix: "Validate once at the boundary; let a single function own the rule.",
          },
        ],
        resources: [
          {
            title: "Python documentation — errors and exceptions",
            kind: "REFERENCE",
            href: "https://docs.python.org/3/tutorial/errors.html",
            note: "The chapter on defining custom exceptions is enough to start.",
          },
          {
            title: "PEP 8 — programming recommendations",
            kind: "REFERENCE",
            href: "https://peps.python.org/pep-0008/#programming-recommendations",
            note: "Short section on when to use exceptions and when to return values.",
          },
        ],
        quiz: {
          title: "Failing loudly",
          passMark: 70,
          questions: [
            {
              prompt: "When should a lookup function raise instead of returning None?",
              kind: "SINGLE",
              options: [
                { key: "a", label: "Always — None is never acceptable", why: "Optional lookups legitimately return None." },
                { key: "b", label: "When the caller cannot meaningfully proceed without the value", correct: true, why: "Exceptional means the normal path cannot continue." },
                { key: "c", label: "When it is faster", why: "Performance is not the criterion here." },
                { key: "d", label: "Only in libraries, never in scripts", why: "The same reasoning applies everywhere." },
              ],
              explanation: "Absence is exceptional when the caller has no sensible fallback.",
            },
            {
              prompt: "Select every reason `except Exception: pass` is dangerous.",
              kind: "MULTI",
              options: [
                { key: "a", label: "It hides programmer errors like typos", correct: true, why: "Name errors and attribute errors vanish silently." },
                { key: "b", label: "It hides infrastructure failures", correct: true, why: "Network and disk errors disappear with no record." },
                { key: "c", label: "It leaves no trace for debugging", correct: true, why: "No log, no message, no type." },
                { key: "d", label: "It is slower than a targeted except", why: "Speed is not the issue; correctness is." },
              ],
              explanation: "Blanket suppression destroys the information you need to fix anything.",
            },
            {
              prompt: "what should an exception message always include?",
              kind: "SHORT",
              answerKey: ["value", "context", "what", "expected", "input"],
              explanation: "The offending value and what was expected — enough for someone to diagnose without a debugger.",
            },
          ],
        },
        task: {
          title: "Harden one function",
          brief:
            "Take a function you have written that returns None on failure. Rewrite it to raise a domain-specific exception with a diagnostic message, and update every caller to handle only that exception.",
          deliverable: "Before and after code, plus a note on which callers needed a fallback and which should now fail.",
          effortMins: 40,
          rubric: [
            { criterion: "Exception is domain-specific, not generic", weight: 35, levels: ["named class", "built-in specific", "generic Exception"] },
            { criterion: "Message contains value and context", weight: 35, levels: ["both", "value only", "neither"] },
            { criterion: "Callers catch narrowly", weight: 30, levels: ["specific", "mixed", "broad"] },
          ],
        },
      },
      {
        title: "Testing the parts that will actually break",
        type: "READING",
        readingMinutes: 13,
        summary:
          "A test suite is not a measure of quality; it is a record of decisions. This lesson teaches writing tests for boundaries, error paths and regressions — the places where software actually fails.",
        objectives: [
          "Write a test that fails for the right reason",
          "Cover boundaries rather than happy paths",
          "Turn a production bug into a permanent regression test",
        ],
        keyTerms: [
          { term: "Regression test", definition: "A test written after a bug, so that bug can never return unnoticed." },
          { term: "Boundary", definition: "The edge of a valid range — 0, 1, the maximum, one past it." },
          { term: "Fixture", definition: "Reusable setup for tests, ideally explicit and small." },
          { term: "Arrange-act-assert", definition: "Test structure: set up, do the thing, check one outcome." },
        ],
        body: `## Test the argument, not the arithmetic

\`\`\`python
def test_add():
    assert add(2, 2) == 4
\`\`\`

This test can only fail if Python is broken. It documents nothing and prevents nothing. Meanwhile the actual bugs live in the cases nobody wrote:

\`\`\`python
def test_add_rejects_non_numbers():
    with pytest.raises(TypeError):
        add("2", 2)

def test_add_handles_negative():
    assert add(-2, 2) == 0

def test_add_at_max():
    assert add(MAX, 0) == MAX

def test_add_over_max_raises():
    with pytest.raises(OverflowError):
        add(MAX, 1)
\`\`\`

Four tests, four decisions recorded: types are enforced, negatives are legal, the maximum is inclusive, and overflow is refused rather than wrapped.

## Boundaries are where software fails

For any range check, three inputs matter: just inside, exactly at the edge, just outside. For any loop, the empty case and the single-item case. For any parser, the empty string and the string containing your delimiter inside quotes.

A useful habit: before writing the implementation, write the boundary tests. They force you to decide what "legal" means, in a form that will still be true in a year.

## From bug to regression test

When something breaks in production, the sequence is:

1. Reproduce it as a failing test, using the real input if you can.
2. Fix the code.
3. Watch the test pass.
4. Keep the test forever.

Step 1 is the one people skip because it is slow. It is the only step that guarantees you fixed the *bug* and not a symptom.

## Tests are documentation with teeth

A reader who opens your module and finds ten tests knows more about its contract than a reader who opens a docstring. Name tests as sentences: \`test_rejects_empty_email\`, \`test_retries_once_on_timeout\`. The test name is the specification.`,
        workedExample: {
          title: "Turning a reported bug into a test",
          steps: [
            "Take the reported input that broke production.",
            "Write a test asserting the correct behaviour; run it and confirm it fails for the stated reason.",
            "Fix the code until the test passes.",
            "Add adjacent boundary tests one step either side of the bug.",
            "Commit the test with the fix, in the same change.",
          ],
          result: "The bug is fixed once and cannot silently return; the boundary cases around it are now specified.",
        },
        commonMistakes: [
          {
            mistake: "Testing only the happy path",
            why: "Happy paths rarely fail; error paths do, and they are untested.",
            fix: "For every function, write one error or boundary test.",
          },
          {
            mistake: "Asserting on log output or internal calls",
            why: "Those change with refactors and the test breaks without a behaviour change.",
            fix: "Assert on returned values and raised exceptions.",
          },
          {
            mistake: "Fixing the bug without a failing test first",
            why: "You cannot know the test would have caught it.",
            fix: "Reproduce as a failing test, then fix.",
          },
        ],
        resources: [
          {
            title: "pytest documentation — get started",
            kind: "TOOL",
            href: "https://docs.pytest.org/en/stable/getting-started.html",
            note: "Enough to write your first twenty tests without a framework debate.",
          },
          {
            title: "Python documentation — unittest",
            kind: "REFERENCE",
            href: "https://docs.python.org/3/library/unittest.html",
            note: "Stdlib alternative if you cannot add dependencies.",
          },
        ],
        quiz: {
          title: "Testing",
          passMark: 70,
          questions: [
            {
              prompt: "What is the first step after a production bug is reported?",
              kind: "SINGLE",
              options: [
                { key: "a", label: "Patch the code and deploy", why: "You may fix a symptom and never learn the cause." },
                { key: "b", label: "Reproduce it as a failing test", correct: true, why: "The failing test proves the bug and guards the fix." },
                { key: "c", label: "Write documentation about it", why: "Useful later, not first." },
                { key: "d", label: "Add logging and wait", why: "Observation without reproduction delays the fix." },
              ],
              explanation: "Reproduce as a test, fix, keep the test forever.",
            },
            {
              prompt: "Select every input that belongs in a boundary test for a range check.",
              kind: "MULTI",
              options: [
                { key: "a", label: "Just inside the range", correct: true, why: "Confirms legal values are accepted." },
                { key: "b", label: "Exactly at the edge", correct: true, why: "Off-by-one errors live here." },
                { key: "c", label: "Just outside the range", correct: true, why: "Confirms rejection actually happens." },
                { key: "d", label: "A random value from the middle, twice", why: "Redundant with a; adds no decision." },
              ],
              explanation: "Inside, at the edge, and outside — those three cover off-by-one.",
            },
          ],
        },
        task: {
          title: "Write the tests you have been avoiding",
          brief:
            "Pick a function you wrote that has no tests. Write four tests: a happy path, a boundary, an error case, and one that documents a subtle decision. Run them and fix whatever they reveal.",
          deliverable: "The test file plus a note on which test caught a real defect.",
          effortMins: 45,
          rubric: [
            { criterion: "Tests cover boundary and error, not only happy path", weight: 45, levels: ["all four", "two or three", "happy path only"] },
            { criterion: "Tests fail for the right reason when broken", weight: 35, levels: ["verified", "assumed", "not checked"] },
            { criterion: "Test names read as specifications", weight: 20, levels: ["sentence-like", "mixed", "test_1 style"] },
          ],
        },
      },
    ],
  },
  {
    title: "Working With People",
    lessons: [
      {
        title: "Git when the branch is on fire",
        type: "READING",
        readingMinutes: 12,
        summary:
          "Most Git advice assumes a calm repository. This lesson covers the three situations people actually panic in — a mistaken commit, a conflicting rebase, and a force-push — and what is recoverable.",
        objectives: [
          "Recover work after a mistaken commit or reset",
          "Resolve a conflict without losing either side",
          "Know which destructive commands are safe and which are not",
        ],
        keyTerms: [
          { term: "Reflog", definition: "Git's local record of where HEAD has been; the undo history for almost everything." },
          { term: "Detached HEAD", definition: "A checkout of a commit rather than a branch; new commits are not on any branch." },
          { term: "Force push", definition: "Overwrites the remote branch; can delete other people's commits." },
          { term: "Conflict hunk", definition: "The specific region of a file where two changes collide." },
        ],
        body: `## The reflog is the undo button

Almost every "I lost my work" story ends with \`git reflog\`.

\`\`\`bash
git reflog
# 5f2c1ab HEAD@{0}: reset: moving to HEAD~1
# 91d8b3c HEAD@{1}: commit: add invoice totals
\`\`\`

The commit you "lost" by resetting is still there, by hash. \`git branch rescue 91d8b3c\` brings it back. Commits are not deleted by reset, rebase or amend — they become unreachable, and the reflog keeps them reachable for weeks.

The commands that genuinely destroy work are the ones that delete unreachable commits: \`git gc --prune=now\` and \`git push --force\` to a shared branch. Nothing else in this lesson is dangerous.

## Committed to the wrong branch

\`\`\`bash
git switch correct-branch
git cherry-pick <sha>
git switch wrong-branch
git reset --hard HEAD~1     # only if not pushed
\`\`\`

If it *was* pushed, do not reset: revert it. \`git revert <sha>\` creates a new commit that undoes the change, leaving history intact for everyone who already pulled.

## Resolving a conflict without losing either side

Open the file and you will see:

\`\`\`
<<<<<<< HEAD
total = sum(prices)
=======
total = sum(prices, Decimal("0"))
>>>>>>> feature/decimals
\`\`\`

Three options: take yours, take theirs, or write the version that is actually correct — which is often neither, but a merge of the *intent* behind both.

The rule that prevents disasters: **never resolve a conflict by deleting a hunk you do not understand.** Ask what it was for. A hunk removed "to make the build pass" is a future outage.

## Force-push, precisely

\`\`\`bash
git push --force-with-lease
\`\`\`

\`--force-with-lease\` refuses the push if the remote has commits you have not seen. Plain \`--force\` overwrites them. On a branch only you use, either is fine; on a shared branch, both are unacceptable, because they rewrite history other people have based work on.

### The habit

Before any destructive command, run \`git status\` and \`git log --oneline -5\`. Ten seconds of reading prevents most of the incidents that end in "reclone and start again".`,
        workedExample: {
          title: "Recovering a reset commit",
          steps: [
            "Run git reflog and find the commit hash before the reset.",
            "Create a rescue branch at that hash: git branch rescue <sha>.",
            "Inspect the rescue branch: git log --oneline -5 rescue.",
            "Cherry-pick or merge the needed commits back onto the working branch.",
            "Delete the rescue branch once confirmed.",
          ],
          result: "The 'lost' work is restored without rewriting anyone else's history.",
        },
        commonMistakes: [
          {
            mistake: "Using --force on a shared branch",
            why: "It deletes commits other people have based work on and cannot be undone remotely.",
            fix: "Use --force-with-lease, or revert instead of rewriting.",
          },
          {
            mistake: "Resetting a pushed commit to 'undo' it",
            why: "Everyone who pulled now has a divergent history.",
            fix: "Revert, which adds a commit rather than removing one.",
          },
          {
            mistake: "Deleting conflict markers by hand without reading",
            why: "You may silently remove a hunk that fixed a real bug.",
            fix: "Understand each hunk before resolving it.",
          },
        ],
        resources: [
          {
            title: "Pro Git — Git branching and rewriting history",
            kind: "BOOK",
            href: "https://git-scm.com/book/en/v2",
            note: "Chapters 3 and 7; free online.",
          },
          {
            title: "Git documentation — git-reflog",
            kind: "REFERENCE",
            href: "https://git-scm.com/docs/git-reflog",
            note: "Read the examples section.",
          },
        ],
        quiz: {
          title: "Git recovery",
          passMark: 70,
          questions: [
            {
              prompt: "You reset --hard and think you lost a commit. What do you check first?",
              kind: "SINGLE",
              options: [
                { key: "a", label: "The remote backup", why: "The commit may never have been pushed." },
                { key: "b", label: "git reflog", correct: true, why: "It records where HEAD has been, by hash." },
                { key: "c", label: "The operating system's recycle bin", why: "Git objects are not user files." },
                { key: "d", label: "git gc", why: "That would prune the very objects you want." },
              ],
              explanation: "Reflog keeps unreachable commits reachable; you can branch from the hash.",
            },
            {
              prompt: "Select every statement that is true about --force-with-lease.",
              kind: "MULTI",
              options: [
                { key: "a", label: "It refuses the push if the remote has unseen commits", correct: true, why: "That is its entire purpose." },
                { key: "b", label: "It is safer than plain --force on shared branches", correct: true, why: "It cannot silently discard someone else's work." },
                { key: "c", label: "It still rewrites history on the branch", correct: true, why: "It is a force push with a safety check, not a merge." },
                { key: "d", label: "It makes rewriting a shared branch acceptable", why: "It reduces risk; it does not make it acceptable." },
              ],
              explanation: "It is a guard rail, not a licence.",
            },
            {
              prompt: "what command undoes an already-pushed commit without rewriting history?",
              kind: "SHORT",
              answerKey: ["revert", "git revert"],
              explanation: "git revert creates a new commit that reverses the change, leaving history intact.",
            },
          ],
        },
        task: {
          title: "Practise the fire drill",
          brief:
            "In a throwaway repository, create a commit, reset --hard past it, then recover it via the reflog. Then create a conflict on purpose, resolve it by merging both intents, and record what you did.",
          deliverable: "A shell transcript of the recovery plus a short note on the conflict resolution.",
          effortMins: 35,
          rubric: [
            { criterion: "Commit recovered without reflog help", weight: 40, levels: ["independent", "with hints", "not recovered"] },
            { criterion: "Conflict resolved preserving both intents", weight: 40, levels: ["both", "one", "deleted a hunk"] },
            { criterion: "Transcript shows the commands actually used", weight: 20, levels: ["complete", "partial", "absent"] },
          ],
        },
      },
    ],
  },
];
