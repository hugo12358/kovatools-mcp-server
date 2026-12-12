import test from "node:test";
import assert from "node:assert/strict";
import { spawn } from "node:child_process";

function runStdio(messages, env = {}) {
  return new Promise((resolve, reject) => {
    const child = spawn(process.execPath, ["./index.mjs"], {
      env: { ...process.env, ...env },
      stdio: ["pipe", "pipe", "pipe"],
    });
    const out = [];
    let buf = "";
    const timer = setTimeout(() => {
      child.kill();
      resolve(out);
    }, 10_000);
    timer.unref();
    child.stdout.on("data", (chunk) => {
      buf += chunk.toString("utf8");
      const lines = buf.split("\n");
      buf = lines.pop() || "";
      for (const l of lines) {
        if (l.trim()) out.push(JSON.parse(l));
      }
      if (out.length >= messages.length) {
        clearTimeout(timer);
        child.kill();
        resolve(out);
      }
    });
    child.on("error", reject);
    for (const m of messages) {
      child.stdin.write(JSON.stringify(m) + "\n");
    }
  });
}

test("initialize, ping, and offline 12-tool introspection", async () => {
  const res = await runStdio(
    [
      { jsonrpc: "2.0", id: 1, method: "initialize", params: { protocolVersion: "2024-11-05" } },
      { jsonrpc: "2.0", id: 2, method: "ping" },
      { jsonrpc: "2.0", id: 3, method: "tools/list", params: {} },
    ],
    { KOVA_OFFLINE_INTROSPECT: "1" }
  );
  assert.equal(res.length, 3);
  assert.equal(res[0].result.serverInfo.version, "12.1.0");
  assert.deepEqual(res[1].result, {});
  const names = res[2].result.tools.map((t) => t.name);
  assert.equal(names.length, 12);
  assert.ok(names.includes("kova_validate_en16931"));
  assert.ok(names.includes("kova_run_advisory"));
  assert.ok(names.includes("kova_audit_invoice"));
});
