import { NextResponse } from "next/server";
import { z } from "zod";

import { runRagSearchAgent } from "@/lib/agents/rag";
import { ragSearchInputSchema } from "@/lib/validators/agents";

export async function POST(request: Request) {
  try {
    const input = ragSearchInputSchema.parse(await request.json());
    const result = await runRagSearchAgent(input);

    return NextResponse.json({
      result: result.data,
      meta: result.meta,
    });
  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof z.ZodError
            ? error.message
            : "Document search failed.",
      },
      { status: error instanceof z.ZodError ? 400 : 500 },
    );
  }
}
