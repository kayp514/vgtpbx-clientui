# Copy to terraform.tfvars (git-ignored) and fill in. Terraform loads it automatically.

# Anthropic organization ID: `ant auth status` prints it.
organization_id = "00000000-0000-0000-0000-000000000000"

# Optional: defaults to claude-opus-5-5.
# model_id = "claude-opus-5-5"

# Bump when you rotate the GitHub token, so Terraform sends the new value.
# github_mcp_token_version = 1

# Don't put the GitHub token here. Export it instead:
#   export TF_VAR_github_mcp_token=github_pat_...

# Bump when you rotate the realtime-server token.
# ternsecure_realtime_token_version = 1

# Don't put the realtime-server token here either. Export it:
#   export TF_VAR_ternsecure_realtime_token=github_pat_...
