# Team Setup Guide

Share this Slack History Extractor skill with your team. Each person needs their own Slack user token for security and privacy.

## Why Each Person Needs Their Own Token

- **User tokens are personal** - they search as YOU and see only what YOU can see
- **Privacy**: Your token accesses your DMs and private channels
- **Security**: Shared tokens create audit trail confusion and security risks
- **Permissions**: Each person searches with their own Slack permissions

## For Team Members: Quick Setup (5 min)

### Step 1: Install the Skill Files

Ask the person who shared this with you for the skill files, or copy from their setup:

```bash
# If they shared a zip/folder, extract to:
cp -r slack-history-extractor ~/.claude/skills/

# Or if it's in a git repo:
git clone <repo-url> ~/.claude/skills/slack-history-extractor
```

### Step 2: Create Your Slack App

**Option A: Use the Manifest (Easiest - 2 min)**

1. Open https://api.slack.com/apps
2. Click **"Create New App"** → **"From an app manifest"**
3. Select your workspace → **"Next"**
4. Select **"YAML"** tab
5. Copy and paste this manifest:

```yaml
_metadata:
  major_version: 2
  minor_version: 1
display_information:
  name: Message History Extractor
  description: Search and export Slack message history with flexible filters
  background_color: "#2c2d30"
oauth_config:
  scopes:
    user:
      - search:read
settings:
  org_deploy_enabled: false
  socket_mode_enabled: false
  token_rotation_enabled: false
```

6. Click **"Next"** → **"Create"**
7. Click **"Install to Workspace"** → **"Allow"**

**Option B: Manual Setup**

1. Go to https://api.slack.com/apps
2. Click **"Create New App"** → **"From scratch"**
3. Name: "Message History Extractor", select workspace
4. Sidebar: **"OAuth & Permissions"**
5. **"User Token Scopes"** → Add `search:read`
6. Click **"Install to Workspace"** → **"Allow"**

### Step 3: Get Your Personal Token

1. After installation, go to **"OAuth & Permissions"**
2. Copy the **"User OAuth Token"** (starts with `xoxp-`)
   - ⚠️ **NOT** the "Bot User OAuth Token" (xoxb-)
   - ✅ Use the **"User OAuth Token"** (xoxp-)

### Step 4: Save Your Token Securely

```bash
# Add to your shell profile (for zsh)
echo 'export SLACK_USER_TOKEN="xoxp-paste-your-token-here"' >> ~/.zshrc
source ~/.zshrc

# Or for bash
echo 'export SLACK_USER_TOKEN="xoxp-paste-your-token-here"' >> ~/.bash_profile
source ~/.bash_profile

# Verify it's set
echo $SLACK_USER_TOKEN
```

### Step 5: Test It

```bash
cd ~/.claude/skills/slack-history-extractor
node extract-messages.js --channel general --keyword hello
```

You should see output like:
```
🔍 Searching for: "in:#general hello"
📄 Fetching page 1...
   Found X messages on this page
✅ Successfully exported X messages
```

## Using the Skill

**With Claude Code (recommended):**
```
Extract messages from #engineering containing "deployment" from last week
```

**Direct CLI:**
```bash
cd ~/.claude/skills/slack-history-extractor

# Basic search
node extract-messages.js --channel engineering --keyword deployment

# Search by sender
node extract-messages.js --channel incidents --from alice

# Date range
node extract-messages.js --channel general --after 2025-01-01 --before 2025-01-31

# Export to different formats
node extract-messages.js --channel releases --format csv
node extract-messages.js --channel releases --format json
```

## Troubleshooting

### ❌ "SLACK_USER_TOKEN environment variable not set"

```bash
# Check if token is set
echo $SLACK_USER_TOKEN

# If empty, you need to set it
export SLACK_USER_TOKEN="xoxp-your-token-here"

# Make it permanent by adding to ~/.zshrc or ~/.bash_profile
```

### ❌ "invalid_auth" or "token_revoked"

- Your token may have expired or been revoked
- Go to your Slack app → "OAuth & Permissions"
- Reinstall the app to get a new token

### ❌ "missing_scope" error

- Ensure your app has `search:read` scope under "User Token Scopes"
- Reinstall the app after adding the scope

### ❌ Wrong token type (xoxb- instead of xoxp-)

The script needs a **User OAuth Token** (`xoxp-`), not a Bot token (`xoxb-`):
- Go to "OAuth & Permissions" in your Slack app
- Look for "User OAuth Token" section
- Copy the token starting with `xoxp-`

## For Team Admins: Sharing Options

### Option 1: Individual Apps (Current Approach)
- Each person creates their own app (using manifest)
- ✅ Simple, no admin approval needed
- ✅ Each person controls their own token
- ❌ Each person needs to create app

### Option 2: Org-Wide Deployment (Enterprise Grid)
- Create one app with `org_deploy_enabled: true`
- Deploy to workspace app directory
- Team members install from directory
- ✅ Centralized management
- ✅ Still generates individual user tokens
- ❌ Requires admin permissions

### Option 3: Git Repository
- Create a private git repo with skill files
- Team clones the repo
- Each person still creates their own app/token
- ✅ Version control
- ✅ Easy updates
- ⚠️ Never commit tokens to git!

## Security Best Practices

### ✅ DO:
- Keep your token in environment variables only
- Add `SLACK_USER_TOKEN` to `.gitignore` if committing
- Revoke tokens you're not using
- Create new tokens if you suspect compromise

### ❌ DON'T:
- Share your token with anyone
- Commit tokens to git repos
- Store tokens in plain text files
- Use someone else's token

## What Each Person Can Search

Your token searches **as YOU**, so you can only see:
- ✅ Public channels you're a member of
- ✅ Private channels you're in
- ✅ Your own DMs
- ✅ Messages with your permission level

You cannot see:
- ❌ Channels you're not in
- ❌ Other people's private DMs
- ❌ Deleted messages
- ❌ Messages from before you joined

## Support

**Installation issues:**
- See [QUICKSTART.md](./QUICKSTART.md) for detailed setup
- See [INSTALL-WITH-MANIFEST.md](./INSTALL-WITH-MANIFEST.md) for manifest help

**Usage questions:**
- See [example-usage.md](./example-usage.md) for examples
- See [skill.md](./skill.md) for full documentation

**Permission errors:**
- Ensure you have `search:read` scope
- Reinstall app after changing scopes
- Verify you're using user token (xoxp-), not bot token (xoxb-)
