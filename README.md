# KovaTools Studio MCP Server (V11 — Remote HTTP + Local Stdio)

[![Indexed on TensorBlock MCP Index](https://mcp-index.tensorblock.co/v1/servers/github-hugo12358-kovatools-mcp-server-9b91ebf9/badge.svg)](https://www.tensorblock.co/mcp/servers/github-hugo12358-kovatools-mcp-server-9b91ebf9)

[![Glama MCP Server](https://glama.ai/mcp/servers/hugo12358/kovatools-mcp-server/badge)](https://glama.ai/mcp/servers/hugo12358/kovatools-mcp-server)

Connect **Claude Desktop, Cursor, Windsurf, Cline, and n8n** directly to **KovaTools Studio V11** — **20 zero-retention AI & browser-local finance, compliance, document, and developer suites + 10 local-law compliance advisory packs (`/advisory`)** hosted in Frankfurt, EU (`RESULT_CACHE_TTL_SEC=0`, zero file retention, no third-party model training).

- **Official MCP Registry**: `io.github.hugo12358/kovatools-mcp-server@1.0.1`
- **Glama Registry**: https://glama.ai/mcp/servers/hugo12358/kovatools-mcp-server
- **MCP Discovery**: `https://kovatoolsstudio.com/.well-known/mcp.json`

---

## Option 1: Zero-Install Remote MCP Server (Recommended — 11 Live Tools, 10 Free & Keyless)

KovaTools Studio V11 exposes a stateless **Streamable HTTP / JSON-RPC 2.0 Remote MCP endpoint** directly over HTTPS:

```text
https://kovatoolsstudio.com/api/mcp
```

Add directly to Claude Desktop, Cursor, Windsurf, or n8n (no API key needed for all 10 deterministic tools):

```json
{
  "mcpServers": {
    "kovatools": {
      "url": "https://kovatoolsstudio.com/api/mcp"
    }
  }
}
```

Verify available tools or test `kova_run_advisory` in 1 second:
```bash
curl -sS -X POST https://kovatoolsstudio.com/api/mcp \
  -H "Content-Type: application/json" \
  -d '{"jsonrpc":"2.0","id":1,"method":"tools/list"}'

curl -sS -X POST https://kovatoolsstudio.com/api/mcp \
  -H "Content-Type: application/json" \
  -d '{"jsonrpc":"2.0","id":2,"method":"tools/call","params":{"name":"kova_run_advisory","arguments":{"packId":"us-tax-schedule-c","useSample":true}}}'
```

### Exposed Live Tools (11 Tools — 10 Deterministic & Keyless)
| MCP Tool | Key Required? | Capability | Live Web UI |
|---|---|---|---|
| **`kova_run_advisory`** *(NEW in V11)* | No | Runs 10 local-law compliance advisory packs (`us-tax-schedule-c`, `jp-tax-invoice-reiwa8`, `eu-de-vat-xrechnung`, `us-medbill-dispute`, `crossborder-contract-counsel`, `global-employment-hr`, `privacy-dpa-hipaa-gdpr`, `ma-commercial-diligence`, `edu-grant-compliance`, `trade-cre-advisory`) with statutory citations, 0–100 readiness score & missing-info flags | [Advisory Hub](https://kovatoolsstudio.com/advisory) |
| **`kova_check_eu_vat`** | No | EU VIES live VAT ID check (`{countryCode, vatNumber}`) | [StatementAudit](https://kovatoolsstudio.com/invoice-auditor) |
| **`kova_check_jp_t_number`** | No | Japan Qualified Invoice T-number verification & Reiwa 8 transitional deduction (`80% → 70% → 50% → 30% → 0%`) | [StatementAudit JP](https://kovatoolsstudio.com/lang/ja) |
| **`kova_fx_convert`** | No | Official ECB / Frankfurter real-time exchange rates | [Tax & FX Calc](https://kovatoolsstudio.com/calculators) |
| **`kova_audit_invoice`** | No | Line-item invoice math, XRechnung / ZUGFeRD / Factur-X & VAT drift verification | [StatementAudit](https://kovatoolsstudio.com/invoice-auditor) |
| **`kova_audit_contract`** | No | Deterministic contract red-flag & clause risk scanner | [ClauseAudit](https://kovatoolsstudio.com/contract-auditor) |
| **`kova_check_cbam_eudr`** | No | EU CBAM CN-code scope check + EUDR GeoJSON 6-decimal & polygon ring-closure validator | [TradeLens](https://kovatoolsstudio.com/trade-compliance) |
| **`kova_calc_landed_cost`** | No | Incoterms 2020 deterministic customs duty, freight & landed-cost calculator | [TradeLens](https://kovatoolsstudio.com/trade-compliance) |
| **`kova_audit_wcag`** | No | Deterministic WCAG 2.2 AA/AAA HTML & contrast ratio audit | [AccessAudit](https://kovatoolsstudio.com/accessibility-auditor) |
| **`kova_calc_nnn_lease`** | No | Commercial NNN lease CAM cap & rent schedule verification | [PropBid](https://kovatoolsstudio.com/lease-bid-auditor) |
| **`kova_run_recipe`** | Launch Free / Pro Key | Multi-step Kova Flow recipe orchestration on zero-retention EU Frankfurt GPU | [Developer Portal](https://kovatoolsstudio.com/developers) |

> *Compliance boundary: Results are deterministic analytical preparation and verification assistance — not licensed legal representation, tax filing, customs brokerage, or medical advice.*

---

## Option 2: Zero-Dependency Local Stdio MCP Server (`npx`)

For MCP clients that only speak `stdio`, add to `claude_desktop_config.json` or `.cursor/mcp.json`:

```json
{
  "mcpServers": {
    "kovatools": {
      "command": "npx",
      "args": ["-y", "github:hugo12358/kovatools-mcp-server"],
      "env": {
        "KOVA_LICENSE_KEY": ""
      }
    }
  }
}
```

- All 10 deterministic tools + single-file & browser-local web tools work **free with no signup**.
- Claim 60 free Early Access Pro batch credits with code **`EARLYFREE`** at [kovatoolsstudio.com/rewards](https://kovatoolsstudio.com/rewards) or explore full API docs at [kovatoolsstudio.com/developers](https://kovatoolsstudio.com/developers).

---

## Free Zero-Tracking Embeddable Compliance & Dev Micro-Widgets

Drop any of our 4 free, zero-tracking, `frame-ancestors *` micro-widgets into your docs, blog, or internal wiki:
- **WCAG 2.2 Contrast Checker**: `https://kovatoolsstudio.com/embed/contrast`
- **EU E-Invoicing 2026/2027 Deadline Checker**: `https://kovatoolsstudio.com/embed/einvoice-2027`
- **LLM Token & API Cost Calculator**: `https://kovatoolsstudio.com/embed/llm-cost`
- **Mermaid Diagram Live Preview**: `https://kovatoolsstudio.com/embed/mermaid`

## Links
- Website: https://kovatoolsstudio.com
- V11 Local-Law Advisory Hub (10 Packs): https://kovatoolsstudio.com/advisory
- 20 Tool Suites (DE / JA / FR / ES / PT-BR): [DE](https://kovatoolsstudio.com/lang/de) · [JA](https://kovatoolsstudio.com/lang/ja) · [FR](https://kovatoolsstudio.com/lang/fr) · [ES](https://kovatoolsstudio.com/lang/es) · [PT-BR](https://kovatoolsstudio.com/lang/pt-br)
- API Examples Repo: https://github.com/hugo12358/kovatools-api-examples
- Embeddable Widgets Showcase: https://github.com/hugo12358/free-compliance-embed-widgets
- License: MIT
