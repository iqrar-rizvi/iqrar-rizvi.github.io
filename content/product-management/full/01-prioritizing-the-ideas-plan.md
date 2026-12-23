# Organizing Ideas

**Role:** Product owner of my own portfolio. **Kept current:** updated at the end of every build day (as of {{ideas.asOfLong}}).

| Number | Stage | What happened | Tag | Also |
|---|---|---|---|---|
| {{ideas.listed}} | Raw entries | Collected from postings, courses and my own gaps | Initial backlog | |
| −{{ideas.net}} | Cleaned | {{ideas.notes}} notes and {{ideas.merged}} duplicates removed, {{ideas.kept}} kept | Filtered | |
| {{ideas.distinct}} | Real ideas | Sorted by fit, size and dependency | Validated backlog | |
| {{ideas.done}} | Built so far | {{ideas.pct}}% of {{ideas.active}} active ideas ({{ideas.wholePct}}% of {{ideas.distinct}}) | Built and tested | |

{{ideas.listed}} entries − {{ideas.removed}} removed ({{ideas.notes}} notes + {{ideas.merged}} duplicates) = {{ideas.afterClean}}, plus {{ideas.kept}} roadmap projects kept = {{ideas.distinct}} real ideas


| Flow | Number | Detail |
|---|---|---|
| Raw entries | {{ideas.listed}} | Collected from job postings, courses and gaps |
| Cleaning | −{{ideas.removed}} | removed ({{ideas.notes}} notes, {{ideas.merged}} duplicates), then {{ideas.kept}} roadmap projects kept |
| Real ideas | {{ideas.distinct}} | Validated backlog |
| Built so far | {{ideas.done}} | {{ideas.pct}}% of active, {{ideas.wholePct}}% of all. Shipped to public repositories with full test suites |
| Still to build | {{ideas.remaining}} | Sorted by size |
| Parked on purpose | {{ideas.parked}} | Held back deliberately, not dropped |
| Small | {{ideas.small}} | One build session |
| Medium | {{ideas.medium}} | A new package or tool |
| Large | {{ideas.large}} | Several stages |

| At a glance | |
|---|---|
| The question | What do you build first when one person has far more ideas than time? |
| The method | Clean the list, sort on fit, size and dependency, bundle the small ones, date milestones not items |
| The key number | {{ideas.done}} of {{ideas.active}} active ideas built ({{ideas.pct}}%). That is {{ideas.wholePct}}% of all {{ideas.distinct}}, a separate number: {{ideas.parked}} are parked on purpose |
| Read time | About 4 minutes |

## The Problem

Over a few weeks I collected ideas from job postings, courses, posts other people shared, and my own gaps. The list reached {{ideas.listed}} entries. I build one small piece a day, so the list was a promise I could not keep in its raw form: nothing in it said what to build next, what to skip, or how far along I was.

## Constraints

- One person, one build day at a time. I decided on one roadmap day per calendar day, with at most two small bundles of ideas counted as one day.
- A weekly usage limit on the AI coding assistant I build with, so big days must be rationed too.
- At most two pull requests in CI at once, so the order matters, not only the total.
- Free tools only. Nothing that needs a paid cloud account, a graphics card or a settings change I would have to make for someone else.
- Everything public. No employer material, no private data, no figures I cannot verify.

## What I Did

**1. Cleaned the list before ranking it.** Of the {{ideas.listed}} entries, {{ideas.notes}} were notes or sub-points of another idea and {{ideas.merged}} were near-duplicates of another entry. Ranking duplicates would have counted the same work twice and made the percent done look better or worse than it was.

**2. Sorted three ways, not scored.** I did not build a numeric score. I sorted on three questions that I can answer from the title and description:

| Question | Values | Why it matters |
|---|---|---|
| Who is it for? (tier) | 1 test automation roles, 2 adjacent quality, data and security roles, 3 other roles | My target roles come first. The same effort on tier 1 is worth more to me than on tier 3. |
| How big is it? | Small (one session, one package), Medium (needs a new tool or a package of its own), Large (several stages) | Decides whether it fits a day, and which model and how much usage it needs. |
| Does it depend on something I do not control? | Money, a setting only I can change, real people | These wait; they are not dropped. |

**3. Bundled the small ones.** Two or three Small ideas that touch the same package go into one pull request, so setup cost is paid once. There are {{ideas.smallBundles}} Small bundles to build and {{ideas.mediumBundles}} Medium bundles for the QA and adjacent roles. {{ideas.backlogBundles}} more Medium bundles for other roles are an undated backlog that I pick from only when a posting asks for one.

**4. Set dates by milestone, not by item.** A milestone is a group of bundles with a "done by" date, for example the first ten Small bundles by one Friday. A date per idea would break every time something changed; a date per milestone moved once.

## What I Deliberately Did Not Build

| Left out | Reason |
|---|---|
| More packages for breadth | A hiring-style review of my own repositories said it already reads wide, and the gap was depth. I chose to go deeper on existing packages. |
| A multi-account cloud landing zone, a full Kubernetes cluster on a cloud provider | Each needs a paid account. A small local version teaches the same testing skill. |
| Fine-tuning a model | Needs a graphics card or paid compute. The testing ideas around it (a regression gate, an eval set) are in the plan instead. |
| Repeating pay figures from marketing posts | I cannot verify them, so they are not quoted anywhere. |

## How I Know It Is Working

- **Percent done**, from the tracker: {{ideas.pct}}% of the active ideas are built, as of {{ideas.asOfLong}}.
- **It stays honest when the list grows.** On 10 November I added 46 entries from six new sections. After merging 13 duplicates and filing 8 as notes, the distinct count rose from 545 to 570 and the percent done fell from 7.7% to 7.4%. A tracker that only goes up would have hidden that the backlog grew faster than I built.
- **Date changes.** When the plan moved on 5 November, 194 dates shifted by one working day, done by script. I record every change in the plan with its reason.

## Is This a Good Result?

Not by itself, and it is not meant to be 100%. {{ideas.parked}} of the {{ideas.distinct}} ideas are parked on purpose: ideas for roles I am not aiming at first, built only when a posting asks for one. Building them all would be a worse plan, not a better result, so the number to watch is the {{ideas.pct}}%, which leaves them out.

A second number I have not measured yet is **keeping my own dates**. Dates are the one thing I control, so this is where a 95% target fits: at least 95% of the bundles due by a date should be finished by it. It is a separate question from how my projects at work finished. I would start now, and publish the figure here.

## What I Would Change

- **Add a score.** Fit times size, minus dependency risk, so two Small tier 1 ideas are ordered by a rule and not by gut feel. I would try it on one milestone first.
- **Give every idea an ID and a size the day it is written.** Thirteen sections of ideas (119 to 131) are still unnumbered, and a rule on day one would stop that gap from opening again.
- **Re-check Medium sizes on build day.** Sizes are a first pass from titles, so some Medium ideas will turn out Small and the Medium total is probably too high.

## Decisions It Supports

Next build day, I take the next bundle in order. When a job posting names a tool I have not used, I find its idea, size it, and move it up only if it is tier 1. Anything that needs money or a setting waits for me to decide, and the plan says so.
