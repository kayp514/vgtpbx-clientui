terraform {
  # 1.11+ for write-only (`_wo`) arguments, which keep secrets out of state.
  required_version = ">= 1.11"

  required_providers {
    anthropic = {
      source = "anthropics/anthropic"
    }
  }
}

variable "organization_id" {
  type        = string
  description = "Anthropic organization ID (`ant auth status` shows it)."
}

variable "model_id" {
  type    = string
  default = "claude-opus-5-5"
}

variable "github_mcp_token" {
  type      = string
  sensitive = true
  ephemeral = true
}

variable "github_mcp_token_version" {
  type    = number
  default = 1
}

variable "ternsecure_github_token" {
  type      = string
  sensitive = true
  ephemeral = true
}

variable "ternsecure_github_token_version" {
  type    = number
  default = 1
}

variable "ternsecure_realtime_token" {
  type        = string
  sensitive   = true
  ephemeral   = true
  description = "Fine-grained GitHub token for TernSecure/realtime-server only (contents and pull requests read/write)."
}

variable "ternsecure_realtime_token_version" {
  type    = number
  default = 1
}

provider "anthropic" {
  organization_id = var.organization_id
}

locals {
  github_mcp_url    = "https://api.githubcopilot.com/mcp/"
  atlassian_mcp_url = "https://mcp.atlassian.com/v2/mcp"

  mcp_servers = [
    { url = { name = "github", url = local.github_mcp_url } },
    { url = { name = "atlassian", url = local.atlassian_mcp_url } },
  ]

  # Sandbox tools: bash, read, write, edit, glob, grep. No web access.
  agent_toolset = {
    agent_toolset_20260401 = {
      default_config = { permission_policy = "auto" }
      configs = [
        { web_search = { enabled = false } },
        { web_fetch = { enabled = false } },
      ]
    }
  }

  github_toolset = {
    mcp_toolset = {
      mcp_server_name = "github"
      default_config  = { permission_policy = "always_ask" }
      configs = [
        { name = "merge_pull_request", enabled = false },
      ]
    }
  }

  atlassian_read_tools = [
    "getAccessibleAtlassianResources",
    "getJiraIssue",
    "searchJiraIssuesUsingJql",
    "listJiraIssueComments",
    "getConfluenceContent",
    "searchConfluence",
  ]
  atlassian_toolset = {
    mcp_toolset = {
      mcp_server_name = "atlassian"
      default_config  = { enabled = false }
      configs = [
        for t in local.atlassian_read_tools : { name = t, enabled = true, permission_policy = "always_allow" }
      ]
    }
  }

  # Read tickets and comment on them. Comments are the only Jira write.
  atlassian_comment_toolset = {
    mcp_toolset = {
      mcp_server_name = "atlassian"
      default_config  = { enabled = false }
      configs = concat(
        [for t in local.atlassian_read_tools : { name = t, enabled = true, permission_policy = "always_allow" }],
        [{ name = "addOrEditJiraIssueComment", enabled = true, permission_policy = "always_allow" }],
      )
    }
  }
}

resource "anthropic_beta_environment" "vgt" {
  name                = "vgt-sandbox"
  deletion_protection = false # spike: let `terraform destroy` clean up

  config = {
    cloud = {
      networking = {
        limited = {
          allow_package_managers = true
          allow_mcp_servers      = true
          # The sandbox must reach the host too; the credential's allowed_hosts
          # only decides where the secret is substituted.
          allowed_hosts = ["api.github.com"]
        }
      }
    }
  }
}


resource "anthropic_beta_vault" "vgt" {
  display_name = "vgt-spike"
}

resource "anthropic_beta_vault_credential" "github" {
  vault_id     = anthropic_beta_vault.vgt.id
  display_name = "GitHub MCP"
  auth = {
    static_bearer = {
      mcp_server_url   = local.github_mcp_url
      token_wo         = var.github_mcp_token
      token_wo_version = var.github_mcp_token_version
    }
  }
}

