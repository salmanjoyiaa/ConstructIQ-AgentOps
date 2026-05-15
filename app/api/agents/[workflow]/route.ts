import { NextResponse } from "next/server";
import { z } from "zod";

import { runAgentWorkflow } from "@/lib/agents";
import {
  agentWorkflowSchema,
  workflowInputSchemas,
  type AgentWorkflow,
} from "@/lib/validators/agents";

export async function POST(
  request: Request,
  context: { params: Promise<{ workflow: string }> },
) {
  try {
    const { workflow: rawWorkflow } = await context.params;
    const workflow = agentWorkflowSchema.parse(rawWorkflow);
    const body = await request.json();
    const payload = workflowInputSchemas[workflow as AgentWorkflow].parse(body);
    const result = await runAgentWorkflow(workflow, payload);

    return NextResponse.json({
      workflow,
      result: result.data,
      meta: result.meta,
    });
  } catch (error) {
    const status = error instanceof z.ZodError ? 400 : 500;

    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "ConstructIQ agent execution failed.",
      },
      { status },
    );
  }
}
