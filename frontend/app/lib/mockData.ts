export type Artifact = {
  id: string;
  key: string;
  title: string;
  type: string;
  priority: "Critical" | "High" | "Medium" | "Low";
  status: "Draft" | "In Review" | "Approved" | "Suspect";
  owner: string;
  changed: string;
  description: string;
};

export type ArtifactType = {
  id?: string;
  name: string;
  prefix: string;
  systemType: boolean;
  createdAt: string;
};

export type Relationship = {
  id: string;
  sourceArtifactId?: string;
  targetArtifactId?: string;
  sourceKey: string;
  type: string;
  targetKey: string;
  sourceTitle: string;
  targetTitle: string;
  createdBy: string;
};

export const mockArtifacts: Artifact[] = [];

export const mockArtifactTypes: ArtifactType[] = [];

export const mockRelationships: Relationship[] = [];

export const relationshipTypes = [
  "verifies",
  "depends_on",
  "duplicates",
  "blocks",
  "relates_to",
];
