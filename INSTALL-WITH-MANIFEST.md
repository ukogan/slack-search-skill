# Install Slack App Using Manifest

The easiest way to create the Slack app is using the provided manifest file.

## Installation Steps (2 minutes)

### Step 1: Create App from Manifest

1. Go to https://api.slack.com/apps
2. Click **"Create New App"**
3. Select **"From an app manifest"**
4. Choose your workspace
5. Click **"Next"**

### Step 2: Paste Manifest

1. Select **"YAML"** tab
2. Copy the contents of `slack-app-manifest.yaml` (shown below)
3. Paste into the text field
4. Click **"Next"**
5. Review the app configuration
6. Click **"Create"**

### Step 3: Install App

1. You'll be redirected to the app settings page
2. Click **"Install to Workspace"** in the left sidebar under "OAuth & Permissions"
3. Review the permissions:
   - `search:read` - Search workspace's content
4. Click **"Allow"**

### Step 4: Copy Token

1. After installation, you'll see **"User OAuth Token"**
2. Copy the token (starts with `xoxp-`)
3. Save it to your environment:
   ```bash
   echo 'export SLACK_USER_TOKEN="xoxp-paste-your-token-here"' >> ~/.zshrc
   source ~/.zshrc
   ```

### Step 5: Test

Verify the token is set:
```bash
echo $SLACK_USER_TOKEN
```

Test with Claude Code:
```
Extract messages from #general containing "hello" from the last week
```

Or test directly:
```bash
cd ~/.claude/skills/slack-history-extractor
node extract-messages.js --channel general --keyword hello
```

## Manifest File Contents

Here's what the manifest configures:

```yaml
display_information:
  name: Message History Extractor
  description: Search and export Slack message history with flexible filters
  background_color: "#2c2d30"
features:
  bot_user:
    display_name: Message History Extractor
    always_online: false
oauth_config:
  scopes:
    user:
      - search:read
settings:
  org_deploy_enabled: false
  socket_mode_enabled: false
  token_rotation_enabled: false
```

## What This Configures

- **App Name**: "Message History Extractor"
- **User Scope**: `search:read` - allows searching workspace messages
- **Bot User**: Configured but not required (searches use user token)
- **Settings**: Basic configuration, no special features enabled

## Security Notes

- The app only requests `search:read` scope (read-only)
- User token searches as YOU - sees only what you can see
- Token expires if you uninstall the app
- Token can be revoked at any time from app settings

## Troubleshooting

**"Invalid manifest" error:**
- Ensure YAML formatting is preserved (no extra spaces/tabs)
- Copy the entire manifest including all lines
- Try JSON format instead (available in manifest file comments)

**"Cannot install app" error:**
- You must have permission to install apps in the workspace
- Contact workspace admin if you don't have permission
- Workspace may have restrictions on custom apps

**Token not working:**
- Ensure you copied the **User OAuth Token** (not Bot User OAuth Token)
- Token should start with `xoxp-` (not `xoxb-`)
- Try reinstalling the app if token seems invalid

## Updating the App

If you need to modify permissions later:

1. Go to https://api.slack.com/apps
2. Select "Message History Extractor"
3. Go to "App Manifest" in sidebar
4. Edit the YAML
5. Click "Save Changes"
6. Reinstall to workspace if scopes changed

## Alternative: Manual Setup

If you prefer not to use the manifest, follow the manual setup in [QUICKSTART.md](./QUICKSTART.md).
