# infra

> **Spike VGT-61, do not merge.**

Terraform for the Claude Managed Agents spike: one environment, the VGT coordinator agent and its auth subagent, working across vgtpbx and the TernSecure auth package. See [VGT-61](https://lifesprintcare.atlassian.net/browse/VGT-61).

`infra/` is not a workspace package. Keep it out of `pnpm-workspace.yaml` and the Turborepo pipeline.

## Layout

```
infra/
├── .gitignore              # applies to every subfolder
├── README.md
└── managed-agents/         # Terraform root module
    ├── main.tf
    ├── .terraform.lock.hcl # written by terraform init, commit it
    └── prompts/
        ├── auth.md         # system prompt, auth subagent
        └── vgt.md          # system prompt, VGT coordinator
```

## Requirements

- Terraform 1.11 or later (needed for write-only secrets)
- Provider `anthropics/anthropic` (public beta)
- The `ant` CLI, signed in with `ant auth login` to a workspace scoped to this spike

## Usage

```bash
cd infra/managed-agents
export TF_VAR_organization_id=...      # ant auth status
export TF_VAR_github_mcp_token=...     # fine-grained GitHub token for the GitHub MCP server
terraform init
terraform plan
terraform apply
terraform plan   # should show no changes after apply
```

`github_mcp_token` is ephemeral: it is never stored, so it must be set on every plan and apply. To rotate it, change the token and bump `github_mcp_token_version`.

## What is not in Terraform

- **Repositories.** vgtpbx and TernSecure are mounted per session as `github_repository` resources on `sessions.create`, each with its own clone token. They are not part of the agent definition.
- **The Atlassian MCP credential.** The Atlassian MCP server needs an OAuth access token and refresh token. Get them once, then add an `mcp_oauth` credential for `https://mcp.atlassian.com/v2/mcp` to the vault by hand. Until then, the Atlassian tools fail to authenticate (the session still starts).

## Rules

- Commit `.terraform.lock.hcl`. Never commit state, plans or `*.tfvars`: they hold prompts, skill files and MCP URLs in plain text.
- Pass secrets through variables declared with `ephemeral = true`, into write-only `_wo` arguments.
