# OpenClaw Platform Pulse Distribution Scanner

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

## Non-Goals

- It does not claim revenue from listing presence.
- It does not verify payment settlement without a ledger input.
- It does not call paid endpoints with buyer funds.
