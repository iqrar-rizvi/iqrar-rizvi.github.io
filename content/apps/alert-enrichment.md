# Alert Enrichment

## The Problem

When an alert arrives, the first responder has to look up who the customer is, what plan they are on and what they have already reported, before doing anything. The Alert Enrichment app does that lookup: paste an alert and see, beside it, the customer, their plan and response time, their recent tickets, and a first step.

## How It Decides

Paste the alert. The page reads it against two small tables you edit: customers (account number, name, plan, response hours) and tickets (ref, account, subject, days ago, status). It opens on an invented example for a made-up product, Tasklane. Copy Markdown and Download .md give the enriched alert.

| What the page finds | What the page does |
|---|---|
| The customer | Found by account number with its label first (acct 1042, #1042), then by name. A bare number like "500 errors" is never read as an account. Two customers that fit are both listed and nothing is guessed. No match is said plainly and nothing is added |
| The severity | Read where it is written as a label: [CRITICAL], High:, severity: low, sev1 to sev4, p1 to p4. Ordinary words like "low disk space" do not count. If the alert does not state one, the page says so |
| The response time | A critical alert is answered within 1 hour whatever the plan says, unless the plan is faster |
| Recent tickets | Tickets from the last N days (30 by default). Those that share a word with the alert are marked Related |
| The first step | The first rule that fits: link to a related open ticket; reopen or link a related closed one; check for a wider problem when 3 or more tickets are open; the standard queue for a Free plan when the alert is stated as low or medium; otherwise the guide for this kind of alert |

- **Three invented examples:** each shows a different case, and both tables are yours to edit.

## How It Was Checked

<ul class="proof"><li><b>96</b> browser runs for this app</li><li><b>2</b> browsers</li><li><b>3</b> repeats, no flakes</li></ul>

- **The rules:** tested apart from the page, for the customer found by number and by name, two customers that fit, no match, each way a severity is written, a severity that is not stated, the window for recent tickets, and each first step.
- **The screen:** browser tests in Chromium and Firefox paste an alert, edit the tables, read the result, copy and download the enriched alert, and reload to find the draft kept.
- **Deliberate breaks:** matching a customer by part of a name, treating an unknown severity as low, and counting tickets older than the window each made tests fail, and putting them back made them pass again.

## Limits

It looks things up in the two tables you give it. It does not read a real alert system or ticket system.

<details><summary>All the limits</summary>

- It reads up to 30 customers, 60 tickets and 2,000 characters of alert.
- The examples are invented.
- The tables and the alert stay in the browser on that device.

</details>
