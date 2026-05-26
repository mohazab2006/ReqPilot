import AppShell from "@/app/components/AppShell";
import ArtifactTable from "@/app/components/ArtifactTable";
import { mockRelationships } from "@/app/lib/mockData";

export default function RelationshipsPage() {
  return (
    <AppShell
      title="Relationships"
      subtitle="Trace links between project artifacts and create new relationships."
    >
      <section className="data-surface relationship-surface">
        <div className="section-header">
          <div>
            <p className="eyebrow">Traceability</p>
            <h2>Existing relationships</h2>
            <p>Relationship endpoints are not connected yet.</p>
          </div>
        </div>

        <div className="relationship-list">
          {mockRelationships.length > 0 ? (
            mockRelationships.map((relationship) => (
              <article className="relationship-row" key={relationship.id}>
                <div>
                  <strong>{relationship.sourceKey}</strong>
                  <span>{relationship.sourceTitle}</span>
                </div>
                <span className="relationship-type">{relationship.type}</span>
                <div>
                  <strong>{relationship.targetKey}</strong>
                  <span>{relationship.targetTitle}</span>
                </div>
              </article>
            ))
          ) : (
            <div className="empty-state">
              <strong>No relationships yet</strong>
              <span>Create artifacts first, then link them together.</span>
            </div>
          )}
        </div>
      </section>

      <ArtifactTable />
    </AppShell>
  );
}
