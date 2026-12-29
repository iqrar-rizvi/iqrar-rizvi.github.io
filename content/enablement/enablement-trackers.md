# Enablement Trackers

## The Problem

A team lead should be able to answer three questions without opening five spreadsheets: who is stuck, what is late, and what is blocking us. In practice the answers sit in a learning-path sheet, a skills sheet, a close checklist and a review form, and they change with whoever reads them. The [enablement-trackers package](https://github.com/rizvihiqrar/qa-automation-platform/tree/main/packages/enablement-trackers) reads small plain files and answers all three the same way every time: an onboarding and skills tracker, a month-end close checklist and an eight-question process health check. It is for enablement leads, finance operations teams and anyone who runs a process with owners and due dates.

## How It Decides

The pages open on a mock company, Tamarack Row Goods: 3 roles, 7 people, 17 onboarding steps, 20 close tasks and 8 health questions. It has 16 built-in problems and 4 boundary cases that must stay clean. The sample report linked at the top of this page is the package's own checked-in output: an index and one page for each tracker, with the as-of date 2027-01-08.

| Tracker | Check | Decision | In the demo |
|---|---|---|---|
| Onboarding | Step with no owner | Flagged | 1 step |
| Onboarding | Due day out of order | Flagged | 2 steps |
| Onboarding | Duplicate step id | Flagged | 1 id |
| Onboarding | Role path missing a check-in on day 1, 7, 30, 60 or 90 | Flagged | 2 paths |
| Onboarding | Skill below the target for the role | Flagged | 2 people |
| Close | Dependency on a task that does not exist | Flagged | 1 task |
| Close | Circular dependency | Flagged | 1 pair of tasks |
| Close | Due before the task it waits for | Flagged | 2 tasks |
| Close | Task with no owner | Flagged | 1 task |
| Close | Not done and due before the as-of date | Overdue | 2 tasks |
| Health | 3 or more no answers out of 8 | Process flagged | 1 process |

- **The same day is fine:** a step due the same day as the step before it is in order, a skill exactly at its target is no gap, a task due on the as-of date is not overdue, and 2 no answers out of 8 do not flag. These are the 4 boundary cases, and they must stay clean.
- **A skill never rated counts as 0:** the page says so, so nobody reads a blank as a pass.
- **What blocks the close:** starting at the final sign-off, it walks the dependencies and keeps every unfinished task it reaches. In the demo, 12 unfinished tasks hold up the sign-off, and the longest chain runs through 6 tasks, starting with C-07, which is already late. Tasks that can start now are listed on their own.
- **Business days are explicit:** weekends and the holidays in the calendar file are skipped, and every task shows its due date next to its business day number. The as-of date is always given and never taken from the clock, so the same files give the same answer on any day.
- **Scores:** yes is 2 points, sometimes is 1 and no is 0, so the top score is 16. Each no answer shows what it means and one next step.
- **Exit codes:** 0 when clean, 1 when problems or flags are found, 2 when the input is bad. The demo exits 1 on purpose, because it finds the built-in problems.

## How It Was Checked

<ul class="proof"><li class="k-app i-flask"><b>625</b> tests, run three times with no failure</li><li class="k-ok i-target"><b>16 of 16</b> built-in problems found, none extra</li><li class="k-ok i-shield"><b>4 of 4</b> boundary cases kept clean</li><li class="k-ok i-bolt"><b>42</b> deliberate breaks, each failing tests</li></ul>

- **The built-in problems:** the 16 problems and 4 boundary cases are listed in a file, and a test checks that the checks find exactly those and nothing else, for the default seed and 4 other seeds. The seed changes names and row order, never the problems.
- **Deliberate breaks:** 42 fixed bugs were put back one at a time, and every one made tests fail on the first run. Examples are counting an exact skill match as a gap, treating Saturday as a business day, and forgetting to escape a less-than sign.
- **The pages:** tests check that every count matches the report, that markup in a task name shows as text and never runs, that no page has a web address, and that the checked-in pages match what the package builds, byte for byte.
- **Read only:** it never changes an input file and writes nothing unless you give it an output folder. A bad file stops the whole run with exit 2, because a half-read file would look like a clean one.
- **One test skipped on Windows only:** it makes a symbolic link, which Windows will not always allow. It runs on the CI machine.

## Limits

It reads and reports. It does not send reminders, assign owners or change a plan, and it does not connect to a learning system, a ledger or a calendar: you give it the files. The checks are the ones listed above, so a plan can pass them and still be a poor plan. The sample report is a saved copy of one run on a mock company, with mock people, steps and tasks.

<details><summary>All the limits</summary>

- Up to 1,000 close tasks, 1,000 people, 100 roles, 100 skills, 200 steps in a role and 200 holidays.
- A task's due day is a business day number from 1 to 60, and dates run from 1900 to 2200.
- A text field holds up to 200 characters, and an input file up to 5,000,000 bytes.
- Unknown fields in a file are refused, so a typo never passes silently.
- If a blocking task is part of a circular dependency, the chain is left empty and the page says to fix the circular dependency first.
- All names and numbers are illustrative.

</details>
