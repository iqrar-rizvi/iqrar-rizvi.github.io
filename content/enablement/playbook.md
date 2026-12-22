# Success Enablement Playbook

A small, working example of how I would run product enablement for a team that talks to customers. The written guides live in Git, a change to the product opens a review task for the enablement owner, and new hires practise on a short simulator before they take real cases.

The guides are for **Tasklane**, a team to-do app with reminders and saved filters.

## The Three Parts

| Part | What it shows |
| --- | --- |
| **The guides**<br>[Jump to the guides ↓](#the-guides) | Onboarding, release notes and troubleshooting written as Markdown, each with an owner, a review date and the product version it applies to |
| **Release-to-Knowledge-Base workflow**<br>[See the workflow →](/enablement/release-to-kb/) | A merged pull request labelled `customer-facing` opens a review issue for the enablement owner, with a draft summary and a checklist |
| **Triage simulator**<br>[Open the simulator ↗](https://rizvihiqrar.github.io/success-enablement-playbook/) | A three-scenario practice page: pick the right next step and read why |

## How It Works & Guardrails

1. **A change is described in a pull request**, using a template with three questions: what changed, why it matters, and what to tell customers.
2. **A merge with the `customer-facing` label** turns those answers into a review issue for the enablement owner, who checks the draft, updates the guides and closes the issue.
3. **Guide changes are checked.** A guide pull request fails the build if a guide has no owner, review date or version, if a link between guides is broken, or if a release note is missing from the [changelog](/enablement/playbook/changelog/).
4. **New hires practise** the common problems in the simulator before their first cases.

Nothing publishes by itself: the workflow drafts and assigns, and a person reads, corrects and approves. An AI assistant can write a first draft of a guide from rough notes, but that step is not part of the automation, because every draft needs a person to check it first.

## The Guides

{{GUIDES}}

The full source, tests and workflows are in the [success-enablement-playbook repository](https://github.com/rizvihiqrar/success-enablement-playbook).
