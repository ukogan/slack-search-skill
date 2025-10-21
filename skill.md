# Slack History Extractor

Extract and export Slack message history based on search criteria (channels, senders, keywords).

## What This Skill Does

This skill helps you search and export Slack message history using flexible filters:
- **Channel filtering**: Search in specific channels or DMs
- **Sender filtering**: Find messages from specific users or bots
- **Keyword search**: Full-text search across message content
- **Date ranges**: Filter by time periods
- **Export formats**: Save results as JSON, CSV, or Markdown

## Prerequisites

### 1. Create a Slack App and Get User Token

You need a Slack user token with `search:read` scope:

1. Go to [Slack API Apps](https://api.slack.com/apps)
2. Click **"Create New App"** → **"From scratch"**
3. Name it (e.g., "Message History Extractor") and select your workspace
4. Navigate to **"OAuth & Permissions"** in the sidebar
5. Under **"Scopes"** → **"User Token Scopes"**, add:
   - `search:read` (required for searching messages)
6. Scroll up and click **"Install to Workspace"**
7. Authorize the app
8. Copy the **"User OAuth Token"** (starts with `xoxp-`)

### 2. Store Token Securely

Set the token as an environment variable:

```bash
# Add to your ~/.zshrc or ~/.bash_profile
export SLACK_USER_TOKEN="xoxp-your-token-here"

# Or set for current session
export SLACK_USER_TOKEN="xoxp-your-token-here"
```

**Security Note**: Never commit tokens to git. The skill reads from environment variables only.

## Usage

Invoke the skill and specify your search criteria:

```
Extract Slack messages from #engineering channel sent by @alice in the last 7 days containing "deployment"
```

```
Search all my DMs for messages containing "interview" from January 2025
```

```
Export all messages from @bot-alerts in #incidents channel to CSV
```

## Search Query Syntax

The skill builds Slack search queries using these filters:

- **Channel**: `in:#channel-name` or `in:@username` for DMs
- **Sender**: `from:@username` or `from:botname`
- **Keywords**: Any text to search for
- **Date**: `after:YYYY-MM-DD` and/or `before:YYYY-MM-DD`

Examples:
- `in:#engineering from:@alice deployment`
- `in:@bob after:2025-01-01 interview`
- `in:#incidents from:alertbot critical`

## Export Formats

Choose output format by mentioning it in your request:

- **Markdown**: Human-readable format with links (default)
- **JSON**: Full message data with metadata
- **CSV**: Tabular format with timestamp, user, channel, text

Files are saved to: `~/Downloads/slack-exports/export-{timestamp}.{ext}`

## API Limits

Slack API limits:
- Max 100 results per page
- Max 100 pages (10,000 messages total)
- Rate limits: Tier 3 (typically ~20-50 requests/min)

The skill automatically handles pagination and rate limiting.

## Troubleshooting

**"missing_scope" error**:
- Ensure your token has `search:read` scope
- Reinstall the Slack app if you added scopes after installation

**"not_authed" or "invalid_auth" error**:
- Check that `SLACK_USER_TOKEN` environment variable is set
- Verify token starts with `xoxp-`
- Token may have expired - regenerate from Slack app settings

**No results found**:
- Verify channel names are exact (use display name, not real name)
- For private channels, ensure the token's user is a member
- Check date ranges aren't too restrictive

**Rate limit errors**:
- The skill waits automatically, but you can adjust delay in script
- Consider reducing search scope or running during off-peak hours

## Privacy & Security

- Uses user token (searches as you, sees only what you can see)
- No data sent to third parties
- Exports stored locally only
- Token required in environment variable (never hardcoded)

## Examples

**Search engineering discussions about outages:**
```
Find messages in #engineering containing "outage" or "downtime" from the last month
```

**Export bot alerts:**
```
Extract all messages from @pagerduty in #incidents channel, export as CSV
```

**Search DM history:**
```
Search my DMs with @manager for messages containing "performance review" from 2024
```

**Time-bounded search:**
```
Get all messages in #releases between January 1 and January 31, 2025
```
