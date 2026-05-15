import { generateStructuredObject } from "@/lib/ai/provider";
import { addDays } from "@/lib/agents/date";
import {
  siteReportInputSchema,
  siteReportOutputSchema,
  type SiteReportInput,
  type SiteReportOutput,
} from "@/lib/validators/agents";

function splitSignals(text: string) {
  return text
    .split(/[\n.;]+/)
    .map((line) => line.trim())
    .filter((line) => line.length > 4);
}

function extractProgress(text: string) {
  const percentMatch = text.match(/(\d{1,3})\s?%|(\d{1,3})\spercent/i);
  const value = Number(percentMatch?.[1] ?? percentMatch?.[2] ?? 68);

  return Math.max(0, Math.min(100, value));
}

function mockSiteReport(input: SiteReportInput): SiteReportOutput {
  const combined = [
    input.rawNotes,
    input.laborUpdate,
    input.safetyNotes,
    input.materialUpdates,
    input.blockers,
  ].join("\n");
  const lines = splitSignals(combined);
  const completedWork = lines
    .filter((line) =>
      /(complete|installed|poured|fixed|closed|tested|reached|finished|progress)/i.test(
        line,
      ),
    )
    .slice(0, 5);
  const blockers = lines
    .filter((line) =>
      /(block|delay|missing|hold|wait|unavailable|shortage|access)/i.test(line),
    )
    .slice(0, 4);

  return {
    project: input.project,
    reportDate: input.date,
    dailySummary:
      completedWork[0] ??
      "Site teams advanced planned construction activities and logged constraints requiring PM follow-up.",
    progressPercent: extractProgress(combined),
    completedWork:
      completedWork.length > 0
        ? completedWork
        : [
            "Drywall framing progressed on active floors.",
            "MEP coordination checks were completed for priority areas.",
          ],
    blockers:
      blockers.length > 0
        ? blockers
        : ["No critical blocker was detected in the submitted notes."],
    risks: [
      {
        risk: blockers[0] ?? "Potential productivity loss from unresolved coordination items",
        impact: "Could affect next-day planned output and subcontractor sequencing.",
        mitigation:
          "Assign an owner, confirm recovery actions during morning coordination, and record close-out evidence.",
        severity: blockers.length > 0 ? "high" : "medium",
      },
    ],
    actionItems: [
      {
        task:
          blockers[0] ??
          "Validate tomorrow's workface readiness with supervisors and procurement.",
        owner: "Project Manager",
        dueDate: addDays(input.date, 1),
        priority: blockers.length > 0 ? "high" : "medium",
      },
      {
        task: "Attach photos and subcontractor manpower records to the daily report.",
        owner: "Site Engineer",
        dueDate: addDays(input.date, 1),
        priority: "medium",
      },
    ],
    clientReadyUpdate: `${input.project}: Works progressed to ${extractProgress(
      combined,
    )}% overall completion. The team is monitoring ${
      blockers[0] ?? "routine coordination items"
    } and will provide updated close-out evidence in the next report.`,
    internalPmSummary:
      "Review the blockers, validate subcontractor commitments, and confirm whether any delay notice or procurement escalation is required before client distribution.",
    confidence: 0.86,
  };
}

export async function runSiteReportAgent(rawInput: SiteReportInput) {
  const input = siteReportInputSchema.parse(rawInput);

  return generateStructuredObject({
    workflow: "site-report",
    schema: siteReportOutputSchema,
    system:
      "You are ConstructIQ AgentOps. Convert construction field notes into accurate, auditable daily reports. Return only validated structured data.",
    prompt: `Generate a structured daily report from this construction site packet:\n${JSON.stringify(
      input,
      null,
      2,
    )}`,
    mock: () => mockSiteReport(input),
  });
}
