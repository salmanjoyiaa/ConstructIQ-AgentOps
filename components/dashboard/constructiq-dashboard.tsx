"use client";

import * as React from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import dynamic from "next/dynamic";
import {
  Activity,
  BarChart3,
  Bot,
  Check,
  ClipboardCheck,
  Clock3,
  FileSearch,
  Gauge,
  HardHat,
  MessageSquareText,
  PackageCheck,
  PenLine,
  RefreshCw,
  Send,
  ShieldAlert,
  Truck,
  X,
} from "lucide-react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import type { z } from "zod";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import type { AIProvider, RoutedModel } from "@/lib/ai/model-router";
import type {
  AgentWorkflow,
  ApprovalAction,
  ApprovalMutation,
  EquipmentItem,
} from "@/lib/validators/agents";
import {
  clientUpdateInputSchema,
  materialRequestInputSchema,
  qaqcIssueInputSchema,
  ragSearchInputSchema,
  realtimeChatInputSchema,
  siteReportInputSchema,
} from "@/lib/validators/agents";

type Project = {
  id: string;
  name: string;
  client: string;
  progress: number;
  budgetUsed: number;
  safetyScore: number;
  openRisks: number;
  scheduleVarianceDays: number;
};

type AuditTrailItem = {
  id: string;
  actor: string;
  action: string;
  timestamp: string;
};

type DemoDocument = {
  id: string;
  title: string;
  type: string;
  section: string;
  content: string;
};

type AgentResponse = {
  workflow: AgentWorkflow;
  result: unknown;
  meta: {
    provider: AIProvider | "mock";
    model: string;
    mocked: boolean;
    error?: string;
  };
};

type ConstructIQDashboardProps = {
  approvals: ApprovalAction[];
  auditTrail: AuditTrailItem[];
  documents: DemoDocument[];
  equipment: EquipmentItem[];
  projects: Project[];
  routing: { workflow: AgentWorkflow; primary: RoutedModel }[];
  weeklyProgress: { week: string; planned: number; actual: number; reports: number }[];
  workflowVolume: { name: string; value: number }[];
};

const ProgressIntelligenceChart = dynamic(
  () =>
    import("@/components/dashboard/charts").then(
      (module) => module.ProgressIntelligenceChart,
    ),
  { ssr: false, loading: () => <ChartFallback /> },
);

const WorkflowMixChart = dynamic(
  () =>
    import("@/components/dashboard/charts").then(
      (module) => module.WorkflowMixChart,
    ),
  { ssr: false, loading: () => <ChartFallback /> },
);

const RiskSnapshotChart = dynamic(
  () =>
    import("@/components/dashboard/charts").then(
      (module) => module.RiskSnapshotChart,
    ),
  { ssr: false, loading: () => <ChartFallback /> },
);

type SiteReportFormValues = z.input<typeof siteReportInputSchema>;
type MaterialRequestFormValues = z.input<typeof materialRequestInputSchema>;
type QAQCIssueFormValues = z.input<typeof qaqcIssueInputSchema>;
type ClientUpdateFormValues = z.input<typeof clientUpdateInputSchema>;
type RagSearchFormValues = z.input<typeof ragSearchInputSchema>;
type RealtimeChatFormValues = z.input<typeof realtimeChatInputSchema>;

const defaultSiteNotes =
  "Level 12 drywall framing reached 72%. MEP sleeves inspected in Zone B. Safety toolbox talk completed for 34 workers. Blocker: material hoist unavailable between 2 PM and 4 PM. Need night shift access confirmation.";

const defaultMaterialRequest =
  "Need 120 bags cement, 80 pcs copper elbow fittings, and 45 sqm fire-rated gypsum board for Downtown Tower Fit-Out tomorrow. Urgent because Level 12 works are blocked.";

const defaultQAQC =
  "Firestop sealant missing around cable tray penetration at Level 3 Riser R-3. Opening is exposed and not compliant with approved detail.";

const defaultClientFacts =
  "Level 12 fit-out is 72% complete. Drywall framing and MEP sleeve inspections progressed. Hoist access caused a two-hour delay but the team resequenced work and added a night shift access request.";

