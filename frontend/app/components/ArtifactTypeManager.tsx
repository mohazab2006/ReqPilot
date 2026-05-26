"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";
import { getArtifactTypes } from "@/app/lib/api";
import { type ArtifactType } from "@/app/lib/mockData";

type DraftArtifactType = {
  name: string;
  prefix: string;
  systemType: boolean;
};

type ModalMode = "create" | "edit" | "delete";

const emptyDraft: DraftArtifactType = {
  name: "",
  prefix: "",
  systemType: false,
};

function getArtifactTypeKey(type: ArtifactType) {
  return type.id ?? `${type.prefix}-${type.name}`;
}

export default function ArtifactTypeManager() {
  const [artifactTypes, setArtifactTypes] = useState<ArtifactType[]>([]);
  const [selectedType, setSelectedType] = useState<ArtifactType | null>(null);
  const [draft, setDraft] = useState<DraftArtifactType>(emptyDraft);
  const [modalMode, setModalMode] = useState<ModalMode | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [localNotice, setLocalNotice] = useState<string | null>(null);

  const sortedArtifactTypes = useMemo(() => {
    return [...artifactTypes].sort((a, b) => a.name.localeCompare(b.name));
  }, [artifactTypes]);

  useEffect(() => {
    let isMounted = true;

    async function loadArtifactTypes() {
      setIsLoading(true);
      setError(null);

      try {
        const loadedTypes = await getArtifactTypes();

        if (isMounted) {
          setArtifactTypes(loadedTypes);
        }
      } catch (requestError) {
        if (isMounted) {
          setError(
            requestError instanceof Error
              ? requestError.message
              : "Could not load artifact types."
          );
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    }

    loadArtifactTypes();

    return () => {
      isMounted = false;
    };
  }, []);

  function openCreateModal() {
    setSelectedType(null);
    setDraft(emptyDraft);
    setModalMode("create");
    setLocalNotice(null);
  }

  function openEditModal(type: ArtifactType) {
    setSelectedType(type);
    setDraft({
      name: type.name,
      prefix: type.prefix,
      systemType: type.systemType,
    });
    setModalMode("edit");
    setLocalNotice(null);
  }

  function openDeleteModal(type: ArtifactType) {
    setSelectedType(type);
    setModalMode("delete");
    setLocalNotice(null);
  }

  function closeModal() {
    setModalMode(null);
    setSelectedType(null);
    setDraft(emptyDraft);
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (modalMode === "create") {
      const nextType: ArtifactType = {
        id: crypto.randomUUID(),
        name: draft.name.trim(),
        prefix: draft.prefix.trim().toUpperCase(),
        systemType: draft.systemType,
        createdAt: new Date().toISOString(),
      };

      setArtifactTypes((current) => [...current, nextType]);
      setLocalNotice(
        "Artifact type created locally. Backend create endpoint is not connected yet."
      );
      closeModal();
      return;
    }

    if (modalMode === "edit" && selectedType) {
      setArtifactTypes((current) =>
        current.map((type) =>
          getArtifactTypeKey(type) === getArtifactTypeKey(selectedType)
            ? {
                ...type,
                name: draft.name.trim(),
                prefix: draft.prefix.trim().toUpperCase(),
                systemType: draft.systemType,
              }
            : type
        )
      );
      setLocalNotice(
        "Artifact type updated locally. Backend edit endpoint is not connected yet."
      );
      closeModal();
    }
  }

  function handleDelete() {
    if (!selectedType) {
      return;
    }

    setArtifactTypes((current) =>
      current.filter((type) => getArtifactTypeKey(type) !== getArtifactTypeKey(selectedType))
    );
    setLocalNotice(
      "Artifact type removed locally. Backend delete endpoint is not connected yet."
    );
    closeModal();
  }

  return (
    <section className="data-surface">
      <div className="section-header">
        <div>
          <p className="eyebrow">Backend catalog</p>
          <h2>Type catalog</h2>
          <p>Loaded from Spring Boot when available.</p>
        </div>
        <button className="primary-button" type="button" onClick={openCreateModal}>
          Create type
        </button>
      </div>

      {localNotice ? (
        <div className="notice-state" role="status">
          {localNotice}
        </div>
      ) : null}

      {error ? (
        <div className="empty-state">
          <strong>Could not load artifact types</strong>
          <span>{error}</span>
        </div>
      ) : (
        <div className="table-scroll">
          <table className="artifact-table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Prefix</th>
                <th>Ownership</th>
                <th>Created</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                <tr>
                  <td colSpan={5}>
                    <div className="empty-state compact">
                      <strong>Loading artifact types</strong>
                      <span>Checking the backend type catalog.</span>
                    </div>
                  </td>
                </tr>
              ) : sortedArtifactTypes.length > 0 ? (
                sortedArtifactTypes.map((type) => (
                  <tr key={getArtifactTypeKey(type)}>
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
                    <td>
                      <div className="table-actions">
                        <button
                          className="secondary-button"
                          type="button"
                          onClick={() => openEditModal(type)}
                        >
                          Edit
                        </button>
                        <button
                          className="secondary-button"
                          type="button"
                          onClick={() => openDeleteModal(type)}
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={5}>
                    <div className="empty-state compact">
                      <strong>No artifact types yet</strong>
                      <span>Start the backend or create a local draft type.</span>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      {modalMode === "create" || modalMode === "edit" ? (
        <div className="modal-backdrop" role="presentation">
          <section className="relationship-modal" role="dialog" aria-modal="true">
            <div className="modal-header">
              <div>
                <p className="eyebrow">Artifact type</p>
                <h2>{modalMode === "create" ? "Create type" : "Edit type"}</h2>
                <p>Local draft only until backend mutation endpoints are connected.</p>
              </div>
              <button className="icon-button" type="button" onClick={closeModal}>
                Close
              </button>
            </div>

            <form className="edit-form" onSubmit={handleSubmit}>
              <label className="field-block">
                Name
                <input
                  value={draft.name}
                  onChange={(event) =>
                    setDraft((current) => ({ ...current, name: event.target.value }))
                  }
                  required
                />
              </label>

              <label className="field-block">
                Prefix
                <input
                  value={draft.prefix}
                  onChange={(event) =>
                    setDraft((current) => ({ ...current, prefix: event.target.value }))
                  }
                  required
                />
              </label>

              <label className="checkbox-row field-span-2">
                <input
                  type="checkbox"
                  checked={draft.systemType}
                  onChange={(event) =>
                    setDraft((current) => ({
                      ...current,
                      systemType: event.target.checked,
                    }))
                  }
                />
                System-owned type
              </label>

              <div className="modal-actions field-span-2">
                <button className="secondary-button" type="button" onClick={closeModal}>
                  Cancel
                </button>
                <button className="primary-button" type="submit">
                  {modalMode === "create" ? "Create local draft" : "Save local draft"}
                </button>
              </div>
            </form>
          </section>
        </div>
      ) : null}

      {modalMode === "delete" && selectedType ? (
        <div className="modal-backdrop" role="presentation">
          <section className="relationship-modal" role="dialog" aria-modal="true">
            <div className="modal-header">
              <div>
                <p className="eyebrow">Artifact type</p>
                <h2>Delete {selectedType.name}</h2>
                <p>This only removes the type from the local UI draft for now.</p>
              </div>
              <button className="icon-button" type="button" onClick={closeModal}>
                Close
              </button>
            </div>

            <div className="modal-actions">
              <button className="secondary-button" type="button" onClick={closeModal}>
                Cancel
              </button>
              <button className="primary-button" type="button" onClick={handleDelete}>
                Delete local draft
              </button>
            </div>
          </section>
        </div>
      ) : null}
    </section>
  );
}
