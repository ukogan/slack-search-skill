# Quick Start Guide

## 5-Minute Setup

### Step 1: Create Slack App (2 min)

**EASIEST: Use the manifest file (recommended)**
1. Open https://api.slack.com/apps
2. Click **"Create New App"** → **"From an app manifest"**
3. Select your workspace → **"Next"**
4. Select **"YAML"** tab and paste contents of `slack-app-manifest.yaml`
5. Click **"Next"** → **"Create"**
6. Click **"Install to Workspace"** → **"Allow"**

See [INSTALL-WITH-MANIFEST.md](./INSTALL-WITH-MANIFEST.md) for detailed manifest instructions.

**ALTERNATIVE: Manual setup**
1. Open https://api.slack.com/apps
2. Click **"Create New App"** → **"From scratch"**
3. Name: "Message History Extractor", select your workspace
4. Sidebar: **"OAuth & Permissions"**
5. **"User Token Scopes"** → Add **`search:read`**
6. Click **"Install to Workspace"** → **Authorize**

### Step 2: Save Token (1 min)
1. Copy the **"User OAuth Token"** (starts with `xoxp-`)
2. Run:
   ```bash
   echo 'export SLACK_USER_TOKEN="xoxp-paste-your-token-here"' >> ~/.zshrc
   source ~/.zshrc
   ```

### Step 3: Test It (2 min)
Ask Claude Code:
```
Extract messages from #general containing "hello" from the last week
```

## That's It!

The skill is ready to use. No additional dependencies needed (uses Node.js built-in modules).

## Quick Reference

**Natural language with Claude Code:**
- "Extract messages from #channel-name containing 'keyword'"
- "Search DMs with @username for 'topic'"
- "Get all messages from @bot in #channel, export as CSV"
- "Find messages in #channel between Jan 1-15, 2025"

**Direct CLI:**
```bash
cd ~/.claude/skills/slack-history-extractor

# Search channel
node extract-messages.js --channel engineering --keyword deployment

# Search by user
node extract-messages.js --channel incidents --from alice

# Date range
node extract-messages.js --channel general --after 2025-01-01 --before 2025-01-31

# Export format
node extract-messages.js --channel releases --format csv
```

**Output:** `~/Downloads/slack-exports/export-{timestamp}.{json|csv|md}`

## Troubleshooting

❌ **"SLACK_USER_TOKEN environment variable not set"**
```bash
echo $SLACK_USER_TOKEN  # Should show xoxp-...
# If empty, set it:
export SLACK_USER_TOKEN="xoxp-your-token"
```

❌ **"missing_scope" error**
- Go to your Slack app → "OAuth & Permissions"
- Ensure `search:read` is listed under "User Token Scopes"
- Click "Reinstall to Workspace"

❌ **No results found**
- Verify exact channel name (case-sensitive)
- Check you're a member of private channels
- Adjust date range if used

## What Gets Searched?

✅ **Can search:**
- Public channels you're in
- Private channels you're in
- Direct messages (your own DMs)
- Messages visible to the user who owns the token

❌ **Cannot search:**
- Channels you're not a member of
- Other users' private DMs
- Deleted messages
- Messages from before you joined

## Privacy Note

The search uses a **user token** - it searches as YOU and sees only what YOU can see in Slack. No data is sent anywhere except:
1. Your request → Slack API
2. Slack API response → Local file export

All exports are saved locally in `~/Downloads/slack-exports/`.
