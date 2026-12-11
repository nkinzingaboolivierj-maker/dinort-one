import type { Module } from "./types";

/**
 * "The first fifty million" — a course on getting paid for creative work.
 * Every lesson is about money, prices, terms and the record of what happened,
 * because that is the part of the craft nobody teaches.
 */
export const money: Module[] = [
  {
    title: "Pricing",
    lessons: [
      {
        title: "Pricing work you have never done before",
        type: "READING",
        readingMinutes: 13,
        summary:
          "You cannot price from experience you do not have. This lesson gives a repeatable method: estimate hours, set a floor from your own cost of living, choose a pricing shape, and write the boundary into the quote.",
        objectives: [
          "Compute a defensible day rate from personal cost and utilisation",
          "Choose between hourly, day, fixed and value pricing",
          "Write scope boundaries into a quote so revisions are not free",
        ],
        keyTerms: [
          { term: "Day rate", definition: "Price for one working day; the base unit of most creative work." },
          { term: "Utilisation", definition: "Proportion of working days you can actually bill for." },
          { term: "Fixed price", definition: "A price for a defined deliverable, regardless of hours taken." },
          { term: "Revision round", definition: "A bounded set of changes included in the price; further rounds are charged." },
        ],
        body: `## The floor before the market

Before comparing yourself to anyone, compute the number you cannot go below.

\`\`\`
annual_cost = rent + food + transport + insurance + equipment replacement + tax reserve + savings
working_days = 220                # after weekends, holidays, illness
billable_days = working_days × 0.6  # utilisation — the rest is admin, sales, learning
floor_day_rate = annual_cost ÷ billable_days
\`\`\`

If annual cost is $18,000 and billable days are 132, the floor is roughly $136 per day. Anything below that is paying for the privilege of working.

The 60% utilisation figure is the part people skip, and it is the part that makes the number real. You cannot bill for every weekday; roughly 40% goes to finding the next job.

## Four shapes, four risks

| Shape | Protects | Risks |
| --- | --- | --- |
| Hourly | You, from scope creep | Punishes efficiency; clients feel surveilled |
| Day rate | Both, roughly | Requires estimating days accurately |
| Fixed price | The client | You absorb overruns |
| Value price | Both | Requires knowing what the outcome is worth |

Most freelancers should default to **day rate** for work of uncertain length, and **fixed price** only for work they have done before and can estimate.

## Write the boundary down

Every quote needs three boundaries, even in an email:

1. **What is included** — deliverable, format, length, number of revision rounds.
2. **What is excluded** — extra shoots, additional formats, stock licensing, travel.
3. **What happens after** — the rate for a further revision round and for any addition.

\`\`\`
Included: one 30-second cut, two revision rounds, delivery in 1080p.
Excluded: music licensing, additional formats, re-shoots.
A third revision round is $180 and starts within 48 hours.
\`\`\`

That paragraph prevents more arguments than any contract clause, because it is the part clients actually read.

## Raising the number later

Raise your rate for new clients first. Existing clients can be given notice — "from March my day rate is $380; your current project is unaffected" — which is honest and usually accepted, because the alternative is losing the relationship entirely.

### The test

Read your quote aloud. If you cannot say the number without hedging, it is below your floor, or you have not done the arithmetic. Both are fixable.`,
        workedExample: {
          title: "Pricing a first video project",
          steps: [
            "Compute annual cost and billable days; derive the floor day rate.",
            "Estimate days honestly for pre-production, shoot, edit and revisions.",
            "Multiply days by day rate; compare against the client's apparent budget.",
            "Choose day rate rather than fixed price, because the work is new to you.",
            "Write inclusions, exclusions and the cost of a further revision round.",
          ],
          result: "A quote defensible from arithmetic, with the boundary written in the message rather than implied.",
        },
        commonMistakes: [
          {
            mistake: "Pricing from a competitor's website",
            why: "You do not know their costs, utilisation or quality of life.",
            fix: "Compute your floor first; then position relative to it.",
          },
          {
            mistake: "Assuming 100% utilisation",
            why: "It inflates the day rate on paper and makes you feel you are undercharging when you are not.",
            fix: "Use 55–65% for planning.",
          },
          {
            mistake: "Offering unlimited revisions",
            why: "One client can consume the profit from three.",
            fix: "Bound the rounds and price the third.",
          },
        ],
        resources: [
          {
            title: "Freelancers Union — rate-setting guidance",
            kind: "READING",
            citation: "Freelancers Union, resources on setting rates and contracts.",
            note: "US-oriented but the arithmetic translates.",
          },
          {
            title: "Jessica Hische — 'In-house vs freelance' and pricing essays",
            kind: "READING",
            citation: "Hisce, J. Essays on freelance pricing and client relationships.",
            note: "Candid about the emotional side of quoting.",
          },
        ],
        quiz: {
          title: "Pricing",
          passMark: 70,
          questions: [
            {
              prompt: "What is a utilisation rate in this context?",
              kind: "SINGLE",
              options: [
                { key: "a", label: "How many clients you have", why: "Not the concept." },
                { key: "b", label: "The share of working days you can actually bill", correct: true, why: "The rest goes to admin, sales and learning." },
                { key: "c", label: "The speed of your editing", why: "Related to efficiency, not the rate." },
                { key: "d", label: "The tax you owe", why: "A separate calculation." },
              ],
              explanation: "Utilisation is billable days ÷ working days, typically 0.55–0.65.",
            },
            {
              prompt: "Select every boundary a quote should state.",
              kind: "MULTI",
              options: [
                { key: "a", label: "What is included", correct: true, why: "Defines the deliverable." },
                { key: "b", label: "What is excluded", correct: true, why: "Prevents assumptions becoming free work." },
                { key: "c", label: "The cost of further revisions", correct: true, why: "Turns a conflict into a transaction." },
                { key: "d", label: "How much you enjoy the project", why: "Not a commercial term." },
              ],
              explanation: "Included, excluded, and what happens next.",
            },
            {
              prompt: "which pricing shape usually suits work of uncertain length?",
              kind: "SHORT",
              answerKey: ["day rate", "day", "daily"],
              explanation: "Day rate shares the uncertainty of scope without punishing efficiency.",
            },
          ],
        },
        task: {
          title: "Build your own rate card",
          brief:
            "Compute your floor day rate from real personal costs. Then produce a one-page rate card with three project shapes, inclusions, exclusions and revision terms.",
          deliverable: "The arithmetic (spreadsheet or notes), the rate card, and one paragraph of the quote email.",
          effortMins: 50,
          rubric: [
            { criterion: "Floor rate derived from real costs and realistic utilisation", weight: 40, levels: ["real numbers", "estimates", "guessed"] },
            { criterion: "Three pricing shapes with clear scope", weight: 30, levels: ["three", "two", "one"] },
            { criterion: "Boundaries written into the quote language", weight: 30, levels: ["written", "implied", "absent"] },
          ],
        },
      },
      {
        title: "Contracts that keep you paid",
        type: "READING",
        readingMinutes: 12,
        summary:
          "The clause that matters is not the one about creativity; it is the one about what happens when the invoice is late. This lesson covers the five clauses worth having and how to talk about them without sounding like a lawyer.",
        objectives: [
          "Identify the five clauses that prevent most disputes",
          "Set a payment schedule that funds the work",
          "Handle a client who wants to 'sort it out later'",
        ],
        keyTerms: [
          { term: "Deposit", definition: "A payment before work begins, usually 30–50%." },
          { term: "Net 30", definition: "Payment due 30 days after invoice; common but not in your interest alone." },
          { term: "Kill fee", definition: "Payment for time committed if a project is cancelled." },
          { term: "Late fee", definition: "A stated charge applied after the payment deadline." },
        ],
        body: `## The five clauses

1. **Scope and revision rounds.** What exactly is delivered, and how many rounds of changes are included.
2. **Payment schedule.** 30–50% before work begins, a second tranche at a milestone, and the remainder on delivery. Not 100% on completion.
3. **Late payment terms.** Interest or a flat fee after the due date, stated numerically.
4. **Cancellation / kill fee.** If the project stops, you are paid for committed time.
5. **Ownership transfer.** Rights pass to the client when the final invoice is paid — not when the files are sent.

That fifth clause is the one people forget, and it is the only leverage you have after delivery.

## Payment schedule that funds the work

\`\`\`
deposit        40%   on signing — this buys your calendar
milestone      30%   on accepted first cut
final          30%   on delivery, before final files are released
\`\`\`

With a deposit, a cancelled project costs you time, not money. Without one, you have lent a stranger your month.

## Talking about terms without sounding legal

> "I work with a 40% deposit and two milestone payments — it keeps the schedule honest on both sides. The contract is one page; here it is."

Framing terms as a description of *how you work* rather than a defensive demand makes them normal. The clients who react badly to that framing are the ones the terms exist for.

## When a client says "we'll sort it out later"

Say: "Happy to — I'll send the one-pager as a formality so we both have the dates." Then send it. The refusal to sign a one-page document that only describes what was already agreed is itself the answer.

## Invoices

- Number sequentially and keep a register.
- State the due date, not just the issue date.
- Reference the purchase order if there is one; a missing PO number can delay payment by a month inside some companies.
- Send on time, every time. Late invoices are late payments.

### The uncomfortable arithmetic

If invoices over 60 days late exceed one month of expenses, you are not a freelancer with a cash-flow problem — you are an unpaid lender. Change terms before changing clients.`,
        workedExample: {
          title: "Restructuring a bad payment arrangement",
          steps: [
            "Identify the current schedule: 100% on completion, no cancellation clause.",
            "Propose a 40/30/30 schedule with delivery gated on final payment.",
            "Add a kill fee for committed time and a numeric late fee.",
            "Add ownership transfer on final payment.",
            "Present as a one-page description of how you work, not as a demand.",
          ],
          result: "The same project, now funded through its own timeline, with the final files as leverage rather than as a hope.",
        },
        commonMistakes: [
          {
            mistake: "Transferring files before final payment",
            why: "You lose the only leverage you have.",
            fix: "Deliver a watermarked or lower-resolution cut until payment clears.",
          },
          {
            mistake: "Accepting 'we always pay within 90 days'",
            why: "You are financing their cash flow for free.",
            fix: "State your terms; if they cannot be met, price the delay in.",
          },
          {
            mistake: "No kill fee",
            why: "Cancelled work still consumed the weeks you could have sold.",
            fix: "Charge a percentage of committed time on cancellation.",
          },
        ],
        resources: [
          {
            title: "Docracy / Creative contracts templates",
            kind: "REFERENCE",
            citation: "Docracy, open contract templates for creative work.",
            note: "Starting points, not legal advice.",
          },
          {
            title: "Freelancers Union — contract basics",
            kind: "READING",
            citation: "Freelancers Union, 'Contracts' resource section.",
            note: "Plain-language explanations of the clauses that matter most.",
          },
        ],
        quiz: {
          title: "Contracts",
          passMark: 70,
          questions: [
            {
              prompt: "When should ownership of the delivered work transfer to the client?",
              kind: "SINGLE",
              options: [
                { key: "a", label: "When the files are sent", why: "You lose your leverage at the moment of delivery." },
                { key: "b", label: "When the final invoice is paid", correct: true, why: "Payment gating is your only post-delivery leverage." },
                { key: "c", label: "When the contract is signed", why: "That would transfer rights before any work exists." },
                { key: "d", label: "Never", why: "Clients need to use the work they paid for." },
              ],
              explanation: "Rights pass on final payment; delivery is a preview until then.",
            },
            {
              prompt: "Select every clause that prevents a common dispute.",
              kind: "MULTI",
              options: [
                { key: "a", label: "Scope and number of revision rounds", correct: true, why: "Prevents unlimited free changes." },
                { key: "b", label: "Payment schedule with a deposit", correct: true, why: "Funds the work and reduces cancellation risk." },
                { key: "c", label: "Kill fee on cancellation", correct: true, why: "Pays for committed time." },
                { key: "d", label: "A clause banning feedback", why: "Unrealistic and unhelpful." },
              ],
              explanation: "Scope, schedule, cancellation, late fees, ownership transfer.",
            },
          ],
        },
        task: {
          title: "Write your one-page terms",
          brief:
            "Draft a one-page agreement with the five clauses, written in plain language, and a payment schedule you would actually enforce. Then write the three-sentence message you would send with it.",
          deliverable: "The one-pager plus the message, and a note on which clause you expect to be challenged on.",
          effortMins: 45,
          rubric: [
            { criterion: "All five clauses present and specific", weight: 45, levels: ["five specific", "three or four", "generic"] },
            { criterion: "Payment schedule funds the work", weight: 30, levels: ["deposit + milestones", "milestones only", "on completion"] },
            { criterion: "Framing message is non-defensive", weight: 25, levels: ["how I work", "neutral", "accusatory"] },
          ],
        },
      },
    ],
  },
];
