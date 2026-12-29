# Release Triage

## The Problem

After a release, the people who write the notes, update the guides and brief support often start from a blank page. It is easy to forget one piece, such as the support macro, or to write one nobody needed. The [Release-to-Knowledge-Base Workflow](/enablement/release-to-kb/) opens a review issue for the guides, but it does not say which other writing a release needs.

## Who It Is For

An enablement owner or support lead who has just heard about a release and needs to decide what to write, and for whom, before anyone starts.

## How It Decides

Tick who is affected and the checklist updates as you type. The page opens on a worked example, with Try Another Example and Clear in the bar. Copy Markdown copies the checklist. Copy Gemini Prompt copies a ready-made request that you can paste into Gemini yourself to draft the pieces; the app never calls Gemini or any other service.

| Piece | Needed when | What to do | Skipped when |
|---|---|---|---|
| Release note | Customers are affected | Keep it to one sentence, in words that fit the kind of change | Customers are not affected |
| KB article update | Customers or support are affected | Update every guide that mentions the area, then set its review date | Neither customers nor support use the guides for this change |
| Support macro | Support is affected | Write a reply in three sentences: what changed, what to do, where to read more | Support is not affected |
| Training note | Support or operations are affected | Add a short note to the next team update, with one worked example | Support and operations are not affected |

The kind of change is read from the summary's words, and the first match wins: removal, then fix, then new feature, then a plain change. A piece that is not needed is listed under Skipped with its reason, so a skip is a decision and not an oversight. An empty summary, or no one picked, gives no checklist and says so.

## How It Was Checked

- **The rules:** tested apart from the page, for each combination of who is affected, for a removal never being read as a fix, and for an empty summary or no one picked.
- **The screen:** browser tests in Chromium and Firefox change the boxes, clear the form, cycle the examples, press both copy buttons and reload to find the draft kept.
- **Access and privacy:** axe finds no serious problems in Light or Dark, there is no sideways scroll at 390px wide, and no request leaves the page.
- **A deliberate break:** making the support macro depend on customers instead of support made two tests fail, and putting it back made them pass again.

## Limits

- It follows simple rules and plain words. It does not read a release the way a person would, and it never writes the notes for you.
- The examples are illustrative, and so is the product in them.
- The draft stays in the browser on that device. The copy buttons need the browser to allow clipboard access, and say so if it does not.
