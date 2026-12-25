---
title: "UAE Startup Map"
summary: "A public map of 636 UAE startups where every listing carries its sources, and the rules for getting on it are written down."
role: "solo, design to deploy"
stack: "React, TypeScript, Vite, Leaflet, Python, Vercel functions, GitHub Actions, Groq"
dates: "8 Sep 2026 to present"
links: "uaestartupmap.com (repo is private)"
order: 1
---

## The problem

UAE startup lists are easy to find and hard to trust. Many carry banks, agencies, foreign companies with a Dubai office, and domains that now show a parking page. A job seeker cannot tell which entries anyone actually opened. I wanted a smaller list that is right and shows its working.

## What I built

- An interactive map and directory with filters for emirate, sector, backer, evidence grade and funding. Every filter combination lives in the URL, so any view can be shared.
- A profile for each company: where it was found, when its website was last opened, its evidence grade, and a dated history of changes.
- A funding view built from 188 sourced rounds.
- A jobs view fed by a weekly GitHub Actions pipeline that reads open roles from 40+ job boards, re-opens every company website, logs what changed, rebuilds the site and drafts a newsletter.
- "Ask the map", a chat box that answers questions like "fintech startups in DIFC" from the data.
- A daily live check that files a GitHub issue when the production site breaks and closes it on recovery.

## Three decisions

**1. Publish the rules, the gaps and the rejections.**
The alternative was to grow the list as fast as possible from scraped directories. I chose three written inclusion rules (own product, UAE headquarters backed by positive evidence, a website serving the company's own content) and an A, B or C evidence grade on each record. Companies located only to an emirate draw as hollow pins and read "district not known" instead of a fake street address. Founding year and stage stay blank when no source gives them. Being right is the product, so honest gaps beat a bigger number.

**2. Rules first, the model only picks a tool.**
The alternative was to let an LLM read the question and write the answer. Instead, a router answers from the data with no AI when it understands every word of the question. Only when it does not does one model call (gpt-oss-20b on Groq, temperature 0) pick one of four tools and its filters. My code runs the tool and writes the reply, so the model never writes a name, number or link. A guard also drops filters the model made up. A fact error here would undo the whole point of the site.

**3. Data in git, rebuilt by a pipeline.**
The alternative was a database and an admin panel. The data lives in JSON files in the repo, and every change, by me or by the weekly job, is a commit with a reason in its message. For one person, a diffable history beats a dashboard.

## How I checked it

- **Gate on every deploy:** 117 checks (33 unit, 21 site, 63 browser on desktop and phone, mouse and keyboard), plus an axe accessibility test against WCAG 2.2 A and AA on 20 screens. All run in CI on GitHub Actions.
- **Data rules in the build:** before compiling, the build refuses any sector outside a fixed list of 24, runs data checks and the unit tests. A bad record stops the deploy.
- **Evidence standard:** a company is added only with positive evidence of a UAE head office (a .ae domain, its own description of itself as UAE based, or a UAE address with no competing foreign HQ). The absence of foreign evidence is not enough. The "confirmed by the founder" field is set only when a person from the company writes in, never by a script.
- **Eval for the AI part:** 32 questions, each with what a right answer must contain. The first run passed 28 of 32. I fixed the four failures in code (typos, word order, a dropped place name, job roles sent to the wrong tool), not with a bigger model. It now passes 32 of 32 on gpt-oss-20b and gpt-oss-120b.

## What broke

**A vendor demo board read as real jobs (23 Dec 2026).** The hiring check found one company's roles on a Teamtailor board that turned out to be a demo with sample listings. I removed the roles, and the hiring script now skips any board whose address says demo or sandbox.

**Live sites marked dead (18 Dec 2026).** Some servers drop a script's connection or answer 403 but serve a real browser in full. On that run, 5 of 17 "dead" sites were alive. I added a real Chrome pass that has the last word before a site is marked DEAD, and taught the check to spot GoDaddy parking pages. That fixed 7 wrong labels.

**Page markup in every funded company's description (28 Sep 2026).** A string replacement read "$16M" as a regex capture reference and pasted page markup into the meta description of each funded company. I switched to replacement functions.

**CI failing on Linux (29 Sep 2026).** Chrome started too slowly on GitHub's runners. Fixing the start-up wait exposed two real issues the Linux run caught: single map pins had no name for screen readers and only a 16px tap target. They now have names and a 24px hit area.

## How I used AI tools

I used AI coding agents to write much of the code. GitHub's Copilot coding agent opened the PR that started the CI fix above, and I reproduced the failure on Linux with Node 22 before merging. What I kept for myself: the inclusion rules, every decision to add or drop a company, reading the sources behind each one, and checking each fix against the tests and the live site. On the site, the LLM in "Ask the map" only chooses a tool. It never writes facts.

## Results

As of 23 Dec 2026:

- 636 startups listed, each with its sources
- 188 sourced funding rounds
- 40+ job boards read every Monday
- 117 checks plus a WCAG 2.2 A/AA test on 20 screens, passing in CI
- "Ask the map" eval: 32 of 32
- 339 commits since 8 Sep 2026
