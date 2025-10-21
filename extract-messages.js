#!/usr/bin/env node

/**
 * Slack Message History Extractor
 *
 * Searches Slack messages using the search.messages API and exports results.
 * Supports filtering by channel, sender, keywords, and date ranges.
 */

const https = require('https');
const fs = require('fs');
const path = require('path');
const os = require('os');

// Configuration
const SLACK_TOKEN = process.env.SLACK_USER_TOKEN;
const EXPORT_DIR = path.join(os.homedir(), 'Downloads', 'slack-exports');
const MAX_RESULTS_PER_PAGE = 100;
const MAX_PAGES = 100;
const RATE_LIMIT_DELAY_MS = 1200; // ~50 requests/min to stay under Tier 3 limits

// Validate token
if (!SLACK_TOKEN) {
  console.error('❌ Error: SLACK_USER_TOKEN environment variable not set');
  console.error('Set it with: export SLACK_USER_TOKEN="xoxp-your-token-here"');
  process.exit(1);
}

if (!SLACK_TOKEN.startsWith('xoxp-')) {
  console.error('❌ Error: SLACK_USER_TOKEN should be a user token (starts with xoxp-)');
  process.exit(1);
}

/**
 * Parse command line arguments to build search query
 */
function parseSearchCriteria() {
  const args = process.argv.slice(2);

  if (args.length === 0) {
    console.error('Usage: node extract-messages.js <search criteria>');
    console.error('\nExamples:');
    console.error('  node extract-messages.js --channel engineering --from alice --keyword deployment');
    console.error('  node extract-messages.js --query "in:#engineering from:alice deployment"');
    console.error('  node extract-messages.js --channel incidents --after 2025-01-01 --format csv');
    process.exit(1);
  }

  let criteria = {
    channel: null,
    from: null,
    keywords: [],
    after: null,
    before: null,
    format: 'markdown',
    query: null,
  };

  // Parse arguments
  for (let i = 0; i < args.length; i++) {
    const arg = args[i];

    if (arg === '--channel' && args[i + 1]) {
      criteria.channel = args[++i];
    } else if (arg === '--from' && args[i + 1]) {
      criteria.from = args[++i];
    } else if (arg === '--keyword' && args[i + 1]) {
      criteria.keywords.push(args[++i]);
    } else if (arg === '--after' && args[i + 1]) {
      criteria.after = args[++i];
    } else if (arg === '--before' && args[i + 1]) {
      criteria.before = args[++i];
    } else if (arg === '--format' && args[i + 1]) {
      criteria.format = args[++i].toLowerCase();
    } else if (arg === '--query' && args[i + 1]) {
      criteria.query = args[++i];
    } else if (!arg.startsWith('--')) {
      criteria.keywords.push(arg);
    }
  }

  return criteria;
}

/**
 * Build Slack search query from criteria
 */
function buildSearchQuery(criteria) {
  if (criteria.query) {
    return criteria.query;
  }

  let parts = [];

  if (criteria.channel) {
    // Handle both #channel and @user formats
    const prefix = criteria.channel.startsWith('@') ? '' : '#';
    parts.push(`in:${prefix}${criteria.channel.replace(/^[@#]/, '')}`);
  }

  if (criteria.from) {
    const prefix = criteria.from.startsWith('@') ? '' : '@';
    parts.push(`from:${prefix}${criteria.from.replace(/^@/, '')}`);
  }

  if (criteria.after) {
    parts.push(`after:${criteria.after}`);
  }

  if (criteria.before) {
    parts.push(`before:${criteria.before}`);
  }

  if (criteria.keywords.length > 0) {
    parts.push(...criteria.keywords);
  }

  return parts.join(' ');
}

/**
 * Make HTTPS request to Slack API
 */
