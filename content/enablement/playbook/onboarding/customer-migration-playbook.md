---
owner: Iqrar Rizvi
last_reviewed: 2026-12-27
applies_to: Tasklane 4.2
summary: Move a customer from another tool and check it stuck
tile: Customer migration
---

# Customer Migration And Adoption Playbook

Use this when a customer team is moving its work into Tasklane from something else, such as shared spreadsheets, a chat channel or an older to-do tool. The goal is a move that nobody has to redo: the right work is copied over, everyone knows what changes on day one, and 90 days later the team is still using Tasklane.

The example customer is **Birchfield Dental**, an invented group of six clinics that tracks front-desk and lab tasks in one shared spreadsheet and a group chat.

## Who Does What

| Role | Owns | Does not own |
| --- | --- | --- |
| Customer lead | The list of what moves, the go-live date, who attends training | Tasklane settings |
| Success owner (you) | The plan, the check-ins, the 30 and 90-day review | The customer's own rules for who does what |
| Support contact | Questions in the first two weeks, escalating problems to the guide owner | The plan |
| Workspace admin (customer) | Members, assignees and reminder channels | Deciding what moves |

Write the four names at the top of the plan before anything else. A role with no name is the most common reason a migration slips.

## Timeline

| When | What happens | Done when |
| --- | --- | --- |
| Week -3 | Kickoff call using the [discovery call guide](discovery-call-guide.md) | The customer lead has named what moves and what stays behind |
| Week -2 | Clean up the old list; map old columns to Tasklane fields; set up the workspace | The mapping table is signed off |
| Week -1 | Trial import of 20 rows; two training sessions of 30 minutes | The trial rows match the old list and every attendee has made a task |
| Day 0 | Final import and go-live | The counts match and the old list is marked read-only |
| Day 1 to 14 | Daily 10-minute check, then twice a week | No open question older than one working day |
| Day 30 | First adoption review | The signals below are met, or each gap has an owner and a date |
| Day 90 | Second review and handover to normal support | The customer lead confirms it replaced the old list |

## Before The Move

- [ ] Ask the customer lead which items to leave behind. Closed work older than six months usually should not move.
- [ ] Map every old column to a Tasklane field and write the mapping down.

| Old column | Tasklane field | Rule |
| --- | --- | --- |
| Task | Title | Keep the customer's words |
| Who | Assignee | Every task must have exactly one assignee; "front desk" becomes a named person |
| Due | Due date | A blank due date stays blank; never guess one |
| Notes | Description | Copy as written |
| Status | Task status and a saved filter | Done is the task status. Open and late become [saved filters](../release-notes/2026-11-saved-filters.md), which are private to the person who makes them, so each person makes their own in session 2 |

- [ ] Set the reminder channel for each person, then read the [reminders guide](../troubleshooting/reminders-not-arriving.md) with the workspace admin.
- [ ] Add every member before day 0 so nobody meets an invitation email on the day.
- [ ] Choose a single date and time for go-live and tell everyone, including who to ask for help.

## Moving The Data

The import is assisted: the success owner sends the cleaned file (a CSV with the mapped columns) to the support contact, who loads it into the customer's workspace. The customer does not run it.

1. Export the old list as it stands and keep the file untouched. This is the proof of what was moved.
2. Run the trial import of 20 rows. Compare each row with the old list by eye.
3. Fix the mapping, not the rows, when something is wrong, so the final import is the same as the trial.
4. Run the final import. Compare three numbers with the old list: total tasks, tasks with a due date, and tasks per assignee.
5. If any of the three numbers differs, stop. Find the cause before anyone starts working in the new list.
6. Mark the old list read-only and put the link to Tasklane at the top of it.

Keep the exported file for 90 days in case someone asks where an old item went.

New to imports? Practice first with [your first safe import](/enablement/safe-import/).

## Training Plan

Two sessions of 30 minutes, held in the week before go-live, with the customer's own tasks on screen.

| Session | Who | What they can do afterwards |
| --- | --- | --- |
| 1: Everyday work | Everyone | Create a task, assign it, set a reminder, mark it done |
| 2: Finding things | Everyone who tracks open or late work | Make their own saved filters for open and late work, change an assignee, find what is late |

- Use real tasks from the trial import, not made-up ones.
- End each session with one task each: "make a task you would have put in the spreadsheet today."
- Send a one-page cheat sheet the same day: the actions in the two tables above and who to ask for help.

## Go-Live Day

- [ ] Confirm the final import counts with the customer lead on a call.
- [ ] Ask each team to create their first new task in Tasklane, not in the old list.
- [ ] Stay reachable for the first two hours. Most questions come from the first reminder arriving.
- [ ] Send a short note at the end of the day: what moved, what did not, and who to ask.

## Adoption Signals

Check these at day 30 and day 90. They show use, not only logins.

| Signal | Day 30 | Day 90 |
| --- | --- | --- |
| Members who created or finished a task this week | at least 80% | at least 90% |
| New tasks made in Tasklane instead of the old list | all of them | all of them |
| Tasks with an assignee | 100% | 100% |
| Reminders that reached the person | no open complaints | no open complaints |
| Questions that took more than a day to answer | none | none |

If a signal is missed, do not add more training first. Ask what the team still goes back to the old list for, then fix that one thing.

## If Something Goes Wrong

| Problem | First step |
| --- | --- |
| Counts differ after the final import | Stop, restore from the untouched export, fix the mapping, and repeat the trial |
| People keep adding work to the old list | Make it read-only and move what was added by hand |
| Reminders arrive on the wrong channel | Check each person's channel with the [reminders guide](../troubleshooting/reminders-not-arriving.md) |
| Someone cannot sign in on go-live day | Use the [sign-in guide](../troubleshooting/cannot-sign-in.md) |
| The team asks to go back | Ask what they miss, write it down, and answer it at the next check-in |

## How We Know It Worked

- The counts matched on day 0 and the export is kept.
- At day 90 the customer lead says the old list is no longer used.
- Every question that took more than a day to answer has been added to a guide, and the guide owner has been told.
