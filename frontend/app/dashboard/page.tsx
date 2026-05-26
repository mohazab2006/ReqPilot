import ArtifactTable from "@/app/components/ArtifactTable";
import AppShell from "@/app/components/AppShell";
import MetricStrip from "@/app/components/MetricStrip";
import { mockArtifacts, mockArtifactTypes } from "@/app/lib/mockData";

const metrics = [
  { label: "Artifacts", value: String(mockArtifacts.length), detail: "Total tracked items" },
  { label: "Artifact Types", value: String(mockArtifactTypes.length), detail: "Defined templates" },
  { label: "High Priority", value: "0", detail: "Need attention" },
  { label: "Recently Changed", value: "0", detail: "Updated this week" },
];

export default function ProjectDashboardPage() {
  return (
    <AppShell
      title="Dashboard"
      subtitle="Project health, recent changes, and artifact activity."
    >
      <MetricStrip metrics={metrics} />
      <ArtifactTable />
    </AppShell>
  );
}
