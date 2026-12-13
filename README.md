# KovaTools Studio MCP Server — Remote HTTP + Local Stdio

[![Glama Grade A Remote Connector](https://img.shields.io/badge/Glama_Remote_Connector-Grade_A-10b981?style=flat-square)](https://glama.ai/mcp/connectors/io.github.hugo12358/kovatools-mcp-server)
[![Listed on mcpservers.org](https://mcpservers.org/badge.svg)](https://mcpservers.org/servers/hugo12358/kovatools-mcp-server)
[![Glama MCP Server](https://glama.ai/mcp/servers/hugo12358/kovatools-mcp-server/badge)](https://glama.ai/mcp/servers/hugo12358/kovatools-mcp-server)
[![Serverdex Verified](https://img.shields.io/badge/Serverdex-Verified_100%2F100-6366f1?style=flat-square)](https://serverdex.io/server/io-github-hugo12358-kovatools-mcp-server)

Connect **Claude Desktop, Cursor, Windsurf, Cline, and n8n** directly to **KovaTools Studio** — deterministic B2B **invoice/VAT auditing, EU EN 16931 / German XRechnung XML validation, B2B contract redlining, and 14 statutory compliance engines** hosted on zero-retention Frankfurt, EU infrastructure (`RESULT_CACHE_TTL_SEC=0`, zero file retention, no model training).

### ▶ Watch the 37-Second Live Demo (Invoice PDF → Live-Formula Excel & 25ms VAT Audit)

[![Watch KovaTools Studio 37s Demo on YouTube](https://img.youtube.com/vi/iQrOHe85TG4/hqdefault.jpg)](https://www.youtube.com/watch?v=iQrOHe85TG4)

- **Instant 0ms Invoice Audit Demo (No Login)**: https://kovatoolsstudio.com/invoice-auditor?autorun=sample&utm_source=github&utm_medium=readme&utm_campaign=mcp_repo_demo
- **Glama Remote Connector (Grade A)**: https://glama.ai/mcp/connectors/io.github.hugo12358/kovatools-mcp-server
- **Official MCP Registry**: `io.github.hugo12358/kovatools-mcp-server@1.0.1`
- **MCP Discovery**: `https://kovatoolsstudio.com/.well-known/mcp.json`
- **Developer Docs & REST API**: https://kovatoolsstudio.com/developers

---

## Option 1: Zero-Install Remote MCP Server (Recommended — 12 Live Tools, 11 Free & Keyless)

KovaTools Studio exposes a stateless **Streamable HTTP / JSON-RPC 2.0 Remote MCP endpoint** directly over HTTPS:

```text
https://kovatoolsstudio.com/api/mcp
```

Add directly to Claude Desktop, Cursor, Windsurf, or n8n (no API key needed for all 11 deterministic tools):

```json
{
  "mcpServers": {
    "kovatools": {
      "url": "https://kovatoolsstudio.com/api/mcp"
    }
  }
}
```

Verify available tools or test `kova_validate_en16931` / `kova_run_advisory` in 1 second:
```bash
curl -sS -X POST https://kovatoolsstudio.com/api/mcp \
  -H "Content-Type: application/json" \
  -d '{"jsonrpc":"2.0","id":1,"method":"tools/list"}'

curl -sS -X POST https://kovatoolsstudio.com/api/mcp \
  -H "Content-Type: application/json" \
  -d '{"jsonrpc":"2.0","id":2,"method":"tools/call","params":{"name":"kova_run_advisory","arguments":{"packId":"eu-de-vat-xrechnung","useSample":true}}}'
```

### Exposed Live Tools (12 Tools — 11 Deterministic & Keyless)
| MCP Tool | Key Required? | Capability | Instant Web Workspace |
|---|---|---|---|
| **`kova_validate_en16931`** | No | Deterministic EN 16931 UBL 2.1 / CII XML arithmetic & BR-CO-10..17 validator + XRechnung 3.0 XML generator (zero Java required) | [EU/DE XRechnung Pack](https://kovatoolsstudio.com/advisory/eu-de-vat-xrechnung?autorun=sample&utm_source=github&utm_medium=readme) |
| **`kova_audit_invoice`** | No | Line-item invoice math, XRechnung / ZUGFeRD / Factur-X & VAT drift verification (`€0.02` tolerance) | [Invoice Auditor](https://kovatoolsstudio.com/invoice-auditor?autorun=sample&utm_source=github&utm_medium=readme) |
| **`kova_check_eu_vat`** | No | EU VIES live VAT ID check (`{countryCode, vatNumber}`) | [Invoice Auditor](https://kovatoolsstudio.com/invoice-auditor?utm_source=github&utm_medium=readme) |
| **`kova_audit_contract`** | No | Deterministic B2B contract red-flag & clause risk scanner | [Contract Auditor](https://kovatoolsstudio.com/contract-auditor?utm_source=github&utm_medium=readme) |
| **`kova_check_jp_t_number`** | No | Japan Qualified Invoice T-number mod-9 check & Reiwa 8 transitional deduction (`80% → 70%`, ¥100M cap, 3割特例) | [Japan Reiwa 8 Pack](https://kovatoolsstudio.com/advisory/jp-tax-invoice-reiwa8?autorun=sample&utm_source=github&utm_medium=readme) |
| **`kova_fx_convert`** | No | Official ECB / Frankfurter real-time exchange rates | [Tax & FX Calc](https://kovatoolsstudio.com/calculators) |
| **`kova_run_advisory`** | No | Runs 14 official-statute advisory packs (`eu-de-vat-xrechnung`, `crossborder-contract-counsel`, `us-tax-schedule-c`, `jp-tax-invoice-reiwa8`, `privacy-dpa-hipaa-gdpr`, `eu-nis2-dora-readiness`, `trade-cre-advisory`, `global-employment-hr`, `ma-commercial-diligence`, `ca-tax-t2125-gst`, `au-tax-ato-bas-super`, `sg-tax-iras-gst`, `us-medbill-dispute`, `edu-grant-compliance`) with 2026 primary-source citations | [Advisory Hub (14 Packs)](https://kovatoolsstudio.com/advisory) |
| **`kova_check_cbam_eudr`** | No | EU CBAM CN-code scope check + EUDR GeoJSON 6-decimal & polygon ring-closure validator | [TradeLens](https://kovatoolsstudio.com/trade-compliance) |
| **`kova_calc_landed_cost`** | No | Incoterms 2020 deterministic customs duty, freight & landed-cost calculator | [Trade & CRE Pack](https://kovatoolsstudio.com/advisory/trade-cre-advisory?autorun=sample) |
| **`kova_audit_wcag`** | No | Deterministic WCAG 2.2 AA/AAA HTML & contrast ratio audit | [AccessAudit](https://kovatoolsstudio.com/accessibility-auditor) |
| **`kova_calc_nnn_lease`** | No | Commercial NNN lease CAM cap & rent schedule verification | [PropBid](https://kovatoolsstudio.com/lease-bid-auditor) |
| **`kova_run_recipe`** | Pro Key | Multi-step Kova Flow recipe orchestration on zero-retention EU Frankfurt GPU | [Developer Portal](https://kovatoolsstudio.com/developers) |

> Need live-formula **`.xlsx` audit workbooks**, ready-to-send **`.docx` memos & supplier dispute emails**, **Gemini Vision OCR** for scanned invoices/PDFs, or **Claude Sonnet second-opinion red-teaming**? Try the free single-file workspace at [kovatoolsstudio.com/invoice-auditor?autorun=sample](https://kovatoolsstudio.com/invoice-auditor?autorun=sample&utm_source=github&utm_medium=readme).
>
> *Compliance boundary: Results are deterministic analytical preparation and verification assistance — not licensed legal representation, tax filing, or customs brokerage.*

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

### Pricing (No Account Required for Free Tier)
- **Free Tier (`$0`, no login)**: All 11 deterministic keyless MCP tools + single-document web audits + instant 25ms Stage-1 statutory rule checks.
- **One-Time Credit Packs (No Subscription)**: Starter Pack **`$1.99`** (30 permanent Pro credits: batch PDF audits, 2-pass self-check, API/MCP recipes) · Pro Batch **`$4.90`** (100 credits) · 7-Day Ultra Sprint Pass **`$9.90`** (Claude second-model audit + Gemini Vision OCR, no auto-renew).
- **Subscriptions**: Ultra Expert **`$12.90/mo`** · API Builder **`$29/mo`** (60 req/min) · Team & Agency **`$59/mo`** (shared sub-keys).
- See live tiers at [kovatoolsstudio.com/pricing](https://kovatoolsstudio.com/pricing?utm_source=github&utm_medium=readme) or redeem partner keys at [kovatoolsstudio.com/license](https://kovatoolsstudio.com/license).

---

## Free Zero-Tracking Embeddable Compliance & Dev Micro-Widgets

Drop any of our 4 free, zero-tracking, `frame-ancestors *` micro-widgets into your docs, blog, or internal wiki:
- **EU E-Invoicing 2026/2027 Deadline Checker**: `https://kovatoolsstudio.com/embed/einvoice-2027`
- **WCAG 2.2 Contrast Checker**: `https://kovatoolsstudio.com/embed/contrast`
- **LLM Token & API Cost Calculator**: `https://kovatoolsstudio.com/embed/llm-cost`
- **Mermaid Diagram Live Preview**: `https://kovatoolsstudio.com/embed/mermaid`

## Links
- Website: https://kovatoolsstudio.com
- Live Invoice & Statement VAT Auditor: https://kovatoolsstudio.com/invoice-auditor?autorun=sample
- Contract & MSA Redline Auditor: https://kovatoolsstudio.com/contract-auditor
- Developer & MCP Docs: https://kovatoolsstudio.com/developers
- 37s Product Demo (YouTube): https://www.youtube.com/watch?v=iQrOHe85TG4
- API Examples Repo: https://github.com/hugo12358/kovatools-api-examples
- Embeddable Widgets Showcase: https://github.com/hugo12358/free-compliance-embed-widgets
- License: MIT
