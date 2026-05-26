import AppShell from "@/app/components/AppShell";
import ArtifactTable from "@/app/components/ArtifactTable";

export default function ArtifactsPage() {
  return (
    <AppShell
      title="Artifacts"
      subtitle="Manage requirements, issues, tests, specs, and use cases."
    >
      <ArtifactTable />
    </AppShell>
  );
}
