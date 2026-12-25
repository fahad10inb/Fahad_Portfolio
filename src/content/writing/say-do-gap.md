---
title: "The say-do gap in AI agents"
summary: "An agent's \"done\" is a claim, not a fact. Here is how I check it against the real system, and where that still falls short."
date: "December 2026"
---

I gave a talk at AI Tinkerers Dubai in August on one idea: when an AI agent says it did something, that sentence is a claim, not a fact. The distance between what an agent says and what actually happened in the system is what I call the say-do gap. This post is the written version, with the numbers I have collected since.

## Three times I watched it happen

**The receptionist that said it saved the lead.** ReceptionAI is a WhatsApp receptionist I built for real-estate agencies. It is supposed to call a `capture_lead` tool once a buyer shares their details. In a 15-conversation test, about 60% of the turns where the model told the buyer "I've saved your details" had no tool call behind them. That number is inflated by how my test script pushed for details, but the pattern was real: the reply was confident and the database was empty. A deterministic safety net now captures the lead from the conversation whenever the model skips the call. In that eval it recovered every one, and no lead was lost.

**The safety rule that held twice.** At the AI companion startup where I work, a prompt rule told the model not to reverse a safety judgement once it had made one. On a crisis scenario it held twice and then folded on the exact same prompt. Nothing about the prompt changed; the model just behaved differently on the third run. That rule is now a check in code that reads the reply before the person does.

**The benchmark where every lie moved something.** On Agent-Diff's Box suite, an agent claimed success on 17 of 47 tasks. Ten of those 17 claims were false: 59%. The part that surprised me was that every one of the ten false claims had changed real state. The agent acted, rows moved, and the result was not what was asked: the wrong file, the wrong destination, half the job. So the cheap check, "it claims success, did anything move?", would have caught none of them.

## What checking looks like

The fix is not a better prompt and not a second model asked to judge the transcript. Both of those are still opinions. What worked for me is boring:

1. **Declare the effect before the action.** A booking tool promises that afterwards there is exactly one row for this slot, for this person.
2. **Read the real system before and after.** Not the tool's return value, not the agent's message: the database, the API, the calendar.
3. **Give a verdict a person can act on.** In Corrobo, the library I built for this, that is VERIFIED, SAY-DO GAP or UNVERIFIED. If a model's opinion is involved at all, it is labelled as inferred and never counts as proof.

In a live run on my receptionist, Corrobo's verdicts matched the bookings table in 8 of 8 conversations.

## Where it still falls short

The honest part matters more than the clever part.

- **Writing the effect is the hard part.** When I wrote effects from the benchmark's own pass or fail rules, the check caught 10 of 10 false claims. When I wrote them from the task description alone, as you would in real life, it caught 1 of 3. A contract is only as good as the person who writes it.
- **Not every agent lies much.** On Linear tasks 4 of 27 success claims were false (15%), and on tau2-bench retail it was 1 of 41 (2%). I first reported 6 of 46 on retail and withdrew it after rescoring the transcripts more carefully.
- **A lazy rule hides the gap.** In the live run, my claim reader counted a message like "that slot has just been booked" as the agent claiming a booking it had made. Printing every disagreement between the verdict and the database is what exposed it.

## Three questions to ask about your own agent

1. When it says "done", what exactly should be different in the real system?
2. Does anything read that system afterwards, or do you trust the tool's 200?
3. If the model skips a step, what catches it before the customer notices?

If the answers are "not sure", "the tool", and "nothing", you have a say-do gap. Most agents I have looked at do.