resource "anthropic_beta_vault_credential" "ternsecure_github" {
  vault_id     = anthropic_beta_vault.vgt.id
  display_name = "TernSecure GitHub REST"
  auth = {
    environment_variable = {
      secret_name             = "TERNSECURE_GITHUB_TOKEN"
      secret_value_wo         = var.ternsecure_github_token
      secret_value_wo_version = var.ternsecure_github_token_version
      networking = {
        limited = { allowed_hosts = ["api.github.com"] }
      }
      injection_location = { header = true }
    }
  }
}

# Vault credentials are per session and every agent in a session shares the
# container, so any agent can use this one. The token's own scope
# (TernSecure/realtime-server only, no admin, secrets or workflows) is the boundary.
resource "anthropic_beta_vault_credential" "ternsecure_realtime" {
  vault_id     = anthropic_beta_vault.vgt.id
  display_name = "ternsecure-realtime-token"
  auth = {
    environment_variable = {
      secret_name             = "TERNSECURE_REALTIME_TOKEN"
      secret_value_wo         = var.ternsecure_realtime_token
      secret_value_wo_version = var.ternsecure_realtime_token_version
      networking = {
        limited = { allowed_hosts = ["api.github.com"] }
      }
      injection_location = { header = true }
    }
  }
}

# The Atlassian MCP credential is added to the vault by hand for now: it needs an
# OAuth access/refresh token pair, which Terraform can't obtain. See README.

resource "anthropic_beta_agent" "auth" {
  name                = "ternsecure-auth"
  description         = "Owns changes to the TernSecure auth package"
  model               = { id = var.model_id }
  deletion_protection = false # spike

  mcp_servers = local.mcp_servers
  tools       = [local.agent_toolset, local.github_toolset, local.atlassian_toolset]
  system      = file("${path.module}/prompts/auth.md")
}

# No GitHub MCP: its credential belongs to kayp514 and can't reach TernSecure
# repos. PRs go through the GitHub REST API with TERNSECURE_REALTIME_TOKEN.
resource "anthropic_beta_agent" "realtime_server" {
  name                = "ternsecure-realtime-server"
  description         = "Owns changes to TernSecure/realtime-server, the chat and realtime service"
  model               = { id = var.model_id }
  deletion_protection = false # spike

  mcp_servers = [{ url = { name = "atlassian", url = local.atlassian_mcp_url } }]
  tools       = [local.agent_toolset, local.atlassian_comment_toolset]
  system      = file("${path.module}/prompts/realtime-server.md")
}

resource "anthropic_beta_agent" "vgt" {
  name                = "vgt-coordinator"
  description         = "Works in vgtpbx, delegates auth package and realtime-server changes"
  model               = { id = var.model_id }
  deletion_protection = false # spike

  mcp_servers = local.mcp_servers
  tools       = [local.agent_toolset, local.github_toolset, local.atlassian_toolset]

  multiagent = {
    multiagent_20261001 = {
      subagents = {
        enabled = {
          inline_agents = "disabled"
          predefined_agents = [
            { agent = { id = anthropic_beta_agent.auth.id, version = anthropic_beta_agent.auth.version } },
            { agent = { id = anthropic_beta_agent.realtime_server.id, version = anthropic_beta_agent.realtime_server.version } },
          ]
        }
      }
    }
  }

  system = file("${path.module}/prompts/vgt.md")
}

# IDs needed to start a session (sessions.create): agent, environment_id, vault_ids.
output "vgt_agent_id" {
  value = anthropic_beta_agent.vgt.id
}

output "auth_agent_id" {
  value = anthropic_beta_agent.auth.id
}

output "realtime_server_agent_id" {
  value = anthropic_beta_agent.realtime_server.id
}

output "environment_id" {
  value = anthropic_beta_environment.vgt.id
}

output "vault_id" {
  value = anthropic_beta_vault.vgt.id
}
