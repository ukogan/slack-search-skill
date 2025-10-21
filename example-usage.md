# Example Usage

## Setup (One-time)

1. **Create Slack App:**
   - Go to https://api.slack.com/apps
   - Click "Create New App" → "From scratch"
   - Name: "Message History Extractor"
   - Select your workspace

2. **Add Permission:**
   - Go to "OAuth & Permissions"
   - Under "User Token Scopes", add `search:read`
   - Click "Install to Workspace"
   - Authorize the app

3. **Save Token:**
   ```bash
   # Copy the User OAuth Token (starts with xoxp-)
   # Add to your shell profile:
   echo 'export SLACK_USER_TOKEN="xoxp-your-token-here"' >> ~/.zshrc
   source ~/.zshrc
   ```

## Using with Claude Code

Once set up, you can use natural language with Claude Code:

### Example 1: Search by Channel and Keywords
```
Extract Slack messages from #engineering containing "docker" or "kubernetes" from the last month
```

Claude Code will:
1. Calculate date 30 days ago
2. Build query: `in:#engineering docker kubernetes after:2024-12-21`
3. Run the extraction script
4. Save results to `~/Downloads/slack-exports/export-{timestamp}.md`

### Example 2: Search by User
```
Get all messages from @alice in #product-team channel, export as CSV
```

Claude Code will run:
```bash
node extract-messages.js --channel product-team --from alice --format csv
```

### Example 3: Date Range Search
```
Find messages in #incidents between January 1-15, 2025 containing "outage"
```

Claude Code will run:
```bash
node extract-messages.js --channel incidents --keyword outage \
  --after 2025-01-01 --before 2025-01-15
```

### Example 4: DM Search
```
Search my DMs with @bob for messages about "quarterly review"
```

Claude Code will run:
```bash
node extract-messages.js --channel @bob --keyword "quarterly review"
```

### Example 5: Export Format
```
Extract all messages from @deploybot in #releases, save as Markdown
```

Claude Code will run:
```bash
node extract-messages.js --channel releases --from deploybot --format markdown
```

## Direct CLI Usage

You can also run the script directly:

```bash
# Basic search
node ~/.claude/skills/slack-history-extractor/extract-messages.js \
  --channel engineering \
  --keyword deployment

# Multiple keywords
node ~/.claude/skills/slack-history-extractor/extract-messages.js \
  --channel general \
  --keyword security \
  --keyword audit \
  --keyword compliance

# Raw Slack query (advanced)
node ~/.claude/skills/slack-history-extractor/extract-messages.js \
  --query "in:#engineering from:alice has:link after:2025-01-01"

# Export to CSV
node ~/.claude/skills/slack-history-extractor/extract-messages.js \
  --channel incidents \
  --from pagerduty \
  --format csv
```

## Slack Query Syntax Reference

The script supports full Slack search syntax:

- `in:#channel` - Search in specific channel
- `in:@user` - Search DMs with user
- `from:@user` - Messages from specific user
- `from:botname` - Messages from bot
- `after:YYYY-MM-DD` - After date
- `before:YYYY-MM-DD` - Before date
- `has:link` - Messages with links
- `has:reaction` - Messages with reactions
- `is:starred` - Starred messages

**Complex example:**
```bash
node extract-messages.js \
  --query "in:#engineering from:alice has:link after:2025-01-01 deployment"
```

## Output Files

Files are saved to `~/Downloads/slack-exports/` with timestamp:

- **JSON**: Full message data
  ```json
  {
    "exportedAt": "2025-01-21T10:30:00Z",
    "totalMessages": 42,
    "messages": [
      {
        "timestamp": "1737454200.123456",
        "date": "2025-01-21T10:30:00Z",
        "user": "U12345678",
        "channel": "engineering",
        "text": "Deployed v2.0 to production",
        "permalink": "https://..."
      }
    ]
  }
  ```

- **CSV**: Spreadsheet-friendly
  ```csv
  Timestamp,Date,User,Channel,Type,Message,Permalink
  1737454200.123456,2025-01-21T10:30:00Z,U12345678,engineering,public_channel,"Deployed v2.0",https://...
  ```

- **Markdown**: Human-readable
  ```markdown
  # Slack Message Export

  ## Message 1

  **Date:** 2025-01-21T10:30:00Z
  **User:** U12345678
  **Channel:** #engineering
  **Link:** [View in Slack](https://...)

  **Message:**

  Deployed v2.0 to production
  ```

## Limits

- **Max results per page:** 100
- **Max pages:** 100 (10,000 messages total)
- **Rate limit:** ~50 requests/min (Tier 3)
- **Search scope:** Only channels/DMs you have access to

## Common Use Cases

### 1. Audit Trail
```
Extract all messages from @compliance-bot in #audit-logs from Q4 2024
```

### 2. Documentation
```
Get all messages in #architecture-decisions containing "RFC" from 2024
```

### 3. Analysis
```
Find all messages from @error-bot in #alerts, export as CSV for analysis
```

### 4. Archive
```
Export all messages from #old-project-2024 before archiving the channel
```

### 5. Investigation
```
Search #incidents for messages containing "database timeout" in the last week
```
