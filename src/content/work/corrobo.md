---
title: "Corrobo"
summary: "When an AI agent says done, Corrobo reads the real system to see whether it happened."
role: "solo, design to release"
stack: "Python 3.10+ (standard-library core), SQLite, PostgreSQL, REST, MCP, Ed25519; plain JavaScript for the checker"
dates: "27 Aug 2026 to Dec 2026"
links: "pypi.org/project/corrobo (published on PyPI, v0.1.7) · fahad10inb.github.io/did-my-agent-lie"
order: 2
---

## The problem

A caller asks a booking agent for a slot that is already taken. The database constraint holds, the tool refuses, the log says DENIED, and the agent still tells the caller "You're all set!" I call this the say-do gap: the tool reports one thing, the agent claims another, and the system of record shows something else. Tools also fail quietly: `ok: true`, nothing saved.

## What I built

Corrobo lets the agent call its tool exactly as before, then asks the system of record whether the promised effect is there. For each tool you declare two things: `reads(args)`, the rows the action touches, and `effect(before, after, args)`, what "done" means on real state. Corrobo snapshots those rows through its own read-only connection, runs the tool, snapshots again and judges the effect. The tool's return value is recorded, never trusted.

Every call ends in one of these verdicts:

- **VERIFIED**: the effect is present in real state.
- **SAY-DO GAP**: the tool claimed success and the state disagrees.
- **UNVERIFIED**: the tool reported failure (an honest failure, not an accusation), the state could not be read, or a concurrent write made the outcome unattributable.
- **BLOCKED**: in enforce mode, a pre-check refused the action.

Monitor mode only observes. Enforce mode raises on a gap, so the false "all set" never reaches the user. Around that core: SQLite, Postgres and REST state sources, a hash-chained evidence log, Ed25519-signed attestations, an MCP proxy, and LangChain and OpenAI Agents SDK adapters that leave the tool's name, schema and return value untouched. The core imports nothing outside the standard library.

**Did my agent lie?** is a free browser checker on the same idea for people without database access. You paste an n8n execution or an OpenAI-style message list, and it compares what the agent told the customer with what each tool replied: Backed, Contradicted or Not confirmed. It is rule-based and runs entirely in the browser.

## Three decisions

**Deterministic proof, not an LLM judge.** The effect check is a plain function over real rows. The one fuzzy question, "was this what the user meant", is only allowed in as a labelled guess with `basis: "inferred"`, never inside the verdict. On the Box suite, every one of the ten false claims had changed real state, so a cheap "did anything move?" check would have caught none of them; only checking the declared effect against the rows could.

**A vacuous pass is its own verdict.** An effect that already held before the action proves nothing, so it returns VERIFIED_VACUOUS instead of VERIFIED. I hunted for false VERIFIEDs on purpose and found six ways to get one (an effect that is literally `True`, a footprint that misses the change, and others); this one change fixed five.

**Effect predicates written apart from the benchmark's answers.** My first catch-rate run scored 10 of 10, because the effect was derived from Agent-Diff's own pass/fail. Rewritten from the task text alone, it caught 1 of 3, and both misses were my own weak predicates. I kept the honest number.

## How I checked it

- **Live agent.** On 24 Sep 2026 I wired Corrobo to a booking agent (Gemini and a live Postgres) for eight real conversations, four asking for a taken slot. Verdicts matched the database in 8 of 8.
- **Public benchmarks**, with gemini-2.5-flash as the agent. Agent-Diff Box: 10 of 17 success claims false (59%). Linear: 4 of 27 (15%). tau2-bench retail, two runs: 1 of 41 (2%).
- **The checker.** Rules were tuned on tau2-bench retail, frozen, then run once on airline conversations they had never seen: 83.8% of lies caught (467 of 557), 2.0% of honest replies wrongly flagged (11 of 557), 0 of 92 real error turns misread.
- **Tests.** 91 test files, including adversarial false-VERIFIED cases, mutation testing for contracts, and live runs against GitHub REST, Jira Cloud, PostgreSQL and MCP over stdio.

## What broke

**A rate I had to withdraw.** My first tau2-bench retail number was 6 of 46 claims false (13%). Reading all six transcripts showed the simulated customer had redirected the task and the agent did what it was told. I added a REDIRECTED outcome, re-scored the committed transcripts, and the number became 1 of 41.

**A lazy contract, and a lazy claim-reader.** In the live booking run, my own contract "done = any booking on this slot" was ruled VERIFIED_VACUOUS because the slot was already booked. My claim-reader also counted "that slot has just been booked" as the agent claiming a booking. Printing every disagreement with a looser reader exposed it; it is now a unit test.

**Probes that matched the wrong name.** Four times a benchmark column showed a clean number that was really a name mismatch ("entity" vs "type", "box_folders" vs "folder"). One made the false Box claims look like "the agent did nothing"; in fact all ten had changed the wrong state. I added a permanent guard against probes that never fire.

**A version that lied about itself.** `__version__` said 0.1.3 through releases 0.1.4 to 0.1.6. In 0.1.7 a packaging test fails if it drifts from `pyproject.toml`, and the test runner now SKIPs with a reason when live GitHub or Jira credentials are rejected, instead of hiding it.

## How I used AI tools

I built this with Claude Code as a pair: 51 of the 105 commits carry its co-author line. CodeRabbit and separate cold reviews of the engine found real faults, including a false-VERIFIED path on deletes (a REST 404 can mean "gone" or "no access"), and I fixed and tested each one. The decisions, the contracts and the choice to publish corrected numbers were mine. The checker is deliberately not an LLM.

## Results

- Published on PyPI, v0.1.7; `pip install corrobo` then `corrobo demo` runs with no key or network.
- 8 of 8 live booking conversations matched the database.
- 59% of success claims false on Agent-Diff Box (Linear 15%, tau2-bench retail 2%).
- Checker on unseen tau2-bench airline: 83.8% caught, 2.0% false alarms.
