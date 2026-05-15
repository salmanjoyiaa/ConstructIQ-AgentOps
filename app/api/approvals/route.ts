import { NextResponse } from "next/server";
import { z } from "zod";

import { demoApprovals } from "@/lib/data/demo";
import { approvalMutationSchema } from "@/lib/validators/agents";

export async function GET() {
  return NextResponse.json({
    approvals: demoApprovals,
  });
}

export async function POST(request: Request) {
  try {
    const mutation = approvalMutationSchema.parse(await request.json());
    const existing = demoApprovals.find((approval) => approval.id === mutation.id);

    if (!existing) {
      return NextResponse.json({ error: "Approval action not found." }, { status: 404 });
    }

    return NextResponse.json({
      approval: {
        ...existing,
        payload: mutation.editedPayload ?? existing.payload,
        status: mutation.status,
      },
      audit: {
        id: `audit_${mutation.id}_${mutation.status}`,
        action: `Marked ${mutation.id} as ${mutation.status}`,
        note: mutation.note ?? "",
        timestamp: new Date().toISOString(),
      },
    });
  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof z.ZodError
            ? error.message
            : "Approval mutation failed.",
      },
      { status: error instanceof z.ZodError ? 400 : 500 },
    );
  }
}
