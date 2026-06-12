import fs from "node:fs";
import path from "node:path";
import process from "node:process";

export async function main(argv) {
  const [command, target, ...rest] = argv;
  if (!command || command === "help" || command === "--help" || command === "-h") {
    printHelp();
    return;
  }
  if (command !== "scan") throw new Error(`Unknown command: ${command}`);
  const options = parseOptions(rest);
  const report = await scanDistribution(target || ".", options);
  if (options.out) writeReports(report, path.resolve(options.out));
  console.log(options.json ? JSON.stringify(report, null, 2) : markdownReport(report));
  if (!report.ok) process.exitCode = 1;
}

export function parseOptions(args) {
  const options = {};
  for (let index = 0; index < args.length; index += 1) {
    const arg = args[index];
    if (arg === "--json") {
      options.json = true;
      continue;
    }
    if (arg === "--out") {
      const value = args[index + 1];
      if (!value) throw new Error("Missing value for --out");
      options.out = value;
      index += 1;
      continue;
    }
    throw new Error(`Unknown option: ${arg}`);
  }
  return options;
}

export async function scanDistribution(target) {
  const findings = [];
  const isRemote = isUrl(target);
  const rootDir = isRemote ? null : path.resolve(target);
  const observed = isRemote ? await observeRemote(target, findings) : observeLocal(rootDir, findings);

  const dimensions = {
    discovery_health: scoreDiscovery(observed, findings),
    listing_integrity: scoreListing(observed, findings),
    payment_boundary_health: scorePaymentBoundary(observed, findings),
    attribution_health: scoreAttribution(observed, findings),
    proof_gap: scoreProofGap(observed, findings)
  };

  const errors = findings.filter((finding) => finding.severity === "error").length;
  const warnings = findings.filter((finding) => finding.severity === "warning").length;
  return {
    schema_version: "platform-pulse-distribution.report.v1",
    ok: errors === 0,
    target,
    mode: isRemote ? "remote" : "local",
    dimensions,
    observed,
    summary: { errors, warnings },
    findings
  };
}

function observeLocal(rootDir, findings) {
  if (!fs.existsSync(rootDir)) {
    findings.push(error("path.missing", `Path does not exist: ${rootDir}`));
    return {};
  }
  const readJson = (relativePath) => {
    const fullPath = path.join(rootDir, relativePath);
    if (!fs.existsSync(fullPath)) return null;
    try {
      return JSON.parse(fs.readFileSync(fullPath, "utf8"));
    } catch {
      findings.push(warning("json.invalid", `Invalid JSON: ${relativePath}`));
      return null;
    }
  };
  return {
    root_exists: true,
    readme: fs.existsSync(path.join(rootDir, "README.md")),
    package_json: readJson("package.json"),
    agent_artifact: readJson("agent-artifact.json"),
    openclaw_manifest: readJson("openclaw.plugin.json"),
    skill_md: fs.existsSync(path.join(rootDir, "SKILL.md")),
    mcp_manifest: readJson("mcp.json"),
    x402_manifest: readJson("x402/.well-known/x402.json") || readJson(".well-known/x402.json"),
    x402_listing: readJson("x402/listing.json") || readJson("listing.json"),
    x402_sample: readJson("x402/sample.json") || readJson("sample.json"),
    x402_challenge: readJson("x402/challenge.json") || readJson("challenge.json"),
    marketplace_listing: readJson("listings/agentic-market.json")
  };
}

async function observeRemote(target, findings) {
  const observed = { url: target };
  try {
    const response = await fetch(target, { method: "GET", headers: { "User-Agent": "platform-pulse-distribution-scanner/no-spend" } });
    observed.status = response.status;
    observed.content_type = response.headers.get("content-type");
    observed.available = response.ok;
  } catch (err) {
    findings.push(error("remote.fetch_failed", `Remote fetch failed: ${err.message}`));
    observed.available = false;
  }
  return observed;
}

function scoreDiscovery(observed, findings) {
  if (observed.root_exists || observed.available) return pass("Artifact surface is reachable.");
  findings.push(error("discovery.unreachable", "Artifact surface is not reachable."));
  return fail("Artifact surface is not reachable.");
}

