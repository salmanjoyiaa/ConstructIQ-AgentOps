import { generateStructuredObject } from "@/lib/ai/provider";
import {
  qaqcIssueInputSchema,
  qaqcIssueOutputSchema,
  type QAQCIssueInput,
  type QAQCIssueOutput,
} from "@/lib/validators/agents";

function inferCategory(text: string): QAQCIssueOutput["category"] {
  const lower = text.toLowerCase();

  if (/(rebar|concrete|honeycomb|crack|beam|slab|column)/.test(lower)) {
    return "structural";
  }

  if (/(cable|tray|duct|pipe|ahu|mep|electrical|plumbing|firestop)/.test(lower)) {
    return "mep";
  }

  if (/(paint|tile|ceiling|gypsum|door|floor|finish)/.test(lower)) {
    return "finishes";
  }

  if (/(ppe|edge|fall|permit|unsafe|barricade|scaffold)/.test(lower)) {
    return "safety";
  }

  if (/(submittal|drawing|as-built|document|approval)/.test(lower)) {
    return "documentation";
  }

  if (/(material|brand|delivery|storage)/.test(lower)) {
    return "material";
  }

  return "workmanship";
}

function inferSeverity(text: string): QAQCIssueOutput["severity"] {
  const lower = text.toLowerCase();

  if (/(life safety|fire|structural|collapse|energized|critical)/.test(lower)) {
    return "critical";
  }

  if (/(major|water leak|missing|non-compliant|failed|unsafe|high)/.test(lower)) {
    return "high";
  }

  if (/(minor|cosmetic|low)/.test(lower)) {
    return "low";
  }

  return "medium";
}

function inferLocation(text: string) {
  const match = text.match(/\b(?:at|in|near|location:)\s+([A-Za-z0-9 /#-]{3,60})/i);

  return match?.[1]?.trim() ?? "Location to be confirmed during inspection";
}

function mockQAQC(input: QAQCIssueInput): QAQCIssueOutput {
  const combined = `${input.description}\n${input.imageContext}`;
  const category = inferCategory(combined);
  const severity = inferSeverity(combined);

  return {
    title:
      combined.split(/[.;\n]/)[0]?.slice(0, 86) ??
      "QA/QC issue detected from field input",
    category,
    severity,
    location: inferLocation(combined),
    correctiveAction:
      category === "structural"
        ? "Stop cover-up, notify QA/QC, submit repair method statement, and reinspect before continuation."
        : "Assign responsible subcontractor, correct the nonconformance, and upload before/after evidence for QA close-out.",
    assignedPerson:
      severity === "critical" || severity === "high"
        ? "QA/QC Engineer"
        : "Area Supervisor",
    dueDate: severity === "critical" ? "2026-05-16" : "2026-05-18",
    evidenceRequired: [
      "Marked-up location photo",
      "Corrective action photo after close-out",
      "Inspector sign-off record",
    ],
    clientVisible: severity === "critical" || category === "structural",
    confidence: 0.84,
  };
}

export async function runQAQCIssueAgent(rawInput: QAQCIssueInput) {
  const input = qaqcIssueInputSchema.parse(rawInput);

  return generateStructuredObject({
    workflow: "qaqc-issue",
    schema: qaqcIssueOutputSchema,
    system:
      "You create construction QA/QC issues from field descriptions and optional image context. Be precise, practical, and auditable.",
    prompt: `Create a QA/QC issue for this field evidence:\n${JSON.stringify(
      input,
      null,
      2,
    )}`,
    mock: () => mockQAQC(input),
  });
}
