---
title: "ReceptionAI"
summary: "A multi-tenant WhatsApp AI receptionist for UAE real-estate agencies that qualifies buyers, books viewings and writes leads back to the agency's CRM, with code that checks the model did what it said."
role: "solo, design to deploy"
stack: "Python, FastAPI, Gemini function calling, WhatsApp Cloud API, Supabase Postgres, Render"
dates: "29 Jun to 24 Sep 2026"
links: "github.com/fahad10inb/agent-platform, agent-platform-mivq.onrender.com/demo (free hosting, first load can be slow)"
order: 4
---

## The problem

Agency enquiries arrive on WhatsApp at all hours, often when nobody can answer. An AI receptionist can reply at 11 pm, but brings two risks: it can tell a buyer "an agent will call you" without saving the number, and it can quote a price on a listing with no advertising permit. The first loses the lead quietly. The second is a compliance problem.

## What I built

One FastAPI backend serves every agency. A message arrives through Meta's WhatsApp Cloud API webhook, the backend finds which tenant owns that number, builds that agency's prompt from its profile and listings, and calls Gemini 2.5 Flash with function calling. Tools cover availability, booking, rescheduling, lead capture, BANT qualification with an A/B/C score, human handoff and caller memory. Qualified leads go to the agency's CRM through one webhook URL (Bitrix24 or plain JSON). Listings import from a sheet, CSV or portal XML feed, keyed on the permit number. It replies in English or Arabic.

The demo shows the chat beside a feed built from the real tool calls: if the model did not run a tool, nothing appears.

## Three decisions

**A deterministic safety net instead of trusting function calling.** `capture_lead` is a request to the model, and the model does not always honour it. After every turn a background job looks for a UAE mobile number in the conversation and, if no lead or booking exists for it, saves one itself, marked as net-caught. It never duplicates a lead and can never break the turn. Bookings are different: guessing a slot is worse than asking, so a claimed booking with no row goes to a human.

**The permit gate in the prompt layer, not the model's judgement.** If a listing has no permit number, its price never reaches the model. The prompt builder shows only a safe description (area and bedrooms) and the tag `[NO PERMIT, price withheld]`. The model cannot leak a number it was never given.

**Multi-tenancy by construction.** Every row is keyed by business, and every tool is created inside a closure bound to one business, so the model has no way to address another tenant's data. API keys are stored as SHA-256 hashes. A unique index on (business, date, time) means two people booking the same slot at the same second cannot both win.

## How I checked it

- 362 automated tests, run in CI before every deploy.
- A QA bot with 8 scripted personas (including an impersonator and an Arabic speaker) that checks both the reply and the database.
- A say-do gap eval: real conversations through the real model and database, recording whether the reply claimed a capture, whether the tool fired, and whether the net recovered it.
- A 104-scenario English and Arabic hallucination eval against six seeded listings, one deliberately unpermitted.
- Corrobo, my verification tool, checking 8 live booking conversations against the bookings table.

## What broke

**The model said it saved leads it never saved.** The QA bot caught it on 6 Jul; on 23 Jul live QA repeated it: a caller gave her name and number and no lead landed. A stronger prompt rule could not guarantee anything, so I built the safety net that day. In a 15-conversation eval, about 60% of conversations claimed a capture without the tool firing; the net recovered 100% of them and no lead was lost. That rate is inflated by the scripted final turn, so I defend the mechanism, not the percentage.

**An unset config field emptied the most important turn.** Testing the demo as a buyer on 15 Sep, the turn with name, phone and "book me a viewing Saturday" returned "Sorry, I lost my words" on 2 of 3 tries. Replaying it: no thinking config gave 3 of 3 empty replies (no text, no tool calls); a budget of 0 or 512 gave 0 of 3. I set it to 0 explicitly: 5 of 5 good replies, tools firing.

**Double bookings.** A simulated first customer on 6 Jul was booked into a slot they never agreed to, then booked again. I required explicit agreement, stopped blind retries on tool turns, and added a per-conversation lock and WhatsApp message dedup. On 30 Jul I found what the unique index missed: overlapping bookings at different start times could both pass. The overlap check now runs inside the write transaction under a per-(business, date) advisory lock.

**A 27-second cold start on the demo.** Render's free tier sleeps after about 15 minutes idle. I measured 27 seconds before anything rendered, then 0.35 s per page once warm. A GitHub Actions ping on `/health` every 10 minutes keeps it awake. It is a workaround and the file says so.

## How I used AI tools (honest)


Gemini is the product's model, and AI also sits inside my test loop: simulated personas drive the QA bot, and a second model cross-checks the say-do eval. The judging stayed with me. Before reporting the hallucination eval I fixed three grader bugs: it counted the caller's own budget as an invented price, it could not read Arabic-Indic numerals (Arabic looked like 3 of 12 when it was 12 of 12), and it missed the plural Arabic "we cannot".

## Results

- 103 of 103 replies clean in the hallucination eval: no invented property, price or permit, and the withheld price never leaked in 12 permit probes across both languages. The one non-reply was a 62-second timeout under concurrency.
- 0 leads lost in the say-do gap eval.
- Corrobo's ruling matched the bookings table in 8 of 8 live conversations; the agent over-claimed on 0 of 4 slots that were already taken.
- 362 tests and 124 commits between 29 Jun and 24 Sep 2026.
