# Organizing Ideas

| Number | Stage | What happened | Tag | Also |
|---|---|---|---|---|
| {{ideas.listed}} | Raw entries | Collected from postings, courses and my own gaps | Initial backlog | |
| −{{ideas.net}} | Cleaned | {{ideas.notes}} notes and {{ideas.merged}} duplicates removed, {{ideas.kept}} kept | De-duplicated and filtered | |
| {{ideas.distinct}} | Real ideas | Sorted by fit, size and dependency | Validated backlog | |
| {{ideas.done}} | Built so far | {{ideas.wholePct}}% of all {{ideas.distinct}} | Built in public with tests | {{ideas.pct}}% of {{ideas.active}} active ideas |

{{ideas.listed}} entries − {{ideas.removed}} removed ({{ideas.notes}} notes + {{ideas.merged}} duplicates) = {{ideas.afterClean}}, plus {{ideas.kept}} roadmap projects kept = {{ideas.distinct}} real ideas.

| Size | Still to build |
|---|---|
| Small | {{ideas.small}} |
| Medium | {{ideas.medium}} |
| Large | {{ideas.large}} |

| At a Glance | |
|---|---|
| Question | What do you build first when one person has far more ideas than time? |
| Method | Clean the list, sort three ways, bundle the small ones, date milestones |
| Key number | {{ideas.done}} of {{ideas.active}} active ideas built ({{ideas.pct}}%). {{ideas.wholePct}}% of all {{ideas.distinct}}, a separate number: {{ideas.parked}} are parked on purpose |
| Read time | About 2 minutes |

## The Problem

I collected {{ideas.listed}} ideas from job postings, courses and my own gaps, and I can build one small piece a day. The raw list did not say what to build next, what to skip, or how far along I was.

## What I Did

- **Cleaned the list first.** {{ideas.notes}} entries were notes and {{ideas.merged}} were duplicates.
- **Sorted three ways instead of scoring.** Who is it for, how big is it, and does it wait on money or a setting only I can change.
- **Bundled the small ones.** Two or three Small ideas for the same package go in one pull request, so setup is paid once.
- **Dated milestones, not items.** One change then moves one date, not hundreds.
- **Left some things out on purpose,** such as anything needing a paid account.

<details class="ds-fold"><summary><b>The prompt I used</b><span>4 steps</span></summary><div class="ds-in">

```prompt
Read ideas.md (one idea per line).
1. Remove entries that are notes or duplicates of another entry.
2. Tag each idea: tier 1, 2 or 3; size Small, Medium or Large; depends on money, a setting, people or nothing.
3. Print the count after each step.
4. Group the Small ideas by package so each group fits one pull request.
```

</div></details>

## The Result

{{ideas.done}} of the {{ideas.active}} ideas I am actively building from are done ({{ideas.pct}}%, as of {{ideas.asOfLong}}), each in a public package with tests, at about one build day per working day. The overall {{ideas.wholePct}}% is lower on purpose: the list also holds ideas I only build when a posting asks for one.

<details class="ds-fold"><summary><b>What the tool printed</b><span>an illustration of the prompt, with the real counts</span></summary><div class="ds-in">

```text
$ sort-ideas ideas.md
read     {{ideas.listed}} entries
removed  {{ideas.notes}} notes and {{ideas.merged}} duplicates
{{ideas.distinct}}      real ideas
{{ideas.done}}       built ({{ideas.pct}}% of {{ideas.active}} active)
```

</div></details>

## What I Would Change

- **Add a score:** fit times size, minus dependency risk, so the order is defensible and not gut feel.
- **Give every idea an ID and a size the day it is written,** to close the gap in the 13 unnumbered sections.
- **Re-check Medium sizes on build day:** the Medium total was sized from titles, so it will shrink.

<!-- site:fold -->

[Read the full version](full/01-prioritizing-the-ideas-plan.md)

<!-- /site:fold -->
