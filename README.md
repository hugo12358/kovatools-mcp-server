# KovaTools Studio MCP Server (`kovatools-mcp-server`)

A **zero-dependency** Model Context Protocol (MCP) server (Node.js 20+, stdio JSON-RPC 2.0) connecting **Claude Desktop**, **Cursor**, **Windsurf**, and any MCP-compatible agent to **[KovaTools Studio](https://kovatoolsstudio.com)**'s zero-retention, deterministic document, translation, contract, study, and developer REST APIs.

> **Core engineering guarantee**: *Code checks, the model reads.* Invoices are mathematically audited for VAT/line-item discrepancies in code; SRT timecodes, JSON/YAML keys, and placeholders are locked in code before translation; requests run in memory on private Frankfurt/EU infrastructure with zero retention.

## Available MCP Tools (5)

| Tool Name | API Endpoint | What It Does |
| --- | --- | --- |
| `audit_invoice` | `POST /api/audit-invoice` | Extracts line items from invoice/statement text, recomputes subtotal/discount/VAT mathematically in code, returns CSV + dispute email draft. |
| `translate_structured_file` | `POST /api/translate-srt` | Translates `.srt`/`.vtt` subtitles or `i18n` JSON/YAML/PO files with 100% locked timecodes, keys, and placeholders. |
| `review_contract` | `POST /api/audit-contract` | Role-aware red-flag review or V1-vs-V2 redline comparison for NDAs, freelance agreements, leases, and SaaS contracts. |
| `convert_sql_dialect` | `POST /api/dev-tools` | Converts SQL/DDL across Oracle, MySQL, MSSQL, PostgreSQL, Snowflake, and BigQuery with migration warnings. |
| `generate_anki_cards` | `POST /api/study-tools` | Turns notes/papers into Basic & Cloze Anki TSV decks, multiple-choice quizzes, and Mermaid mind maps. |

## Quick Start (Claude Desktop / Cursor / Windsurf)

1. Claim a free Early Access Pro license key (30 free credits, no signup, no credit card) at **[https://kovatoolsstudio.com/rewards](https://kovatoolsstudio.com/rewards)** — and optionally enter promo code **`EARLYFREE`** for **+30 extra credits**.
2. Clone or run directly via `npx` from GitHub:

```json
{
  "mcpServers": {
    "kovatools": {
      "command": "npx",
      "args": ["-y", "github:hugo12358/kovatools-mcp-server"],
      "env": {
        "KOVA_LICENSE_KEY": "YOUR_KOVA_LICENSE_KEY"
      }
    }
  }
}
```

### Local Verification Test

```bash
node index.mjs <<'EOF'
{"jsonrpc":"2.0","id":1,"method":"initialize","params":{"protocolVersion":"2024-11-05","capabilities":{},"clientInfo":{"name":"test","version":"1.0"}}}
{"jsonrpc":"2.0","id":2,"method":"tools/list","params":{}}
EOF
```

## Links & Ecosystem

- **Web App (11 Zero-Retention Tools)**: https://kovatoolsstudio.com
- **Interactive REST API Playground**: https://kovatoolsstudio.com/developers
- **Open-Source API Examples (cURL / Python / Node.js)**: https://github.com/hugo12358/kovatools-api-examples
- **AI-Readable Spec (`llms.txt`)**: https://kovatoolsstudio.com/llms.txt
- **Engineering Deep-Dive (DEV Community)**: https://dev.to/hugo12358/why-llms-quietly-break-excel-formulas-and-srt-timestamps-and-how-we-fixed-it-with-deterministic-1f0c

## License

MIT
