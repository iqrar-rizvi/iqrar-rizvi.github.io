# Free DevOps Toolchain Roadmap

## The Idea

Ten free tools, in the order I would learn them, each with one piece of work that proves it. Every proof piece is a package in one repository, run by the same CI, on a mock service called Desk Queue. No paid account is needed for nine of the ten.

<ul class="proof"><li class="k-app i-check"><b>{{devops.built}}</b> proof pieces built and merged</li><li class="k-all i-suite"><b>{{devops.total}}</b> checks across them, run in CI</li><li class="i-list"><b>1</b> step still planned: the free-tier cloud lab</li></ul>

## The Learning Order

Each step uses the one before it: the Linux checks inspect the machine the container later runs on, and the monitoring pack watches the cluster the GitOps loop keeps in step with Git.

| Step | Tool | Proof piece | Checks | What it proves |
|---|---|---|---:|---|
| 1 | Linux | [linux-drill](https://github.com/rizvihiqrar/qa-automation-platform/tree/main/packages/linux-drill) | {{devops.linux-drill}} | Thirteen pass or fail checks on a practice machine snapshot find its 8 built-in faults in disk, logs, services and permissions. |
| 2 | Git and GitHub | [git-habits](https://github.com/rizvihiqrar/qa-automation-platform/tree/main/packages/git-habits) | {{devops.git-habits}} | Templates plus an audit of 14 habits, 6 read from a repository and 8 from branch protection, so a weak setting is named. |
| 3 | Python | [python-ops-toolkit](https://github.com/rizvihiqrar/qa-automation-platform/tree/main/packages/python-ops-toolkit) | {{devops.python-ops-toolkit}} | Plain Python tools read a web log and a CSV file and write a report, and find the 3 and 8 built-in problems. |
| 4 | Docker | [docker-packaging](https://github.com/rizvihiqrar/qa-automation-platform/tree/main/packages/docker-packaging) | {{devops.docker-packaging}} | A small service runs as a non-root image with a health check, 9 Dockerfile rules are checked, and tests build and run the real image. |
| 5 | GitHub Actions | [release-pipeline](https://github.com/rizvihiqrar/qa-automation-platform/tree/main/packages/release-pipeline) | {{devops.release-pipeline}} | A release pipeline builds, tests and scans, and deploys only when the Release Gate says go for exactly that build; 7 workflow rules are checked. |
| 6 | Kubernetes | [kubernetes-starter](https://github.com/rizvihiqrar/qa-automation-platform/tree/main/packages/kubernetes-starter) | {{devops.kubernetes-starter}} | The same service runs on a local kind cluster, with 12 manifest rules checked (including a deny-all network policy) and tests that run it for real. |
| 7 | Terraform | [terraform-stack](https://github.com/rizvihiqrar/qa-automation-platform/tree/main/packages/terraform-stack) | {{devops.terraform-stack}} | The stack is written as Terraform, with 8 plan rules checked and a real apply, drift check and destroy. |
| 8 | Prometheus and Grafana | [monitoring-pack](https://github.com/rizvihiqrar/qa-automation-platform/tree/main/packages/monitoring-pack) | {{devops.monitoring-pack}} | Alert rules and a dashboard are checked by 7 rules, and a real stack fires the alerts in tests. |
| 9 | GitOps | [gitops-demo](https://github.com/rizvihiqrar/qa-automation-platform/tree/main/packages/gitops-demo) | {{devops.gitops-demo}} | A Git-to-cluster sync loop catches and heals 5 kinds of hand-made drift on a real cluster. It simulates the loop that Argo CD runs; it is not Argo CD. |
| 10 | Free-tier cloud lab | Planned | Not built | The same service on one free-tier provider with a cost guard. It waits on a cloud account, so nothing here is claimed yet. |

## Pipeline Safety In The CI/CD Demo

The [cicd-pipeline-demo](https://github.com/rizvihiqrar/cicd-pipeline-demo) repository now carries the habits that keep a pipeline safe, with 110 unit tests:

- **Workflow policy checker:** 8 rules read each workflow file and fail on risky habits.
- **Keyless sign-in demo:** an OIDC workflow that gets a short-lived cloud credential instead of a stored secret, checked against a mock trust policy.
- **Approval gate drill:** a practice run that shows a deploy waiting for a person.
- **Terraform pipeline:** format, validate, tflint and checkov checks, a plan posted as a comment, and an apply behind an environment.

The approval gate is checked in the workflow files and by the drill. The Required Reviewers setting on the staging and terraform-apply environments is not switched on yet; that setting is a GitHub step the repository owner takes, so the live gate is not claimed here.

## How It Was Checked

- **The numbers:** each count is the package's own test total from the platform's README, and the total is their sum.
- **Real runs:** the Docker, Kubernetes, Terraform and monitoring tests start the real tools. Where a tool is missing on a machine, the tests say so and skip, and CI has the tools and fails if they are missing.
- **Deliberate breaks:** each package had its fixed bugs put back one at a time to show a test fails.

## Limits

The GitOps proof is a simulation of the Argo CD loop that compares a Git folder with a real kind cluster, reports drift and heals it. It does not run Argo CD, and the Argo CD file in the package is only checked by tests. The cloud lab is not built yet. Everything runs on a mock service and mock data, so it shows the habits and the checks, not a production system.
