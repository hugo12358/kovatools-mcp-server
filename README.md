# KovaTools Studio MCP Server (V12 — Remote HTTP + Local Stdio)

[![Glama MCP Server](https://glama.ai/mcp/servers/hugo12358/kovatools-mcp-server/badge)](https://glama.ai/mcp/servers/hugo12358/kovatools-mcp-server)

Connect **Claude Desktop, Cursor, Windsurf, Cline, and n8n** directly to **KovaTools Studio V12** — **20 zero-retention AI & browser-local finance, compliance, document, and developer suites + 14 official-statute-verified local-law advisory packs (`/advisory`)** hosted in Frankfurt, EU (`RESULT_CACHE_TTL_SEC=0`, zero file retention, no third-party model training).

- **Official MCP Registry**: `io.github.hugo12358/kovatools-mcp-server@1.0.1`
- **Glama Registry**: https://glama.ai/mcp/servers/hugo12358/kovatools-mcp-server
- **MCP Discovery**: `https://kovatoolsstudio.com/.well-known/mcp.json`
- **Instant 25ms Web Demo (no login)**: https://kovatoolsstudio.com/advisory/us-tax-schedule-c?autorun=sample

---

## Option 1: Zero-Install Remote MCP Server (Recommended — 12 Live Tools, 11 Free & Keyless)

KovaTools Studio V12 exposes a stateless **Streamable HTTP / JSON-RPC 2.0 Remote MCP endpoint** (`v12.0.0`) directly over HTTPS:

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

Verify available tools or test `kova_run_advisory` / `kova_validate_en16931` in 1 second:
```bash
curl -sS -X POST https://kovatoolsstudio.com/api/mcp \
  -H "Content-Type: application/json" \
  -d '{"jsonrpc":"2.0","id":1,"method":"tools/list"}'

curl -sS -X POST https://kovatoolsstudio.com/api/mcp \
  -H "Content-Type: application/json" \
  -d '{"jsonrpc":"2.0","id":2,"method":"tools/call","params":{"name":"kova_run_advisory","arguments":{"packId":"us-tax-schedule-c","useSample":true}}}'
```

### Exposed Live Tools (12 Tools — 11 Deterministic & Keyless)
| MCP Tool | Key Required? | Capability | Instant 25ms Web Workspace |
|---|---|---|---|
| **`kova_run_advisory`** *(14 Packs in V12)* | No | Runs 14 official-statute advisory packs (`us-tax-schedule-c`, `jp-tax-invoice-reiwa8`, `eu-de-vat-xrechnung`, `us-medbill-dispute`, `crossborder-contract-counsel`, `global-employment-hr`, `privacy-dpa-hipaa-gdpr`, `ma-commercial-diligence`, `edu-grant-compliance`, `trade-cre-advisory`, `ca-tax-t2125-gst`, `au-tax-ato-bas-super`, `sg-tax-iras-gst`, `eu-nis2-dora-readiness`) with 2026 primary-source citations, 0–100 readiness score & missing-info flags | [Advisory Hub (14 Packs)](https://kovatoolsstudio.com/advisory) |
| **`kova_validate_en16931`** *(NEW in V12)* | No | Deterministic EN 16931 UBL 2.1 / CII XML arithmetic & BR-CO-10..17 validator + XRechnung 3.0 XML generator (zero Java required) | [EU/DE XRechnung Pack](https://kovatoolsstudio.com/advisory/eu-de-vat-xrechnung?autorun=sample) |
| **`kova_check_eu_vat`** | No | EU VIES live VAT ID check (`{countryCode, vatNumber}`) | [StatementAudit](https://kovatoolsstudio.com/invoice-auditor) |
| **`kova_check_jp_t_number`** | No | Japan Qualified Invoice T-number mod-9 check & Reiwa 8 transitional deduction (`80% → 70%`, ¥100M cap, 3割特例) | [Japan Reiwa 8 Pack](https://kovatoolsstudio.com/advisory/jp-tax-invoice-reiwa8?autorun=sample) |
| **`kova_fx_convert`** | No | Official ECB / Frankfurter real-time exchange rates | [Tax & FX Calc](https://kovatoolsstudio.com/calculators) |
| **`kova_audit_invoice`** | No | Line-item invoice math, XRechnung / ZUGFeRD / Factur-X & VAT drift verification | [StatementAudit](https://kovatoolsstudio.com/invoice-auditor) |
| **`kova_audit_contract`** | No | Deterministic contract red-flag & clause risk scanner | [Contract Counsel](https://kovatoolsstudio.com/advisory/crossborder-contract-counsel?autorun=sample) |
| **`kova_check_cbam_eudr`** | No | EU CBAM CN-code scope check + EUDR GeoJSON 6-decimal & polygon ring-closure validator | [TradeLens](https://kovatoolsstudio.com/trade-compliance) |
| **`kova_calc_landed_cost`** | No | Incoterms 2020 deterministic customs duty, freight & landed-cost calculator | [Trade & CRE Pack](https://kovatoolsstudio.com/advisory/trade-cre-advisory?autorun=sample) |
| **`kova_audit_wcag`** | No | Deterministic WCAG 2.2 AA/AAA HTML & contrast ratio audit | [AccessAudit](https://kovatoolsstudio.com/accessibility-auditor) |
| **`kova_calc_nnn_lease`** | No | Commercial NNN lease CAM cap & rent schedule verification | [PropBid](https://kovatoolsstudio.com/lease-bid-auditor) |
| **`kova_run_recipe`** | Launch Free / Pro Key | Multi-step Kova Flow recipe orchestration on zero-retention EU Frankfurt GPU | [Developer Portal](https://kovatoolsstudio.com/developers) |

> Need live-formula **`.xlsx` audit workbooks** (214 live Excel formulas across 14 packs), ready-to-send **`.docx` memos & dispute letters**, **Gemini Vision OCR** for scanned bills/PDFs, or **Claude Sonnet adversarial red-teaming**? Open any pack in the web workspace at [kovatoolsstudio.com/advisory](https://kovatoolsstudio.com/advisory).
>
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

### Pricing (Launch Access Promo)
- **Free Tier (`$0`, no login)**: All 11 deterministic MCP tools + browser-local suites + instant 25ms Stage-1 advisory audits + DeepSeek Pro unlocked during Launch Access.
- **One-Time Packs (No Subscription)**: Starter Pack **`$1.99`** (30 permanent Pro credits + skip bot check + API/MCP recipes) · Pro Batch **`$4.90`** (100 credits) · 7-Day Ultra Sprint Pass **`$9.90`** (Claude red-team + Gemini Vision OCR, no auto-renew).
- **Subscriptions**: Ultra **`$12.90/mo`** · API Builder **`$29/mo`** (60 req/min) · Team & Agency **`$59/mo`** (sub-keys + white-label).
- See live tiers at [kovatoolsstudio.com/pricing](https://kovatoolsstudio.com/pricing) or redeem partner codes at [kovatoolsstudio.com/redeem](https://kovatoolsstudio.com/redeem).

---

## Free Zero-Tracking Embeddable Compliance & Dev Micro-Widgets

Drop any of our 4 free, zero-tracking, `frame-ancestors *` micro-widgets into your docs, blog, or internal wiki:
- **WCAG 2.2 Contrast Checker**: `https://kovatoolsstudio.com/embed/contrast`
- **EU E-Invoicing 2026/2027 Deadline Checker**: `https://kovatoolsstudio.com/embed/einvoice-2027`
- **LLM Token & API Cost Calculator**: `https://kovatoolsstudio.com/embed/llm-cost`
- **Mermaid Diagram Live Preview**: `https://kovatoolsstudio.com/embed/mermaid`

## Links
- Website: https://kovatoolsstudio.com
- V12 Local-Law Advisory Hub (14 Packs): https://kovatoolsstudio.com/advisory
- Instant 25ms Sample Audits: [US Schedule C 2026](https://kovatoolsstudio.com/advisory/us-tax-schedule-c?autorun=sample) · [US Hospital Bill EOB](https://kovatoolsstudio.com/advisory/us-medbill-dispute?autorun=sample) · [EU/DE XRechnung](https://kovatoolsstudio.com/advisory/eu-de-vat-xrechnung?autorun=sample) · [Japan Reiwa 8](https://kovatoolsstudio.com/advisory/jp-tax-invoice-reiwa8?autorun=sample)
- 20 Tool Suites (DE / JA / FR / ES / PT-BR): [DE](https://kovatoolsstudio.com/lang/de) · [JA](https://kovatoolsstudio.com/lang/ja) · [FR](https://kovatoolsstudio.com/lang/fr) · [ES](https://kovatoolsstudio.com/lang/es) · [PT-BR](https://kovatoolsstudio.com/lang/pt-br)
- API Examples Repo: https://github.com/hugo12358/kovatools-api-examples
- Embeddable Widgets Showcase: https://github.com/hugo12358/free-compliance-embed-widgets
- License: MIT
