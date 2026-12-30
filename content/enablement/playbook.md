# Success Enablement Playbook

A small, working example of product enablement for a team that talks to customers: guides in Git, a review task for each product change, and a simulator for new hires.

The product is **Tasklane**, a team to-do app with reminders and saved filters.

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
4. **New hires practice** the common problems in the simulator before their first cases.

Nothing publishes by itself: the workflow drafts and assigns, and a person reads, corrects and approves. An AI assistant can write a first draft of a guide from rough notes, but that step is not part of the automation, because every draft needs a person to check it first.

## The Guides

{{GUIDES}}

### Practice Lesson

[Your First Safe Import](/enablement/safe-import/) is a practice lesson, linked from the customer migration playbook. It is not a ninth guide: it has seven steps, three practice files with built-in mistakes, an answer key and a quiz, and it is kept beside the guides in the repository.

### Starter Kit

The [Support Knowledge Base Starter](/enablement/knowledge-base/) is a small help centre kept beside the guides: an article template, 8 example articles, an error lookup, an offline search page and a check for missing parts, broken links and old review dates. It is not a ninth guide. The [Enablement Trackers](/enablement/enablement-trackers/) package, from the platform repository, tracks onboarding paths, the month-end close and a process health check.

### More Guides In The Repository

The repository now holds 31 pages in 9 folders. This page shows the 8 guides above in full; the newer ones are read on GitHub, each with an owner, a review date and a product version.

| Folder | What it holds |
| --- | --- |
| [Leadership](https://github.com/rizvihiqrar/success-enablement-playbook/blob/main/playbook/leadership/escalation-coaching.md) | Team lead and escalation coaching: a weekly coaching routine and a one-minute escalation rule |
| [Product](https://github.com/rizvihiqrar/success-enablement-playbook/blob/main/playbook/product/) | A [roadmap and discovery write-up](https://github.com/rizvihiqrar/success-enablement-playbook/blob/main/playbook/product/roadmap-discovery-writeup.md) and [system-design trade-off write-ups](https://github.com/rizvihiqrar/success-enablement-playbook/blob/main/playbook/product/trade-off-writeups.md), with worked mock examples |
| [Projects](https://github.com/rizvihiqrar/success-enablement-playbook/blob/main/playbook/projects/) | A [statement of work template](https://github.com/rizvihiqrar/success-enablement-playbook/blob/main/playbook/projects/statement-of-work-template.md), a [change request template](https://github.com/rizvihiqrar/success-enablement-playbook/blob/main/playbook/projects/change-request-template.md) and a filled [example SOW](https://github.com/rizvihiqrar/success-enablement-playbook/blob/main/playbook/projects/example-statement-of-work.md) |
| [Compliance](https://github.com/rizvihiqrar/success-enablement-playbook/blob/main/playbook/compliance/training-compliance-audit.md) | A training compliance audit with a printable checklist, mock sample records and a check script |
| [AI Use](https://github.com/rizvihiqrar/success-enablement-playbook/blob/main/playbook/ai-use/ai-use-policy-pack.md) | An AI use policy pack, a tool register and a rollout and training checklist |

The full source, tests and workflows are in the [success-enablement-playbook repository](https://github.com/rizvihiqrar/success-enablement-playbook).
