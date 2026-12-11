import type { Module } from "./types";

/** Customer support — written answers, de-escalation, and escalation that keeps its promises. */
export const support: Module[] = [
  {
    title: "The Written Answer",
    lessons: [
      {
        title: "Answering the question that was asked",
        type: "READING",
        readingMinutes: 11,
        summary:
          "Most support replies are accurate and useless. This lesson covers the structure of a reply that resolves the issue in the first message — answer first, context second, next step last — and the three cases where you must not answer immediately.",
        objectives: [
          "Write replies that lead with the answer",
          "Recognise when answering fast creates a second ticket",
          "Keep a single thread of ownership per customer",
        ],
        keyTerms: [
          { term: "First-contact resolution", definition: "Resolving an issue in the first reply, without follow-up." },
          { term: "Thread ownership", definition: "One named person responsible for a ticket until it closes." },
          { term: "Internal notes", definition: "Information for colleagues, never shown to the customer." },
          { term: "Escalation", definition: "Handing a ticket to someone with more authority or access." },
        ],
        body: `## Answer first

A support reply has three parts and one order:

1. **The answer** — in the first sentence. If the answer is "yes, but with a caveat", the yes comes first.
2. **Why / context** — only as much as needed for the customer to trust the answer.
3. **The next step** — what happens now, and by whom, and by when.

Most replies invert this: a paragraph of empathy, a paragraph of explanation, and the answer buried at the end. The customer reads the first two lines and replies with the same question again.

\`\`\`
✗ Thanks for reaching out! We understand how frustrating this can be.
  Our billing system processes refunds through a queue that takes
  5–7 days depending on your bank, and...

✓ Your refund will reach your account by Friday 28th.
  We processed it at 09:14 today; the delay is on your bank's side.
  If it has not arrived by Monday, reply here and I'll chase it with them.
\`\`\`

## When not to answer immediately

Three cases where a fast reply makes the ticket worse:

1. **You are guessing.** "It should work now" that turns out false costs more trust than a 20-minute wait.
2. **The fix needs permission.** Say someone is checking, with a time.
3. **The customer is angry.** Wait until you can read the message without matching the tone. An hour late and calm beats instant and defensive.

## Ownership

Every ticket needs one named owner, even when it is being escalated. "I've passed this to the billing team" ends your accountability to the customer and often starts a second ticket.

\`\`\`
✗ I've forwarded your issue to the engineering team.
✓ I'm Maya, I own this ticket. I've asked our billing engineer
  to check the duplicate charge, and I'll update you by 4pm today
  whether or not there is news.
\`\`\`

"I will update you by 4pm whether or not there is news" is the single most trust-building sentence in support. It converts an invisible queue into a promise.

## The reply that prevents the second ticket

Before sending, ask: if this were the only message the customer ever received, would their problem be solved? If not, what is missing?

Usually the missing piece is not information but *permission* — the customer does not need to know why, they need to know whether they are allowed to do the thing they already want to do.`,
        workedExample: {
          title: "Rewriting a reply that generated three follow-ups",
          steps: [
            "Read the original reply. Identify where the actual answer is.",
            "Move it to the first sentence.",
            "Delete the empathy paragraph and replace it with one clause if needed.",
            "Add a next step with an owner and a time.",
            "Ask: would this alone have prevented the follow-ups? If not, find the permission the customer wanted.",
          ],
          result: "A three-sentence reply that closes the ticket instead of starting a thread.",
        },
        commonMistakes: [
          {
            mistake: "Front-loading empathy boilerplate",
            why: "It delays the answer past the point where the customer is still reading.",
            fix: "Answer first; empathy in one clause.",
          },
          {
            mistake: "Escalating without an owner",
            why: "The customer loses their contact and often opens a second ticket.",
            fix: "Name yourself as owner and give a time for the next update.",
          },
          {
            mistake: "Replying before you have checked the facts",
            why: "A confident wrong answer costs more than a slower right one.",
            fix: "Say when you will have the answer.",
          },
        ],
        resources: [
          {
            title: "Zendesk — customer service writing guides",
            kind: "READING",
            citation: "Zendesk, 'Customer service writing' and 'Support reply templates' resource library.",
            note: "Useful structure examples, though the tone is vendor-flavoured.",
          },
          {
            title: "Plain English Campaign — writing guides",
            kind: "REFERENCE",
            citation: "Plain English Campaign, free guides on clear writing.",
            note: "Good discipline for short, direct sentences.",
          },
        ],
        quiz: {
          title: "Written support",
          passMark: 70,
          questions: [
            {
              prompt: "Where should the answer appear in a support reply?",
              kind: "SINGLE",
              options: [
                { key: "a", label: "After a paragraph of empathy", why: "The customer stops reading before reaching it." },
                { key: "b", label: "In the first sentence", correct: true, why: "Answer-first is what prevents a second ticket." },
                { key: "c", label: "In a bulleted appendix", why: "Buries the resolution." },
                { key: "d", label: "Only if the customer asks again", why: "That guarantees a second ticket." },
              ],
              explanation: "Answer, context, next step — in that order.",
            },
            {
              prompt: "Select every reason to delay a reply.",
              kind: "MULTI",
              options: [
                { key: "a", label: "You would be guessing", correct: true, why: "A wrong answer costs more than a wait." },
                { key: "b", label: "The fix needs someone else's permission", correct: true, why: "Say who is checking and when." },
                { key: "c", label: "You are too angry to write clearly", correct: true, why: "Calm and late beats defensive and instant." },
                { key: "d", label: "The ticket is boring", why: "Never a reason." },
              ],
              explanation: "Uncertainty, authority and temper are the three honest reasons to wait.",
            },
            {
              prompt: "complete the promise: 'I will update you by 4pm ______.'",
              kind: "SHORT",
              answerKey: ["whether or not there is news", "whether", "regardless", "even if"],
              explanation: "Updating on time regardless of news is what makes the promise credible.",
            },
          ],
        },
        task: {
          title: "Rewrite three real replies",
          brief:
            "Take three support replies you have written (or find public examples). Rewrite each to answer-first, with a named owner and a time-bound next step. Compare lengths.",
          deliverable: "The three before/after pairs with the word counts, and a note on which follow-ups would have been prevented.",
          effortMins: 40,
          rubric: [
            { criterion: "Answer moved to the first sentence in all three", weight: 40, levels: ["all three", "one or two", "none"] },
            { criterion: "Next step has owner and time", weight: 35, levels: ["both", "partial", "neither"] },
            { criterion: "Replies are shorter than the originals", weight: 25, levels: ["all shorter", "mixed", "longer"] },
          ],
        },
      },
    ],
  },
  {
    title: "De-escalation",
    lessons: [
      {
        title: "Anger is information, not an attack",
        type: "READING",
        readingMinutes: 12,
        summary:
          "Angry customers are usually angry about a broken promise, not about you. This lesson covers the four-sentence acknowledgement that works, what not to say, and when to stop a conversation rather than win it.",
        objectives: [
          "Acknowledge without apologising for things you cannot fix",
          "Separate the customer's demand from their underlying need",
          "Close a conversation without conceding or escalating",
        ],
        keyTerms: [
          { term: "Acknowledgement", definition: "Stating what happened and how it affected the person, without editorialising." },
          { term: "Reframe", definition: "Restating a demand as the need behind it." },
          { term: "Boundary", definition: "A stated limit on behaviour, not on the person." },
          { term: "Non-apology", definition: "'Sorry you feel that way' — an apology that blames the feeling." },
        ],
        body: `## The four sentences

1. **Name the event.** "Your order arrived three days late and the box was damaged."
2. **Name the effect.** "That means you paid for a service you did not get."
3. **Say what you can do.** "I can refund the delivery charge today and send a replacement box."
4. **Ask.** "Would that work, or would you rather I refund the whole order?"

This works because it does three things simultaneously: it proves you understood, it does not argue with the emotion, and it puts a real decision in the customer's hands.

## What not to say

- **"Sorry you feel that way."** It apologises for their reaction, not your failure.
- **"I understand your frustration."** Claiming an emotion you have not demonstrated reads as a script.
- **"Calm down."** Instruction to suppress evidence of a problem you created.
- **"Unfortunately…"** Signals a refusal before the sentence arrives.
- **"Per our policy…"** Explains the system to someone who is not in it.

Each of these is not rude; that is why it is worth naming. The problem is that they all centre the company's process rather than the customer's loss.

## Demand vs need

The stated demand is often not the need:

| Demand | Underlying need |
| --- | --- |
| "Fire the driver." | Assurance it will not happen again |
| "Refund everything." | Acknowledgement that the failure was serious |
| "I want to speak to your manager." | Proof that someone with authority is listening |

You rarely have authority over the demand. You almost always have something that addresses the need — a fix, a record, a call from a supervisor, a written commitment. Offer that, not a debate about the demand.

## When to stop

Some conversations cannot be won and should not be continued. If a customer becomes abusive, the correct move is a boundary, stated once, without heat:

> "I want to fix this, and I can't do it while I'm being spoken to like this. I'll stay on this thread and reply again in an hour."

Then actually reply in an hour. A boundary without a promise is a door closing; a boundary with a promise is a door being held.

## What you are not allowed to do

- Promise outcomes you cannot control.
- Invent a policy to end an argument. When it is checked, the next conversation is worse than this one.
- Escalate purely to make the person someone else's problem.

The honest sentence — "I don't have the authority to do that, but I can do this, and I'll ask my supervisor whether the other is possible" — is almost always enough.`,
        workedExample: {
          title: "Handling a threat to escalate",
          steps: [
            "Read the message and note the event and the effect, not the tone.",
            "Write the four sentences: event, effect, what you can do, ask.",
            "If the demand is outside your authority, say so plainly and name what you can do now.",
            "Offer to involve a supervisor, with a time, rather than being replaced by one.",
            "Send, then set a reminder for the promised time.",
          ],
          result: "The customer keeps a contact, gains a real option, and the escalation becomes a process rather than a complaint about you.",
        },
        commonMistakes: [
          {
            mistake: "Apologising for the customer's reaction",
            why: "It implies the reaction, not the failure, was the problem.",
            fix: "Name the event and effect instead of the emotion.",
          },
          {
            mistake: "Defending the policy",
            why: "The customer is not a party to the policy and cannot change it.",
            fix: "State what you can do within it.",
          },
          {
            mistake: "Winning the argument",
            why: "The ticket closes; the customer leaves.",
            fix: "Aim at the need, not the demand.",
          },
        ],
        resources: [
          {
            title: "Harvard Program on Negotiation — difficult conversations",
            kind: "READING",
            citation: "Harvard Law School Program on Negotiation, articles on difficult conversations.",
            note: "The 'separate the people from the problem' framing is directly applicable.",
          },
          {
            title: "Zendesk — de-escalation training materials",
            kind: "READING",
            citation: "Zendesk, de-escalation and empathy training resources.",
            note: "Practical checklists and example phrasing.",
          },
        ],
        quiz: {
          title: "De-escalation",
          passMark: 70,
          questions: [
            {
              prompt: "Which sentence is a non-apology?",
              kind: "SINGLE",
              options: [
                { key: "a", label: "Your order arrived late and you paid for a service you did not get.", why: "That is acknowledgement." },
                { key: "b", label: "Sorry you feel that way.", correct: true, why: "It apologises for the reaction, not the failure." },
                { key: "c", label: "I can refund the delivery charge today.", why: "That is a concrete remedy." },
                { key: "d", label: "Would that work, or would you rather a full refund?", why: "That is handing back a decision." },
              ],
              explanation: "Non-apologies relocate the fault to the customer's feelings.",
            },
            {
              prompt: "Select every underlying need that a demand might be standing in for.",
              kind: "MULTI",
              options: [
                { key: "a", label: "Assurance the failure will not recur", correct: true, why: "Often behind calls for punishment." },
                { key: "b", label: "Acknowledgement that the failure was serious", correct: true, why: "Behind disproportionate refund demands." },
                { key: "c", label: "Proof that someone with authority heard them", correct: true, why: "Behind requests for a manager." },
                { key: "d", label: "Free products", why: "Sometimes a desire, but not the common underlying need." },
              ],
              explanation: "Assurance, acknowledgement and authorial attention are the usual needs.",
            },
            {
              prompt: "what must a boundary always be paired with?",
              kind: "SHORT",
              answerKey: ["promise", "time", "follow-up", "reply", "commitment"],
              explanation: "A boundary plus a time-bound promise is a door held open, not closed.",
            },
          ],
        },
        task: {
          title: "Draft the four sentences",
          brief:
            "Write the four-sentence acknowledgement for a real complaint you have seen (anonymised). Then write the same message badly, the way it usually gets written, and compare.",
          deliverable: "Both versions plus a sentence on what the bad version optimised for.",
          effortMins: 30,
          rubric: [
            { criterion: "Event and effect named without editorialising", weight: 35, levels: ["both", "one", "neither"] },
            { criterion: "A concrete remedy you can actually deliver", weight: 35, levels: ["concrete", "vague", "policy"] },
            { criterion: "Decision handed back to the customer", weight: 30, levels: ["clear question", "implied", "absent"] },
          ],
        },
      },
    ],
  },
];
