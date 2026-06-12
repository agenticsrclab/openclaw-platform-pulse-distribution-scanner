# OpenClaw Platform Pulse Distribution Scanner

## Status

Planned P1 repo. This directory currently contains the public project boundary,
governance files, and product definition. The CLI is not implemented yet.

Do not install this as a released tool until `package.json`, `bin/`, `src/`, and
tests are added.

Proposed public repo:

```text
agenticsrclab/openclaw-platform-pulse-distribution-scanner
```

Proposed package/plugin:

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

This future scanner will give builders and reviewers a neutral report that
separates discovery health from buyer/revenue/settlement/quality proof.

## Scan Targets

- GitHub repo availability.
- OpenClaw manifest and package metadata.
- ClawHub skill/package inspect output where available.
- MCP registry/package metadata.
- x402 catalog/listing/sample/challenge URLs.
- public docs and health endpoints.

## First Milestone

Build a scanner that produces:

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

## Planned Install

After implementation and package publication:

```bash
npm install -g @agenticsrclab/openclaw-platform-pulse-distribution-scanner
platform-pulse-distribution-scanner scan ./artifact-or-url --json
```

## Non-Goals

- It does not claim revenue from listing presence.
- It does not verify payment settlement without a ledger input.
- It does not call paid endpoints with buyer funds.
