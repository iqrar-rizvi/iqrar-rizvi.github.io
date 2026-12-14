# Day 10 Rubric Calculator

## The Problem

The Day 10 practical round is scored on five criteria, each from 1 to 4. Adding them up by hand and then looking up what the total means is slow, and it is easy to miss which criterion was lowest, which is the one the trainer most wants to see.

## Who It Is For

A trainer scoring a learner at the end of the QA Automation Onboarding course, with the learner still in the room.

## How It Decides

The calculator uses the same rubric as the [Day 10 scoring guide](/training/qa-automation-onboarding/scoring-guide/). All five criteria are on one screen, with the four levels in a row for each. Pick a level for each row (or press 1 to 4 to score the marked row) and the total, the level and the next step appear once all five are scored.

| Total | Level | Next step |
|---|---|---|
| 17 to 20 | Strong | Pair on a real test next week |
| 13 to 16 | Proficient | Repeat the practice with a second flow |
| 9 to 12 | Developing | Repeat the practice with a trainer beside them, focusing on the lowest criteria |
| 5 to 8 | Beginning | Redo Days 7 to 9 with a trainer |

- Choosing a level shows the exact wording for that level, so the score matches what the learner did.
- It names the lowest criterion, or criteria if they tie.
- If "A real check" is the lowest, it repeats the trainer note from the guide: add a short exercise to Day 8 where the app is broken on purpose to see whether the test notices.
- "Not attempted" gives no score and says to offer another try, as the guide does.
- The score is shown as a number out of 20 with a slim bar that fills as each criterion is scored.
- **Where to focus next:** for each lowest criterion it quotes the rubric's own wording for the level above, so the trainer can say what moving up looks like. No advice is added beyond the rubric.
- **Copy Trainer Summary** builds a Markdown note with the score, level, next step, every criterion, the focus items and optional trainer notes, ready to paste into a tracker or message.
- **Load a Sample** fills in an example learner in one click, and **Set All to 3** scores every row Proficient so a trainer can change only what differs.
- **Saved learners** build a group view: the average, and which criterion is most often the lowest. If that is "A real check", it gives the trainer note from the guide, which is about the group.

## How It Was Checked

- The rules sit in one small module with no page code, so tests call it directly. Every total from the edge of each band (5, 8, 9, 12, 13, 16, 17 and 20) is checked against its level.
- Tests cover the partly scored state, an out-of-range score, a tie for lowest, and the Day 8 note appearing only for "A real check". The group view is tested for its counts, its average, an unfinished learner being left out, and an empty group. The focus items and the trainer summary are tested for their wording and for returning nothing until all five are scored.
- Browser tests step through all five criteria with the mouse and the keyboard, switch the not-attempted option on and off, save two learners, reload and still see them, and remove them, in Chromium and Firefox.
- Accessibility checks (axe) find no serious problems in Light or Dark, empty or filled in. The page has no sideways scroll at 390px wide, and sends no request off the page.
- **Deliberate breaks:** moving the Proficient band's lower edge from 13 to 12 made the band test fail, and making the group view count every criterion as lowest made the group test fail. Putting each back made it pass again.

## Limits

- Saved learners stay in the browser on that device only. Nothing is sent anywhere, and they are not shared between devices or people.
- It scores one learner at a time. The group view only covers learners saved on that device.
- The rubric wording is copied from the guide. If the guide changes, the calculator has to be changed by hand.
