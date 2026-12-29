# Rollout Gate

## The Problem

A new version is not shown to everyone at once. It goes to 5 percent of the users, then 25, then 50, then all, and at each step someone has to decide whether to go on. Left to judgment on the day, the answer changes with who is looking and how tired they are. The [rollout-gate package](https://github.com/rizvihiqrar/qa-automation-platform/tree/main/packages/rollout-gate) makes that decision from the numbers, the same way every time, and writes the reason down: CONTINUE, HOLD or ROLLBACK. It is for release managers, support leads and anyone who signs off a release.

## How It Decides

Each stage of the rollout (5, 25, 50 and 100 percent of the traffic) is checked against four gates: the error rate, the share of slow requests, the p95 time and any number you name, such as timeouts. The page opens on a mock service, Lantern Freight Tracking API, release 2.8.0, with 6 built-in scenarios. The sample report linked at the top of this page is one real run of all 6: a copy of what the package prints, with the stage table of the error spike.

| Check, in order | Decision | In the demo |
|---|---|---|
| No numbers for the stage yet | HOLD | Not applicable |
| Fewer requests than the minimum, zero included | HOLD | 80 requests at 5%, 150 needed |
| Any gate over its limit | ROLLBACK | 6% errors at 25%, limit 2% |
| A gate with no number reported (a p95 gate with no p95, a named number that is absent) | HOLD | Not applicable |
| A value inside the hold margin just below its limit (off unless a margin is set) | HOLD | Not applicable |
| Enough requests and every gate inside its limit | CONTINUE | 5%: 200 requests, 1% errors, limit 2% |

- **Too little data means wait:** a stage with too few requests holds before any gate is looked at, so a spike on a thin sample is not trusted either way. It never passes.
- **At the limit is not a breach:** a value exactly at its limit passes, and one over rolls back. A breach beats a missing number and a borderline value.
- **A rollback is final:** it records the stage, the gate, what was seen against the limit, and that traffic on the new version is back to 0 percent. Later stages are not reached, and clean numbers for them are ignored and counted, so nobody is told a rolled-back release is fine.
- **Stages go in order:** they must go up and end at 100 percent, and a stage cannot be skipped.
- **Exit codes:** 0 when the rollout completed, 1 when it was rolled back or is on hold, 2 when the input is bad. The demo exits 1 on purpose, because it finds rollbacks and a hold.
- **Input and output:** it reads the numbers from a JSON or CSV file with one row for each stage, or makes them with a built-in simulator. It prints a table, or JSON for another tool.

## How It Was Checked

<ul class="proof"><li class="k-app i-flask"><b>494</b> tests, run three times with no failure</li><li class="k-ok i-target"><b>6 of 6</b> built-in scenarios match what the engine decides</li><li class="i-shield"><b>70</b> boundary tests, one at the limit and one over</li><li class="k-ok i-bolt"><b>21</b> deliberate breaks, each failing 1 to 59 tests</li></ul>

- **The built-in scenarios:** 6 scenarios are written down in a file with the expected outcome and a decision for every stage. A test runs the engine on each one and fails when they disagree. They cover a clean rollout, an error spike at 25 percent, slow requests at 50 percent, too little traffic at 5 percent, a value exactly at its limit and then one over, and clean numbers after a rollback that do not undo it.
- **The boundary tests:** 70 tests try 35 combinations of requests and limit, once exactly at the limit (not a breach) and once one over (a breach).
- **Deliberate breaks:** 21 fixed bugs were put back one at a time, and each made between 1 and 59 tests fail.
- **A pure engine:** the engine does no network and no file access, so the same inputs always give the same answer.

## Limits

It decides and records. It does not shift traffic, roll anything back itself, read metrics from a monitoring system or compare with the previous version: you give it the numbers, and wiring its record to a real rollback is the pipeline's job. A breach is a number above a limit, not a significance test. The sample report is a saved copy of one run on a mock service, with mock data.

<details><summary>All the limits</summary>

- A simulated stage can have up to 1,000,000 requests at 100 percent.
- Gates take numbers only, not expressions.
- Names for your own numbers use letters, digits and underscores, and start with a letter.
- All names and numbers are illustrative.

</details>
