import { runClientUpdateAgent } from "@/lib/agents/client-update";
import { runEquipmentAllocationAgent } from "@/lib/agents/equipment";
import { runMaterialRequestAgent } from "@/lib/agents/material-request";
import { runQAQCIssueAgent } from "@/lib/agents/qaqc-issue";
import { runRagSearchAgent } from "@/lib/agents/rag";
import { runRealtimeChatAgent } from "@/lib/agents/realtime-chat";
import { runSiteReportAgent } from "@/lib/agents/site-report";
import type { AgentWorkflow } from "@/lib/validators/agents";

export async function runAgentWorkflow(workflow: AgentWorkflow, payload: unknown) {
  switch (workflow) {
    case "site-report":
      return runSiteReportAgent(payload as Parameters<typeof runSiteReportAgent>[0]);
    case "material-request":
      return runMaterialRequestAgent(
        payload as Parameters<typeof runMaterialRequestAgent>[0],
      );
    case "qaqc-issue":
      return runQAQCIssueAgent(payload as Parameters<typeof runQAQCIssueAgent>[0]);
    case "equipment-allocation":
      return runEquipmentAllocationAgent(
        payload as Parameters<typeof runEquipmentAllocationAgent>[0],
      );
    case "client-update":
      return runClientUpdateAgent(payload as Parameters<typeof runClientUpdateAgent>[0]);
    case "rag-search":
      return runRagSearchAgent(payload as Parameters<typeof runRagSearchAgent>[0]);
    case "realtime-chat":
      return runRealtimeChatAgent(payload as Parameters<typeof runRealtimeChatAgent>[0]);
    default:
      throw new Error(`Unsupported workflow: ${workflow satisfies never}`);
  }
}

export {
  runClientUpdateAgent,
  runEquipmentAllocationAgent,
  runMaterialRequestAgent,
  runQAQCIssueAgent,
  runRagSearchAgent,
  runRealtimeChatAgent,
  runSiteReportAgent,
};
