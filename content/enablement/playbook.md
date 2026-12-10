# Success Enablement Playbook

A small, working example of how I would run product enablement for a team that talks to customers. The written guides live in Git, a change to the product opens a review task for the enablement owner, and new hires practise on a short simulator before they take real cases.

The product is made up. **Tasklane** is an imaginary team to-do app with reminders and saved filters, so nothing here comes from a real company or a real customer.

## The Three Parts

| Part | What it shows |
| --- | --- |
| [The guides, below](#the-guides) | Onboarding, release notes and troubleshooting written as Markdown, each with an owner, a review date and the product version it applies to |
| [Release-to-Knowledge-Base workflow](/enablement/release-to-kb/) | A merged pull request labelled `customer-facing` opens a review issue for the enablement owner, with a draft summary and a checklist |
| [Triage simulator](https://rizvihiqrar.github.io/success-enablement-playbook/) | A three-scenario practice page: pick the right next step and read why |

## How the Parts Work Together

1. A product change is described in a pull request, using a template with three questions: what changed, why it matters, and what to tell customers.
2. When the pull request is merged with the `customer-facing` label, the workflow turns those three answers into a review issue assigned to the enablement owner. A person checks the draft, updates the guides, and closes the issue.
3. The guide changes go through their own pull request. A check fails the build if a guide has no owner, review date or version, if a link between guides is broken, or if a release note is missing from the [changelog](/enablement/playbook/changelog/).
4. New hires practise the common problems in the simulator before their first cases.

## What a Person Still Does

Nothing publishes by itself. The workflow drafts and assigns, and the enablement owner reads, corrects and approves. An AI assistant can write a first draft of a guide from rough notes, which is then corrected by hand. The AI step is not part of the automation, because every draft needs a person to check it first.

## The Guides

{{GUIDES}}

The full source, tests and workflows are in the [success-enablement-playbook repository](https://github.com/rizvihiqrar/success-enablement-playbook).
