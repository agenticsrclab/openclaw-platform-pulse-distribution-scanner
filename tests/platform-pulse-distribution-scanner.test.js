import test from "node:test";
import assert from "node:assert/strict";
import path from "node:path";
import { scanDistribution } from "../src/cli.js";

test("local artifact passes distribution scan", async () => {
  const report = await scanDistribution(path.resolve("examples/local-artifact"));
  assert.equal(report.ok, true);
  assert.equal(report.dimensions.discovery_health.status, "pass");
  assert.equal(report.dimensions.payment_boundary_health.status, "pass");
});

test("missing path fails discovery", async () => {
  const report = await scanDistribution(path.resolve("examples/missing"));
  assert.equal(report.ok, false);
  assert.equal(report.dimensions.discovery_health.status, "fail");
});
