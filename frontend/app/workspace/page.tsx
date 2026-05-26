"use client";

import { useEffect, useMemo, useState } from "react";
import AiChat, { type AiContextStatus } from "@/app/components/AiChat";
import AppShell from "@/app/components/AppShell";
import MetricStrip from "@/app/components/MetricStrip";
import { demoArtifacts, demoArtifactTypes, demoRelationships } from "@/app/lib/mockData";

const focusItems = [
  "Build the artifact register",
  "Shape project templates",
  "Prepare AI context",
];

const quickLinks = [
  {
    title: "Artifact register",
    description: "Search requirements and project artifacts.",
    href: "/artifacts",
  },
  {
    title: "Artifact types",
    description: "Review templates and prefixes.",
    href: "/artifact-types",
  },
  {
    title: "Relationships",
    description: "Inspect traceability links.",
    href: "/relationships",
  },
];

const aiContextMetric: Record<AiContextStatus, { value: string; detail: string }> = {
  "not-synced": {
    value: "Not synced",
    detail: "Sync artifacts before asking",
  },
  syncing: {
    value: "Syncing",
    detail: "Indexing project context",
  },
  ready: {
    value: "Ready",
    detail: "Project context is searchable",
  },
  empty: {
    value: "Empty",
    detail: "No artifacts were indexed",
  },
  error: {
    value: "Error",
    detail: "Could not sync context",
  },
};

const CONTEXT_STATUS_STORAGE_KEY = "reqspace-ai-context-status";
const CONTEXT_UPDATED_EVENT = "reqspace-ai-context-updated";

function loadAiContextStatus(): AiContextStatus {
  if (typeof window === "undefined") {
    return "not-synced";
  }

  const status = window.localStorage.getItem(CONTEXT_STATUS_STORAGE_KEY);
  if (
    status === "not-synced" ||
    status === "syncing" ||
    status === "ready" ||
    status === "empty" ||
    status === "error"
  ) {
    return status;
  }

  return "not-synced";
}

export default function WorkspacePage() {
  const [aiContextStatus, setAiContextStatus] =
    useState<AiContextStatus>(loadAiContextStatus);

  useEffect(() => {
    function handleContextUpdate() {
      setAiContextStatus(loadAiContextStatus());
    }

    window.addEventListener(CONTEXT_UPDATED_EVENT, handleContextUpdate);
    window.addEventListener("storage", handleContextUpdate);

    return () => {
      window.removeEventListener(CONTEXT_UPDATED_EVENT, handleContextUpdate);
      window.removeEventListener("storage", handleContextUpdate);
    };
  }, []);
  const metrics = useMemo(
    () => [
      {
        label: "Artifacts",
        value: String(demoArtifacts.length),
        detail: "Seeded demo items",
      },
      {
        label: "Types",
        value: String(demoArtifactTypes.length),
        detail: "Requirement, issue, test",
      },
      {
        label: "Links",
        value: String(demoRelationships.length),
        detail: "Traceability records",
      },
      { label: "AI context", ...aiContextMetric[aiContextStatus] },
    ],
    [aiContextStatus]
  );

  return (
    <AppShell
      title="Home"
      subtitle="A focused workspace for requirements, traceability, and project knowledge."
      showChatPanel={false}
    >
      <div className="home-layout">
        <section className="home-canvas">
          <div className="home-brief">
            <span className="home-kicker">Requirement management workspace</span>
            <h2>Welcome back.</h2>
            <p>
              Ask about the project, review artifacts, or continue managing
              requirements from the workspace.
            </p>
            <div className="home-actions">
              <a className="primary-button" href="/artifacts">
                Open artifacts
              </a>
              <a className="secondary-button" href="/relationships">
                Review links
              </a>
            </div>
            <div className="home-focus-grid" aria-label="Suggested focus">
              {focusItems.map((item, index) => (
                <div className="home-focus-item" key={item}>
                  <span>{String(index + 1).padStart(2, "0")}</span>
                  <strong>{item}</strong>
                </div>
              ))}
            </div>
          </div>

          <AiChat
            variant="home"
            onContextStatusChange={setAiContextStatus}
          />
        </section>

        <MetricStrip metrics={metrics} />

        <section className="home-workflow-grid" aria-label="Workspace shortcuts">
          {quickLinks.map((link) => (
            <a className="workflow-tile" href={link.href} key={link.href}>
              <span>{link.title}</span>
              <strong>{link.description}</strong>
              <small>Open workspace</small>
            </a>
          ))}
        </section>
      </div>
    </AppShell>
  );
}