function titleForWorkflow(workflow: AgentWorkflow) {
  return workflow
    .split("-")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

function statusVariant(status: ApprovalAction["status"]) {
  switch (status) {
    case "approved":
    case "sent":
      return "success";
    case "rejected":
      return "danger";
    case "edited":
      return "info";
    default:
      return "warning";
  }
}

function FieldError({ message }: { message?: string }) {
  if (!message) {
    return null;
  }

  return <p className="text-xs text-red-600">{message}</p>;
}

function MetricTile({
  icon: Icon,
  label,
  value,
  detail,
}: {
  icon: React.ElementType;
  label: string;
  value: string;
  detail: string;
}) {
  return (
    <Card>
      <CardContent className="flex items-center gap-4 p-4">
        <div className="flex size-10 items-center justify-center rounded-lg bg-emerald-50 text-emerald-700">
          <Icon className="size-5" />
        </div>
        <div className="min-w-0">
          <p className="text-sm text-zinc-500">{label}</p>
          <p className="text-2xl font-semibold tracking-normal text-zinc-950">
            {value}
          </p>
          <p className="truncate text-xs text-zinc-500">{detail}</p>
        </div>
      </CardContent>
    </Card>
  );
}

function ChartFallback() {
  return (
    <div className="flex h-full min-h-40 items-center justify-center rounded-lg bg-zinc-50 text-sm text-zinc-400">
      Loading chart
    </div>
  );
}

function ResultPanel({ response }: { response?: AgentResponse }) {
  if (!response) {
    return (
      <div className="flex min-h-56 items-center justify-center rounded-lg border border-dashed border-zinc-300 bg-zinc-50 p-6 text-center text-sm text-zinc-500">
        Agent output will appear here.
      </div>
    );
  }

  return (
    <div className="space-y-3 rounded-lg border border-zinc-200 bg-zinc-950 p-4 text-zinc-50">
      <div className="flex flex-wrap items-center gap-2">
        <Badge variant={response.meta.mocked ? "warning" : "success"}>
          {response.meta.provider}
        </Badge>
        <Badge variant="outline" className="border-zinc-700 text-zinc-200">
          {response.meta.model}
        </Badge>
        {response.meta.error ? (
          <Badge variant="danger">fallback after provider error</Badge>
        ) : null}
      </div>
      <pre className="max-h-96 overflow-auto text-xs leading-6 text-zinc-100">
        {JSON.stringify(response.result, null, 2)}
      </pre>
    </div>
  );
}

async function postWorkflow(workflow: AgentWorkflow, payload: unknown) {
  const response = await fetch(`/api/agents/${workflow}`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });
  const body = await response.json();

  if (!response.ok) {
    throw new Error(body.error ?? "Agent request failed.");
  }

  return body as AgentResponse;
}

