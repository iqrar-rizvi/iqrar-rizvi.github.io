# Release-to-Knowledge-Base Workflow

When a product change will be noticed by customers, someone has to remember to update the guides. This workflow removes the remembering: a change that is merged with the `customer-facing` label opens a review task for the person who owns the guides.

<ol class="kbflow" aria-label="The four steps"><li><b>PR</b><small>customer-facing</small></li><li><b>Draft issue</b><small>opened by the workflow</small></li><li><b>Owner review</b><small>a person checks it</small></li><li><b>Guides updated</b><small>issue closed</small></li></ol>

## How It Works & Guardrails

- **The author answers three questions** in the pull request: what changed, why it matters, and what to tell customers.
- **A merge with the `customer-facing` label starts the workflow.** It reads the answers and opens an issue for the enablement owner, with a checklist of the guides that may need to change.
- **A person decides.** They read the draft, correct it, update the guides and close the issue.
- **The workflow only drafts and assigns.** It never edits a guide or tells a customer anything.

If a section is deleted or left empty in the pull request, the issue says so and asks the author instead of guessing. This is what it shows when **Why It Matters** is left out:

```markdown
{{file:missing-section.md}}
```

## Template and Example

<div class="ds-folds">
<details class="ds-fold"><summary><b>PR Template</b><span>the three questions the author answers</span></summary><div class="ds-in">

```markdown
{{file:pr-template.md}}
```

</div></details>
<details class="ds-fold"><summary><b>Example Review Issue</b><span>opened for a made-up pull request about saved filters</span></summary><div class="ds-in">

```markdown
{{file:example-issue.md}}
```

</div></details>
</div>

## The Workflow File

This is the real file from the playbook repository. It can read the repository contents and write issues, nothing else (`contents: read`, `issues: write`). The script that builds the issue writes the pull request text only to files and never runs it as a command. In this example the issue is assigned to the repository owner; a larger team would name an enablement lead there.

```yaml
{{file:release-to-kb.yml}}
```

## Where to See It Run

The workflow and its tests are in the [success-enablement-playbook repository](https://github.com/rizvihiqrar/success-enablement-playbook). The [playbook](/enablement/playbook/) shows the guides the review issue points to.
