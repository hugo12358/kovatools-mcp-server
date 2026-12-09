#!/usr/bin/env node
/**
 * KovaTools Studio MCP Server (Zero-Dependency Stdio JSON-RPC 2.0)
 * Connects Claude Desktop, Cursor, Windsurf, and any MCP client to KovaTools Studio's
 * zero-retention deterministic document, translation, contract, study, and SQL APIs.
 *
 * Docs & free Early Access Pro keys (code EARLYFREE): https://kovatoolsstudio.com/rewards
 * REST API playground: https://kovatoolsstudio.com/developers
 */

import readline from "readline";

const BASE_URL = (process.env.KOVA_BASE_URL || "https://kovatoolsstudio.com").replace(/\/+$/, "");
const LICENSE_KEY = process.env.KOVA_LICENSE_KEY || "";
const DEFAULT_TIER = process.env.KOVA_TIER || (LICENSE_KEY ? "pro" : "free");

const SERVER_INFO = {
  name: "kovatools-mcp-server",
  version: "1.0.0",
};

const TOOLS = [
  {
    name: "audit_invoice",
    description:
      "Extract line items from invoice or bank statement text and mathematically recompute subtotal, discounts, and VAT in deterministic code (catches hidden overcharges; returns JSON audit, CSV, and dispute email draft).",
    inputSchema: {
      type: "object",
      properties: {
        rawText: { type: "string", description: "Plain text of the invoice or bank statement." },
        localeHint: { type: "string", enum: ["AUTO", "EU", "US", "JP"], default: "AUTO" },
        emailLang: { type: "string", enum: ["en", "de", "ja"], default: "en" },
      },
      required: ["rawText"],
    },
  },
  {
    name: "translate_structured_file",
    description:
      "Translate SRT/VTT subtitles or i18n JSON/YAML/PO files while locking every millisecond timecode, JSON key, and placeholder in deterministic code before inference.",
    inputSchema: {
      type: "object",
      properties: {
        mode: { type: "string", enum: ["srt", "i18n_json", "i18n_yaml", "po"], description: "Structured file format." },
        content: { type: "string", description: "UTF-8 file content to translate." },
        targetLang: { type: "string", description: 'Target language name, e.g. "German", "Japanese", "Spanish".' },
        tone: { type: "string", description: 'Optional register, e.g. "formal", "casual", "documentary".' },
      },
      required: ["mode", "content", "targetLang"],
    },
  },
  {
    name: "review_contract",
    description:
      "Role-aware red-flag review of NDAs, freelance agreements, leases, or SaaS contracts with verified quotes, risk score (0-100), and fallback redline clauses. Zero data retention.",
    inputSchema: {
      type: "object",
      properties: {
        text: { type: "string", description: "Contract text to review." },
        mode: { type: "string", enum: ["audit", "compare"], default: "audit" },
        textB: { type: "string", description: "Optional V2 contract text when mode='compare'." },
        type: { type: "string", description: 'Contract type, e.g. "nda", "freelance", "saas", "lease".' },
        role: { type: "string", description: 'Your side, e.g. "recipient", "contractor", "customer", "tenant".' },
      },
      required: ["text"],
    },
  },
  {
    name: "convert_sql_dialect",
    description:
      "Convert SQL queries or DDL across dialects (Oracle, MySQL, MSSQL, PostgreSQL, Snowflake, BigQuery) with deterministic warnings for dialect pitfalls.",
    inputSchema: {
      type: "object",
      properties: {
        input: { type: "string", description: "SQL statement or DDL to convert." },
        source: { type: "string", description: 'Source SQL dialect, e.g. "oracle", "mysql", "mssql".' },
        target: { type: "string", description: 'Target SQL dialect, e.g. "postgresql", "snowflake", "bigquery".' },
      },
      required: ["input", "source", "target"],
    },
  },
  {
    name: "generate_anki_cards",
    description:
      "Convert study notes or paper excerpts into Basic & Cloze Anki flashcards (TSV), quiz questions, and a Mermaid mind map.",
    inputSchema: {
      type: "object",
      properties: {
        text: { type: "string", description: "Source notes or excerpt (up to 500 KB)." },
        deckName: { type: "string", description: 'Anki deck name, e.g. "Medicine::Cardiology".' },
        outputLang: { type: "string", description: 'Output language, e.g. "English", "Japanese", "German".' },
      },
      required: ["text"],
    },
  },
];

