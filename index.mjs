#!/usr/bin/env node
/**
 * KovaTools Studio MCP Server v12.1.0 (Zero-Dependency Stdio <-> Streamable HTTP Bridge)
 *
 * Bridges Claude Desktop, Cursor, Windsurf, Cline, and any Stdio MCP client directly to
 * KovaTools Studio's stateless Streamable HTTP MCP endpoint (https://kovatoolsstudio.com/api/mcp):
 *   - 12 live deterministic finance, e-invoicing, tax & compliance tools (11 keyless, zero API key)
 *   - EU Frankfurt hosting, zero server-side file retention (RESULT_CACHE_TTL_SEC=0)
 *   - Offline 12-tool schema fallback for containerized introspection (e.g., Glama)
 *
 * Docs & playground: https://kovatoolsstudio.com/developers
 * Pricing & batch packs: https://kovatoolsstudio.com/pricing
 */

import readline from "node:readline";

const MCP_URL =
  process.env.KOVA_MCP_URL ||
  `${(process.env.KOVA_BASE_URL || "https://kovatoolsstudio.com").replace(/\/+$/, "")}/api/mcp`;
const LICENSE_KEY = (process.env.KOVA_LICENSE_KEY || "").trim();
const TIMEOUT_MS = Number(process.env.KOVA_TIMEOUT_MS || 120_000);
const OFFLINE_MODE = process.env.KOVA_OFFLINE_INTROSPECT === "1";

const SERVER_INFO = {
  name: "kovatools-mcp-server",
  version: "12.1.0",
};

