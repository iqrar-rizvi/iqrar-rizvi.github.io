# Bug Ticket Completeness Checker

## The Problem

A bug ticket that cannot be reproduced goes back and forth. The [Jira for New Testers](/training/jira-workflow-guide/) course teaches six parts of a good ticket, and the one most often missing is the expected result. Learners need a quick way to see which parts their draft is missing.

## Who It Is For

A learner finishing a ticket in the Jira course, and a reviewer who wants a first pass before reading it closely.

## How It Decides

Paste a ticket. The checker looks for six parts and reports each one in words, with a short tip for any that are missing.

| Part | Counts as found when |
|---|---|
| Summary | A "Summary:" or "Title:" line has text, or the first line has two or more words |
| Steps to reproduce | A "Steps" label has text, or two or more numbered lines appear |
| Expected result | An "Expected" label has text |
| Actual result | An "Actual" or "Observed" label has text |
| Severity | A "Severity" or "Priority" label names a level: critical, blocker, high, medium, low, minor, major, trivial, S1 to S4 or P1 to P4 |
| Evidence | An "Evidence" or "Screenshot" label has text, or the ticket mentions a screenshot, video, attachment or log |

A label with nothing after it is reported as "Label found, nothing written". A severity without a level is reported as "Found, but no level given". A score ring shows how many of the six are found. The six parts are listed before anything is typed, and an Add button beside each missing part puts its label into the ticket and moves the cursor there. Two examples are built in, a good one and a poor one, so the checker can be tried in one click from the bar at the top.

## How It Was Checked

- The rules sit in one small module with no page code. The good example scores 6 of 6 and the poor one scores only the summary.
- Tests remove each part in turn, leave a label empty, give a severity with no level, and use numbered steps with no label.
- Tests check that each part's Add label is recognised as written but empty. Browser tests load both examples, press Add, type the answer and watch the part turn to found, reload and find the draft still there, in Chromium and Firefox.
- Accessibility checks (axe) find no serious problems in Light or Dark. Each result is written in words as well as marked, so colour is never the only signal. The page has no sideways scroll at 390px wide and sends no request off the page.
- **A deliberate break:** turning off the severity level check made the edge-case test fail, and putting it back made it pass again.

## Limits

- It checks that each part is written down, not that it is any good. A ticket with "Expected: it works" passes that part.
- It reads labels in English, as listed above. A ticket in another layout can be reported as missing parts it has.
- Your draft is kept in the browser on that device only. Nothing you paste is sent anywhere.
