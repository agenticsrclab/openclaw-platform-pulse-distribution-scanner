# ADR-0001: Project Boundary

Date: 2026-06-12

Status: Proposed

## Context

Agent marketplaces and plugin surfaces can show that an artifact is discoverable,
but discovery does not prove buyer demand, settlement, delivery, quality, or
outcomes. TradeOS needed this separation for Platform Pulse reporting, and the
pattern is useful across verticals.

## Decision

Build `openclaw-platform-pulse-distribution-scanner` as a free CLI and OpenClaw
tool plugin that scans public distribution surfaces and reports separate health
dimensions.

The project reports distribution posture. It does not claim revenue, prove buyer
activity, settle payments, or certify quality.

## Public Interfaces

- CLI scanner for repo URLs, package metadata, listing URLs, and x402 catalogs
- Report dimensions: `discovery_health`, `listing_integrity`,
  `payment_boundary_health`, `attribution_health`, and `proof_gap`

## Boundaries

Allowed:

- public URL checks;
- local manifest checks;
- no-spend x402 metadata and sample checks;
- evidence-gap reporting.

Not allowed:

- paid endpoint execution;
- buyer or revenue claims without external evidence;
- hidden telemetry;
- private marketplace scraping;
- quality certification.

## Consequences

The scanner creates a shared vocabulary for public distribution health without
turning listing presence into unsupported commercial proof.