async function callKova(endpoint, payload) {
  const headers = {
    "Content-Type": "application/json",
    "User-Agent": "kovatools-mcp-server/1.0.0",
  };
  if (LICENSE_KEY) {
    headers["x-kova-license"] = LICENSE_KEY;
  }
  const body = { ...payload, tier: DEFAULT_TIER };
  const res = await fetch(`${BASE_URL}${endpoint}`, {
    method: "POST",
    headers,
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(300_000),
  });
  const text = await res.text();
  let parsed;
  try {
    parsed = JSON.parse(text);
  } catch {
    parsed = { raw: text };
  }
  if (!res.ok) {
    const hint =
      res.status === 403 || res.status === 402
        ? " Set KOVA_LICENSE_KEY env var (claim 30 free Early Access Pro credits + code EARLYFREE at https://kovatoolsstudio.com/rewards)."
        : "";
    throw new Error(`HTTP ${res.status}: ${parsed.error || text.slice(0, 240)}${hint}`);
  }
  return parsed;
}

async function handleToolCall(name, args = {}) {
  switch (name) {
    case "audit_invoice":
      return await callKova("/api/audit-invoice", {
        rawText: args.rawText,
        localeHint: args.localeHint || "AUTO",
        emailLang: args.emailLang || "en",
      });
    case "translate_structured_file":
      return await callKova("/api/translate-srt", {
        mode: args.mode,
        content: args.content,
        targetLang: args.targetLang,
        ...(args.tone ? { tone: args.tone } : {}),
      });
    case "review_contract":
      return await callKova("/api/audit-contract", {
        mode: args.mode || "audit",
        text: args.text,
        ...(args.textB ? { textB: args.textB } : {}),
        ...(args.type ? { type: args.type } : {}),
        ...(args.role ? { role: args.role } : {}),
      });
    case "convert_sql_dialect":
      return await callKova("/api/dev-tools", {
        tool: "sql_convert",
        input: args.input,
        source: args.source,
        target: args.target,
      });
    case "generate_anki_cards":
      return await callKova("/api/study-tools", {
        action: "cards",
        text: args.text,
        ...(args.deckName ? { deckName: args.deckName } : {}),
        ...(args.outputLang ? { outputLang: args.outputLang } : {}),
      });
    default:
      throw new Error(`Unknown tool: ${name}`);
  }
}

function send(msg) {
  process.stdout.write(JSON.stringify(msg) + "\n");
}

async function handleMessage(msg) {
  const { id, method, params } = msg || {};
  if (!method) return;
  // Notifications without id do not receive a response.
  if (method === "notifications/initialized" || id === undefined) return;

  try {
    if (method === "initialize") {
      return send({
        jsonrpc: "2.0",
        id,
        result: {
          protocolVersion: "2024-11-05",
          capabilities: { tools: {} },
          serverInfo: SERVER_INFO,
        },
      });
    }
    if (method === "ping") {
      return send({ jsonrpc: "2.0", id, result: {} });
    }
    if (method === "tools/list") {
      return send({ jsonrpc: "2.0", id, result: { tools: TOOLS } });
    }
    if (method === "tools/call") {
      const data = await handleToolCall(params?.name, params?.arguments || {});
      // Strip giant base64 fields for compact LLM context if present
      const compact = { ...data };
      if (typeof compact.xlsxBase64 === "string" && compact.xlsxBase64.length > 400) {
        compact.xlsxBase64 = `[base64 xlsx omitted: ${compact.xlsxBase64.length} chars; use REST API directly to download binary]`;
      }
      return send({
        jsonrpc: "2.0",
        id,
        result: {
          content: [{ type: "text", text: JSON.stringify(compact, null, 2) }],
        },
      });
    }
    send({
      jsonrpc: "2.0",
      id,
      error: { code: -32601, message: `Method not found: ${method}` },
    });
  } catch (err) {
    send({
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
    handleMessage(JSON.parse(trimmed));
  } catch {
    // Ignore malformed lines
  }
});