const FALLBACK_TOOLS = [
  {
    "name": "kova_check_eu_vat",
    "title": "Check EU VAT number (VIES)",
    "description": "Checks an EU VAT identification number: per-country format first, then the official EU VIES service (registered name/address when the member state shares it). EU 27 + XI (Northern Ireland); Greece uses EL. Uses a public reference service; falls back to deterministic data when offline. No key needed.",
    "inputSchema": {
      "type": "object",
      "properties": {
        "countryCode": {
          "type": "string",
          "description": "2-letter VIES code, e.g. DE, FR, IT, EL, XI. Optional when vatNumber starts with it.",
          "pattern": "^[A-Za-z]{2}$"
        },
        "vatNumber": {
          "type": "string",
          "description": "VAT number with or without prefix, e.g. \"DE 123 456 789\" or \"123456789\".",
          "minLength": 2,
          "maxLength": 40
        }
      },
      "additionalProperties": false,
      "required": [
        "vatNumber"
      ]
    },
    "annotations": {
      "title": "Check EU VAT number (VIES)",
      "readOnlyHint": true,
      "destructiveHint": false,
      "idempotentHint": true,
      "openWorldHint": true
    }
  },
  {
    "name": "kova_fx_convert",
    "title": "Convert currency (ECB rates)",
    "description": "Converts an amount with the latest European Central Bank euro reference rate (Frankfurter); deterministic reference rates when offline. Uses a public reference service; falls back to deterministic data when offline. No key needed.",
    "inputSchema": {
      "type": "object",
      "properties": {
        "amount": {
          "type": "number",
          "description": "Amount to convert, e.g. 1200.50.",
          "minimum": 0
        },
        "from": {
          "type": "string",
          "description": "ISO 4217 source currency, e.g. USD.",
          "minLength": 3,
          "maxLength": 40
        },
        "to": {
          "type": "string",
          "description": "ISO 4217 target currency, e.g. EUR.",
          "minLength": 3,
          "maxLength": 40
        }
      },
      "additionalProperties": false,
      "required": [
        "amount",
        "from",
        "to"
      ]
    },
    "annotations": {
      "title": "Convert currency (ECB rates)",
      "readOnlyHint": true,
      "destructiveHint": false,
      "idempotentHint": true,
      "openWorldHint": true
    }
  },
  {
    "name": "kova_check_jp_t_number",
    "title": "Check Japan T-number",
    "description": "Validates a Japanese qualified-invoice issuer registration number (T + 13 digits, corporate-number check digit) and returns the input-tax deduction rate for purchases from unregistered suppliers on the invoice date (80/70/50/30/0 % schedule, FY2026 reform). Registration status itself is not looked up. Deterministic, computed locally. No key needed.",
    "inputSchema": {
      "type": "object",
      "properties": {
        "tNumber": {
          "type": "string",
          "description": "Registration number, e.g. T1234567890123.",
          "minLength": 13,
          "maxLength": 20
        },
        "invoiceDate": {
          "type": "string",
          "description": "Invoice / purchase date (YYYY-MM-DD or 令和 date). Defaults to today.",
          "maxLength": 40
        }
      },
      "additionalProperties": false,
      "required": [
        "tNumber"
      ]
    },
    "annotations": {
      "title": "Check Japan T-number",
      "readOnlyHint": true,
      "destructiveHint": false,
      "idempotentHint": true,
      "openWorldHint": false
    }
  },
  {
    "name": "kova_audit_invoice",
    "title": "Audit invoice math & VAT",
    "description": "Recomputes line items, net, discount, VAT and total of a plain-text invoice and lists every arithmetic mismatch with the amounts. Deterministic, computed locally. No key needed.",
    "inputSchema": {
      "type": "object",
      "properties": {
        "text": {
          "type": "string",
          "description": "Invoice text (line items, net/subtotal, VAT/tax, total lines).",
          "minLength": 1,
          "maxLength": 120000
        },
        "localeHint": {
          "type": "string",
          "description": "Optional number-format hint, e.g. \"de\" for 1.234,56."
        }
      },
      "additionalProperties": false,
      "required": [
        "text"
      ]
    },
    "annotations": {
      "title": "Audit invoice math & VAT",
      "readOnlyHint": true,
      "destructiveHint": false,
      "idempotentHint": true,
      "openWorldHint": false
    }
  },
  {
    "name": "kova_audit_contract",
    "title": "Flag contract risks",
    "description": "Runs the deterministic ClauseAudit red-flag rules (EN/DE/ES) on contract text: severity, clause reference, exact quote and a fallback clause per flag. Deterministic, computed locally. No key needed.",
    "inputSchema": {
      "type": "object",
      "properties": {
        "text": {
          "type": "string",
          "description": "Contract text.",
          "minLength": 1,
          "maxLength": 120000
        },
        "role": {
          "type": "string",
          "description": "Optional reviewing party: tenant, landlord, buyer, vendor, employee, employer, receiving_party, disclosing_party, freelancer, client.",
          "enum": [
            "tenant",
            "landlord",
            "buyer",
            "vendor",
            "employee",
            "employer",
            "receiving_party",
            "disclosing_party",
            "freelancer",
            "client"
          ]
        }
      },
      "additionalProperties": false,
      "required": [
        "text"
      ]
    },
    "annotations": {
      "title": "Flag contract risks",
      "readOnlyHint": true,
      "destructiveHint": false,
      "idempotentHint": true,
      "openWorldHint": false
    }
  },
  {
    "name": "kova_check_cbam_eudr",
    "title": "CBAM / EUDR scope & GeoJSON check",
    "description": "EU CBAM Annex I and EUDR relevant-commodity scope for a CN/HS code, and/or EUDR plot GeoJSON validation (closure, self-intersection, 6-decimal precision, ≤ 4 ha point rule, area). Pass at least one of cnCode or geojson. Deterministic, computed locally. No key needed.",
    "inputSchema": {
      "type": "object",
      "properties": {
        "cnCode": {
          "type": "string",
          "description": "CN / HS code, e.g. 7208 39 00.",
          "maxLength": 20
        },
        "geojson": {
          "type": [
            "string",
            "object"
          ],
          "description": "EUDR plot GeoJSON text (FeatureCollection, Feature, Polygon, MultiPolygon, Point).",
          "maxLength": 120000
        }
      },
      "additionalProperties": false,
      "anyOf": [
        {
          "required": [
            "cnCode"
          ]
        },
        {
          "required": [
            "geojson"
          ]
        }
      ]
    },
    "annotations": {
      "title": "CBAM / EUDR scope & GeoJSON check",
      "readOnlyHint": true,
      "destructiveHint": false,
      "idempotentHint": true,
      "openWorldHint": false
    }
  },
  {
    "name": "kova_calc_landed_cost",
    "title": "Landed cost (Incoterms)",
    "description": "Incoterms® 2020 landed cost on an EU CIF customs-value basis: customs value, duty, import VAT, total and per-unit cost. Deterministic, computed locally. No key needed.",
    "inputSchema": {
      "type": "object",
      "properties": {
        "incoterm": {
          "type": "string",
          "description": "EXW, FOB, CIF or DDP.",
          "enum": [
            "EXW",
            "FOB",
            "CIF",
            "DDP"
          ]
        },
        "goodsValue": {
          "type": "number",
          "description": "Invoice price of the goods under the Incoterm.",
          "minimum": 0
        },
        "freight": {
          "type": "number",
          "description": "Freight (EXW/FOB: to the EU border; CIF: on-carriage after the EU port). Default 0.",
          "minimum": 0
        },
        "insurance": {
          "type": "number",
          "description": "Cargo insurance. Default 0.",
          "minimum": 0
        },
        "dutyRatePct": {
          "type": "number",
          "description": "Ad-valorem duty rate in %. Default 0.",
          "minimum": 0,
          "maximum": 1000
        },
        "vatRatePct": {
          "type": "number",
          "description": "Import VAT rate in %. Default 0.",
          "minimum": 0,
          "maximum": 100
        },
        "quantity": {
          "type": "integer",
          "description": "Units, for the per-unit cost. Default 1.",
          "minimum": 1
        }
      },
      "additionalProperties": false,
      "required": [
        "incoterm",
        "goodsValue"
      ]
    },
    "annotations": {
      "title": "Landed cost (Incoterms)",
      "readOnlyHint": true,
      "destructiveHint": false,
      "idempotentHint": true,
      "openWorldHint": false
    }
  },
  {
    "name": "kova_audit_wcag",
    "title": "WCAG 2.2 AA HTML audit",
    "description": "Deterministic WCAG 2.2 A/AA audit of an HTML page or snippet (alt text, labels, button/link names, headings, contrast, landmarks, focus, zoom…). Deterministic, computed locally. No key needed.",
    "inputSchema": {
      "type": "object",
      "properties": {
        "html": {
          "type": "string",
          "description": "HTML document or fragment.",
          "minLength": 1,
          "maxLength": 120000
        }
      },
      "additionalProperties": false,
      "required": [
        "html"
      ]
    },
    "annotations": {
      "title": "WCAG 2.2 AA HTML audit",
      "readOnlyHint": true,
      "destructiveHint": false,
      "idempotentHint": true,
      "openWorldHint": false
    }
  },
  {
    "name": "kova_calc_nnn_lease",
    "title": "NNN lease rent schedule",
    "description": "Commercial NNN lease schedule per lease year: escalated base rent, free-rent abatement, CAM with cumulative or non-cumulative caps, totals and effective rent per RSF. Deterministic, computed locally. No key needed.",
    "inputSchema": {
      "type": "object",
      "properties": {
        "rsf": {
          "type": "number",
          "description": "Premises rentable square feet.",
          "exclusiveMinimum": 0
        },
        "buildingRsf": {
          "type": "number",
          "description": "Building rentable square feet (pro-rata share). Defaults to rsf.",
          "exclusiveMinimum": 0
        },
        "baseRentPerRsf": {
          "type": "number",
          "description": "Year-1 annual base rent per RSF.",
          "minimum": 0
        },
        "termMonths": {
          "type": "integer",
          "description": "Lease term in months.",
          "minimum": 1,
          "maximum": 600
        },
        "annualEscalationPct": {
          "type": "number",
          "description": "Fixed annual rent escalation in %. Default 0.",
          "minimum": 0,
          "maximum": 50
        },
        "freeRentMonths": {
          "type": "integer",
          "description": "Months of free base rent at the start.",
          "minimum": 0
        },
        "camPerRsf": {
          "type": "number",
          "description": "Year-1 CAM / operating expenses per RSF per year.",
          "minimum": 0
        },
        "camCapPct": {
          "type": "number",
          "description": "Annual CAM cap in %.",
          "minimum": 0,
          "maximum": 100
        },
        "camCapCumulative": {
          "type": "boolean",
          "description": "true = cumulative (compounding) cap, false = non-cumulative."
        },
        "camGrowthPct": {
          "type": "number",
          "description": "Assumed annual growth of the uncapped CAM pool in %. Default 0.",
          "minimum": -50,
          "maximum": 100
        }
      },
      "additionalProperties": false,
      "required": [
        "rsf",
        "baseRentPerRsf",
        "termMonths"
      ]
    },
    "annotations": {
      "title": "NNN lease rent schedule",
      "readOnlyHint": true,
      "destructiveHint": false,
      "idempotentHint": true,
      "openWorldHint": false
    }
  },
  {
    "name": "kova_run_recipe",
    "title": "Run a Kova Flow recipe",
    "description": "Runs a multi-step Kova Flow recipe end to end (each step sees the inputs and earlier step outputs) and returns every step plus Markdown / CSV / Mermaid deliverables. Recipes: invoice-to-audit-email, rfp-bid-pack, contract-playbook-pack, interviews-to-roadmap, long-doc-to-board-deck, a11y-remediation-pack, seo-geo-growth-pack, code-to-architecture-sec. Pass `input` for the recipe's first input, `inputs` for named inputs, or `useSample: true` for a dry run on the built-in fictional sample. Pro tier (DeepSeek): free while the launch offer is on; otherwise needs a Pro/Ultra licence key (Authorization: Bearer <key>). Inputs ≤ 200,000 characters.",
    "inputSchema": {
      "type": "object",
      "properties": {
        "recipeId": {
          "type": "string",
          "enum": [
            "invoice-to-audit-email",
            "rfp-bid-pack",
            "contract-playbook-pack",
            "interviews-to-roadmap",
            "long-doc-to-board-deck",
            "a11y-remediation-pack",
            "seo-geo-growth-pack",
            "code-to-architecture-sec"
          ],
          "description": "Recipe to run."
        },
        "input": {
          "type": "string",
          "maxLength": 200000,
          "description": "Text for the recipe's first input (invoice, RFP, contract, transcripts, report, HTML, page or code)."
        },
        "inputs": {
          "type": "object",
          "additionalProperties": {
            "type": "string"
          },
          "description": "Named inputs, e.g. { rfp, capabilities } or { page, keyword, brand }."
        },
        "useSample": {
          "type": "boolean",
          "description": "Run on the recipe's built-in fictional sample."
        }
      },
      "required": [
        "recipeId"
      ],
      "additionalProperties": false
    },
    "annotations": {
      "title": "Run a Kova Flow recipe",
      "readOnlyHint": true,
      "destructiveHint": false,
      "idempotentHint": false,
      "openWorldHint": false
    }
  },
  {
    "name": "kova_run_advisory",
    "title": "Run a professional local-law advisory audit (14 packs)",
    "description": "Runs a deterministic local-law & financial-math audit with official statutory citations (IRS, CRA, ATO / ABR, IRAS, NTA, EUR-Lex, gesetze-im-internet.de, gov.uk, CMS/HHS, DOL, FTC, ADA.gov …) and returns findings with exact evidence and computed impact, computed metrics, missing-information flags, a 0–100 readiness score and the verified statutes. Packs: us-tax-schedule-c, jp-tax-invoice-reiwa8, eu-de-vat-xrechnung, us-medbill-dispute, crossborder-contract-counsel, global-employment-hr, privacy-dpa-hipaa-gdpr, ma-commercial-diligence, edu-grant-compliance, trade-cre-advisory, ca-tax-t2125-gst, au-tax-ato-bas-super, sg-tax-iras-gst, eu-nis2-dora-readiness. Pass `text` (the case, invoice, bill, contract or data-room summary) or `useSample: true` to run the pack's built-in fictional sample. Optional `jurisdiction` and `userRole`. Zero key needed, zero network, nothing is stored. Preparation, audit and correspondence assistance — not legal representation, licensed tax filing or medical advice.",
    "inputSchema": {
      "type": "object",
      "properties": {
        "packId": {
          "type": "string",
          "enum": [
            "us-tax-schedule-c",
            "jp-tax-invoice-reiwa8",
            "eu-de-vat-xrechnung",
            "us-medbill-dispute",
            "crossborder-contract-counsel",
            "global-employment-hr",
            "privacy-dpa-hipaa-gdpr",
            "ma-commercial-diligence",
            "edu-grant-compliance",
            "trade-cre-advisory",
            "ca-tax-t2125-gst",
            "au-tax-ato-bas-super",
            "sg-tax-iras-gst",
            "eu-nis2-dora-readiness"
          ],
          "description": "Advisory pack to run."
        },
        "text": {
          "type": "string",
          "maxLength": 200000,
          "description": "Case text / document text to audit."
        },
        "jurisdiction": {
          "type": "string",
          "maxLength": 20,
          "description": "US, CA, AU, SG, JP, EU, DE, UK or Global (defaults to the pack's primary jurisdiction)."
        },
        "userRole": {
          "type": "string",
          "maxLength": 120,
          "description": "Who you are in the case, e.g. 'freelancer', 'patient', 'buyer'."
        },
        "useSample": {
          "type": "boolean",
          "description": "Run the pack's built-in fictional sample case."
        }
      },
      "required": [
        "packId"
      ],
      "anyOf": [
        {
          "required": [
            "text"
          ]
        },
        {
          "required": [
            "useSample"
          ]
        }
      ],
      "additionalProperties": false
    },
    "annotations": {
      "title": "Run a professional local-law advisory audit (14 packs)",
      "readOnlyHint": true,
      "destructiveHint": false,
      "idempotentHint": true,
      "openWorldHint": false
    }
  },
  {
    "name": "kova_validate_en16931",
    "title": "Validate an EN 16931 e-invoice XML (UBL 2.1 / CII, XRechnung)",
    "description": "Validates an EN 16931 e-invoice in either syntax — OASIS UBL 2.1 (<Invoice>/<CreditNote>) or UN/CEFACT CII (<rsm:CrossIndustryInvoice>), as used by XRechnung, ZUGFeRD / Factur-X and Peppol BIS. Checks the mandatory business terms (BT-1, BT-2, BT-5, BT-27, BT-31, BT-44, BT-106, BT-109, BT-110, BT-112, BT-115; BT-10 / BT-24 as XRechnung warnings) and the arithmetic rules BR-CO-10 (Σ line nets = BT-106), BR-CO-11/12 (allowances / charges), BR-CO-13 (BT-109), BR-CO-14 (VAT total), BR-CO-15 (BT-112 = BT-109 + BT-110), BR-CO-16 (amount due) and BR-CO-17 (VAT breakdown = base × rate), each with expected / stated values and the variance (tolerance 0.02), plus the intra-EU B2B reverse-charge check (category AE / K at 0 %). Pass `xml` (the full document) or `useSample: true` for a fictional broken invoice. Deterministic, zero key, zero network; nothing is stored. Not a substitute for the official KoSIT validator's schema / Schematron run.",
    "inputSchema": {
      "type": "object",
      "properties": {
        "xml": {
          "type": "string",
          "maxLength": 1000000,
          "description": "The e-invoice XML (UBL 2.1 Invoice / CreditNote or CII CrossIndustryInvoice)."
        },
        "useSample": {
          "type": "boolean",
          "description": "Validate the built-in fictional broken sample (fails BR-CO-10, BR-CO-15 and the reverse-charge check)."
        }
      },
      "anyOf": [
        {
          "required": [
            "xml"
          ]
        },
        {
          "required": [
            "useSample"
          ]
        }
      ],
      "additionalProperties": false
    },
    "annotations": {
      "title": "Validate an EN 16931 e-invoice XML (UBL 2.1 / CII, XRechnung)",
      "readOnlyHint": true,
      "destructiveHint": false,
      "idempotentHint": true,
      "openWorldHint": false
    }
  }
];

