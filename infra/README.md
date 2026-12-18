# infra

Terraform for Claude Managed Agents: one environment, the VGT coordinator agent and two subagents, working across vgtpbx, the TernSecure auth package and `TernSecure/realtime-server`. See [VGT-61](https://lifesprintcare.atlassian.net/browse/VGT-61) and [VGT-132](https://lifesprintcare.atlassian.net/browse/VGT-132).

`infra/` is not a workspace package. Keep it out of `pnpm-workspace.yaml` and the Turborepo pipeline.

## Layout

```
infra/
├── .gitignore              # applies to every subfolder
├── README.md
└── managed-agents/         # Terraform root module
    ├── main.tf
    ├── .terraform.lock.hcl # written by terraform init, commit it
    ├── example.tfvars      # copy to terraform.tfvars (git-ignored)
    ├── prompts/
    │   ├── auth.md            # system prompt, auth subagent
    │   ├── realtime-server.md # system prompt, realtime-server subagent
    │   └── vgt.md             # system prompt, VGT coordinator
    └── sessions/
        └── vgtpbx.yaml     # session template (envsubst), mounts the three repos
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
export TF_VAR_ternsecure_github_token=...   # TernSecure/auth, REST
export TF_VAR_ternsecure_realtime_token=... # TernSecure/realtime-server, REST
terraform init
terraform plan
terraform apply
terraform plan   # should show no changes after apply
```

The token variables are ephemeral: they are never stored, so they must be set on every plan and apply. To rotate one, change the token and bump its `*_version` variable.

## Agents

| Agent | Repo it edits | GitHub access | Jira access |
|---|---|---|---|
| `vgt-coordinator` | vgtpbx | GitHub MCP (merge disabled, every call asks) | read |
| `ternsecure-auth` | `TernSecure/auth` | REST with `TERNSECURE_GITHUB_TOKEN` | read |
| `ternsecure-realtime-server` | `TernSecure/realtime-server` | REST with `TERNSECURE_REALTIME_TOKEN`, no GitHub MCP | read, comment |

The coordinator delegates realtime-server stories to `ternsecure-realtime-server`, one story per delegation. The subagent opens a draft PR on `realtime-server` and comments on the ticket.

### realtime-server token (vault credential `ternsecure-realtime-token`)

A fine-grained GitHub token owned by the `TernSecure` organization, for `realtime-server` only:

- Repository permissions: **Contents** read and write, **Pull requests** read and write, Metadata read (required).
- Nothing else: no Administration, Secrets, Variables, Environments or Workflows. Without Workflows, a push that changes `.github/workflows/` is rejected.
- The same token is the clone token for the session mount (`REALTIME_REPO_TOKEN` in `sessions/vgtpbx.yaml`).
- Contents and Pull requests write would let the agent push to `main` or merge through the REST API; the prompt forbids it, but only GitHub can enforce it. Protect `main` on `realtime-server`: require a pull request with one approving review, and no direct pushes. The agent opens PRs as the token's user, who can't approve their own PR, so it can't merge. If that user is you, you can't approve the agent's PRs either: use a machine user for the token, or merge with the admin bypass.

Vault credentials apply to the whole session, and all agents in a session share one container. Any agent in the session can use `TERNSECURE_REALTIME_TOKEN`, so the token's scope is the real limit, not the agent's prompt.

The agents get no access to the realtime server's VM, its production env file or any of its secrets.

### Before the first realtime-server run

- `realtime-server` has `CLAUDE.md`, `AGENTS.md` and a PR template (next story).
- The Jira GitHub app is installed on the `TernSecure` organization, so PRs link to tickets.
- `main` on `realtime-server` is protected as above.
- The Atlassian MCP credential is in the vault (see below); without it the subagent can't read tickets or comment.

## Cost

Each session is capped by `budget` in `sessions/vgtpbx.yaml` ($10 at list price). The cap covers all agents in the session together. The session pauses when it reaches the cap, and you can raise the cap to resume.

List price, which is what the cap counts:
- Claude Opus 5.5 (all three agents): $4 per million input tokens and $20 per million output tokens. Cache reads are $0.20 per million.
- Session running time: $0.08 per hour while an agent is working.

Tokens are almost all of the cost; running time is cents. A delegated story pays for the coordinator's thread and the subagent's thread. There's no measured figure yet: check `usage.list_cost` on the session after the first run (VGT-128) and adjust the cap.

## What is not in Terraform

- **Repositories.** vgtpbx, TernSecure/auth and TernSecure/realtime-server are mounted per session as `github_repository` resources on `sessions.create`, each with its own clone token. They are not part of the agent definition.
- **The Atlassian MCP credential.** The Atlassian MCP server needs an OAuth access token and refresh token. Get them once, then add an `mcp_oauth` credential for `https://mcp.atlassian.com/v2/mcp` to the vault by hand. Until then, the Atlassian tools fail to authenticate (the session still starts).

## Rules

- Commit `.terraform.lock.hcl`. Never commit state, plans or `*.tfvars`: they hold prompts, skill files and MCP URLs in plain text.
- Pass secrets through variables declared with `ephemeral = true`, into write-only `_wo` arguments.
