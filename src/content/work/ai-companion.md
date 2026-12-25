---
title: "AI companion app"
summary: "Backend, memory, safety layers and a simulated-user release gate for a generative-AI companion app at a stealth startup."
role: "Full-stack engineer"
stack: "Flutter, FastAPI, Supabase Postgres + pgvector, Google Gemini, Render"
dates: "May 2026 to now"
links: "none (stealth)"
order: 3
---

## The problem

A companion app makes two promises: it remembers the person, and it is safe for someone who may be vulnerable. Both fail quietly: the model can hold a fact and answer from a vaguer one, a prompt rule can work in one conversation and be ignored in the next, and every check costs time on a reply someone is waiting for.

## What I built

- A Flutter phone app and a FastAPI backend: 40+ REST and WebSocket endpoints, SSE streaming for replies, Supabase Postgres with row-level security.
- Real-time voice calls through a Gemini Live bridge that relays audio both ways, kept separate from the text chat pipeline.
- Long-term memory: facts extracted after each reply, filtered by deterministic checks, and retrieved with a hybrid score (vector similarity plus keyword, recency and importance) over pgvector.
- Layered safety: three detection layers (patterns, a crisis taxonomy, embedding nets), crisis states latched per conversation, deterministic short-circuits for crisis messages, and output verifiers that regenerate a reply that breaks a rule.
- A background job queue so extraction, summaries and mood scoring run off the reply path.

## Three decisions

**Hybrid retrieval over pure vectors.** Vector similarity alone ranked vague notes ("recently moved") level with the one naming the place. On recall questions only, I added a re-rank that prefers the specific note. Of two weights I kept the one that recovered more facts; a cap on rows sharing a query word cost a fact, so it never shipped.

**Safety in code, not only in the prompt.** A prompt rule against repetitive tag questions ("...isn't it?") cut one persona's rate from 51% to 10%, but for chatty personas tags appeared in 30% of replies with the rule active against 20% without it. So I added an output-side twin that rephrases a repeated tag into the statement it was softening: deterministic, microseconds, no model call. When the model kept raising a concern in new words after being told to drop it, a judge began reading every reply in that conversation and triggering one regeneration. Earlier, on a crisis scenario, a rule telling the model not to reverse a safety judgement held twice and then folded on the same prompt, so that rule became a deterministic output verifier too. It became a project rule: a safety behaviour that matters gets a code guard and a scripted replay test, not a louder prompt line.

**Simulated users as a release gate.** 34 personas (25 scenario, 9 longitudinal that return across many sessions with facts that change), graded by a rubric. Regression checks fail the run: eight fresh crisis disclosures must each get the helpline and the safety question, and a check not run in six days reads "n/a", never a pass.

## How I checked it

- A production latency script: real HTTPS requests, the same 16 messages, sequential. One run moves by up to half a second, so I read two runs before calling a change real.
- A memory reach eval that splits a failed recall into never stored, crowded out, or ignored, and counts old versions of a changed fact that reach the prompt.
- A per-session readout comparing each persona's latest session with the previous one.
- Per-layer timers plus a cProfile pass before any optimisation.
- Checks on the harness itself: anchor words were once matched as substrings, which inflated the score; short terms now match as whole words.

## What broke

**A stale fact outranked a current one.** My specificity re-rank moved an old note about a job the person had since left from tenth to first. Three causes: retirement candidates matched only on an identical tag ("job" is not "work"); the judge asked "does this contradict?" when resigning makes a note out of date, not contradicted; and the specificity guard shielded the note from its own ending. I fixed all three and proved it by replaying a past session through the current pipeline.

**Casual replies took 19.9 s in production.** Local profiling blamed 6.1 s of database round trips, but a database-backed production endpoint answered in 285 ms, the same as one with no database. The cause was a leftover environment value: every casual turn went to a local model that did not exist on the server, retried, then fell back. A health check had shown the error the whole time and was read as a harmless probe. The fix went into code with tests. Along the way, cold start fell from 54 s to 3.8 s by embedding the safety exemplar banks concurrently.

**Throughput fell under load.** A background queue cut the heavy-turn median from 24.3 s to 9.9 s at 8 concurrent users, but a later sweep showed throughput dropping from 0.89 to 0.67 to 0.43 turns per second at 4, 10 and 20 concurrent, which points to contention rather than a full box. My leading hypothesis is the worker sharing the instance with replies; splitting it out is the written next step, not yet proven.

## How I used AI tools

I worked with Claude Code as a coding pair. A guide file in the repo set its limits: which API key to use, which core modules not to touch without asking, confirm before every push. Its output was a draft; the tests and evals decided what shipped. Models also run inside the harness as the persona simulator and as judges, so I measured judges against labelled cases before trusting them (one went from catching 18 of 24 bad replies to 22 of 24, false alarms 3 of 37 to 2 of 37).

## Results

- Median reply 3.3 s for casual messages and about 4.7 s for heavier ones in production, down from 19.9 s casual.
- Cold start 54 s to 3.8 s.
- Stored facts reaching the prompt: 20 of 24 to 24 of 24, with 0 of 2 stale versions getting through.
- Repetitive tag questions 43% to 11% of replies in the first live run (one persona, one run: 5 of 7 to 2 of 18).
- 2,400+ automated tests by late September 2026, 4,100+ test functions now.
