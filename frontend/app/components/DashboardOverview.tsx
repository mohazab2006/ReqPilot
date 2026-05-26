"use client";

import { useEffect, useMemo, useState } from "react";
import MetricStrip from "@/app/components/MetricStrip";
import { getArtifacts, getArtifactTypes, getRelationships } from "@/app/lib/api";
import { type Artifact, type ArtifactType, type Relationship } from "@/app/lib/mockData";

type LoadState = "loading" | "ready" | "error";

function countRecentChanges(artifacts: Artifact[]) {
  const now = Date.now();
  const weekInMs = 7 * 24 * 60 * 60 * 1000;

  return artifacts.filter((artifact) => {
    const changed = new Date(artifact.changed).getTime();
    return !Number.isNaN(changed) && now - changed <= weekInMs;
  }).length;
}

export default function DashboardOverview() {
  const [artifacts, setArtifacts] = useState<Artifact[]>([]);
  const [artifactTypes, setArtifactTypes] = useState<ArtifactType[]>([]);
  const [relationships, setRelationships] = useState<Relationship[]>([]);
  const [loadState, setLoadState] = useState<LoadState>("loading");

  useEffect(() => {
    let isMounted = true;

    async function loadDashboard() {
      setLoadState("loading");

      try {
        const [loadedArtifacts, loadedArtifactTypes, loadedRelationships] =
          await Promise.all([
            getArtifacts(),
            getArtifactTypes(),
            getRelationships(),
          ]);

        if (!isMounted) {
          return;
        }

        setArtifacts(loadedArtifacts);
        setArtifactTypes(loadedArtifactTypes);
        setRelationships(loadedRelationships);
        setLoadState("ready");
      } catch {
        if (isMounted) {
          setArtifacts([]);
          setArtifactTypes([]);
          setRelationships([]);
          setLoadState("error");
        }
      }
    }

    loadDashboard();

    return () => {
      isMounted = false;
    };
  }, []);

  const metrics = useMemo(
    () => [
      {
        label: "Artifacts",
        value: loadState === "loading" ? "-" : String(artifacts.length),
        detail: "Tracked project items",
      },
      {
        label: "Types",
        value: loadState === "loading" ? "-" : String(artifactTypes.length),
        detail: "Artifact templates",
      },
      {
        label: "Links",
        value: loadState === "loading" ? "-" : String(relationships.length),
        detail: "Traceability records",
      },
      {
        label: "Changed",
        value: loadState === "loading" ? "-" : String(countRecentChanges(artifacts)),
        detail: "Updated this week",
      },
    ],
    [artifactTypes.length, artifacts, loadState, relationships.length]
  );

  const needsTraceability = Math.max(artifacts.length - relationships.length, 0);
  const highPriorityCount = artifacts.filter((artifact) =>
    ["Critical", "High"].includes(artifact.priority)
  ).length;

  return (
    <div className="dashboard-overview">
      <MetricStrip metrics={metrics} />

      <section className="dashboard-grid" aria-label="Project overview">
        <article className="dashboard-panel dashboard-panel-wide">
          <p className="eyebrow">Project health</p>
          <h2>
            {loadState === "loading"
              ? "Loading project data"
              : artifacts.length > 0
                ? "Artifact register is ready for review"
                : "No project artifacts yet"}
          </h2>
          <p>
            {loadState === "error"
              ? "Spring Boot did not return dashboard data."
              : artifacts.length > 0
                ? "Use this view to track incomplete work, traceability gaps, and recently changed items."
                : "Create artifact types and artifacts to populate this dashboard."}
          </p>
        </article>

        <article className="dashboard-panel">
          <span className="dashboard-kicker">Priority</span>
          <strong>{highPriorityCount}</strong>
          <p>Critical or high priority artifacts.</p>
        </article>

        <article className="dashboard-panel">
          <span className="dashboard-kicker">Traceability</span>
          <strong>{needsTraceability}</strong>
          <p>Artifacts that may need relationship review.</p>
        </article>
      </section>
    </div>
  );
}
