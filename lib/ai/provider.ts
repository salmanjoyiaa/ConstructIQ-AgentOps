import { generateObject, type LanguageModel } from "ai";
import { google } from "@ai-sdk/google";
import { groq } from "@ai-sdk/groq";
import { openai } from "@ai-sdk/openai";
import type { z } from "zod";

import {
  getModelRoute,
  getProviderModelId,
  type AIProvider,
} from "@/lib/ai/model-router";
import type { AgentWorkflow } from "@/lib/validators/agents";

export type AiExecutionMeta = {
  provider: AIProvider | "mock";
  model: string;
  mocked: boolean;
  route: ReturnType<typeof getModelRoute>;
  error?: string;
};

export type StructuredGenerationResult<T> = {
  data: T;
  meta: AiExecutionMeta;
};

export function hasProviderKey(provider: AIProvider) {
  switch (provider) {
    case "openai":
      return Boolean(process.env.OPENAI_API_KEY);
    case "gemini":
      return Boolean(process.env.GOOGLE_GENERATIVE_AI_API_KEY);
    case "groq":
      return Boolean(process.env.GROQ_API_KEY);
    default:
      return false;
  }
}

export function getProviderModel(provider: AIProvider): LanguageModel {
  const modelId = getProviderModelId(provider);

  switch (provider) {
    case "openai":
      return openai(modelId);
    case "gemini":
      return google(modelId);
    case "groq":
      return groq(modelId);
    default:
      throw new Error(`Unsupported AI provider: ${provider satisfies never}`);
  }
}

export function availableAiProviders() {
  return (["groq", "gemini", "openai"] as const).filter(hasProviderKey);
}

export async function generateStructuredObject<T>({
  workflow,
  schema,
  system,
  prompt,
  mock,
}: {
  workflow: AgentWorkflow;
  schema: z.ZodType<T>;
  system: string;
  prompt: string;
  mock: () => T;
}): Promise<StructuredGenerationResult<T>> {
  const route = getModelRoute(workflow);
  const usableRoute = route.filter((candidate) => hasProviderKey(candidate.provider));

  if (usableRoute.length === 0) {
    return {
      data: schema.parse(mock()),
      meta: {
        provider: "mock",
        model: "deterministic-demo",
        mocked: true,
        route,
      },
    };
  }

  const errors: string[] = [];

  for (const candidate of usableRoute) {
    try {
      const result = await generateObject({
        model: getProviderModel(candidate.provider),
        schema,
        system,
        prompt,
        temperature: 0.2,
      });

      return {
        data: schema.parse(result.object),
        meta: {
          provider: candidate.provider,
          model: candidate.model,
          mocked: false,
          route,
        },
      };
    } catch (error) {
      errors.push(
        `${candidate.provider}: ${
          error instanceof Error ? error.message : "Unknown provider failure"
        }`,
      );
    }
  }

  return {
    data: schema.parse(mock()),
    meta: {
      provider: "mock",
      model: "deterministic-demo",
      mocked: true,
      route,
      error: errors.join(" | "),
    },
  };
}
