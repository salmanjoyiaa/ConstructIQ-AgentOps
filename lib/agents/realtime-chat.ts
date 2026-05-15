import { generateStructuredObject } from "@/lib/ai/provider";
import {
  realtimeChatInputSchema,
  realtimeChatOutputSchema,
  type AgentWorkflow,
  type RealtimeChatInput,
  type RealtimeChatOutput,
} from "@/lib/validators/agents";

function inferWorkflow(message: string): AgentWorkflow | undefined {
  const lower = message.toLowerCase();

  if (/(daily report|site note|progress report)/.test(lower)) {
    return "site-report";
  }

  if (/(material|procure|purchase|order|delivery)/.test(lower)) {
    return "material-request";
  }

  if (/(qa|qc|defect|issue|nonconformance|snag)/.test(lower)) {
    return "qaqc-issue";
  }

  if (/(client|email|whatsapp|weekly update|delay)/.test(lower)) {
    return "client-update";
  }

  if (/(boq|contract|spec|document|sop|scope)/.test(lower)) {
    return "rag-search";
  }

  return undefined;
}

function mockRealtime(input: RealtimeChatInput): RealtimeChatOutput {
  const workflow = inferWorkflow(input.message);

  return {
    reply: workflow
      ? `I can route this to the ${workflow.replace("-", " ")} workflow and keep the result in the approval center for review.`
      : `I can help triage this for ${input.project}. Share field notes, procurement text, QA/QC details, or a document question and I will structure it.`,
    suggestedWorkflow: workflow,
    confidence: workflow ? 0.82 : 0.66,
  };
}

export async function runRealtimeChatAgent(rawInput: RealtimeChatInput) {
  const input = realtimeChatInputSchema.parse(rawInput);

  return generateStructuredObject({
    workflow: "realtime-chat",
    schema: realtimeChatOutputSchema,
    system:
      "You are a real-time construction operations assistant. Route requests to the right ConstructIQ workflow.",
    prompt: `Respond to this operations message and suggest a workflow when appropriate:\n${JSON.stringify(
      input,
      null,
      2,
    )}`,
    mock: () => mockRealtime(input),
  });
}
