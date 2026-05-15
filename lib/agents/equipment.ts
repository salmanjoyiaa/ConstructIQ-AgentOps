import { generateStructuredObject } from "@/lib/ai/provider";
import { demoEquipment } from "@/lib/data/demo";
import {
  equipmentAllocationInputSchema,
  equipmentAllocationOutputSchema,
  type EquipmentAllocationInput,
  type EquipmentAllocationOutput,
  type EquipmentItem,
} from "@/lib/validators/agents";

function scoreEquipment(item: EquipmentItem, request: string) {
  const lower = request.toLowerCase();
  let score = item.status === "available" ? 40 : item.status === "reserved" ? 18 : -30;

  if (lower.includes("lift") && item.category.toLowerCase() === "access") {
    score += 35;
  }

  if (/(telehandler|fork|lifting|pallet)/.test(lower) && item.category === "Lifting") {
    score += 35;
  }

  if (/(power|generator|temporary electricity)/.test(lower) && item.category === "Power") {
    score += 35;
  }

  score += Math.max(0, 25 - item.utilizationPercent / 4);

  return score;
}

function mockEquipmentAllocation(
  input: EquipmentAllocationInput,
): EquipmentAllocationOutput {
  const inventory = input.equipment.length > 0 ? input.equipment : demoEquipment;
  const ranked = [...inventory].sort(
    (left, right) => scoreEquipment(right, input.request) - scoreEquipment(left, input.request),
  );
  const recommendation = ranked[0];
  const hours = Number(input.request.match(/(\d+)\s*(hours|hrs|days|day)/i)?.[1] ?? 8);
  const multiplier = /day/i.test(input.request) ? 8 : 1;
  const estimatedCost = Math.round(recommendation.hourlyRate * hours * multiplier);

  return {
    recommendedEquipmentId: recommendation.id,
    recommendation: `${recommendation.name} is the best current fit for ${input.project}; it is ${recommendation.status} at ${recommendation.location} with ${recommendation.utilizationPercent}% utilization.`,
    utilizationImpact: Math.min(100, recommendation.utilizationPercent + 12),
    maintenanceRisk:
      recommendation.status === "maintenance"
        ? "critical"
        : recommendation.utilizationPercent > 80
          ? "high"
          : "medium",
    estimatedCost,
    alternatives: ranked.slice(1, 3).map((item) => item.name),
    operationalNotes: [
      "Confirm operator availability and site access before release.",
      "Check maintenance date before dispatch and update rental utilization after completion.",
    ],
    confidence: recommendation.status === "available" ? 0.87 : 0.71,
  };
}

export async function runEquipmentAllocationAgent(
  rawInput: EquipmentAllocationInput,
) {
  const input = equipmentAllocationInputSchema.parse(rawInput);

  return generateStructuredObject({
    workflow: "equipment-allocation",
    schema: equipmentAllocationOutputSchema,
    system:
      "You recommend equipment allocation for construction projects using inventory, utilization, maintenance, cost, and request constraints.",
    prompt: `Recommend equipment allocation for this request:\n${JSON.stringify(
      input,
      null,
      2,
    )}`,
    mock: () => mockEquipmentAllocation(input),
  });
}
