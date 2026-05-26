"use client";

import { useEffect, useMemo, useState } from "react";
import RelationshipModal from "@/app/components/RelationshipModal";
import {
  deleteRelationship,
  getArtifacts,
  getRelationships,
  getRelationshipTypes,
} from "@/app/lib/api";
import {
  relationshipTypes as defaultRelationshipTypes,
  type Artifact,
  type Relationship,
} from "@/app/lib/mockData";

type LoadState = "loading" | "ready" | "error";

export default function RelationshipManager() {
  const [relationships, setRelationships] = useState<Relationship[]>([]);
  const [artifacts, setArtifacts] = useState<Artifact[]>([]);
  const [relationshipTypes, setRelationshipTypes] = useState<string[]>(
    defaultRelationshipTypes
  );
  const [selectedSource, setSelectedSource] = useState<Artifact | null>(null);
  const [relationshipToDelete, setRelationshipToDelete] =
    useState<Relationship | null>(null);
  const [loadState, setLoadState] = useState<LoadState>("loading");
  const [notice, setNotice] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState("");

  useEffect(() => {
    let isMounted = true;

    async function loadTraceability() {
      setLoadState("loading");

      try {
        const [loadedArtifacts, loadedRelationships, loadedRelationshipTypes] =
          await Promise.all([
            getArtifacts(),
            getRelationships(),
            getRelationshipTypes(),
          ]);

        if (!isMounted) {
          return;
        }

        setArtifacts(loadedArtifacts);
        setRelationships(loadedRelationships);
        setRelationshipTypes(
          loadedRelationshipTypes.length > 0
            ? loadedRelationshipTypes
            : defaultRelationshipTypes
        );
        setLoadState("ready");
      } catch {
        if (isMounted) {
          setArtifacts([]);
          setRelationships([]);
          setLoadState("error");
        }
      }
    }

    loadTraceability();

    return () => {
      isMounted = false;
    };
  }, []);

  const filteredRelationships = useMemo(() => {
    const normalizedSearch = searchTerm.trim().toLowerCase();

    if (!normalizedSearch) {
      return relationships;
    }

    return relationships.filter((relationship) =>
      [
        relationship.sourceKey,
        relationship.sourceTitle,
        relationship.type,
        relationship.targetKey,
        relationship.targetTitle,
      ].some((value) => value.toLowerCase().includes(normalizedSearch))
    );
  }, [relationships, searchTerm]);

  async function handleDeleteRelationship(relationship: Relationship) {
    const didPersist = await deleteRelationship(relationship.id);

    setRelationships((current) =>
      current.filter((currentRelationship) => currentRelationship.id !== relationship.id)
    );
    setRelationshipToDelete(null);
    setNotice(
      didPersist
        ? "Delete request sent through Spring Boot."
        : "Relationship removed from the local traceability view. Backend delete is not connected yet."
    );
  }

  function handleCreateRelationship(relationship: Relationship) {
    setRelationships((current) => [relationship, ...current]);
    setNotice(
      "Relationship added to the traceability view. Sync again after backend persistence is connected."
    );
  }

  return (
    <>
      <section className="data-surface relationship-surface">
        <div className="section-header">
          <div>
            <p className="eyebrow">Traceability</p>
            <h2>Relationships</h2>
            <p>Inspect links between project artifacts.</p>
          </div>
          <button
            className="primary-button"
            type="button"
            disabled={artifacts.length === 0}
            onClick={() => setSelectedSource(artifacts[0] ?? null)}
          >
            Create relationship
          </button>
        </div>

        {notice ? (
          <div className="notice-state" role="status">
            {notice}
          </div>
        ) : null}

        <div className="toolbar compact-toolbar">
          <label>
            Search relationships
            <input
              type="text"
              value={searchTerm}
              onChange={(event) => setSearchTerm(event.target.value)}
              placeholder="Search source, type, or target"
            />
          </label>

          <label>
            Source artifact
            <select
              value={selectedSource?.id ?? ""}
              onChange={(event) =>
                setSelectedSource(
                  artifacts.find((artifact) => artifact.id === event.target.value) ??
                    null
                )
              }
              disabled={artifacts.length === 0}
            >
              <option value="">Select artifact</option>
              {artifacts.map((artifact) => (
                <option key={artifact.id} value={artifact.id}>
                  {artifact.key} - {artifact.title}
                </option>
              ))}
            </select>
          </label>
        </div>

        <div className="relationship-list">
          {loadState === "loading" ? (
            <div className="empty-state">
              <strong>Loading relationships</strong>
              <span>Checking the backend traceability register.</span>
            </div>
          ) : loadState === "error" ? (
            <div className="empty-state">
              <strong>Could not load relationships</strong>
              <span>Spring Boot did not return relationship data.</span>
            </div>
          ) : filteredRelationships.length > 0 ? (
            filteredRelationships.map((relationship) => (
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
                <button
                  className="secondary-button danger-button"
                  type="button"
                  onClick={() => setRelationshipToDelete(relationship)}
                >
                  Delete
                </button>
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

      {selectedSource ? (
        <RelationshipModal
          sourceArtifact={selectedSource}
          artifacts={artifacts}
          isOpen={Boolean(selectedSource)}
          onClose={() => setSelectedSource(null)}
          onCreate={handleCreateRelationship}
          relationshipTypeOptions={relationshipTypes}
        />
      ) : null}

      {relationshipToDelete ? (
        <div className="modal-backdrop" role="presentation">
          <section className="relationship-modal" role="dialog" aria-modal="true">
            <div className="modal-header">
              <div>
                <p className="eyebrow">Delete relationship</p>
                <h2>Remove traceability link</h2>
                <p>This removes the relationship from the current view.</p>
              </div>
              <button
                className="icon-button"
                type="button"
                onClick={() => setRelationshipToDelete(null)}
              >
                Close
              </button>
            </div>

            <div className="relationship-preview">
              <span>Selected link</span>
              <strong>
                {relationshipToDelete.sourceKey} {relationshipToDelete.type}{" "}
                {relationshipToDelete.targetKey}
              </strong>
            </div>

            <div className="modal-actions">
              <button
                className="secondary-button"
                type="button"
                onClick={() => setRelationshipToDelete(null)}
              >
                Cancel
              </button>
              <button
                className="primary-button"
                type="button"
                onClick={() => handleDeleteRelationship(relationshipToDelete)}
              >
                Delete relationship
              </button>
            </div>
          </section>
        </div>
      ) : null}
    </>
  );
}
