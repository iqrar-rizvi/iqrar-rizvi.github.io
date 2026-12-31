# Form Template Linter

## The Problem

A print form can leave the printer without a logo, with a field the data does not have, in three fonts, or with no page number, and nobody notices until it is on paper. This tool reads each template and says which of four things it lacks, before anyone prints it.

## How It Decides

Paste the templates, one after another, each starting with a line such as === Invoice ===. Then list the fields your data has, one per line or separated by commas. Four checks run on each template, and the worst template is listed first. Copy Markdown and Download .md give the report. The first load is an illustrative example.

| Check | What it looks for |
|---|---|
| Logo | An image or drawing whose name, class, source or label says logo, or a logo placeholder |
| Fields | Every placeholder in double braces must be in your field list, and capitals count. Page and pages are built in |
| Fonts | One font family only. Two or more different families fail and are named, with their lines |
| Page number | A page placeholder or a page counter. A written-out Page 1 of 2 fails, because it prints the same on every page |

- **Not Applicable, not a pass:** a check with nothing to compare, such as no field list or no font set, says so instead of passing.
- **Each fail says what to fix:** the message names the field, the fonts or the missing part.
- **A clean template can still print badly:** the checks read patterns, not looks, so the last step is always a test print.

## How It Was Checked

<ul class="proof"><li class="k-app i-run"><b>62</b> browser runs for this app</li><li class="k-all i-suite"><b>1158</b> browser runs in the full suite</li><li class="i-browser"><b>2</b> browsers used</li></ul>
<div class="proof-share"><div class="fn-bar" aria-hidden="true"><i class="fz-a" style="flex:62"></i><i class="fz-r" style="flex:1096"></i></div><div class="pf-row"><ul class="fn-key"><li><i class="fz-a" aria-hidden="true"></i><b>62</b> this app<small>5% of the suite</small></li><li><i class="fz-r" aria-hidden="true"></i><b>1096</b> rest of the full suite<small>95%</small></li></ul><p class="pf-total"><b>1158</b> runs in total</p></div></div>

- **The rules:** tested apart from the page, with each check passing, failing and not applicable, marks on field names, generic font names, and the CSS page counter.
- **The screen:** browser tests in Chromium and Firefox paste templates and fields, read the results, copy and download the report, and reload to find the draft kept. The full suite is the count in the latest CI run of the Workbench repository.
- **Deliberate breaks:** comparing fonts without regard to capitals, not exempting the built-in fields, and accepting a written-out Page 1 each made tests fail, and putting them back made them pass again.
- **Based on a real check:** it is based on the Print-Form Previewer on the Applecroft pages.

## Limits

The templates are illustrative, and the tool reads patterns in the text, not how the page looks.

<details><summary>All the limits <span class="count">3</span></summary>

- It reads up to 20 templates of 8,000 characters each and 200 fields. It does not render or print anything.
- The font check reads the first name in each font list, not the shorthand or web font links.
- The templates stay in the browser on that device. Copy Markdown needs the browser to allow clipboard access, and says so if it does not.

</details>
