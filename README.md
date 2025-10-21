# Slack History Extractor

## What It Is

**The Slack search that Slack never built** - Extract full message content from Slack for LLM analysis, research, and documentation.

Slack's built-in search is limited: you can't easily export results, save full conversations, or feed historical data into LLMs for analysis. This tool uses Slack's `search.messages` API to:

- **Extract full message text** (not just snippets)
- **Search with powerful filters** (channel, sender, keywords, date ranges)
- **Export in LLM-friendly formats** (Markdown, JSON, CSV)
- **Include both top-level messages and thread replies** that match your search
- **Save locally** for offline analysis, documentation, or feeding to Claude/GPT

**Note:** The Slack `search.messages` API searches across both parent messages and thread replies. If a reply in a thread matches your search, it will be included in results. However, it doesn't automatically fetch all replies from matching parent messages.

## Why It's Useful

**For teams:**
- Extract all incident reports for post-mortems
- Collect design discussions for documentation
- Archive project channels before deletion
- Analyze communication patterns

**For individuals:**
- Find all your weekly updates for performance reviews
- Extract learnings and insights for summary reports
- Search DM history for specific conversations
- Feed Slack history to LLMs for analysis/summarization

**For compliance/research:**
- Export audit trails
- Document decision-making processes
- Research how topics evolved over time
- Validate information with source links

## Files

- `skill.md` - Main skill documentation (shown to Claude Code when skill is invoked)
- `extract-messages.js` - Node.js script that calls Slack API and exports results
- `.claudeignore` - Excludes exports and logs from skill context

## How the Skill Works

When activated, Claude Code will:
1. Parse your natural language request to extract search criteria
2. Build the appropriate command-line arguments for `extract-messages.js`
3. Execute the script with the Slack token from environment
4. Handle the exported file based on your request

## Setup Checklist

- [ ] Create Slack App at https://api.slack.com/apps
- [ ] Add `search:read` scope to User Token Scopes
- [ ] Install app to workspace
- [ ] Copy user token (xoxp-...)
- [ ] Set environment variable: `export SLACK_USER_TOKEN="xoxp-..."`
- [ ] Add to ~/.zshrc or ~/.bash_profile for persistence

## Example Invocations

**Via Claude Code:**
```
Extract messages from #engineering channel sent by alice containing "deployment" in the last week
```

Claude Code will translate this to:
```bash
node ~/.claude/skills/slack-history-extractor/extract-messages.js \
  --channel engineering \
  --from alice \
  --keyword deployment \
  --after 2025-01-14
```

**Direct CLI usage:**
```bash
# Search specific channel and user
node extract-messages.js --channel engineering --from alice --keyword deployment

# Raw Slack query syntax
node extract-messages.js --query "in:#incidents from:pagerduty critical"

# Export to CSV
node extract-messages.js --channel releases --after 2025-01-01 --format csv

# Date range search
node extract-messages.js --channel general --after 2025-01-01 --before 2025-01-31
```

## Output

Files are saved to `~/Downloads/slack-exports/`:
- `export-2025-01-21T10-30-45.json`
- `export-2025-01-21T10-30-45.csv`
- `export-2025-01-21T10-30-45.md`

## Troubleshooting

**Token errors:**
```bash
# Check token is set
echo $SLACK_USER_TOKEN

# Should start with xoxp-
# If empty, set it:
export SLACK_USER_TOKEN="xoxp-your-token"
```

**Permission errors:**
- Ensure app has `search:read` scope
- Reinstall app if you added scope after initial install
- User token can only search channels/DMs the user has access to

**Rate limits:**
- Script automatically waits 1.2s between requests (~50/min)
- Tier 3 rate limits should allow ~20-50 requests/min
- Adjust `RATE_LIMIT_DELAY_MS` if you hit limits

## API References

- [search.messages API](https://docs.slack.dev/reference/methods/search.messages)
- [Search query syntax](https://slack.com/help/articles/202528808-Search-in-Slack)
- [OAuth scopes](https://api.slack.com/scopes)
