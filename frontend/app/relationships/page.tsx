import AppShell from "@/app/components/AppShell";
import ArtifactTable from "@/app/components/ArtifactTable";
import RelationshipManager from "@/app/components/RelationshipManager";

export default function RelationshipsPage() {
  return (
    <AppShell
      title="Relationships"
      subtitle="Trace links between project artifacts and create new relationships."
    >
      <RelationshipManager />
      <ArtifactTable />
    </AppShell>
  );
}