async function forwardJsonRpc(msg) {
  const headers = {
    "Content-Type": "application/json",
    Accept: "application/json, text/event-stream",
    "User-Agent": `kovatools-mcp-server/${SERVER_INFO.version}`,
  };
  if (LICENSE_KEY) {
    headers["x-kova-pass"] = LICENSE_KEY;
    headers["x-kova-license"] = LICENSE_KEY;
  }

  const res = await fetch(MCP_URL, {
    method: "POST",
    headers,
    body: JSON.stringify(msg),
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });

  const text = await res.text();
  if (!res.ok) {
    const hint =
      res.status === 402 || res.status === 403
        ? " (Set KOVA_LICENSE_KEY for keyed recipe/batch runs — see https://kovatoolsstudio.com/pricing)"
        : "";
    throw new Error(`Upstream HTTP ${res.status}: ${text.slice(0, 260)}${hint}`);
  }

  const trimmed = text.trim();
  if (trimmed.startsWith("{")) {
    return JSON.parse(trimmed);
  }
  const dataLines = trimmed
    .split(/\r?\n/)
    .filter((l) => l.startsWith("data:"))
    .map((l) => l.slice(5).trim())
    .filter(Boolean);
  for (let i = dataLines.length - 1; i >= 0; i--) {
    try {
      return JSON.parse(dataLines[i]);
    } catch {
      /* continue */
    }
  }
  throw new Error(`Unexpected upstream MCP payload: ${trimmed.slice(0, 200)}`);
}

