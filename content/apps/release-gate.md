# Release Gate

## The Problem

Before a release goes out, someone has to look at the smoke tests, the API contract check and the performance run, and say yes or no. Done by eye, the answer shifts from person to person: one lead lets a flaky test through, another does not, and a check that never ran can look like a check that passed. The [release-gate package](https://github.com/rizvihiqrar/qa-automation-platform/tree/main/packages/release-gate) of the QA automation platform makes that decision with fixed rules. This app lets anyone try those rules without any code.

## Who It Is For

A QA lead, release manager or support lead who needs a clear go or no-go before a release, and a reason that can be shown to someone else.

## How It Decides

Type the results and the verdict updates as you type. The page opens on a worked example, with Try Another Example and Clear in the bar. Copy Markdown copies the verdict as a short report that can be pasted into a ticket or a chat.

| Check | Blocks the release when |
|---|---|
| Smoke tests | The run has zero tests, more tests failed than the policy allows, or more passed only on retry than the policy allows |
| API contract check | It failed, or it did not run |
| Performance run | A threshold was missed, or it did not run |

The policy has two limits, with a default of no failed tests and one test that passed only on retry. A team that allows one known failure can say so. A check that did not run is never read as a pass. Every reason that blocks the release is listed under Blocking, so a No-Go says what to fix. Failed and flaky tests together cannot be more than the tests run, and a result that is not a whole number is refused with a message.

## How It Was Checked

- **The rules:** tested apart from the page, for each check passing, failing and not running, for the limits being exactly met and exceeded, and for a run with zero tests.
- **The screen:** browser tests in Chromium and Firefox fill in the results, cycle the five examples, clear the form, press Copy Markdown and reload to find the draft kept.
- **Access and privacy:** axe finds no serious problems in Light or Dark, there is no sideways scroll at 390px wide, and no request leaves the page.
- **A deliberate break:** changing the flaky-test limit from more than the policy allows to at least the policy allows made three tests fail, and putting it back made them pass again.

## Limits

- It judges only the three checks listed. It does not run any tests, and it does not read a CI system.
- The examples are invented, and so is the product in them.
- The results stay in the browser on that device. Copy Markdown needs the browser to allow clipboard access, and says so if it does not.
