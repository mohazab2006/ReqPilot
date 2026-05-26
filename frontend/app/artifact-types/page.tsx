import AppShell from "@/app/components/AppShell";
import ArtifactTypeManager from "@/app/components/ArtifactTypeManager";

export default function ArtifactTypesPage() {
  return (
    <AppShell
      title="Artifact types"
      subtitle="Review project templates, prefixes, and system-owned types."
    >
      <ArtifactTypeManager />
    </AppShell>
  );
}
