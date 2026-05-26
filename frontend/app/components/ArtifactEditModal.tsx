"use client";

import { FormEvent, useState } from "react";
import { type Artifact } from "@/app/lib/mockData";

type ArtifactEditModalProps = {
  artifact: Artifact | null;
  isOpen: boolean;
  onClose: () => void;
  onSave: (artifact: Artifact) => Promise<void>;
};

const priorities: Artifact["priority"][] = ["Critical", "High", "Medium", "Low"];
const statuses: Artifact["status"][] = ["Draft", "In Review", "Approved", "Suspect"];

function createEmptyArtifact(): Artifact {
  return {
    id: crypto.randomUUID(),
    key: "NEW",
    title: "",
    type: "Requirement",
    priority: "Medium",
    status: "Draft",
    owner: "",
    changed: "Just now",
    description: "",
  };
}

export default function ArtifactEditModal({
  artifact,
  isOpen,
  onClose,
  onSave,
}: ArtifactEditModalProps) {
  const [draft, setDraft] = useState<Artifact>(() => artifact ?? createEmptyArtifact());
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) {
    return null;
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsSaving(true);
    setError(null);

    try {
      await onSave({
        ...draft,
        changed: "Just now",
      });
      onClose();
    } catch (saveError) {
      setError(
        saveError instanceof Error ? saveError.message : "Could not save artifact."
      );
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <div className="modal-backdrop" role="presentation">
      <section className="relationship-modal" role="dialog" aria-modal="true">
        <div className="modal-header">
          <div>
            <p className="eyebrow">Artifact editor</p>
            <h2>{artifact ? `Edit ${artifact.key}` : "Create artifact"}</h2>
            <p>Saved locally now. Backend persistence connects when artifact endpoints are ready.</p>
          </div>
          <button className="icon-button" type="button" onClick={onClose}>
            Close
          </button>
        </div>

        {error ? (
          <div className="notice-state error-state" role="alert">
            {error}
          </div>
        ) : null}

        <form className="edit-form" onSubmit={handleSubmit}>
          <label className="field-block field-span-2">
            Title
            <input
              value={draft.title}
              onChange={(event) =>
                setDraft((current) => ({ ...current, title: event.target.value }))
              }
              required
            />
          </label>

          <label className="field-block">
            Priority
            <select
              value={draft.priority}
              onChange={(event) =>
                setDraft((current) => ({
                  ...current,
                  priority: event.target.value as Artifact["priority"],
                }))
              }
            >
              {priorities.map((priority) => (
                <option key={priority} value={priority}>
                  {priority}
                </option>
              ))}
            </select>
          </label>

          <label className="field-block">
            Status
            <select
              value={draft.status}
              onChange={(event) =>
                setDraft((current) => ({
                  ...current,
                  status: event.target.value as Artifact["status"],
                }))
              }
            >
              {statuses.map((status) => (
                <option key={status} value={status}>
                  {status}
                </option>
              ))}
            </select>
          </label>

          <label className="field-block">
            Owner
            <input
              value={draft.owner}
              onChange={(event) =>
                setDraft((current) => ({ ...current, owner: event.target.value }))
              }
              required
            />
          </label>

          <label className="field-block">
            Type
            <input
              value={draft.type}
              onChange={(event) =>
                setDraft((current) => ({ ...current, type: event.target.value }))
              }
              required
            />
          </label>

          <label className="field-block field-span-2">
            Description
            <textarea
              value={draft.description}
              onChange={(event) =>
                setDraft((current) => ({
                  ...current,
                  description: event.target.value,
                }))
              }
              rows={5}
              required
            />
          </label>

          <div className="modal-actions field-span-2">
            <button className="secondary-button" type="button" onClick={onClose}>
              Cancel
            </button>
            <button className="primary-button" type="submit" disabled={isSaving}>
              {isSaving ? "Saving" : "Save draft"}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}
