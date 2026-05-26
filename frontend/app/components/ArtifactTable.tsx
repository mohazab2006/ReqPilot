"use client";

import { useEffect, useMemo, useState } from "react";
import ArtifactEditModal from "@/app/components/ArtifactEditModal";
import RelationshipModal from "@/app/components/RelationshipModal";
import { createArtifact, deleteArtifact, getArtifacts, updateArtifact } from "@/app/lib/api";
import { mockArtifacts, type Artifact } from "@/app/lib/mockData";

type LoadState = "loading" | "ready" | "error";

export default function ArtifactTable() {
  const [artifacts, setArtifacts] = useState<Artifact[]>(mockArtifacts);
  const [loadState, setLoadState] = useState<LoadState>("loading");
  const [notice, setNotice] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedType, setSelectedType] = useState("All");
  const [selectedStatus, setSelectedStatus] = useState("All");
  const [selectedArtifact, setSelectedArtifact] = useState<Artifact | null>(
    mockArtifacts[0] ?? null
  );
  const [createDraftKey, setCreateDraftKey] = useState(0);
  const [isRelationshipOpen, setIsRelationshipOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [artifactToDelete, setArtifactToDelete] = useState<Artifact | null>(null);

  useEffect(() => {
    let isMounted = true;

    async function loadArtifacts() {
      setLoadState("loading");

      try {
        const loadedArtifacts = await getArtifacts();

        if (isMounted) {
          setArtifacts(loadedArtifacts);
          setSelectedArtifact(loadedArtifacts[0] ?? null);
          setLoadState("ready");
        }
      } catch {
        if (isMounted) {
          setArtifacts([]);
          setSelectedArtifact(null);
          setLoadState("error");
        }
      }
    }

    loadArtifacts();

    return () => {
      isMounted = false;
    };
  }, []);

  const artifactTypes = useMemo(() => {
    return ["All", ...Array.from(new Set(artifacts.map((artifact) => artifact.type)))];
  }, [artifacts]);

  const statuses = useMemo(() => {
    return ["All", ...Array.from(new Set(artifacts.map((artifact) => artifact.status)))];
  }, [artifacts]);

  const filteredArtifacts = useMemo(() => {
    return artifacts.filter((artifact) => {
      const matchesType =
        selectedType === "All" || artifact.type === selectedType;
      const matchesStatus =
        selectedStatus === "All" || artifact.status === selectedStatus;
      const normalizedSearch = searchTerm.toLowerCase();

      const matchesSearch = [
        artifact.key,
        artifact.title,
        artifact.status,
        artifact.owner,
        artifact.type,
      ].some((value) => value.toLowerCase().includes(normalizedSearch));

      return matchesType && matchesStatus && matchesSearch;
    });
  }, [artifacts, searchTerm, selectedStatus, selectedType]);

  async function handleSaveArtifact(updatedArtifact: Artifact) {
    const isNewArtifact = !artifacts.some(
      (artifact) => artifact.id === updatedArtifact.id
    );
    const didPersist = isNewArtifact
      ? await createArtifact(updatedArtifact)
      : await updateArtifact(updatedArtifact);

    setArtifacts((current) => {
      const exists = current.some((artifact) => artifact.id === updatedArtifact.id);

      if (!exists) {
        return [...current, updatedArtifact];
      }

      return current.map((artifact) =>
        artifact.id === updatedArtifact.id ? updatedArtifact : artifact
      );
    });
    setSelectedArtifact(updatedArtifact);
    setNotice(
      didPersist
        ? "Artifact saved through Spring Boot. It will appear after reload once backend persistence returns artifact data."
        : "Artifact saved as a local draft. Backend artifact persistence is not connected yet."
    );
  }

  async function handleDeleteArtifact(artifact: Artifact) {
    const didPersist = await deleteArtifact(artifact.id);

    setArtifacts((current) =>
      current.filter((currentArtifact) => currentArtifact.id !== artifact.id)
    );
    setSelectedArtifact((current) =>
      current?.id === artifact.id ? null : current
    );
    setArtifactToDelete(null);
    setNotice(
      didPersist
        ? "Delete request sent through Spring Boot."
        : "Artifact removed from the local draft view. Backend delete is not connected yet."
    );
  }

  return (
    <section className="workbench-grid">
      <div className="data-surface">
        <div className="section-header">
          <div>
            <p className="eyebrow">Artifact register</p>
            <h2>Artifacts</h2>
            <p>Search, filter, create, and inspect project artifacts.</p>
          </div>
          <button
            className="primary-button"
            type="button"
            onClick={() => {
              setSelectedArtifact(null);
              setCreateDraftKey((current) => current + 1);
              setIsEditOpen(true);
            }}
          >
            Create artifact
          </button>
        </div>

        {notice ? (
          <div className="notice-state" role="status">
            {notice}
          </div>
        ) : null}

        <div className="toolbar">
          <label>
            Search artifacts
            <input
              type="text"
              value={searchTerm}
              onChange={(event) => setSearchTerm(event.target.value)}
              placeholder="Search key, title, status..."
            />
          </label>

          <label>
            Type
            <select
              value={selectedType}
              onChange={(event) => setSelectedType(event.target.value)}
            >
              {artifactTypes.map((type) => (
                <option key={type} value={type}>
                  {type}
                </option>
              ))}
            </select>
          </label>

          <label>
            Status
            <select
              value={selectedStatus}
              onChange={(event) => setSelectedStatus(event.target.value)}
            >
              {statuses.map((status) => (
                <option key={status} value={status}>
                  {status}
                </option>
              ))}
            </select>
          </label>
        </div>

        <div className="table-scroll">
          <table className="artifact-table">
            <thead>
              <tr>
                <th>Key</th>
                <th>Title</th>
                <th>Type</th>
                <th>Priority</th>
                <th>Status</th>
                <th>Changed</th>
                <th>Owner</th>
              </tr>
            </thead>
            <tbody>
              {loadState === "loading" ? (
                <tr>
                  <td colSpan={7}>
                    <div className="empty-state compact">
                      <strong>Loading artifacts</strong>
                      <span>Checking the backend artifact register.</span>
                    </div>
                  </td>
                </tr>
              ) : loadState === "error" ? (
                <tr>
                  <td colSpan={7}>
                    <div className="empty-state compact">
                      <strong>Could not load artifacts</strong>
                      <span>Spring Boot did not return the artifact register.</span>
                    </div>
                  </td>
                </tr>
              ) : filteredArtifacts.length > 0 ? (
                filteredArtifacts.map((artifact) => (
                  <tr
                    className={selectedArtifact?.id === artifact.id ? "selected" : ""}
                    key={artifact.id}
                    onClick={() => setSelectedArtifact(artifact)}
                  >
                    <td>
                      <strong>{artifact.key}</strong>
                    </td>
                    <td>{artifact.title}</td>
                    <td>{artifact.type}</td>
                    <td>
                      <span className={`badge priority-${artifact.priority.toLowerCase()}`}>
                        {artifact.priority}
                      </span>
                    </td>
                    <td>
                      <span className={`badge status-${artifact.status.toLowerCase().replace(" ", "-")}`}>
                        {artifact.status}
                      </span>
                    </td>
                    <td>{artifact.changed}</td>
                    <td>{artifact.owner}</td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={7}>
                    <div className="empty-state compact">
                      <strong>No artifacts yet</strong>
                      <span>Create an artifact or connect the backend artifact list endpoint.</span>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <aside className="detail-panel">
        {selectedArtifact ? (
          <>
            <p className="eyebrow">Selected artifact</p>
            <h2>{selectedArtifact.key}</h2>
            <h3>{selectedArtifact.title}</h3>
            <p>{selectedArtifact.description}</p>

            <dl className="detail-list">
              <div>
                <dt>Type</dt>
                <dd>{selectedArtifact.type}</dd>
              </div>
              <div>
                <dt>Status</dt>
                <dd>{selectedArtifact.status}</dd>
              </div>
              <div>
                <dt>Owner</dt>
                <dd>{selectedArtifact.owner}</dd>
              </div>
            </dl>

            <div className="detail-actions">
              <button
                className="primary-button"
                type="button"
                onClick={() => setIsEditOpen(true)}
              >
                Edit artifact
              </button>
              <button
                className="secondary-button"
                type="button"
                onClick={() => setIsRelationshipOpen(true)}
              >
                Add relationship
              </button>
              <button
                className="secondary-button danger-button"
                type="button"
                onClick={() => setArtifactToDelete(selectedArtifact)}
              >
                Delete
              </button>
            </div>
          </>
        ) : (
          <div className="empty-state">
            <strong>No artifact selected</strong>
            <span>The project artifact register is empty.</span>
          </div>
        )}
      </aside>

      {selectedArtifact ? (
        <RelationshipModal
          sourceArtifact={selectedArtifact}
          artifacts={artifacts}
          isOpen={isRelationshipOpen}
          onClose={() => setIsRelationshipOpen(false)}
        />
      ) : null}

      <ArtifactEditModal
        key={selectedArtifact?.id ?? `new-${createDraftKey}`}
        artifact={selectedArtifact}
        isOpen={isEditOpen}
        onClose={() => setIsEditOpen(false)}
        onSave={handleSaveArtifact}
      />

      {artifactToDelete ? (
        <div className="modal-backdrop" role="presentation">
          <section className="relationship-modal" role="dialog" aria-modal="true">
            <div className="modal-header">
              <div>
                <p className="eyebrow">Delete artifact</p>
                <h2>Delete {artifactToDelete.key}</h2>
                <p>This removes the item from the current register view.</p>
              </div>
              <button
                className="icon-button"
                type="button"
                onClick={() => setArtifactToDelete(null)}
              >
                Close
              </button>
            </div>

            <div className="delete-summary">
              <strong>{artifactToDelete.title || "Untitled artifact"}</strong>
              <span>{artifactToDelete.type}</span>
            </div>

            <div className="modal-actions">
              <button
                className="secondary-button"
                type="button"
                onClick={() => setArtifactToDelete(null)}
              >
                Cancel
              </button>
              <button
                className="primary-button"
                type="button"
                onClick={() => handleDeleteArtifact(artifactToDelete)}
              >
                Delete artifact
              </button>
            </div>
          </section>
        </div>
      ) : null}
    </section>
  );
}
