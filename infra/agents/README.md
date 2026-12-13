# infra/agents

> **Spike VGT-61, do not merge.**

Terraform for the Claude Managed Agents spike: one environment, the VGT coordinator agent and its auth subagent, working across vgtpbx and the TernSecure auth package. See [VGT-61](https://lifesprintcare.atlassian.net/browse/VGT-61).

This folder is not a workspace package. Keep it out of `pnpm-workspace.yaml` and the Turborepo pipeline.

## Requirements

- Terraform 1.11 or later (needed for write-only secrets)
- Provider `anthropics/anthropic` (public beta)
- The `ant` CLI, signed in with `ant auth login` to a workspace scoped to this spike

## Usage

```bash
cd infra/agents
terraform init
terraform plan
terraform apply
terraform plan   # should show no changes after apply
```

## Rules

- Commit `.terraform.lock.hcl`. Never commit state, plans or `*.tfvars`: they hold prompts, skill files and MCP URLs in plain text.
- Pass secrets (GitHub tokens) through variables declared with `ephemeral = true`, into write-only `_wo` arguments.
