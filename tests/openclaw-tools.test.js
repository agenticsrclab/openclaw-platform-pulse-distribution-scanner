import test from "node:test";
import assert from "node:assert/strict";
import path from "node:path";
import { platform_pulse_markdown_report, platform_pulse_scan_distribution } from "../src/openclaw-tools.js";

test("OpenClaw adapter scans local artifact", async () => {
  const report = await platform_pulse_scan_distribution({ target: path.resolve("examples/local-artifact") });
  assert.equal(report.ok, true);
});

test("OpenClaw adapter returns markdown", async () => {
  const result = await platform_pulse_markdown_report({ target: path.resolve("examples/local-artifact") });
  assert.equal(result.ok, true);
  assert.match(result.markdown, /Platform Pulse Distribution Report/);
});
