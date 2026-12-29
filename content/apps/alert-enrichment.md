# Alert Enrichment

## The Problem

When an alert arrives, the first responder has to look up the customer, their plan, and what they have already reported before doing anything. This app does that lookup: paste an alert and see the customer, plan, response time, recent tickets, and a first step.

## How It Decides

Paste the alert and the page reads it against two small tables you edit. It opens on an illustrative example for a mock product, Tasklane. Copy Markdown and Download .md give the enriched alert.

| What the page finds | What the page does |
|---|---|
| The customer | By account number with its label first (acct 1042, #1042), then by name. A bare number like "500 errors" is never an account. Two matches are both listed, and no match is said plainly |
| The severity | Read where it is written as a label: [CRITICAL], High:, severity: low, sev1 to sev4, p1 to p4. Ordinary words like "low disk space" do not count, and an alert with no stated severity is said to have none |
| The response time | A critical alert is answered within 1 hour whatever the plan says, unless the plan is faster |
| Recent tickets | Tickets from the last N days (30 by default). Those that share a word with the alert are marked Related |
| The first step | The first rule that fits: link to a related open ticket; reopen or link a related closed one; check for a wider problem when 3 or more tickets are open; the standard queue for a Free plan when the alert is stated as low or medium; otherwise the guide for this kind of alert |

- **The two tables:** customers (account number, name, plan, response hours) and tickets (ref, account, subject, days ago, status).
- **Three illustrative examples:** each shows a different case, and both tables are yours to edit.

## How It Was Checked

<ul class="proof"><li class="k-app i-run"><b>96</b> browser runs for this app</li><li class="i-browser"><b>2</b> browsers</li><li class="k-ok i-check"><b>3</b> repeats, no flakes</li></ul>

- **The rules:** tested apart from the page, for the customer found by number and by name, two customers that fit, no match, each way a severity is written, a severity that is not stated, the window for recent tickets, and each first step.
- **The screen:** browser tests in Chromium and Firefox paste an alert, edit the tables, read the result, copy and download the enriched alert, and reload to find the draft kept.
- **Deliberate breaks:** matching a customer by part of a name, treating an unknown severity as low, and counting tickets older than the window each made tests fail, and putting them back made them pass again.

## Limits

It looks things up in the two tables you give it, and it does not read a real alert system or ticket system. The examples are illustrative.

<details><summary>All the limits <span class="count">2</span></summary>

- It reads up to 30 customers, 60 tickets, and 2,000 characters of alert.
- The tables and the alert stay in the browser on that device.

</details>
