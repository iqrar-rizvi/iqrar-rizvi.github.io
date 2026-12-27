---
owner: Iqrar Rizvi
last_reviewed: 2026-12-27
applies_to: Tasklane 4.2
summary: Read the Network and Console tabs and write a useful bug report
tile: Web troubleshooting
---

# Web Troubleshooting For Support Engineers

Use this when a customer says "the page is broken" and the usual checks in the [sign-in guide](cannot-sign-in.md) and the [reminders guide](reminders-not-arriving.md) do not explain it. The goal is a bug report that an engineer can act on without writing back to ask what you saw.

You do not need to read code. You need to open two browser tabs, find one line in each, and copy it into the report.

## Open The Tools

1. Open the page where the problem happens, in a private window if the customer cannot do so, so that extensions are off.
2. Press F12, or right-click the page and choose Inspect.
3. Open the **Console** tab and the **Network** tab. Keep both open.
4. Do the steps that cause the problem, once, slowly.

Open the tools before you repeat the problem. The Network tab only shows requests made after it was opened.

## What Each Tab Tells You

| Tab | It shows | Look for |
| --- | --- | --- |
| Console | Messages the page wrote about itself | Lines in red, which are errors |
| Network | Every request the page made to the server | A red row, or a status that starts with 4 or 5, or a very long time |

A status that starts with 4 means the request was refused or wrong, for example 403 not allowed or 404 not found. A status that starts with 5 means the server failed, for example 500. A status of 200 means the server said it worked.

## Three Cases

### Case 1: A Task Will Not Save

What the customer saw: they typed a task, pressed Save, and the task vanished after a moment.

1. Clear the Network tab, then repeat the save.
2. Find the row for the save request. It is red, and its status is **500**.
3. Click the row and open **Response**. It says `{"error": "internal"}`.
4. Write down the request address, the status, the response text and the time.

What it means: the server failed, so this is not the customer's mistake. Send it to engineering with the four details above. Do not ask the customer to try again more than once.

### Case 2: The Task List Is Blank

What the customer saw: the page opens, the header is there, and the list is empty.

1. In the Network tab, the list request has status **200**, so the server answered.
2. Open the Console tab. There is one red line: `Cannot read properties of undefined (reading 'length')`.
3. Copy the red line and the file name at its right side.
4. Check the customer's saved filter. If the filter was made on an older version, the page may fail to read it. Ask them to open the list without the filter.

What it means: the server was fine, and the page failed while drawing the list. The console line is the clue. Include it word for word.

### Case 3: The Page Is Very Slow

What the customer saw: it takes about half a minute for the list to appear.

1. Reload with the Network tab open.
2. Sort the rows by **Time**. One request takes 28 seconds and the others take under one second.
3. Write down which request it was and how long it took. Check whether it is the same on a second reload.

What it means: one slow request, not the whole page. Two reloads that agree are better evidence than one.

## What To Copy Into The Bug Report

| Item | Where to find it |
| --- | --- |
| What the customer did and what they expected | Their words, then yours |
| Time of the problem, with the time zone | The clock, or the Network row's time |
| Browser and version | The browser's About page |
| Request address, status, and response text | The Network row and its Response |
| Console error, word for word | The red line in the Console |
| How often it happens | Every time, or one in how many tries |

Take a screenshot with both the page and the open tools in it, so the time and the lines are visible.

## Keep The Customer's Data Safe

- Never paste a cookie, a token or a password into a report. In the Network tab these appear under **Headers**. Leave Headers out unless engineering asks for a named header.
- Cover other people's names and task titles in screenshots if the customer has not agreed to share them.
- Say in the report that you removed something, so nobody thinks the report is missing it by mistake.

## If You Still Cannot Tell

- Say what you did see: "The save request returned 500 at 14:02 and the console had no errors."
- Say what you did not check. Do not guess a cause.
- Tell the customer what happens next and when you will write again, as in the [reminders guide](reminders-not-arriving.md).
