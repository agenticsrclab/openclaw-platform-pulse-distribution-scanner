import { markdownReport, scanDistribution } from "./cli.js";

export async function platform_pulse_scan_distribution({ target = "." } = {}) {
  return scanDistribution(target);
}

export async function platform_pulse_markdown_report({ target = "." } = {}) {
  const report = await scanDistribution(target);
  return {
    ok: report.ok,
    markdown: markdownReport(report)
  };
}