function slackApiRequest(endpoint, params) {
  return new Promise((resolve, reject) => {
    const queryString = new URLSearchParams(params).toString();
    const url = `https://slack.com/api/${endpoint}?${queryString}`;

    const options = {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${SLACK_TOKEN}`,
        'Content-Type': 'application/json',
      },
    };

    https.get(url, options, (res) => {
      let data = '';

      res.on('data', (chunk) => {
        data += chunk;
      });

      res.on('end', () => {
        try {
          const json = JSON.parse(data);
          if (!json.ok) {
            reject(new Error(`Slack API error: ${json.error}`));
          } else {
            resolve(json);
          }
        } catch (err) {
          reject(err);
        }
      });
    }).on('error', reject);
  });
}

/**
 * Sleep for rate limiting
 */
function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

/**
 * Search messages with pagination
 */
async function searchMessages(query) {
  console.log(`🔍 Searching for: "${query}"\n`);

  let allMessages = [];
  let page = 1;

  while (page <= MAX_PAGES) {
    try {
      console.log(`📄 Fetching page ${page}...`);

      const response = await slackApiRequest('search.messages', {
        query: query,
        count: MAX_RESULTS_PER_PAGE,
        page: page,
      });

      const messages = response.messages.matches || [];
      allMessages.push(...messages);

      console.log(`   Found ${messages.length} messages on this page`);
      console.log(`   Total so far: ${allMessages.length}`);

      // Check if there are more pages
      const pagination = response.messages.pagination;
      if (!pagination || page >= pagination.page_count) {
        console.log(`\n✅ Reached end of results\n`);
        break;
      }

      page++;

      // Rate limiting
      if (page <= MAX_PAGES) {
        console.log(`   Waiting ${RATE_LIMIT_DELAY_MS}ms for rate limit...\n`);
        await sleep(RATE_LIMIT_DELAY_MS);
      }

    } catch (err) {
      console.error(`❌ Error on page ${page}:`, err.message);
      break;
    }
  }

  return allMessages;
}

/**
 * Export messages to JSON
 */
function exportToJSON(messages, filename) {
  const data = {
    exportedAt: new Date().toISOString(),
    totalMessages: messages.length,
    messages: messages.map(msg => ({
      timestamp: msg.ts,
      date: new Date(parseFloat(msg.ts) * 1000).toISOString(),
      user: msg.user || msg.username || 'unknown',
      channel: msg.channel?.name || 'unknown',
      channelType: msg.channel?.type || 'unknown',
      text: msg.text,
      permalink: msg.permalink,
      team: msg.team,
    })),
  };

  fs.writeFileSync(filename, JSON.stringify(data, null, 2));
  console.log(`💾 Exported to JSON: ${filename}`);
}

/**
 * Export messages to CSV
 */
function exportToCSV(messages, filename) {
  const rows = [
    ['Timestamp', 'Date', 'User', 'Channel', 'Type', 'Message', 'Permalink']
  ];

  messages.forEach(msg => {
    const timestamp = msg.ts;
    const date = new Date(parseFloat(msg.ts) * 1000).toISOString();
    const user = msg.user || msg.username || 'unknown';
    const channel = msg.channel?.name || 'unknown';
    const channelType = msg.channel?.type || 'unknown';
    const text = (msg.text || '').replace(/"/g, '""'); // Escape quotes
    const permalink = msg.permalink || '';

    rows.push([timestamp, date, user, channel, channelType, `"${text}"`, permalink]);
  });

  const csv = rows.map(row => row.join(',')).join('\n');
  fs.writeFileSync(filename, csv);
  console.log(`💾 Exported to CSV: ${filename}`);
}

/**
 * Export messages to Markdown
 */
function exportToMarkdown(messages, filename) {
  let md = '# Slack Message Export\n\n';
  md += `**Exported:** ${new Date().toISOString()}\n\n`;
  md += `**Total Messages:** ${messages.length}\n\n`;
  md += '---\n\n';

  messages.forEach((msg, idx) => {
    const date = new Date(parseFloat(msg.ts) * 1000).toISOString();
    const user = msg.user || msg.username || 'unknown';
    const channel = msg.channel?.name || 'unknown';
    const text = msg.text || '';
    const permalink = msg.permalink || '';

    md += `## Message ${idx + 1}\n\n`;
    md += `**Date:** ${date}\n\n`;
    md += `**User:** ${user}\n\n`;
    md += `**Channel:** #${channel}\n\n`;
    if (permalink) {
      md += `**Link:** [View in Slack](${permalink})\n\n`;
    }
    md += `**Message:**\n\n${text}\n\n`;
    md += '---\n\n';
  });

  fs.writeFileSync(filename, md);
  console.log(`💾 Exported to Markdown: ${filename}`);
}

/**
 * Main execution
 */
async function main() {
  try {
    // Parse search criteria
    const criteria = parseSearchCriteria();
    const query = buildSearchQuery(criteria);

    if (!query || query.trim() === '') {
      console.error('❌ Error: No search criteria specified');
      process.exit(1);
    }

    // Create export directory
    if (!fs.existsSync(EXPORT_DIR)) {
      fs.mkdirSync(EXPORT_DIR, { recursive: true });
    }

    // Search messages
    const messages = await searchMessages(query);

    if (messages.length === 0) {
      console.log('⚠️  No messages found matching your criteria');
      return;
    }

    // Export results
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
    const formats = {
      'json': exportToJSON,
      'csv': exportToCSV,
      'md': exportToMarkdown,
      'markdown': exportToMarkdown,
    };

    const exportFunc = formats[criteria.format];
    if (!exportFunc) {
      console.error(`❌ Unknown format: ${criteria.format}. Use json, csv, or markdown`);
      process.exit(1);
    }

    const extension = criteria.format === 'markdown' ? 'md' : criteria.format;
    const filename = path.join(EXPORT_DIR, `export-${timestamp}.${extension}`);
    exportFunc(messages, filename);

    console.log(`\n✅ Successfully exported ${messages.length} messages`);

  } catch (err) {
    console.error('❌ Fatal error:', err.message);
    process.exit(1);
  }
}

// Run
main();
