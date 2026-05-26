"use client";

import { KeyboardEvent, useMemo, useState } from "react";
import {
  relationshipTypes as defaultRelationshipTypes,
  type Artifact,
  type Relationship,
} from "@/app/lib/mockData";
import { createRelationship } from "@/app/lib/api";

type RelationshipModalProps = {
  sourceArtifact: Artifact;
  artifacts: Artifact[];
  isOpen: boolean;
  onClose: () => void;
  onCreate?: (relationship: Relationship) => void;
  relationshipTypeOptions?: string[];
};

export default function RelationshipModal({
  sourceArtifact,
  artifacts,
  isOpen,
  onClose,
  onCreate,
  relationshipTypeOptions = defaultRelationshipTypes,
}: RelationshipModalProps) {
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);
  const [selectedTarget, setSelectedTarget] = useState<Artifact | null>(null);
  const [relationshipType, setRelationshipType] = useState(
    relationshipTypeOptions[0] ?? defaultRelationshipTypes[0]
  );
  const [isSaving, setIsSaving] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  const results = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();

    return artifacts
      .filter((artifact) => artifact.id !== sourceArtifact.id)
      .filter((artifact) => {
        if (!normalizedQuery) {
          return true;
        }

        return [
          artifact.key,
          artifact.title,
          artifact.type,
          artifact.status,
        ].some((value) => value.toLowerCase().includes(normalizedQuery));
      })
      .slice(0, 5);
  }, [artifacts, query, sourceArtifact.id]);

  if (!isOpen) {
    return null;
  }

  function handleKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setActiveIndex((current) => Math.min(current + 1, results.length - 1));
    }

    if (event.key === "ArrowUp") {
      event.preventDefault();
      setActiveIndex((current) => Math.max(current - 1, 0));
    }

    if (event.key === "Enter" && results[activeIndex]) {
      event.preventDefault();
      setSelectedTarget(results[activeIndex]);
    }
  }

  async function handleCreateRelationship() {
    if (!selectedTarget) {
      return;
    }

    setIsSaving(true);
    setNotice(null);

    const didPersist = await createRelationship(
      sourceArtifact.id,
      selectedTarget.id,
      relationshipType
    );

    onCreate?.({
      id: crypto.randomUUID(),
      sourceArtifactId: sourceArtifact.id,
      targetArtifactId: selectedTarget.id,
      sourceKey: sourceArtifact.key,
      sourceTitle: sourceArtifact.title,
      targetKey: selectedTarget.key,
      targetTitle: selectedTarget.title,
      type: relationshipType,
      createdBy: "Project member",
    });

    setIsSaving(false);

    if (didPersist) {
      onClose();
      return;
    }

    setNotice(
      "Relationship added locally. Backend relationship creation is not connected yet."
    );
  }

  return (
    <div className="modal-backdrop" role="presentation">
      <section className="relationship-modal" role="dialog" aria-modal="true">
        <div className="modal-header">
          <div>
            <p className="eyebrow">UC-010</p>
            <h2>Create relationship</h2>
            <p>
              Link a source artifact to a target artifact with a clear relationship
              type.
            </p>
          </div>
          <button className="icon-button" type="button" onClick={onClose}>
            Close
          </button>
        </div>

        <div className="relationship-form-grid">
          <label className="field-block">
            Source artifact
            <input value={`${sourceArtifact.key} - ${sourceArtifact.title}`} readOnly />
          </label>

          <label className="field-block">
            Relationship type
            <select
              value={relationshipType}
              onChange={(event) => setRelationshipType(event.target.value)}
            >
              {relationshipTypeOptions.map((type) => (
                <option key={type} value={type}>
                  {type}
                </option>
              ))}
            </select>
          </label>
        </div>

        <label className="field-block">
          Target artifact
          <input
            value={query}
            onChange={(event) => {
              setQuery(event.target.value);
              setActiveIndex(0);
            }}
            onKeyDown={handleKeyDown}
            placeholder="Search by key, title, type, or status"
          />
        </label>

        {notice ? (
          <div className="notice-state" role="status">
            {notice}
          </div>
        ) : null}

        <div className="autocomplete-list" role="listbox">
          {results.length > 0 ? (
            results.map((artifact, index) => (
              <button
                className={
                  selectedTarget?.id === artifact.id || activeIndex === index
                    ? "autocomplete-option active"
                    : "autocomplete-option"
                }
                key={artifact.id}
                type="button"
                onClick={() => setSelectedTarget(artifact)}
              >
                <strong>{artifact.key}</strong>
                <span>{artifact.title}</span>
                <small>
                  {artifact.type} / {artifact.status}
                </small>
              </button>
            ))
          ) : (
            <div className="empty-state compact">
              <strong>No matching artifacts</strong>
              <span>Try a requirement key, title, type, or status.</span>
            </div>
          )}
        </div>

        <div className="relationship-preview">
          <span>Preview</span>
          <strong>
            {sourceArtifact.key} {relationshipType}{" "}
            {selectedTarget ? selectedTarget.key : "target artifact"}
          </strong>
        </div>

        <div className="modal-actions">
          <button className="secondary-button" type="button" onClick={onClose}>
            Cancel
          </button>
          <button
            className="primary-button"
            type="button"
            disabled={!selectedTarget || isSaving}
            onClick={handleCreateRelationship}
          >
            {isSaving ? "Creating" : "Create relationship"}
          </button>
        </div>
      </section>
    </div>
  );
}
