import ArtifactTable from "@/app/components/ArtifactTable";
import AppShell from "@/app/components/AppShell";
import DashboardOverview from "@/app/components/DashboardOverview";

export default function ProjectDashboardPage() {
  return (
    <AppShell
      title="Dashboard"
      subtitle="Project health, recent changes, and artifact activity."
    >
      <DashboardOverview />
      <ArtifactTable />
    </AppShell>
  );
}
