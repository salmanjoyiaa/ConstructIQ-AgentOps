import { z } from "zod";

export const agentWorkflowSchema = z.enum([
  "site-report",
  "material-request",
  "qaqc-issue",
  "equipment-allocation",
  "client-update",
  "rag-search",
  "realtime-chat",
]);

export type AgentWorkflow = z.infer<typeof agentWorkflowSchema>;

const prioritySchema = z.enum(["low", "medium", "high", "critical"]);
const severitySchema = z.enum(["low", "medium", "high", "critical"]);
const urgencySchema = z.enum(["routine", "soon", "urgent", "critical"]);

export const siteReportInputSchema = z.object({
  project: z.string().min(2),
  date: z.string().min(4),
  rawNotes: z.string().min(20),
  laborUpdate: z.string().optional().default(""),
  safetyNotes: z.string().optional().default(""),
  materialUpdates: z.string().optional().default(""),
  blockers: z.string().optional().default(""),
});

export const siteReportOutputSchema = z.object({
  project: z.string(),
  reportDate: z.string(),
  dailySummary: z.string(),
  progressPercent: z.number().min(0).max(100),
  completedWork: z.array(z.string()),
  blockers: z.array(z.string()),
  risks: z.array(
    z.object({
      risk: z.string(),
      impact: z.string(),
      mitigation: z.string(),
      severity: severitySchema,
    }),
  ),
  actionItems: z.array(
    z.object({
      task: z.string(),
      owner: z.string(),
      dueDate: z.string(),
      priority: prioritySchema,
    }),
  ),
  clientReadyUpdate: z.string(),
  internalPmSummary: z.string(),
  confidence: z.number().min(0).max(1),
});

export const materialRequestInputSchema = z.object({
  request: z.string().min(8),
  defaultProject: z.string().optional().default("Downtown Tower Fit-Out"),
});

export const materialRequestOutputSchema = z.object({
  project: z.string(),
  requiredDate: z.string(),
  urgency: urgencySchema,
  items: z.array(
    z.object({
      name: z.string(),
      quantity: z.number().positive(),
      unit: z.string(),
      specification: z.string(),
    }),
  ),
  procurementNotes: z.array(z.string()),
  approvalRequired: z.boolean(),
  confidence: z.number().min(0).max(1),
});

export const qaqcIssueInputSchema = z.object({
  description: z.string().min(12),
  project: z.string().optional().default("Downtown Tower Fit-Out"),
  imageContext: z.string().optional().default(""),
});

export const qaqcIssueOutputSchema = z.object({
  title: z.string(),
  category: z.enum([
    "structural",
    "mep",
    "finishes",
    "safety",
    "documentation",
    "material",
    "workmanship",
  ]),
  severity: severitySchema,
  location: z.string(),
  correctiveAction: z.string(),
  assignedPerson: z.string(),
  dueDate: z.string(),
  evidenceRequired: z.array(z.string()),
  clientVisible: z.boolean(),
  confidence: z.number().min(0).max(1),
});

export const equipmentItemSchema = z.object({
  id: z.string(),
  name: z.string(),
  category: z.string(),
  status: z.enum(["available", "rented", "maintenance", "reserved"]),
  location: z.string(),
  utilizationPercent: z.number().min(0).max(100),
  hourlyRate: z.number().nonnegative(),
  nextMaintenanceDate: z.string(),
});

export const equipmentAllocationInputSchema = z.object({
  request: z.string().min(8),
  project: z.string().default("Downtown Tower Fit-Out"),
  equipment: z.array(equipmentItemSchema).default([]),
});

export const equipmentAllocationOutputSchema = z.object({
  recommendedEquipmentId: z.string(),
  recommendation: z.string(),
  utilizationImpact: z.number().min(0).max(100),
  maintenanceRisk: severitySchema,
  estimatedCost: z.number().nonnegative(),
  alternatives: z.array(z.string()),
  operationalNotes: z.array(z.string()),
  confidence: z.number().min(0).max(1),
});