function scoreListing(observed, findings) {
  const hasListing = Boolean(observed.x402_listing || observed.marketplace_listing || observed.openclaw_manifest || observed.skill_md || observed.mcp_manifest);
  if (hasListing) return pass("Public listing or manifest exists.");
  findings.push(warning("listing.missing", "No public listing or manifest detected."));
  return warn("No public listing or manifest detected.");
}

function scorePaymentBoundary(observed, findings) {
  const boundary = observed.x402_manifest?.boundary || observed.agent_artifact?.boundaries || {};
  if (observed.x402_manifest && boundary.sample_requires_payment !== false) {
    findings.push(error("payment.sample_boundary", "x402 sample must be no-spend."));
    return fail("x402 sample boundary is unsafe.");
  }
  if (observed.x402_manifest && boundary.listing_requires_payment !== false) {
    findings.push(error("payment.listing_boundary", "x402 listing must be no-spend."));
    return fail("x402 listing boundary is unsafe.");
  }
  if (boundary.paid_execution_requires_explicit_authorization === true || boundary.paidExecutionRequiresExplicitAuthorization === true) {
    return pass("Paid execution authorization boundary is explicit.");
  }
  findings.push(warning("payment.boundary_unknown", "Paid execution authorization boundary is not explicit."));
  return warn("Paid execution authorization boundary is not explicit.");
}

function scoreAttribution(observed, findings) {
  const artifact = observed.agent_artifact || {};
  const listing = observed.x402_listing || observed.marketplace_listing || {};
  const hasAttribution = Boolean(artifact.public_repo || artifact.owner || listing.repository || listing.marketplace || listing.service_id);
  if (hasAttribution) return pass("Attribution metadata is present.");
  findings.push(warning("attribution.missing", "Attribution metadata is missing."));
  return warn("Attribution metadata is missing.");
}

function scoreProofGap(observed, findings) {
  const listing = JSON.stringify(observed.x402_listing || observed.marketplace_listing || {});
  const riskyClaims = /\b(revenue|buyers|settled|settlement|verified|trusted|quality-proven)\b/i.test(listing);
  const boundary = /not proof|claim_boundary|claimBoundary/i.test(listing);
  if (riskyClaims && !boundary) {
    findings.push(warning("proof_gap.unsupported_claim", "Listing contains proof-sensitive claims without boundary language."));
    return warn("Listing contains proof-sensitive claims without boundary language.");
  }
  return pass("No unsupported proof-sensitive claims detected.");
}

function pass(message) {
  return { status: "pass", message };
}

function warn(message) {
  return { status: "warn", message };
}

function fail(message) {
  return { status: "fail", message };
}

function error(code, message) {
  return { severity: "error", code, message };
}

function warning(code, message) {
  return { severity: "warning", code, message };
}

function writeReports(report, outDir) {
  fs.mkdirSync(outDir, { recursive: true });
  fs.writeFileSync(path.join(outDir, "platform-pulse-distribution-report.json"), JSON.stringify(report, null, 2) + "\n");
  fs.writeFileSync(path.join(outDir, "platform-pulse-distribution-report.md"), markdownReport(report));
}

export function markdownReport(report) {
  const lines = [
    "# Platform Pulse Distribution Report",
    "",
    `Target: ${report.target}`,
    `Mode: ${report.mode}`,
    `Status: ${report.ok ? "ok" : "failed"}`,
    "",
    "## Dimensions",
    ""
  ];
  for (const [name, dimension] of Object.entries(report.dimensions)) {
    lines.push(`- ${name}: ${dimension.status} - ${dimension.message}`);
  }
  lines.push("", "## Findings", "");
  if (report.findings.length === 0) lines.push("No findings.");
  for (const finding of report.findings) lines.push(`- ${finding.severity.toUpperCase()} ${finding.code}: ${finding.message}`);
  return `${lines.join("\n")}\n`;
}

function isUrl(value) {
  try {
    const url = new URL(value);
    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
}

function printHelp() {
  console.log(`Usage:
  platform-pulse-distribution-scanner scan <path-or-url> [--json] [--out <reports-dir>]
`);
}
