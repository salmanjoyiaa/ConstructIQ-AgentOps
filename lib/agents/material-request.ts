import { generateStructuredObject } from "@/lib/ai/provider";
import { inferRequiredDate } from "@/lib/agents/date";
import {
  materialRequestInputSchema,
  materialRequestOutputSchema,
  type MaterialRequestInput,
  type MaterialRequestOutput,
} from "@/lib/validators/agents";

const unitPattern =
  "(bags|bag|pcs|pieces|piece|sqm|m2|m3|meters|meter|m|kg|tons|ton|liters|litres|l|rolls|roll|boxes|box)";

function inferUrgency(text: string): MaterialRequestOutput["urgency"] {
  const lower = text.toLowerCase();

  if (/(critical|immediately|asap|emergency|stop work)/.test(lower)) {
    return "critical";
  }

  if (/(urgent|today|tomorrow|blocked|hold)/.test(lower)) {
    return "urgent";
  }

  if (/(soon|this week|by monday|by tuesday|by wednesday|by thursday|by friday)/.test(lower)) {
    return "soon";
  }

  return "routine";
}

function mockMaterialRequest(input: MaterialRequestInput): MaterialRequestOutput {
  const matches = Array.from(
    input.request.matchAll(
      new RegExp(`(\\d+(?:\\.\\d+)?)\\s*${unitPattern}\\s+(?:of\\s+)?([^,.;\\n]+)`, "gi"),
    ),
  );

  const items =
    matches.length > 0
      ? matches.slice(0, 8).map((match) => ({
          name: match[3].trim().replace(/\s+(urgent|asap|by.+)$/i, ""),
          quantity: Number(match[1]),
          unit: match[2].toLowerCase(),
          specification: "Verify against approved submittal and latest BOQ revision.",
        }))
      : [
          {
            name: "General construction material",
            quantity: 1,
            unit: "lot",
            specification:
              "AI could not extract item quantities confidently; procurement should confirm.",
          },
        ];

  const projectMatch = input.request.match(/project\s+([A-Za-z0-9 -]+)/i);

  return {
    project: projectMatch?.[1]?.trim() ?? input.defaultProject,
    requiredDate: inferRequiredDate(input.request),
    urgency: inferUrgency(input.request),
    items,
    procurementNotes: [
      "Check approved vendor list and submittal compliance before issuing the PO.",
      "Confirm site storage availability and delivery access window.",
    ],
    approvalRequired: inferUrgency(input.request) !== "routine" || items.length > 2,
    confidence: matches.length > 0 ? 0.88 : 0.61,
  };
}

export async function runMaterialRequestAgent(rawInput: MaterialRequestInput) {
  const input = materialRequestInputSchema.parse(rawInput);

  return generateStructuredObject({
    workflow: "material-request",
    schema: materialRequestOutputSchema,
    system:
      "You parse natural language material requests into procurement-ready construction data. Return only structured validated data.",
    prompt: `Parse this material request into structured procurement fields:\n${JSON.stringify(
      input,
      null,
      2,
    )}`,
    mock: () => mockMaterialRequest(input),
  });
}
