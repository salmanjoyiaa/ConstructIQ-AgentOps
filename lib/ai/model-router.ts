import type { AgentWorkflow } from "@/lib/validators/agents";

export type AIProvider = "openai" | "gemini" | "groq";

export type RoutedModel = {
  provider: AIProvider;
  model: string;
  reason: string;
};

const providerValues: AIProvider[] = ["openai", "gemini", "groq"];

const defaultModels: Record<AIProvider, string> = {
  openai: "gpt-4.1-mini",
  gemini: "gemini-2.5-flash",
  groq: "llama-3.3-70b-versatile",
};

const workflowReasons: Record<AgentWorkflow, string> = {
  "site-report": "Gemini is used for broader reasoning over messy field notes.",
  "material-request": "Groq is used for fast structured extraction.",
  "qaqc-issue": "Gemini is used for multimodal-ready QA/QC analysis.",
  "equipment-allocation": "Groq is used for low-latency allocation recommendations.",
  "client-update": "Groq is used for fast communication drafting.",
  "rag-search": "Gemini is used for document synthesis and retrieval answers.",
  "realtime-chat": "Groq is used for responsive operational chat.",
};

function readProviderEnv(name: string, fallback: AIProvider): AIProvider {
  const value = process.env[name]?.toLowerCase();

  if (providerValues.includes(value as AIProvider)) {
    return value as AIProvider;
  }

  return fallback;
}

export function getDefaultProvider() {
  return readProviderEnv("DEFAULT_AI_PROVIDER", "groq");
}

export function getFastProvider() {
  return readProviderEnv("FAST_AI_PROVIDER", "groq");
}

export function getVisionProvider() {
  return readProviderEnv("VISION_AI_PROVIDER", "gemini");
}

export function getPreferredProvider(workflow: AgentWorkflow): AIProvider {
  switch (workflow) {
    case "site-report":
    case "qaqc-issue":
    case "rag-search":
      return getVisionProvider();
    case "material-request":
    case "client-update":
    case "realtime-chat":
    case "equipment-allocation":
      return getFastProvider();
    default:
      return getDefaultProvider();
  }
}

export function getProviderModelId(provider: AIProvider) {
  const envKey = `${provider.toUpperCase()}_MODEL`;

  return process.env[envKey] ?? defaultModels[provider];
}

export function getModelRoute(workflow: AgentWorkflow): RoutedModel[] {
  const preferred = getPreferredProvider(workflow);
  const defaultProvider = getDefaultProvider();
  const fallbacks: AIProvider[] = [preferred, defaultProvider, "openai", "gemini"];
  const deduped = fallbacks.filter(
    (provider, index) => fallbacks.indexOf(provider) === index,
  );

  return deduped.map((provider, index) => ({
    provider,
    model: getProviderModelId(provider),
    reason: index === 0 ? workflowReasons[workflow] : "Fallback provider.",
  }));
}

export function describeRouting() {
  const workflows: AgentWorkflow[] = [
    "site-report",
    "material-request",
    "qaqc-issue",
    "equipment-allocation",
    "client-update",
    "rag-search",
    "realtime-chat",
  ];

  return workflows.map((workflow) => ({
    workflow,
    primary: getModelRoute(workflow)[0],
  }));
}
