import { describe, expect, it, vi } from "vitest";

import { runMaterialRequestAgent } from "@/lib/agents/material-request";
import { searchDemoDocuments } from "@/lib/agents/rag";
import { runSiteReportAgent } from "@/lib/agents/site-report";
import { describeRouting } from "@/lib/ai/model-router";

vi.stubEnv("OPENAI_API_KEY", "");
vi.stubEnv("GOOGLE_GENERATIVE_AI_API_KEY", "");
vi.stubEnv("GROQ_API_KEY", "");

describe("ConstructIQ deterministic agent mode", () => {
  it("generates a validated site report without provider keys", async () => {
    const report = await runSiteReportAgent({
      project: "Downtown Tower Fit-Out",
      date: "2026-05-16",
      rawNotes:
        "Drywall framing reached 72%. Blocker: hoist unavailable from 2 PM. Safety talk completed.",
      laborUpdate: "34 workers on site.",
      safetyNotes: "No incident.",
      materialUpdates: "Copper fittings delayed.",
      blockers: "Hoist unavailable.",
    });

    expect(report.meta.provider).toBe("mock");
    expect(report.data.progressPercent).toBe(72);
    expect(report.data.actionItems.length).toBeGreaterThan(0);
  });

  it("parses material quantities from natural language", async () => {
    const request = await runMaterialRequestAgent({
      request:
        "Need 120 bags cement and 80 pcs copper elbow fittings tomorrow urgent for project Rivergate Mall.",
      defaultProject: "Rivergate Mall MEP Upgrade",
    });

    expect(request.data.items).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ name: expect.stringContaining("cement") }),
      ]),
    );
    expect(request.data.urgency).toBe("urgent");
  });

  it("scores document citations for RAG search", () => {
    const result = searchDemoDocuments({
      query: "delay notices contract",
      project: "Downtown Tower Fit-Out",
      limit: 3,
    });

    expect(result.citations[0].documentTitle).toContain("Contract");
    expect(result.confidence).toBeGreaterThan(0.6);
  });

  it("routes fast workflows to Groq and document workflows to Gemini by default", () => {
    const routes = describeRouting();
    const material = routes.find((route) => route.workflow === "material-request");
    const rag = routes.find((route) => route.workflow === "rag-search");

    expect(material?.primary.provider).toBe("groq");
    expect(rag?.primary.provider).toBe("gemini");
  });
});
