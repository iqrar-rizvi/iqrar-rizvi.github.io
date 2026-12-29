# Release Gate

## The Problem

Before a release goes out, someone has to read the smoke, contract and performance results and say yes or no, and by eye the answer shifts from person to person. The [release-gate package](https://github.com/rizvihiqrar/qa-automation-platform/tree/main/packages/release-gate) makes that call with fixed rules, and this app lets anyone try them without any code.

## How It Decides

Type the results and the verdict updates as you type. The page opens on a worked example, with Try Another Example and Clear in the bar. Copy Markdown copies the verdict as a short report that can be pasted into a ticket or a chat.

| Check | Blocks the release when |
|---|---|
| Smoke tests | The run has zero tests, more tests failed than the policy allows, or more passed only on retry than the policy allows |
| API contract check | It failed, or it did not run |
| Performance run | A threshold was missed, or it did not run |

- **The limits:** by default no failed tests and at most one test that passed only on retry. A team that allows one known failure can say so.
- **Not run is not passed:** a check that did not run is never read as a pass, and every reason that blocks the release is listed under Blocking, so a No-Go says what to fix.
- **Bad input is refused:** failed and flaky tests together cannot be more than the tests run, and a result that is not a whole number is refused with a message.

## How It Was Checked

<ul class="proof"><li class="k-app i-flask"><b>213</b> package tests</li><li class="k-ok i-target"><b>23/23</b> built-in plan faults found</li><li class="k-ok i-target"><b>16/16</b> built-in note faults found</li><li class="i-repeat"><b>20</b> runs in the drift baseline</li></ul>

The app is checked in four ways, and the package behind it has the numbers above.

- **The rules:** tested apart from the page, for each check passing, failing and not running, for the limits being exactly met and exceeded, and for a run with zero tests.
- **The screen:** browser tests in Chromium and Firefox fill in the results, cycle the five examples, clear the form, press Copy Markdown and reload to find the draft kept.
- **Access and privacy:** axe finds no serious problems in Light or Dark, there is no sideways scroll at 390px wide, and no request leaves the page.
- **A deliberate break:** changing the flaky-test limit from more than the policy allows to at least the policy allows made three tests fail, and putting it back made them pass again.

## Limits

The examples are illustrative, and the app judges only the three checks above.

<details><summary>All the limits</summary>

- It judges only the three checks listed. It does not run any tests, and it does not read a CI system.
- The examples are illustrative, and so is the product in them.
- The results stay in the browser on that device. Copy Markdown needs the browser to allow clipboard access, and says so if it does not.

</details>
