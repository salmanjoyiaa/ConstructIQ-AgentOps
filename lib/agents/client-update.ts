import { generateStructuredObject } from "@/lib/ai/provider";
import {
  clientUpdateInputSchema,
  clientUpdateOutputSchema,
  type ClientUpdateInput,
  type ClientUpdateOutput,
} from "@/lib/validators/agents";

function mockClientUpdate(input: ClientUpdateInput): ClientUpdateOutput {
  const hasDelay = /(delay|blocked|late|hold|shortage|access)/i.test(input.facts);
  const greeting =
    input.format === "whatsapp"
      ? "Good afternoon,"
      : "Dear Project Stakeholders,";
  const signoff =
    input.format === "whatsapp"
      ? "We will keep you posted."
      : "Regards,\nConstructIQ Project Team";

  return {
    subject:
      input.format === "delay-explanation"
        ? `${input.project}: Delay notice and recovery plan`
        : `${input.project}: Project progress update`,
    message: `${greeting}\n\n${input.project} continues to progress with the latest site update summarized as follows: ${input.facts.trim()}\n\n${
      hasDelay
        ? "The team has identified a constraint and is actively coordinating mitigation measures to reduce schedule impact."
        : "No client escalation is required at this stage."
    }\n\n${signoff}`,
    keyPoints: [
      "Progress and site constraints have been converted into client-safe language.",
      "Operational details that require internal follow-up are kept out of the external message.",
      hasDelay
        ? "Delay impact should be monitored and supported with evidence."
        : "Current communication can be issued after PM approval.",
    ],
    delayExplanation: hasDelay
      ? "The delay is linked to a field constraint that is being mitigated through coordination, resequencing, and daily follow-up."
      : "No delay explanation is required from the provided facts.",
    nextSteps: [
      "PM approval before sending",
      "Attach photos or report references where relevant",
      "Log sent communication in the project audit trail",
    ],
    escalationNeeded: hasDelay,
    confidence: 0.9,
  };
}

export async function runClientUpdateAgent(rawInput: ClientUpdateInput) {
  const input = clientUpdateInputSchema.parse(rawInput);

  return generateStructuredObject({
    workflow: "client-update",
    schema: clientUpdateOutputSchema,
    system:
      "You write polished client communications for construction projects while preserving accuracy, professionalism, and risk control.",
    prompt: `Draft a ${input.format} update with this project context:\n${JSON.stringify(
      input,
      null,
      2,
    )}`,
    mock: () => mockClientUpdate(input),
  });
}
