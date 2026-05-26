import AppShell from "@/app/components/AppShell";
import { getArtifactTypes } from "@/app/lib/api";

export default async function ArtifactTypesPage() {
  const artifactTypes = await getArtifactTypes();

  return (
    <AppShell
      title="Artifact types"
      subtitle="Review project templates, prefixes, and system-owned types."
    >
      <section className="data-surface">
        <div className="section-header">
          <div>
            <p className="eyebrow">Backend catalog</p>
            <h2>Type catalog</h2>
            <p>Loaded from Spring Boot when available.</p>
          </div>
          <button className="primary-button" type="button">
            Create type
          </button>
        </div>

        <div className="table-scroll">
          <table className="artifact-table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Prefix</th>
                <th>Ownership</th>
                <th>Created</th>
              </tr>
            </thead>
            <tbody>
              {artifactTypes.length > 0 ? (
                artifactTypes.map((type) => (
                  <tr key={`${type.prefix}-${type.name}`}>
                    <td>
                      <strong>{type.name}</strong>
                    </td>
                    <td>{type.prefix}</td>
                    <td>
                      <span className="badge">
                        {type.systemType ? "System" : "Custom"}
                      </span>
                    </td>
                    <td>{new Date(type.createdAt).toLocaleDateString()}</td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={4}>
                    <div className="empty-state compact">
                      <strong>No artifact types yet</strong>
                      <span>Start the backend or create artifact types when the endpoint is ready.</span>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </AppShell>
  );
}
