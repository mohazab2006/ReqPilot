"use client";

import { useMemo, useState } from "react";

const artifacts = [
  {
    id: "ART-001",
    name: "User login requirement",
    type: "Requirement",
    priority: "High",
    status: "In Review",
    changed: "Today",
    owner: "Project Manager",
  },
  {
    id: "ART-002",
    name: "Password reset user story",
    type: "User Story",
    priority: "Medium",
    status: "Draft",
    changed: "Yesterday",
    owner: "Employee",
  },
  {
    id: "ART-003",
    name: "Authentication API specification",
    type: "Technical Spec",
    priority: "High",
    status: "Approved",
    changed: "2 days ago",
    owner: "Project Manager",
  },
  {
    id: "ART-004",
    name: "Account lockout rule",
    type: "Requirement",
    priority: "Critical",
    status: "Suspect",
    changed: "3 days ago",
    owner: "Project Manager",
  },
  {
    id: "ART-005",
    name: "Login page wireframe",
    type: "Design",
    priority: "Low",
    status: "Draft",
    changed: "4 days ago",
    owner: "Employee",
  },
  {
    id: "ART-006",
    name: "Session timeout policy",
    type: "Requirement",
    priority: "Medium",
    status: "Approved",
    changed: "Last week",
    owner: "Project Manager",
  },
  {
    id: "ART-007",
    name: "Role permission matrix",
    type: "Technical Spec",
    priority: "High",
    status: "In Review",
    changed: "Last week",
    owner: "Project Manager",
  },
  {
    id: "ART-008",
    name: "Delete artifact use case",
    type: "Use Case",
    priority: "Medium",
    status: "Draft",
    changed: "Last week",
    owner: "Employee",
  },
];

export default function ArtifactTable() {
  const [searchTerm, setSearchTerm] = useState<string>("");
  const [selectedType, setSelectedType] = useState<string>("All");

  const artifactTypes = useMemo(() => {
    return ["All", ...Array.from(new Set(artifacts.map((artifact) => artifact.type)))];
  }, []);

  const filteredArtifacts = useMemo(() => {
    return artifacts.filter((artifact) => {
      const matchesType =
        selectedType === "All" || artifact.type === selectedType;

      const matchesSearch =
        artifact.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        artifact.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
        artifact.status.toLowerCase().includes(searchTerm.toLowerCase());

      return matchesType && matchesSearch;
    });
  }, [searchTerm, selectedType]);

  return (
    <div className="artifact-section">
      <div className="artifact-header">
        <div>
          <h2>Artifacts</h2>
          <p>View and filter artifacts for this project.</p>
        </div>

        <button className="create-button">Create Artifact</button>
      </div>

      <div className="artifact-controls">
        <input
          className="artifact-search"
          type="text"
          placeholder="Search artifacts..."
          value={searchTerm}
          onChange={(event: React.ChangeEvent<HTMLInputElement>) =>
            setSearchTerm(event.target.value)
          }
        />

        <select
          className="artifact-filter"
          value={selectedType}
          onChange={(event: React.ChangeEvent<HTMLSelectElement>) =>
            setSelectedType(event.target.value)
          }
        >
          {artifactTypes.map((type) => (
            <option key={type} value={type}>
              {type === "All" ? "All Types" : type}
            </option>
          ))}
        </select>
      </div>

      <div className="artifact-table-wrapper">
        <table className="artifact-table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Name</th>
              <th>Type</th>
              <th>Priority</th>
              <th>Status</th>
              <th>Changed</th>
              <th>Owner</th>
            </tr>
          </thead>

          <tbody>
            {filteredArtifacts.map((artifact) => (
              <tr key={artifact.id}>
                <td>{artifact.id}</td>
                <td>{artifact.name}</td>
                <td>{artifact.type}</td>
                <td>{artifact.priority}</td>
                <td>{artifact.status}</td>
                <td>{artifact.changed}</td>
                <td>{artifact.owner}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}