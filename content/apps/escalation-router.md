# Escalation Router

## The Problem

When a support ticket is escalated, the rules for where it goes live in a document, and two people can read them two ways. The Escalation Router app tests those rules: you write them as a table, enter a ticket, and see the route and why each step happened.

## How It Decides

Write the rules as an editable table with the columns At tier, Severity at least, Plan, Keywords and Send to. Then enter a ticket: its text, a severity (Low, Medium, High, Critical or Not Set), a plan (Free, Standard, Business or Not Set) and the tier it starts at. The route appears as a diagram, with a reason under each step. The page opens on an invented example. Copy Markdown and Download .md give a routing record.

| What happens | What the page does |
|---|---|
| More than one rule fits | The first rule that fits decides, read from the top. Every other rule that also fit is listed and marked Different or Same, by where it would have sent the ticket |
| The route loops between tiers | The route stops, the ticket is held, and a dashed Loop note shows the tiers it went around |
| The ticket has no severity or plan | It cannot fit a rule that needs one, and the page says so |
| No rule fits | The ticket stays at the starting tier |

- **Problems in the Rules:** a list that reports a rule with nowhere to send, a rule hidden by an earlier rule, and a possible loop written into the rules.
- **Keywords match the start of a word:** and they work in any language, so a keyword such as refund also finds refunds.
- **Three invented examples:** each shows a different case, and the rules are yours to edit.

## How It Was Checked

<ul class="proof"><li><b>86</b> browser runs for this app</li><li><b>2</b> browsers</li><li><b>3</b> repeats, no flakes</li></ul>

- **The rules:** tested apart from the page, for the boundary of each severity, two rules that both fit, a missing severity or plan, no rule fitting, and a loop between tiers.
- **The screen:** browser tests in Chromium and Firefox edit the table, enter a ticket, read the route and the reasons, copy and download the record, and reload to find the draft kept.
- **Deliberate breaks:** making the severity limit exclusive instead of at least, switching loop detection off, and letting unusable keywords match every ticket each made tests fail, and putting them back made them pass again.

## Limits

It routes by words, severity, plan and tier only, and the examples are invented.

<details><summary>All the limits</summary>

- It does not read a real ticket system, and it does not move any ticket. It shows where your rules would send one.
- The rules and the ticket stay in the browser on that device. Copy Markdown needs the browser to allow clipboard access, and says so if it does not.

</details>
