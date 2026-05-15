import type {
  ApprovalAction,
  EquipmentItem,
  RagSearchOutput,
} from "@/lib/validators/agents";

export const demoProjects = [
  {
    id: "proj_downtown_tower",
    name: "Downtown Tower Fit-Out",
    client: "Northstar Developments",
    progress: 68,
    budgetUsed: 61,
    safetyScore: 94,
    openRisks: 5,
    scheduleVarianceDays: 3,
  },
  {
    id: "proj_rivergate",
    name: "Rivergate Mall MEP Upgrade",
    client: "Apex Retail Group",
    progress: 41,
    budgetUsed: 45,
    safetyScore: 91,
    openRisks: 8,
    scheduleVarianceDays: -1,
  },
  {
    id: "proj_healthcare",
    name: "Healthcare Block B Renovation",
    client: "CityCare Hospitals",
    progress: 76,
    budgetUsed: 72,
    safetyScore: 97,
    openRisks: 3,
    scheduleVarianceDays: 0,
  },
];

export const demoEquipment: EquipmentItem[] = [
  {
    id: "eq_scissor_01",
    name: "JLG 1930ES Scissor Lift",
    category: "Access",
    status: "available",
    location: "Downtown Tower B2 Yard",
    utilizationPercent: 58,
    hourlyRate: 36,
    nextMaintenanceDate: "2026-05-24",
  },
  {
    id: "eq_telehandler_02",
    name: "JCB 540-170 Telehandler",
    category: "Lifting",
    status: "rented",
    location: "Rivergate Loading Bay",
    utilizationPercent: 86,
    hourlyRate: 92,
    nextMaintenanceDate: "2026-05-19",
  },
  {
    id: "eq_generator_06",
    name: "Atlas Copco QAS 45 Generator",
    category: "Power",
    status: "maintenance",
    location: "Central Workshop",
    utilizationPercent: 72,
    hourlyRate: 44,
    nextMaintenanceDate: "2026-05-17",
  },
  {
    id: "eq_compactor_03",
    name: "Bomag Plate Compactor",
    category: "Civil",
    status: "available",
    location: "Healthcare Block B",
    utilizationPercent: 39,
    hourlyRate: 18,
    nextMaintenanceDate: "2026-06-03",
  },
  {
    id: "eq_pump_08",
    name: "Tsurumi Submersible Pump",
    category: "Dewatering",
    status: "reserved",
    location: "Downtown Tower Pump Room",
    utilizationPercent: 64,
    hourlyRate: 22,
    nextMaintenanceDate: "2026-05-30",
  },
];

export const weeklyProgressData = [
  { week: "W1", planned: 42, actual: 39, reports: 18 },
  { week: "W2", planned: 49, actual: 47, reports: 21 },
  { week: "W3", planned: 55, actual: 54, reports: 25 },
  { week: "W4", planned: 63, actual: 60, reports: 24 },
  { week: "W5", planned: 70, actual: 68, reports: 28 },
];

export const workflowVolumeData = [
  { name: "Reports", value: 38 },
  { name: "Materials", value: 27 },
  { name: "QA/QC", value: 19 },
  { name: "Client Updates", value: 31 },
  { name: "RAG", value: 44 },
];

export const demoDocuments = [
  {
    id: "doc_boq_01",
    title: "Downtown Tower BOQ Rev C",
    type: "BOQ",
    section: "Finishes / Drywall",
    content:
      "Level 12 partition wall works require 12.5mm fire-rated gypsum boards on both sides with acoustic insulation. Approved brand: USG Boral or equal. Quantity: 1,840 sqm.",
  },
  {
    id: "doc_spec_02",
    title: "Project Technical Specification",
    type: "Specification",
    section: "Concrete Repair",
    content:
      "Honeycombing deeper than 20mm must be chipped to sound concrete, cleaned, primed with bonding agent, repaired with polymer-modified repair mortar, and inspected before cover-up.",
  },
  {
    id: "doc_sop_03",
    title: "Site Safety SOP",
    type: "SOP",
    section: "Hot Works",
    content:
      "Hot work permits require fire watch assignment, extinguishers within 10 meters, gas cylinder separation, and permit close-out after a 60 minute post-work observation period.",
  },
  {
    id: "doc_contract_04",
    title: "Main Contract Conditions",
    type: "Contract",
    section: "Notice of Delay",
    content:
      "Delay notices must be submitted within 48 hours of becoming aware of the delaying event and include cause, affected activities, mitigation plan, and estimated impact.",
  },
  {
    id: "doc_report_05",
    title: "Site Report 2026-05-14",
    type: "Site Report",
    section: "MEP Progress",
    content:
      "Basement cable tray installation reached 75 percent. AHU delivery remains blocked by missing approved lifting plan and dock access coordination.",
  },
];

export const demoApprovals: ApprovalAction[] = [
  {
    id: "act_site_1452",
    tenantId: "tenant_constructiq",
    project: "Downtown Tower Fit-Out",
    workflow: "site-report",
    title: "Daily report for Level 12 finishing works",
    payload: {
      progressPercent: 68,
      blockers: ["Material hoist unavailable between 2 PM and 4 PM"],
      actionItems: ["Confirm night shift access with security"],
    },
    status: "pending",
    requestedBy: "AI Site Reporting Assistant",
    assignedTo: "Sarah Khan, Project Manager",
    createdAt: "2026-05-16T08:30:00.000Z",
  },
  {
    id: "act_mat_7810",
    tenantId: "tenant_constructiq",
    project: "Rivergate Mall MEP Upgrade",
    workflow: "material-request",
    title: "Urgent procurement request for copper fittings",
    payload: {
      items: [{ name: "Copper elbow fittings", quantity: 80, unit: "pcs" }],
      urgency: "urgent",
    },
    status: "pending",
    requestedBy: "Material Request Agent",
    assignedTo: "Omar Farooq, Procurement Lead",
    createdAt: "2026-05-16T09:10:00.000Z",
  },
  {
    id: "act_qaqc_3321",
    tenantId: "tenant_constructiq",
    project: "Healthcare Block B Renovation",
    workflow: "qaqc-issue",
    title: "Fire sealant missing around riser penetration",
    payload: {
      severity: "high",
      location: "Block B Level 3 Riser R-3",
      correctiveAction: "Install approved firestop and submit photo evidence.",
    },
    status: "pending",
    requestedBy: "QA/QC Detection Agent",
    assignedTo: "Nadia Shah, QA/QC Engineer",
    createdAt: "2026-05-16T09:35:00.000Z",
  },
];

export const demoAuditTrail = [
  {
    id: "audit_01",
    actor: "Sarah Khan",
    action: "Edited AI daily report before client release",
    timestamp: "2026-05-15T15:45:00.000Z",
  },
  {
    id: "audit_02",
    actor: "Omar Farooq",
    action: "Approved urgent material request for Site B",
    timestamp: "2026-05-15T16:12:00.000Z",
  },
  {
    id: "audit_03",
    actor: "Nadia Shah",
    action: "Rejected duplicate QA/QC finding after inspection",
    timestamp: "2026-05-15T17:05:00.000Z",
  },
];

export const emptyRagResult: RagSearchOutput = {
  answer:
    "No matching project documents were found. Upload BOQs, specifications, contracts, SOPs, or site reports to expand the retrieval index.",
  citations: [],
  followUpQuestions: [
    "Which project document should be uploaded next?",
    "Do you want to search across all projects?",
  ],
  confidence: 0.42,
};
