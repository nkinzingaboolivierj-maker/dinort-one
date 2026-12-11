/**
 * Computer literacy.
 *
 * Written for someone whose first computer may be a shared one: files that
 * vanish, accounts that get hijacked, spreadsheets that add up wrong. Every
 * lesson ends in a task on a real machine, not a diagram of one.
 */

import type { Course } from "../index";

export const COMPUTER_LITERACY: Course = {
  slug: "world-computer-literacy",
  title: "Computer Literacy: Files, Accounts, Spreadsheets, Safety",
  description:
    "Where files actually live, how accounts get taken over, and how to make a spreadsheet that does not lie — the four competencies every job assumes you already have.",
  skill: "Computer Literacy",
  level: "BEGINNER",
  hours: 6,
  modules: [
    {
      title: "Files and accounts",
      lessons: [
        {
          title: "Where your files actually are",
          type: "READING",
          readingMinutes: 11,
          summary:
            "Most 'lost file' disasters are a misunderstanding of one idea: a folder is a path, and a document is not its icon. Learn the path model and you can find anything, back it up, and stop saving work into a downloads folder you never open again.",
          objectives: [
            "Read and write a file path including folders and extensions",
            "Distinguish local storage from cloud storage and state the consequence for backups",
            "Apply a naming convention that makes files sortable and findable",
          ],
          keyTerms: [
            { term: "Path", definition: "The address of a file, listing folders from the drive root." },
            { term: "Extension", definition: "The part after the dot that tells the system which program opens the file." },
            { term: "Local", definition: "Stored on this device; gone if the device is lost, stolen or wiped." },
            { term: "Sync", definition: "A local copy kept identical to a cloud copy, in both directions." },
          ],
          workedExample: {
            title: "Finding a report someone 'saved somewhere'",
            steps: [
              "Search for the filename only — not the whole path — in the system search.",
              "Read the result path: /Users/aline/Documents/2026/Q1/report-final-v3.docx",
              "The path tells you: drive, user, folder chain, name, extension. That is the whole address.",
              "If it is in Downloads, it was never moved — and a device wipe would have destroyed it.",
            ],
            result: "The path is the location. Search finds it; folders organise it; backups preserve it.",
          },
          commonMistakes: [
            {
              mistake: "Saving everything to the Desktop",
              why: "It is local, unbacked, and clutters the one screen you look at most.",
              fix: "One folder per project, named by year and client; Desktop only for the current week.",
            },
            {
              mistake: "Relying on an email attachment as the only copy",
              why: "Mailboxes are not storage, and old attachments are hard to find again.",
              fix: "Save to a folder, then attach. The attachment is a delivery, not an archive.",
            },
          ],
          body: `## A file is an address, not an icon

The icon is a picture. What the system actually uses is a **path** — an ordered list of folders ending in a filename with an extension:

\`\`\`
/home/aline/Documents/2026/invoices/march-invoice.pdf
 └ drive ┘└ user ┘└ folder ┘ └ year ┘ └ folder ┘ └ name ┘└ ext ┘
\`\`\`

Two consequences worth internalising:

1. **The extension is a promise about format.** Renaming \`.docx\` to \`.pdf\` does not convert anything; it breaks the association. Convert with software, not with a name.
2. **A path is unique.** Two files with the same name cannot live in the same folder. When you cannot find something, it is almost never lost — it is in a different branch of the tree, or it was saved to a default folder you did not choose.

### Local vs cloud: the difference that matters

| | Local only | Cloud / synced |
|---|---|---|
| Device lost | Gone | Recoverable |
| No internet | Works | May be unavailable |
| Shared with a colleague | Copy by email | Shared link, one version |
| Accidental delete | Gone (unless recycle bin) | Recoverable for a window |

The rule: **anything you would be upset to lose twice belongs in at least two places**, and one of them should not be in the same building.

### Naming that sorts itself

A name that sorts correctly is a gift to your future self:

\`\`\`
2026-03-14_client-invoice_003.pdf
year-mo-dy  subject        sequence
\`\`\`

Because the date comes first and is zero-padded, a simple alphabetical sort arranges files chronologically. Add a version at the end (v1, v2) rather than "final", "final2", "final-really" — the last of those is always wrong.

### Two habits that prevent most data loss

1. **Ctrl/Cmd + S before anything risky** — and know where the default save location is.
2. **One project, one folder.** Everything for that project — documents, images, notes, exports — lives inside it. When the project ends, the folder is the archive.

> Verify a backup by restoring one file from it. A backup you have never restored is a hope, not a backup.
`,
          resources: [
            { title: "Microsoft — file naming and folder structure guidance", kind: "READING", citation: "Microsoft 365 documentation, file organisation and OneDrive sync.", free: true },
            { title: "Google — Workspace file organisation", kind: "READING", citation: "Google Workspace learning centre, Drive organisation.", free: true },
          ],
          quiz: {
            title: "Files and paths",
            passMark: 70,
            questions: [
              {
                prompt: "In /home/aline/Documents/2026/report.docx, what is 'report.docx'?",
                kind: "SINGLE",
                options: [
                  { key: "a", label: "A folder", why: "It is the last element, so it is the file itself." },
                  { key: "b", label: "The filename with its extension", correct: true, why: "Name plus extension identify the file and its format." },
                  { key: "c", label: "The drive", why: "The drive root is at the start of the path." },
                  { key: "d", label: "A shortcut", why: "Nothing indicates a shortcut." },
                ],
                explanation: "The final segment is the file; the extension declares the format.",
              },
              {
                prompt: "You rename report.docx to report.pdf. What have you done?",
                kind: "SINGLE",
                options: [
                  { key: "a", label: "Converted it to PDF", why: "Renaming does not change the contents." },
                  { key: "b", label: "Changed the label only — the file is still a Word document, now mislabelled", correct: true, why: "Conversion is done by software; the extension is only a name." },
                  { key: "c", label: "Compressed it", why: "No compression occurs." },
                  { key: "d", label: "Nothing at all", why: "Something changed: the name, and now the association is wrong." },
                ],
                explanation: "Extensions describe; they do not transform.",
              },
              {
                prompt: "Which naming scheme sorts chronologically by itself?",
                kind: "SINGLE",
                options: [
                  { key: "a", label: "invoice_march_final.pdf", why: "Alphabetical order ignores the month's meaning." },
                  { key: "b", label: "2026-03-14_invoice.pdf", correct: true, why: "Zero-padded ISO-style dates sort correctly as text." },
                  { key: "c", label: "final invoice.pdf", why: "No date at all." },
                  { key: "d", label: "Invoice (copy) 2.pdf", why: "Sorting by copy number means nothing." },
                ],
                explanation: "ISO dates sort as text — year, then month, then day.",
              },
            ],
          },
          task: {
            title: "Build a folder structure you can defend",
            brief:
              "Create a four-level structure for your real work or study (year / area / project / files). Move five existing files into it and rename them using the ISO-date convention. Then write down your backup rule: where the second copy lives and when it updates.",
            deliverable: "A screenshot or listing of the structure, five renamed files, and your written backup rule.",
            effortMins: 30,
            rubric: [
              { criterion: "Four levels present and consistently used", weight: 40, levels: ["Two levels", "Three", "Four", "Four with a stated rule for new files"] },
              { criterion: "Five files renamed by convention", weight: 35, levels: ["Two", "Three", "Four", "Five, all sortable"] },
              { criterion: "Backup rule written and specific", weight: 25, levels: ["Absent", "Vague", "Specific", "Specific with a restore test done"] },
            ],
          },
        },
        {
          title: "Passwords, two-factor and the three ways accounts fall",
          type: "READING",
          readingMinutes: 12,
          summary:
            "Almost no account is broken by guessing a clever password. It is broken by reuse, by a phishing page that looks right, or by an old password surfacing in a breach. Knowing the three routes points at the three fixes.",
          objectives: [
            "Explain why password reuse turns one breach into many",
            "Set up and use two-factor authentication, including recovery codes",
            "Recognise the common features of a phishing page",
          ],
          keyTerms: [
            { term: "Credential stuffing", definition: "Replaying leaked email+password pairs across other services." },
            { term: "Two-factor authentication (2FA)", definition: "A second proof of identity beyond a password." },
            { term: "Phishing", definition: "A fake page or message that harvests your credentials." },
            { term: "Password manager", definition: "Software that generates and stores a unique password per site." },
          ],
          workedExample: {
            title: "How one old password becomes five compromises",
            steps: [
              "A shopping site you used in 2019 is breached. Its database is sold.",
              "Your email and password appear in a list. Within hours, automated tools try that pair on email, banking, social media and cloud storage.",
              "Everywhere you reused it, the login succeeds — no hacking required, just replay.",
              "If 2FA is on for the mail account, the attacker cannot get in even with the correct password, and the chain stops.",
            ],
            result: "Reuse is the multiplier; 2FA is the circuit breaker.",
          },
          commonMistakes: [
            {
              mistake: "Using one strong password everywhere",
              why: "Strength does not help if it leaks once — every site gets the same key.",
              fix: "One unique password per site, generated and stored in a password manager.",
            },
            {
              mistake: "Storing recovery codes in the same place as the password",
              why: "Whoever gets one gets both, and account recovery becomes the attack path.",
              fix: "Print recovery codes or store them offline, separate from the password store.",
            },
          ],
          body: `## The three routes in

**1. Reuse.** If a password protects five accounts, a breach of any one of them exposes all five. Attackers do not need to target you; they replay lists at scale.

**2. Phishing.** A page that looks exactly like your bank's, reached from a link in a message about a "suspicious login". You type the password yourself, so no cryptography is defeated.

**3. Reset flows.** Your email account is the master key: anyone who controls it can reset everything else. This is why email deserves the strongest protection you have.

### What actually helps

- **Unique password per account.** Length beats complexity: four random words or a 16-character generated string beats an eight-character puzzle with one capital and a "!".
- **A password manager.** It makes unique passwords possible, and it will not be fooled by a lookalike domain — it matches on the real address, so it will not autofill on \`yourbank-secure-login.example\`.
- **2FA, ideally an app or a hardware key.** SMS is far better than nothing but is vulnerable to SIM swapping. App-based codes (TOTP) live on your device; a security key is the strongest common option.
- **Recovery codes, stored offline.** The number-one way people lose an account permanently is losing the second factor with no backup codes.

### Reading a phishing page in five seconds

1. **The domain**, character by character, before anything else. \`paypa1.com\`, \`rnicrosoft.com\`, \`yourbank.com.verify-login.example\` — the real domain is the last part before the first single slash.
2. **Urgency.** "Your account will be closed in 24 hours" is a pressure technique, not a business process.
3. **A request for a password or code.** No legitimate service asks for your password by message, and **nobody legitimate ever asks for your 2FA code.**
4. **A link that arrived unrequested** — especially one asking you to log in.
5. **Small errors.** Wrong logo version, odd wording, a sender address that is not the real domain.

Practical defence: **do not click the link — navigate to the site yourself.** Typing the address you already know bypasses the entire attack.

> If you think you entered a password on a phishing page: change that password immediately, change it anywhere it was reused, and check the account's active sessions for devices you do not recognise.
`,
          resources: [
            { title: "NIST — digital identity guidelines (passwords)", kind: "REFERENCE", citation: "NIST SP 800-63B, Digital Identity Guidelines: Authentication and Lifecycle Management.", free: true },
            { title: "Have I Been Pwned", kind: "TOOL", href: "https://haveibeenpwned.com/", citation: "Troy Hunt, Have I Been Pwned breach notification service.", free: true },
          ],
          quiz: {
            title: "Account safety",
            passMark: 75,
            questions: [
              {
                prompt: "What makes password reuse dangerous?",
                kind: "SINGLE",
                options: [
                  { key: "a", label: "It makes each password weaker to guess", why: "Length and randomness decide guessability, not reuse." },
                  { key: "b", label: "One breach exposes every account using that password", correct: true, why: "Credential stuffing replays leaked pairs at scale." },
                  { key: "c", label: "It slows down your computer", why: "No performance effect." },
                  { key: "d", label: "Sites can see each other's passwords", why: "Sites do not share password databases." },
                ],
                explanation: "Reuse turns one leak into many compromises.",
              },
              {
                prompt: "Someone messages you asking for the six-digit code just sent to your phone. You should:",
                kind: "SINGLE",
                options: [
                  { key: "a", label: "Send it — they say they are from support", why: "Anyone can claim to be support; the code is the account." },
                  { key: "b", label: "Never share it; a legitimate service will not ask for your 2FA code", correct: true, why: "The code exists precisely so it is not shareable." },
                  { key: "c", label: "Send half of it to be safe", why: "Partial codes have been used in real attacks." },
                  { key: "d", label: "Reply with your password instead", why: "That is strictly worse." },
                ],
                explanation: "No legitimate support process asks for your one-time code.",
              },
              {
                prompt: "In yourbank.com.verify-login.example, which part is the real domain?",
                kind: "SINGLE",
                options: [
                  { key: "a", label: "yourbank.com", why: "That is a subdomain of the site actually being visited." },
                  { key: "b", label: "verify-login.example", why: "Read the last two labels: 'example' is the registrable domain." },
                  { key: "c", label: "example", correct: true, why: "The registrable domain is the label before the public suffix — everything left of it is attacker-chosen." },
                  { key: "d", label: "The whole string is the domain", why: "Only the right-hand portion determines who owns the site." },
                ],
                explanation: "Read right to left until the public suffix — that owner is who you are dealing with.",
              },
            ],
          },
          task: {
            title: "Harden your three most valuable accounts",
            brief:
              "For your email, bank/mobile-money and main social account: (1) set a unique password from a manager or generated string; (2) turn on app-based 2FA; (3) save and store recovery codes offline; (4) review active sessions and sign out unknown devices; (5) check your email on a breach-notification service. Record what you changed, without recording the passwords themselves.",
            deliverable: "A five-step checklist marked done per account, plus one sentence on what surprised you.",
            effortMins: 40,
            rubric: [
              { criterion: "All five steps done for three accounts", weight: 50, levels: ["One account", "Two", "Three", "Three with recovery codes verified"] },
              { criterion: "Unique passwords actually unique", weight: 30, levels: ["Reused", "Two unique", "Three unique", "Three unique from a manager"] },
              { criterion: "No secrets written in the deliverable", weight: 20, levels: ["Passwords included", "Partial secrets", "None", "None, and the storage method is stated"] },
            ],
          },
        },
      ],
    },
    {
      title: "Spreadsheets that do not lie",
      lessons: [
        {
          title: "Spreadsheets: references, ranges and the four errors that cost money",
          type: "READING",
          readingMinutes: 13,
          summary:
            "A spreadsheet is a calculator with memory. The errors that ruin reports are not exotic: wrong ranges, hardcoded numbers, text that looks like a number, and pasted values losing their references. All four are preventable by habit.",
          objectives: [
            "Use relative and absolute references deliberately",
            "Write SUM, AVERAGE, COUNT and IF formulas over correct ranges",
            "Diagnose text-thath-looks-numeric, off-by-one ranges and #DIV/0! errors",
          ],
          keyTerms: [
            { term: "Relative reference", definition: "A1 style — shifts when the formula is copied." },
            { term: "Absolute reference", definition: "$A$1 — locked so copying does not shift it." },
            { term: "Range", definition: "A rectangular block such as A2:A100; includes both ends." },
            { term: "Hardcoding", definition: "Typing a number into a formula instead of referencing a cell." },
          ],
          workedExample: {
            title: "A total that is wrong by one row",
            steps: [
              "Data occupies A2:A101 (100 rows). A clerk writes =SUM(A2:A100) and gets 99 rows.",
              "The missing row is the last one — often the largest or the newest, so the total is quietly low.",
              "Fix: =SUM(A2:A101), or better, =SUM(A:A) minus the header via a table reference.",
              "Add a check: =COUNTA(A2:A101) should equal the number of records you expect.",
            ],
            result: "Always reconcile count against total. A range error is invisible without a second number to check it.",
          },
          commonMistakes: [
            {
              mistake: "Typing numbers into formulas",
              why: "The value cannot be updated, and the sheet silently stops matching its inputs.",
              fix: "Put the number in a labelled cell and reference it absolutely ($B$1).",
            },
            {
              mistake: "Pasting values over formulas",
              why: "The calculation is destroyed; only a frozen number remains.",
              fix: "Paste special → formulas, or paste values into a separate archive sheet.",
            },
          ],
          body: `## Four errors, and how to catch each

**1. The off-by-one range.** \`=SUM(B2:B100)\` when the data runs to B101. It looks right and is wrong. Catch it with a count check: \`=COUNTA(B2:B101)\` should equal your expected record count.

**2. Hardcoded constants.** \`=C2*1.18\` buries a VAT rate in a formula. Six months later the rate changes and nobody knows why the totals differ between sheets. Put the rate in one cell, reference it with an absolute reference \`=$B$1\`, and change one place.

**3. Numbers stored as text.** A cell showing \`1 200\` with a leading space or an apostrophe is text; \`SUM\` ignores it and the total is short while every cell looks fine. Symptoms: the value sits left-aligned by default, and there is no right-click "sum" total. Fix with VALUE(), TRIM(), or re-import properly.

**4. \`#DIV/0!\`.** Dividing by a count that is zero — often because a filter or a range returned nothing. Wrap it: \`=IFERROR(A2/B2, 0)\` or, better, \`=IF(B2=0, "", A2/B2)\` so an empty result is visible as empty rather than a fake zero.

### The reference discipline

| Type | Looks like | Copies as | Use for |
|---|---|---|---|
| Relative | A2 | B2, C2… | Column by column |
| Absolute | $A$2 | $A$2 | One fixed input |
| Mixed | $A2 or A$2 | Locks row or column | Grid tables |

The classic error is filling a rate down a column and watching the reference walk off the input cell. If a whole column of results goes wrong at once, suspect a missing \`$\`.

### Three functions that cover most work

\`=SUM(range)\` — totals. \`=AVERAGE(range)\` — but check for blanks and text, which are ignored in a way that can mislead. \`=COUNTIF(range, criteria)\` — counts records meeting a condition, which is where most reporting questions actually live.

For decisions: \`=IF(condition, value_if_true, value_if_false)\`, kept shallow. If a formula needs four nested IFs, it needs a lookup table instead.

> The professional habit: **every spreadsheet has a check cell.** One formula at the top that must equal an independently known number. If the check fails, nothing in the sheet is trusted.
`,
          resources: [
            { title: "Microsoft — Excel function reference", kind: "REFERENCE", citation: "Microsoft Support, Excel functions (alphabetical) reference.", free: true },
            { title: "LibreOffice Calc guide", kind: "READING", citation: "The Document Foundation, LibreOffice Calc Guide, chapters on formulas and functions.", free: true },
          ],
          quiz: {
            title: "Spreadsheet correctness",
            passMark: 75,
            questions: [
              {
                prompt: "Data is in C2:C51. Which formula totals all of it?",
                kind: "SINGLE",
                options: [
                  { key: "a", label: "=SUM(C2:C50)", why: "Misses the last row." },
                  { key: "b", label: "=SUM(C2:C51)", correct: true, why: "Both ends are included; C51 is the 50th data row." },
                  { key: "c", label: "=SUM(C1:C51)", why: "Includes the header cell, which is text and would be ignored — but it is still the wrong statement of intent." },
                  { key: "d", label: "=SUM(C)", why: "Not valid syntax." },
                ],
                explanation: "Ranges include both ends; verify with COUNTA.",
              },
              {
                prompt: "A column of amounts sums lower than expected, yet every cell looks like a number. Most likely cause?",
                kind: "SINGLE",
                options: [
                  { key: "a", label: "The font is wrong", why: "Formatting does not change values." },
                  { key: "b", label: "Some values are stored as text and are ignored by SUM", correct: true, why: "Text cells are skipped by SUM, often after an import or a stray apostrophe." },
                  { key: "c", label: "The file is corrupted", why: "Unlikely; text-typed numbers are far more common." },
                  { key: "d", label: "SUM has a limit of 20 values", why: "No such limit in any mainstream spreadsheet." },
                ],
                explanation: "Check alignment and COUNTA vs COUNT; convert with VALUE or re-import.",
              },
              {
                prompt: "Why write =IF(B2=0, \"\", A2/B2) instead of =A2/B2?",
                kind: "SINGLE",
                options: [
                  { key: "a", label: "It is faster", why: "Speed is not the reason." },
                  { key: "b", label: "It avoids #DIV/0! and shows blank rather than a misleading zero", correct: true, why: "A blank is honest; a fabricated 0 is not." },
                  { key: "c", label: "It rounds the result", why: "Rounding needs ROUND." },
                  { key: "d", label: "It protects the formula from being copied", why: "Copying is unaffected." },
                ],
                explanation: "Guard the denominator; show blank when there is no data.",
              },
            ],
          },
          task: {
            title: "Build a small ledger with a check cell",
            brief:
              "Make a 20-row expense sheet: date, description, category, amount. Add SUM totals per category with COUNTIF, an average, and a check cell that must equal an independently computed total (add three rows by hand separately). Deliberately introduce a text-typed number, show that the check fails, then fix it and show the check passing.",
            deliverable: "The sheet with its check cell, plus two screenshots or notes: check failing, check passing.",
            effortMins: 50,
            rubric: [
              { criterion: "Formulas used, not typed totals", weight: 40, levels: ["Typed totals", "Some formulas", "All formulas", "Formulas plus a check cell"] },
              { criterion: "Error demonstrated and diagnosed", weight: 35, levels: ["Not attempted", "Introduced only", "Diagnosed", "Diagnosed and fixed with the cause named"] },
              { criterion: "Sheet readable by someone else", weight: 25, levels: ["Unclear", "Headers only", "Clear", "Clear with units and a note"] },
            ],
          },
        },
      ],
    },
  ],
};