export function ConstructIQDashboard({
  approvals,
  auditTrail,
  documents,
  equipment,
  projects,
  routing,
  weeklyProgress,
  workflowVolume,
}: ConstructIQDashboardProps) {
  const [responses, setResponses] = React.useState<Partial<Record<AgentWorkflow, AgentResponse>>>({});
  const [runningWorkflow, setRunningWorkflow] = React.useState<AgentWorkflow | null>(null);
  const [approvalItems, setApprovalItems] = React.useState(approvals);
  const [auditItems, setAuditItems] = React.useState(auditTrail);
  const [realtimeMode, setRealtimeMode] = React.useState(true);

  const siteForm = useForm<SiteReportFormValues>({
    resolver: zodResolver(siteReportInputSchema),
    defaultValues: {
      project: "Downtown Tower Fit-Out",
      date: "2026-05-16",
      rawNotes: defaultSiteNotes,
      laborUpdate: "34 workers on day shift, 12 workers approved for night shift.",
      safetyNotes: "Toolbox talk completed. No lost-time incidents.",
      materialUpdates: "Gypsum boards available. Copper fittings pending procurement.",
      blockers: "Hoist unavailable between 2 PM and 4 PM.",
    },
  });

  const materialForm = useForm<MaterialRequestFormValues>({
    resolver: zodResolver(materialRequestInputSchema),
    defaultValues: {
      request: defaultMaterialRequest,
      defaultProject: "Downtown Tower Fit-Out",
    },
  });

  const qaqcForm = useForm<QAQCIssueFormValues>({
    resolver: zodResolver(qaqcIssueInputSchema),
    defaultValues: {
      project: "Healthcare Block B Renovation",
      description: defaultQAQC,
      imageContext:
        "Photo shows open annular gap around MEP penetration and no firestop label.",
    },
  });

  const clientForm = useForm<ClientUpdateFormValues>({
    resolver: zodResolver(clientUpdateInputSchema),
    defaultValues: {
      project: "Downtown Tower Fit-Out",
      audience: "client",
      format: "email",
      facts: defaultClientFacts,
      tone: "formal",
    },
  });

  const ragForm = useForm<RagSearchFormValues>({
    resolver: zodResolver(ragSearchInputSchema),
    defaultValues: {
      project: "Downtown Tower Fit-Out",
      query: "What does the contract require for delay notices?",
      limit: 5,
    },
  });

  const chatForm = useForm<RealtimeChatFormValues>({
    resolver: zodResolver(realtimeChatInputSchema),
    defaultValues: {
      project: "Downtown Tower Fit-Out",
      message: "Can you turn today's site notes into a client-ready update?",
    },
  });

  async function runWorkflow(workflow: AgentWorkflow, payload: unknown) {
    setRunningWorkflow(workflow);

    try {
      const response = await postWorkflow(workflow, payload);

      setResponses((current) => ({
        ...current,
        [workflow]: response,
      }));
      toast.success(`${titleForWorkflow(workflow)} completed`);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Agent request failed");
    } finally {
      setRunningWorkflow(null);
    }
  }

  async function mutateApproval(mutation: ApprovalMutation) {
    const response = await fetch("/api/approvals", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(mutation),
    });
    const body = await response.json();

    if (!response.ok) {
      toast.error(body.error ?? "Approval update failed");
      return;
    }

    setApprovalItems((current) =>
      current.map((approval) =>
        approval.id === mutation.id
          ? {
              ...approval,
              payload: mutation.editedPayload ?? approval.payload,
              status: mutation.status,
            }
          : approval,
      ),
    );
    setAuditItems((current) => [
      {
        id: body.audit.id,
        actor: "Current reviewer",
        action: body.audit.action,
        timestamp: body.audit.timestamp,
      },
      ...current,
    ]);
    toast.success(`Approval marked ${mutation.status}`);
  }

  const activeProject = projects[0];
  const availableCount = equipment.filter((item) => item.status === "available").length;
  const pendingApprovals = approvalItems.filter((item) => item.status === "pending").length;

  return (
    <main className="min-h-screen">
      <div className="border-b border-zinc-200 bg-white">
        <div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 py-4 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex items-center gap-3">
              <div className="flex size-11 items-center justify-center rounded-lg bg-emerald-600 text-white">
                <HardHat className="size-6" />
              </div>
              <div>
                <h1 className="text-2xl font-semibold tracking-normal text-zinc-950">
                  ConstructIQ AgentOps
                </h1>
                <p className="text-sm text-zinc-500">
                  {activeProject.name} / {activeProject.client}
                </p>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <Badge variant="success">Supabase RLS ready</Badge>
              <Badge variant="info">pgvector RAG ready</Badge>
              <div className="flex items-center gap-2 rounded-lg border border-zinc-200 px-3 py-2">
                <Switch checked={realtimeMode} onCheckedChange={setRealtimeMode} />
                <span className="text-sm text-zinc-600">Realtime approval feed</span>
              </div>
            </div>
          </div>
          <Tabs defaultValue="command" className="w-full">
            <TabsList className="flex w-full flex-wrap justify-start gap-1 bg-zinc-100 md:w-fit">
              <TabsTrigger value="command">
                <BarChart3 className="mr-2 size-4" />
                Command
              </TabsTrigger>
              <TabsTrigger value="agents">
                <Bot className="mr-2 size-4" />
                Agents
              </TabsTrigger>
              <TabsTrigger value="documents">
                <FileSearch className="mr-2 size-4" />
                Documents
              </TabsTrigger>
              <TabsTrigger value="equipment">
                <Truck className="mr-2 size-4" />
                Equipment
              </TabsTrigger>
              <TabsTrigger value="approvals">
                <ClipboardCheck className="mr-2 size-4" />
                Approvals
              </TabsTrigger>
            </TabsList>

            <TabsContent value="command">
              <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
                <MetricTile
                  icon={Gauge}
                  label="Overall Progress"
                  value={`${activeProject.progress}%`}
                  detail={`${activeProject.scheduleVarianceDays} day schedule variance`}
                />
                <MetricTile
                  icon={ShieldAlert}
                  label="Safety Score"
                  value={`${activeProject.safetyScore}%`}
                  detail={`${activeProject.openRisks} open operational risks`}
                />
                <MetricTile
                  icon={PackageCheck}
                  label="Equipment Available"
                  value={`${availableCount}/${equipment.length}`}
                  detail="Inventory synced to rental requests"
                />
                <MetricTile
                  icon={Clock3}
                  label="Pending Reviews"
                  value={`${pendingApprovals}`}
                  detail="Human-in-the-loop actions"
                />
              </div>

              <div className="mt-4 grid gap-4 xl:grid-cols-[1.35fr_0.65fr]">
                <Card>
                  <CardHeader>
                    <CardTitle>Progress Intelligence</CardTitle>
                    <CardDescription>
                      Planned work, actual progress, and AI report volume.
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="h-72">
                    <ProgressIntelligenceChart data={weeklyProgress} />
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle>AI Workflow Mix</CardTitle>
                    <CardDescription>Agent workload by operational lane.</CardDescription>
                  </CardHeader>
                  <CardContent className="h-72">
                    <WorkflowMixChart data={workflowVolume} />
                  </CardContent>
                </Card>
              </div>

              <div className="mt-4 grid gap-4 lg:grid-cols-3">
                {routing.map((route) => (
                  <Card key={route.workflow}>
                    <CardContent className="space-y-3 p-4">
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <p className="text-sm font-semibold text-zinc-950">
                            {titleForWorkflow(route.workflow)}
                          </p>
                          <p className="text-xs leading-5 text-zinc-500">
                            {route.primary.reason}
                          </p>
                        </div>
                        <Badge variant="outline">{route.primary.provider}</Badge>
                      </div>
                      <p className="truncate rounded-md bg-zinc-50 px-2 py-1 text-xs text-zinc-600">
                        {route.primary.model}
                      </p>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </TabsContent>

            <TabsContent value="agents">
              <div className="grid gap-4 xl:grid-cols-2">
                <Card>
                  <CardHeader>
                    <CardTitle>AI Site Reporting Assistant</CardTitle>
                    <CardDescription>
                      Daily summary, risks, blockers, client copy, and PM notes.
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <form
                      className="space-y-4"
                      onSubmit={siteForm.handleSubmit((values) =>
                        runWorkflow("site-report", values),
                      )}
                    >
                      <div className="grid gap-3 sm:grid-cols-2">
                        <div className="space-y-2">
                          <Label htmlFor="site-project">Project</Label>
                          <Input id="site-project" {...siteForm.register("project")} />
                          <FieldError message={siteForm.formState.errors.project?.message} />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="site-date">Report date</Label>
                          <Input id="site-date" {...siteForm.register("date")} />
                        </div>
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="site-notes">Field notes</Label>
                        <Textarea id="site-notes" {...siteForm.register("rawNotes")} />
                        <FieldError message={siteForm.formState.errors.rawNotes?.message} />
                      </div>
                      <div className="grid gap-3 sm:grid-cols-2">
                        <Textarea
                          aria-label="Labor update"
                          placeholder="Labor update"
                          {...siteForm.register("laborUpdate")}
                        />
                        <Textarea
                          aria-label="Safety notes"
                          placeholder="Safety notes"
                          {...siteForm.register("safetyNotes")}
                        />
                      </div>
                      <Button type="submit" disabled={runningWorkflow === "site-report"}>
                        {runningWorkflow === "site-report" ? (
                          <RefreshCw className="animate-spin" />
                        ) : (
                          <ClipboardCheck />
                        )}
                        Generate Report
                      </Button>
                    </form>
                  </CardContent>
                </Card>

                <ResultPanel response={responses["site-report"]} />

                <Card>
                  <CardHeader>
                    <CardTitle>Material Request Automation</CardTitle>
                    <CardDescription>
                      Item extraction, quantities, urgency, dates, and notes.
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <form
                      className="space-y-4"
                      onSubmit={materialForm.handleSubmit((values) =>
                        runWorkflow("material-request", values),
                      )}
                    >
                      <div className="space-y-2">
                        <Label htmlFor="material-request">Request text</Label>
                        <Textarea
                          id="material-request"
                          {...materialForm.register("request")}
                        />
                        <FieldError message={materialForm.formState.errors.request?.message} />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="material-project">Default project</Label>
                        <Input
                          id="material-project"
                          {...materialForm.register("defaultProject")}
                        />
                      </div>
                      <Button
                        type="submit"
                        variant="success"
                        disabled={runningWorkflow === "material-request"}
                      >
                        {runningWorkflow === "material-request" ? (
                          <RefreshCw className="animate-spin" />
                        ) : (
                          <PackageCheck />
                        )}
                        Parse Request
                      </Button>
                    </form>
                  </CardContent>
                </Card>

                <ResultPanel response={responses["material-request"]} />

                <Card>
                  <CardHeader>
                    <CardTitle>QA/QC Issue Detection</CardTitle>
                    <CardDescription>
                      Category, severity, location, corrective action, and owner.
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <form
                      className="space-y-4"
                      onSubmit={qaqcForm.handleSubmit((values) =>
                        runWorkflow("qaqc-issue", values),
                      )}
                    >
                      <div className="space-y-2">
                        <Label htmlFor="qaqc-description">Issue description</Label>
                        <Textarea
                          id="qaqc-description"
                          {...qaqcForm.register("description")}
                        />
                        <FieldError message={qaqcForm.formState.errors.description?.message} />
                      </div>
                      <Textarea
                        aria-label="Image context"
                        placeholder="Image context"
                        {...qaqcForm.register("imageContext")}
                      />
                      <Button
                        type="submit"
                        variant="outline"
                        disabled={runningWorkflow === "qaqc-issue"}
                      >
                        {runningWorkflow === "qaqc-issue" ? (
                          <RefreshCw className="animate-spin" />
                        ) : (
                          <ShieldAlert />
                        )}
                        Create Issue
                      </Button>
                    </form>
                  </CardContent>
                </Card>

                <ResultPanel response={responses["qaqc-issue"]} />

                <Card>
                  <CardHeader>
                    <CardTitle>AI Client Communication</CardTitle>
                    <CardDescription>
                      WhatsApp, email, weekly updates, and delay explanations.
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <form
                      className="space-y-4"
                      onSubmit={clientForm.handleSubmit((values) =>
                        runWorkflow("client-update", values),
                      )}
                    >
                      <div className="grid gap-3 sm:grid-cols-2">
                        <div className="space-y-2">
                          <Label>Format</Label>
                          <Select
                            defaultValue="email"
                            onValueChange={(value) =>
                              clientForm.setValue(
                                "format",
                                value as NonNullable<ClientUpdateFormValues["format"]>,
                              )
                            }
                          >
                            <SelectTrigger>
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="email">Email</SelectItem>
                              <SelectItem value="whatsapp">WhatsApp</SelectItem>
                              <SelectItem value="client-report">Client Report</SelectItem>
                              <SelectItem value="delay-explanation">
                                Delay Explanation
                              </SelectItem>
                              <SelectItem value="weekly-summary">
                                Weekly Summary
                              </SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="client-project">Project</Label>
                          <Input id="client-project" {...clientForm.register("project")} />
                        </div>
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="client-facts">Project facts</Label>
                        <Textarea id="client-facts" {...clientForm.register("facts")} />
                        <FieldError message={clientForm.formState.errors.facts?.message} />
                      </div>
                      <Button
                        type="submit"
                        disabled={runningWorkflow === "client-update"}
                      >
                        {runningWorkflow === "client-update" ? (
                          <RefreshCw className="animate-spin" />
                        ) : (
                          <MessageSquareText />
                        )}
                        Draft Update
                      </Button>
                    </form>
                  </CardContent>
                </Card>

                <ResultPanel response={responses["client-update"]} />
              </div>
            </TabsContent>

            <TabsContent value="documents">
              <div className="grid gap-4 xl:grid-cols-[0.8fr_1.2fr]">
                <Card>
                  <CardHeader>
                    <CardTitle>RAG Document Assistant</CardTitle>
                    <CardDescription>
                      BOQs, tenders, scopes, specifications, reports, contracts, and SOPs.
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <form
                      className="space-y-4"
                      onSubmit={ragForm.handleSubmit((values) =>
                        runWorkflow("rag-search", values),
                      )}
                    >
                      <div className="space-y-2">
                        <Label htmlFor="rag-query">Search question</Label>
                        <Textarea id="rag-query" {...ragForm.register("query")} />
                        <FieldError message={ragForm.formState.errors.query?.message} />
                      </div>
                      <div className="grid gap-3 sm:grid-cols-2">
                        <Input
                          aria-label="RAG project"
                          {...ragForm.register("project")}
                        />
                        <Input
                          aria-label="Result limit"
                          type="number"
                          min={1}
                          max={8}
                          {...ragForm.register("limit", { valueAsNumber: true })}
                        />
                      </div>
                      <Button type="submit" disabled={runningWorkflow === "rag-search"}>
                        {runningWorkflow === "rag-search" ? (
                          <RefreshCw className="animate-spin" />
                        ) : (
                          <FileSearch />
                        )}
                        Search Documents
                      </Button>
                    </form>
                  </CardContent>
                </Card>

                <div className="space-y-4">
                  <ResultPanel response={responses["rag-search"]} />
                  <div className="grid gap-3 md:grid-cols-2">
                    {documents.map((document) => (
                      <Card key={document.id}>
                        <CardContent className="space-y-2 p-4">
                          <div className="flex items-center justify-between gap-3">
                            <p className="text-sm font-semibold text-zinc-950">
                              {document.title}
                            </p>
                            <Badge variant="outline">{document.type}</Badge>
                          </div>
                          <p className="text-xs font-medium text-emerald-700">
                            {document.section}
                          </p>
                          <p className="line-clamp-3 text-sm leading-6 text-zinc-600">
                            {document.content}
                          </p>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                </div>
              </div>
            </TabsContent>

            <TabsContent value="equipment">
              <div className="grid gap-4 xl:grid-cols-[1.1fr_0.9fr]">
                <Card>
                  <CardHeader>
                    <CardTitle>Equipment Rental Management</CardTitle>
                    <CardDescription>
                      Inventory, rental state, maintenance risk, and utilization.
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="overflow-hidden rounded-lg border border-zinc-200">
                      <table className="w-full text-left text-sm">
                        <thead className="bg-zinc-50 text-xs uppercase text-zinc-500">
                          <tr>
                            <th className="px-3 py-3">Equipment</th>
                            <th className="px-3 py-3">Status</th>
                            <th className="px-3 py-3">Utilization</th>
                            <th className="px-3 py-3">Maintenance</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-zinc-200 bg-white">
                          {equipment.map((item) => (
                            <tr key={item.id}>
                              <td className="px-3 py-3">
                                <p className="font-medium text-zinc-950">{item.name}</p>
                                <p className="text-xs text-zinc-500">{item.location}</p>
                              </td>
                              <td className="px-3 py-3">
                                <Badge
                                  variant={
                                    item.status === "available"
                                      ? "success"
                                      : item.status === "maintenance"
                                        ? "danger"
                                        : "warning"
                                  }
                                >
                                  {item.status}
                                </Badge>
                              </td>
                              <td className="px-3 py-3">
                                <div className="min-w-28 space-y-2">
                                  <Progress value={item.utilizationPercent} />
                                  <span className="text-xs text-zinc-500">
                                    {item.utilizationPercent}%
                                  </span>
                                </div>
                              </td>
                              <td className="px-3 py-3 text-zinc-600">
                                {item.nextMaintenanceDate}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </CardContent>
                </Card>

                <div className="space-y-4">
                  <Card>
                    <CardHeader>
                      <CardTitle>Allocation Recommendation</CardTitle>
                      <CardDescription>
                        AI allocation from request, status, cost, and maintenance.
                      </CardDescription>
                    </CardHeader>
                    <CardContent>
                      <form
                        className="space-y-4"
                        onSubmit={(event) => {
                          event.preventDefault();
                          const formData = new FormData(event.currentTarget);
                          runWorkflow("equipment-allocation", {
                            project: "Downtown Tower Fit-Out",
                            request: String(formData.get("equipmentRequest")),
                            equipment,
                          });
                        }}
                      >
                        <Textarea
                          name="equipmentRequest"
                          defaultValue="Need a scissor lift for Level 12 ceiling works for 2 days with low maintenance risk."
                        />
                        <Button
                          type="submit"
                          variant="success"
                          disabled={runningWorkflow === "equipment-allocation"}
                        >
                          {runningWorkflow === "equipment-allocation" ? (
                            <RefreshCw className="animate-spin" />
                          ) : (
                            <Truck />
                          )}
                          Recommend Allocation
                        </Button>
                      </form>
                    </CardContent>
                  </Card>
                  <ResultPanel response={responses["equipment-allocation"]} />
                </div>
              </div>
            </TabsContent>

            <TabsContent value="approvals">
              <div className="grid gap-4 xl:grid-cols-[1.2fr_0.8fr]">
                <Card>
                  <CardHeader>
                    <CardTitle>Human-in-the-Loop Approval Center</CardTitle>
                    <CardDescription>
                      Review, approve, edit, reject, mark as sent, and audit AI actions.
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    {approvalItems.map((approval) => (
                      <div
                        key={approval.id}
                        className="rounded-lg border border-zinc-200 bg-white p-4"
                      >
                        <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
                          <div className="space-y-2">
                            <div className="flex flex-wrap items-center gap-2">
                              <Badge variant={statusVariant(approval.status)}>
                                {approval.status}
                              </Badge>
                              <Badge variant="outline">
                                {titleForWorkflow(approval.workflow)}
                              </Badge>
                            </div>
                            <div>
                              <p className="font-semibold text-zinc-950">
                                {approval.title}
                              </p>
                              <p className="text-sm text-zinc-500">
                                {approval.project} / {approval.assignedTo}
                              </p>
                            </div>
                            <pre className="max-h-28 overflow-auto rounded-md bg-zinc-50 p-3 text-xs leading-5 text-zinc-700">
                              {JSON.stringify(approval.payload, null, 2)}
                            </pre>
                          </div>
                          <div className="flex flex-wrap gap-2">
                            <Button
                              size="sm"
                              variant="success"
                              onClick={() =>
                                mutateApproval({ id: approval.id, status: "approved" })
                              }
                            >
                              <Check />
                              Approve
                            </Button>
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() =>
                                mutateApproval({
                                  id: approval.id,
                                  status: "edited",
                                  editedPayload: {
                                    ...approval.payload,
                                    reviewerNote: "PM reviewed and edited before release.",
                                  },
                                })
                              }
                            >
                              <PenLine />
                              Edit
                            </Button>
                            <Button
                              size="sm"
                              variant="secondary"
                              onClick={() =>
                                mutateApproval({ id: approval.id, status: "sent" })
                              }
                            >
                              <Send />
                              Sent
                            </Button>
                            <Button
                              size="sm"
                              variant="destructive"
                              onClick={() =>
                                mutateApproval({ id: approval.id, status: "rejected" })
                              }
                            >
                              <X />
                              Reject
                            </Button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle>Audit Activity</CardTitle>
                    <CardDescription>
                      Approval activity and AI action traceability.
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    {auditItems.map((item, index) => (
                      <div key={item.id} className="flex gap-3">
                        <div className="flex flex-col items-center">
                          <div className="flex size-8 items-center justify-center rounded-full bg-cyan-50 text-cyan-700">
                            <Activity className="size-4" />
                          </div>
                          {index < auditItems.length - 1 ? (
                            <Separator orientation="vertical" className="min-h-10" />
                          ) : null}
                        </div>
                        <div className="pb-4">
                          <p className="text-sm font-medium text-zinc-950">
                            {item.action}
                          </p>
                          <p className="text-xs text-zinc-500">
                            {item.actor} / {new Date(item.timestamp).toLocaleString()}
                          </p>
                        </div>
                      </div>
                    ))}
                  </CardContent>
                </Card>
              </div>
            </TabsContent>
          </Tabs>
        </div>
      </div>

      <div className="mx-auto grid max-w-7xl gap-4 px-4 py-4 sm:px-6 lg:grid-cols-[0.7fr_0.3fr] lg:px-8">
        <Card>
          <CardHeader>
            <CardTitle>Realtime Operations Assistant</CardTitle>
            <CardDescription>
              Fast triage, workflow routing, and field-office handoff.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form
              className="grid gap-3 md:grid-cols-[1fr_auto]"
              onSubmit={chatForm.handleSubmit((values) =>
                runWorkflow("realtime-chat", values),
              )}
            >
              <Input
                aria-label="Realtime assistant message"
                {...chatForm.register("message")}
              />
              <Button type="submit" disabled={runningWorkflow === "realtime-chat"}>
                {runningWorkflow === "realtime-chat" ? (
                  <RefreshCw className="animate-spin" />
                ) : (
                  <Send />
                )}
                Ask
              </Button>
            </form>
            {responses["realtime-chat"] ? (
              <div className="mt-4">
                <ResultPanel response={responses["realtime-chat"]} />
              </div>
            ) : null}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Risk Snapshot</CardTitle>
            <CardDescription>Schedule, safety, procurement, and QA/QC.</CardDescription>
          </CardHeader>
          <CardContent className="h-56">
              <RiskSnapshotChart data={projects} />
          </CardContent>
        </Card>
      </div>
    </main>
  );
}
