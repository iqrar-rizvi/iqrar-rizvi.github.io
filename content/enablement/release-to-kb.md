# Release-to-Knowledge-Base Workflow

When a product change will be noticed by customers, someone has to remember to update the guides. This workflow removes the remembering: a change that is merged with the `customer-facing` label opens a review task for the person who owns the guides.

Everything here is an example. **Tasklane** is an imaginary app, and the pull request below was made up to show the output.

## What Happens

1. The author describes the change in the pull request, answering three questions: what changed, why it matters, and what to tell customers.
2. The pull request is merged with the `customer-facing` label.
3. The workflow reads those three answers and opens an issue for the enablement owner, with a checklist of the guides that may need to change.
4. A person reads the draft, corrects it, updates the guides and closes the issue.

## What a Person Still Does

The workflow only drafts and assigns. It never edits a guide or tells a customer anything. If a section is missing from the pull request, the issue says so and asks the author, instead of guessing.

## An Example Review Issue

This is the issue the workflow opened for a made-up pull request about saved filters.

```markdown
{{file:example-issue.md}}
```

## The Workflow File

This is the real file from the playbook repository. The script that builds the issue writes the pull request text only to files and never runs it as a command.

```yaml
{{file:release-to-kb.yml}}
```

## Where to See It Run

The workflow and its tests are in the [success-enablement-playbook repository](https://github.com/rizvihiqrar/success-enablement-playbook). The [playbook](/enablement/playbook/) shows the guides the review issue points to.