export const clientUpdateInputSchema = z.object({
  project: z.string().min(2),
  audience: z.enum(["client", "consultant", "owner", "internal"]).default("client"),
  format: z
    .enum(["whatsapp", "email", "client-report", "delay-explanation", "weekly-summary"])
    .default("email"),
  facts: z.string().min(15),
  tone: z.enum(["concise", "formal", "reassuring", "executive"]).default("formal"),
});

export const clientUpdateOutputSchema = z.object({
  subject: z.string(),
  message: z.string(),
  keyPoints: z.array(z.string()),
  delayExplanation: z.string(),
  nextSteps: z.array(z.string()),
  escalationNeeded: z.boolean(),
  confidence: z.number().min(0).max(1),
});

export const ragSearchInputSchema = z.object({
  query: z.string().min(3),
  project: z.string().optional().default("Downtown Tower Fit-Out"),
  limit: z.number().min(1).max(8).optional().default(5),
});

export const ragSearchOutputSchema = z.object({
  answer: z.string(),
  citations: z.array(
    z.object({
      documentTitle: z.string(),
      section: z.string(),
      snippet: z.string(),
      score: z.number().min(0).max(1),
    }),
  ),
  followUpQuestions: z.array(z.string()),
  confidence: z.number().min(0).max(1),
});

export const realtimeChatInputSchema = z.object({
  message: z.string().min(2),
  project: z.string().optional().default("Downtown Tower Fit-Out"),
});

export const realtimeChatOutputSchema = z.object({
  reply: z.string(),
  suggestedWorkflow: agentWorkflowSchema.optional(),
  confidence: z.number().min(0).max(1),
});

export const approvalStatusSchema = z.enum([
  "pending",
  "approved",
  "edited",
  "rejected",
  "sent",
]);

export const approvalActionSchema = z.object({
  id: z.string(),
  tenantId: z.string(),
  project: z.string(),
  workflow: agentWorkflowSchema,
  title: z.string(),
  payload: z.record(z.string(), z.unknown()),
  status: approvalStatusSchema,
  requestedBy: z.string(),
  assignedTo: z.string(),
  createdAt: z.string(),
});

export const approvalMutationSchema = z.object({
  id: z.string(),
  status: approvalStatusSchema,
  editedPayload: z.record(z.string(), z.unknown()).optional(),
  note: z.string().optional(),
});

export type SiteReportInput = z.infer<typeof siteReportInputSchema>;
export type SiteReportOutput = z.infer<typeof siteReportOutputSchema>;
export type MaterialRequestInput = z.infer<typeof materialRequestInputSchema>;
export type MaterialRequestOutput = z.infer<typeof materialRequestOutputSchema>;
export type QAQCIssueInput = z.infer<typeof qaqcIssueInputSchema>;
export type QAQCIssueOutput = z.infer<typeof qaqcIssueOutputSchema>;
export type EquipmentItem = z.infer<typeof equipmentItemSchema>;
export type EquipmentAllocationInput = z.infer<
  typeof equipmentAllocationInputSchema
>;
export type EquipmentAllocationOutput = z.infer<
  typeof equipmentAllocationOutputSchema
>;
export type ClientUpdateInput = z.infer<typeof clientUpdateInputSchema>;
export type ClientUpdateOutput = z.infer<typeof clientUpdateOutputSchema>;
export type RagSearchInput = z.infer<typeof ragSearchInputSchema>;
export type RagSearchOutput = z.infer<typeof ragSearchOutputSchema>;
export type RealtimeChatInput = z.infer<typeof realtimeChatInputSchema>;
export type RealtimeChatOutput = z.infer<typeof realtimeChatOutputSchema>;
export type ApprovalAction = z.infer<typeof approvalActionSchema>;
export type ApprovalMutation = z.infer<typeof approvalMutationSchema>;

export const workflowInputSchemas = {
  "site-report": siteReportInputSchema,
  "material-request": materialRequestInputSchema,
  "qaqc-issue": qaqcIssueInputSchema,
  "equipment-allocation": equipmentAllocationInputSchema,
  "client-update": clientUpdateInputSchema,
  "rag-search": ragSearchInputSchema,
  "realtime-chat": realtimeChatInputSchema,
} as const;
