import { ConstructIQDashboard } from "@/components/dashboard/constructiq-dashboard";
import {
  demoApprovals,
  demoAuditTrail,
  demoDocuments,
  demoEquipment,
  demoProjects,
  weeklyProgressData,
  workflowVolumeData,
} from "@/lib/data/demo";
import { describeRouting } from "@/lib/ai/model-router";

export default function Home() {
  return (
    <ConstructIQDashboard
      approvals={demoApprovals}
      auditTrail={demoAuditTrail}
      documents={demoDocuments}
      equipment={demoEquipment}
      projects={demoProjects}
      routing={describeRouting()}
      weeklyProgress={weeklyProgressData}
      workflowVolume={workflowVolumeData}
    />
  );
}
