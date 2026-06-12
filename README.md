# OpenClaw Platform Pulse Distribution Scanner

## Status

Local release candidate implemented and E2E tested.

The package has not been published from this local workspace yet. Use the local
source commands below until the public package exists.

Public repo target:

```text
agenticsrclab/openclaw-platform-pulse-distribution-scanner
```

Package/plugin target:

```text
@agenticsrclab/openclaw-platform-pulse-distribution-scanner
platform-pulse-distribution-scanner
```

## Purpose

Scan public agent distribution surfaces and separate discovery health from
buyer, revenue, settlement, delivery, and quality proof.

## Value Proposition

Agent marketplaces often blur very different facts: a package can be listed,
installable, paid, settled, delivered, or quality-reviewed. These are separate
states.

The scanner gives builders and reviewers a neutral report that separates
discovery health from buyer/revenue/settlement/quality proof.

## Scan Targets

- GitHub repo availability.
- OpenClaw manifest and package metadata.
- ClawHub skill/package inspect output where available.
- MCP registry/package metadata.
- x402 catalog/listing/sample/challenge URLs.
- public docs and health endpoints.

## Quickstart

Run the built-in local artifact fixture:

```bash
node ./bin/platform-pulse-distribution-scanner.js scan ./examples/local-artifact --json
```

The report includes:

```text
distribution_health
listing_integrity
payment_boundary_health
attribution_health
proof_gap
```

Expected output:

```text
platform-pulse-distribution-report.json
platform-pulse-distribution-report.md
```

## Install

From local source:

```bash
cd /Users/dtle/phoenix/non-profit-opensource/openclaw-platform-pulse-distribution-scanner
npm test
node ./bin/platform-pulse-distribution-scanner.js scan ./examples/local-artifact --json
```

After npm publication:

```bash
npm install -g @agenticsrclab/openclaw-platform-pulse-distribution-scanner
platform-pulse-distribution-scanner scan ./artifact-or-url --json
```

## Current CLI

```bash
platform-pulse-distribution-scanner scan <path-or-url> [--json] [--out <reports-dir>]
```

The release-candidate CLI scans local artifact repos and basic public URLs. It reports
`discovery_health`, `listing_integrity`, `payment_boundary_health`,
`attribution_health`, and `proof_gap`.

## Non-Goals

- It does not claim revenue from listing presence.
- It does not verify payment settlement without a ledger input.
- It does not call paid endpoints with buyer funds.
