"use server";

import { revalidatePath } from "next/cache";

import { runAgentWorkflow } from "@/lib/agents";
import {
  agentWorkflowSchema,
  approvalMutationSchema,
  workflowInputSchemas,
  type AgentWorkflow,
} from "@/lib/validators/agents";

export async function executeAgentAction(workflowName: string, payload: unknown) {
  const workflow = agentWorkflowSchema.parse(workflowName);
  const input = workflowInputSchemas[workflow as AgentWorkflow].parse(payload);

  return runAgentWorkflow(workflow, input);
}

export async function mutateApprovalAction(payload: unknown) {
  const mutation = approvalMutationSchema.parse(payload);

  revalidatePath("/");

  return {
    ok: true,
    mutation,
    audit: {
      action: `Approval ${mutation.id} changed to ${mutation.status}`,
      timestamp: new Date().toISOString(),
    },
  };
}
