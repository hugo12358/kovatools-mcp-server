# KovaTools Studio MCP Server (v2.0 — Remote HTTP + Local Stdio)

Connect **Claude Desktop, Cursor, Windsurf, Cline, and n8n** directly to **KovaTools Studio V10** — **20 zero-retention AI & browser-local finance, compliance, document, and developer tool suites** hosted in Frankfurt, EU (`RESULT_CACHE_TTL_SEC=0`, zero file retention).

## Option 1: Zero-Install Remote MCP Server (Recommended — 10 Live Tools)

KovaTools Studio V10 exposes a stateless **JSON-RPC 2.0 Remote MCP endpoint** directly over HTTPS:

```text
https://kovatoolsstudio.com/api/mcp
```

Verify available tools in 1 second:
```bash
curl -sS -X POST https://kovatoolsstudio.com/api/mcp \
  -H "Content-Type: application/json" \
  -d '{"jsonrpc":"2.0","id":1,"method":"tools/list"}'
```

### Exposed Deterministic Tools (10 Live Tools)
| Tool Category | Capability | Live Web UI |
|---|---|---|
| **EU VAT & E-Invoicing** | EU VIES live VAT ID check, XRechnung / ZUGFeRD / Factur-X validation, line-item math check | [StatementAudit](https://kovatoolsstudio.com/invoice-auditor) |
| **Japan Qualified Invoice** | Japan T-number verification & Reiwa 8 (2026) transitional deduction rate (`80% → 70% → 50% → 30% → 0%`) | [StatementAudit JP](https://kovatoolsstudio.com/lang/ja) |
| **ECB Live FX** | Official ECB / Frankfurter real-time exchange rates | [Tax & FX Calc](https://kovatoolsstudio.com/calculators) |
| **Trade Compliance** | EU CBAM scope check, EUDR GeoJSON 6-decimal & polygon-closure validator, Incoterms 2020 landed cost | [TradeLens](https://kovatoolsstudio.com/trade-compliance) |
| **Accessibility** | Deterministic WCAG 2.2 AA/AAA contrast math (`4.5:1` / `3:1`), HTML/ARIA & PDF/UA checks | [AccessAudit](https://kovatoolsstudio.com/accessibility-auditor) |
| **Commercial Real Estate** | NNN lease CAM cap & Cap Rate deterministic checks | [PropBid](https://kovatoolsstudio.com/lease-bid-auditor) |
| **Legal & Compliance** | NDA/contract red-flag scanning, EU AI Act / GDPR RoPA / SOC 2 gap workflows | [AuditReady](https://kovatoolsstudio.com/compliance-auditor) |
| **Web Fetch (SSRF-safe)** | Clean Markdown extraction for agent workflows | [Developer Portal](https://kovatoolsstudio.com/developers) |

---

## Option 2: Zero-Dependency Local Stdio MCP Server (`npx`)

Add to `claude_desktop_config.json` or `.cursor/mcp.json`:

```json
{
  "mcpServers": {
    "kovatools": {
      "command": "npx",
      "args": ["-y", "github:hugo12358/kovatools-mcp-server"],
      "env": {
        "KOVATOOLS_API_KEY": ""
      }
    }
  }
}
```

- Single-file & deterministic checks work **free with no signup**.
- Need Pro batch credits or Ultra dual-model review? Claim Early Access credits (`EARLYFREE`) at [kovatoolsstudio.com/rewards](https://kovatoolsstudio.com/rewards) or view full REST & MCP docs at [kovatoolsstudio.com/developers](https://kovatoolsstudio.com/developers).

---

## Free Zero-Tracking Embeddable Compliance & Dev Micro-Widgets

Drop any of our 4 free, zero-tracking, `frame-ancestors *` micro-widgets into your docs, blog, or internal wiki:
- **WCAG 2.2 Contrast Checker**: `https://kovatoolsstudio.com/embed/contrast`
- **EU E-Invoicing 2026/2027 Deadline Checker**: `https://kovatoolsstudio.com/embed/einvoice-2027`
- **LLM Token & API Cost Calculator**: `https://kovatoolsstudio.com/embed/llm-cost`
- **Mermaid Diagram Live Preview**: `https://kovatoolsstudio.com/embed/mermaid`

## Links
- Website: https://kovatoolsstudio.com
- 20 Tool Suites (DE / JA / FR / ES / PT-BR): [DE](https://kovatoolsstudio.com/lang/de) · [JA](https://kovatoolsstudio.com/lang/ja) · [FR](https://kovatoolsstudio.com/lang/fr) · [ES](https://kovatoolsstudio.com/lang/es) · [PT-BR](https://kovatoolsstudio.com/lang/pt-br)
- API Examples Repo: https://github.com/hugo12358/kovatools-api-examples
- Embeddable Widgets Showcase: https://github.com/hugo12358/free-compliance-embed-widgets
- License: MIT