function send(msg) {
  process.stdout.write(JSON.stringify(msg) + "\n");
}

async function handleMessage(msg) {
  if (!msg || typeof msg !== "object" || !msg.method) return;
  const { id, method } = msg;
  if (method === "notifications/initialized" || id === undefined) return;

  try {
    if (method === "initialize") {
      return send({
        jsonrpc: "2.0",
        id,
        result: {
          protocolVersion: msg.params?.protocolVersion || "2024-11-05",
          capabilities: { tools: {} },
          serverInfo: SERVER_INFO,
        },
      });
    }
    if (method === "ping") {
      return send({ jsonrpc: "2.0", id, result: {} });
    }
    if (method === "tools/list") {
      if (!OFFLINE_MODE) {
        try {
          const upstream = await forwardJsonRpc(msg);
          if (upstream?.result?.tools?.length) {
            return send({ jsonrpc: "2.0", id, result: upstream.result });
          }
        } catch {
          /* Fall back cleanly to embedded V12.1.0 12-tool catalog */
        }
      }
      return send({ jsonrpc: "2.0", id, result: { tools: FALLBACK_TOOLS } });
    }
    if (method === "tools/call") {
      const upstream = await forwardJsonRpc(msg);
      if (upstream.error) {
        return send({ jsonrpc: "2.0", id, error: upstream.error });
      }
      return send({ jsonrpc: "2.0", id, result: upstream.result });
    }
    if (method === "resources/list") {
      return send({ jsonrpc: "2.0", id, result: { resources: [] } });
    }
    if (method === "prompts/list") {
      return send({ jsonrpc: "2.0", id, result: { prompts: [] } });
    }
    return send({
      jsonrpc: "2.0",
      id,
      error: { code: -32601, message: `Method not found: ${method}` },
    });
  } catch (err) {
    return send({
      jsonrpc: "2.0",
      id,
      result: {
        isError: true,
        content: [{ type: "text", text: err?.message || String(err) }],
      },
    });
  }
}

const rl = readline.createInterface({ input: process.stdin, crlfDelay: Infinity });
rl.on("line", (line) => {
  const trimmed = line.trim();
  if (!trimmed) return;
  try {
    void handleMessage(JSON.parse(trimmed));
  } catch {
    /* ignore malformed frames */
  }
});
