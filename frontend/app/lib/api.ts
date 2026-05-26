import {
  demoArtifacts,
  demoArtifactTypes,
  demoRelationships,
  type Artifact,
  type ArtifactType,
  type Relationship,
} from "@/app/lib/mockData";

const API_BASE_URL =
  process.env.NEXT_PUBLIC_BACKEND_URL ?? "/api/backend";

type ArtifactResponse = Partial<Artifact> & {
  artifactNumber?: string;
  artifact_number?: string;
  name?: string;
  artifactType?: string | { name?: string };
  artifact_type?: string | { name?: string };
  updatedAt?: string;
  updated_at?: string;
  createdAt?: string;
  created_at?: string;
};

type RelationshipResponse = Partial<Relationship> & {
  sourceArtifactId?: string;
  source_artifact_id?: string;
  targetArtifactId?: string;
  target_artifact_id?: string;
  relationshipType?: string;
  relationship_type?: string | { name?: string };
  sourceArtifact?: ArtifactResponse;
  source_artifact?: ArtifactResponse;
  targetArtifact?: ArtifactResponse;
  target_artifact?: ArtifactResponse;
};

export type AiAnswer = {
  status?: string;
  project_id?: string;
  message?: string;
  answer: string;
  sources?: Array<{
    title?: string;
    source_type?: string;
    source_id?: string | null;
    score?: number;
  }>;
};

export type IngestionResult = {
  ok: boolean;
  artifactsFound?: number;
  documentsIndexed?: number;
  chunksIndexed?: number;
};

export async function askAi(message: string): Promise<AiAnswer> {
  const response = await fetch(
    `${API_BASE_URL}/aiintegration/askai/${encodeURIComponent(message)}`,
    {
      method: "POST",
    }
  );

  if (!response.ok) {
    throw new Error(`AI request failed with status ${response.status}`);
  }

  const text = await response.text();

  try {
    const parsed = JSON.parse(text) as AiAnswer;
    return {
      ...parsed,
      answer: parsed.answer ?? text,
    };
  } catch {
    return {
      answer: text,
    };
  }
}

export async function ingestArtifacts(): Promise<IngestionResult> {
  const response = await fetch(`${API_BASE_URL}/aiintegration/ingest/artifacts`, {
    method: "POST",
  });

  if (!response.ok) {
    throw new Error(`Artifact ingestion failed with status ${response.status}`);
  }

  const text = await response.text();

  try {
    const parsed = JSON.parse(text) as
      | boolean
      | {
          status?: string;
          artifacts_found?: number;
          documents_indexed?: number;
          chunks_indexed?: number;
        };

    if (typeof parsed === "boolean") {
      return { ok: parsed };
    }

    return {
      ok: parsed.status === "ok",
      artifactsFound: parsed.artifacts_found,
      documentsIndexed: parsed.documents_indexed,
      chunksIndexed: parsed.chunks_indexed,
    };
  } catch {
    return { ok: text.trim().toLowerCase() === "true" };
  }
}

export async function getArtifactTypes(): Promise<ArtifactType[]> {
  try {
    const response = await fetch(`${API_BASE_URL}/artifactmanagement/artifacttype/all`, {
      cache: "no-store",
    });

    if (!response.ok) {
      throw new Error(`Artifact type request failed with status ${response.status}`);
    }

    const artifactTypes = ((await response.json()) as ArtifactType[] | null) ?? [];
    return artifactTypes.length > 0 ? artifactTypes : demoArtifactTypes;
  } catch {
    return demoArtifactTypes;
  }
}

export async function getArtifacts(): Promise<Artifact[]> {
  try {
    const response = await fetch(`${API_BASE_URL}/artifactmanagement/artifact/all`, {
      cache: "no-store",
    });

    if (!response.ok) {
      throw new Error(`Artifact request failed with status ${response.status}`);
    }

    const artifacts = ((await response.json()) as ArtifactResponse[] | null) ?? [];
    const normalizedArtifacts = artifacts.map(normalizeArtifact);
    return normalizedArtifacts.length > 0 ? normalizedArtifacts : demoArtifacts;
  } catch {
    return demoArtifacts;
  }
}

function normalizePriority(priority: unknown): Artifact["priority"] {
  if (priority === "Critical" || priority === "High" || priority === "Low") {
    return priority;
  }

  return "Medium";
}

function normalizeStatus(status: unknown): Artifact["status"] {
  if (
    status === "Draft" ||
    status === "In Review" ||
    status === "Approved" ||
    status === "Suspect"
  ) {
    return status;
  }

  return "Draft";
}

function normalizeType(type: ArtifactResponse["artifactType"]) {
  if (typeof type === "string") {
    return type;
  }

  return type?.name;
}

function normalizeChanged(value: unknown) {
  if (typeof value !== "string" || value.length === 0) {
    return "Not available";
  }

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return value;
  }

  return date.toLocaleDateString();
}

function normalizeArtifact(artifact: ArtifactResponse): Artifact {
  return {
    id: artifact.id ?? crypto.randomUUID(),
    key: artifact.key ?? artifact.artifactNumber ?? artifact.artifact_number ?? "ART",
    title: artifact.title ?? artifact.name ?? "Untitled artifact",
    type:
      artifact.type ??
      normalizeType(artifact.artifactType) ??
      normalizeType(artifact.artifact_type) ??
      "Artifact",
    priority: normalizePriority(artifact.priority),
    status: normalizeStatus(artifact.status),
    owner: artifact.owner ?? "Unassigned",
    changed: normalizeChanged(
      artifact.changed ?? artifact.updatedAt ?? artifact.updated_at ?? artifact.createdAt ?? artifact.created_at
    ),
    description: artifact.description ?? "",
  };
}

export async function createArtifact(artifact: Artifact): Promise<boolean> {
  try {
    const response = await fetch(`${API_BASE_URL}/artifactmanagement/artifact`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(artifact),
    });

    return response.ok;
  } catch {
    return false;
  }
}

export async function updateArtifact(artifact: Artifact): Promise<boolean> {
  try {
    const response = await fetch(
      `${API_BASE_URL}/artifactmanagement/artifact/${artifact.id}`,
      {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(artifact),
      }
    );

    return response.ok;
  } catch {
    return false;
  }
}

export async function deleteArtifact(artifactId: string): Promise<boolean> {
  try {
    const response = await fetch(
      `${API_BASE_URL}/artifactmanagement/artifact/${artifactId}`,
      {
        method: "DELETE",
      }
    );

    return response.ok;
  } catch {
    return false;
  }
}

export async function getRelationships(): Promise<Relationship[]> {
  try {
    const response = await fetch(
      `${API_BASE_URL}/artifactmanagement/relationship/artifact/all`,
      {
        cache: "no-store",
      }
    );

    if (!response.ok) {
      throw new Error(`Relationship request failed with status ${response.status}`);
    }

    const relationships =
      ((await response.json()) as RelationshipResponse[] | null) ?? [];
    const normalizedRelationships = relationships.map(normalizeRelationship);
    return normalizedRelationships.length > 0 ? normalizedRelationships : demoRelationships;
  } catch {
    return demoRelationships;
  }
}

export async function getArtifactRelationships(
  artifactId: string
): Promise<Relationship[]> {
  try {
    const response = await fetch(
      `${API_BASE_URL}/artifactmanagement/relationship/artifact/${artifactId}`,
      {
        cache: "no-store",
      }
    );

    if (!response.ok) {
      throw new Error(`Relationship request failed with status ${response.status}`);
    }

    const relationships =
      ((await response.json()) as RelationshipResponse[] | null) ?? [];
    const normalizedRelationships = relationships.map(normalizeRelationship);
    return normalizedRelationships.length > 0 ? normalizedRelationships : demoRelationships;
  } catch {
    return demoRelationships;
  }
}

export async function getRelationshipTypes(): Promise<string[]> {
  try {
    const response = await fetch(
      `${API_BASE_URL}/artifactmanagement/relationshiptype/all`,
      {
        cache: "no-store",
      }
    );

    if (!response.ok) {
      throw new Error(`Relationship type request failed with status ${response.status}`);
    }

    const types = (await response.json()) as
      | string[]
      | Array<{ name?: string }>
      | null;

    if (!types) {
      return [];
    }

    return types
      .map((type) => (typeof type === "string" ? type : type.name))
      .filter((type): type is string => Boolean(type));
  } catch {
    return [];
  }
}

export async function createRelationship(
  sourceArtifactId: string,
  targetArtifactId: string,
  relationshipType: string
): Promise<boolean> {
  try {
    const response = await fetch(
      `${API_BASE_URL}/artifactmanagement/relationship`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          sourceArtifactId,
          targetArtifactId,
          relationshipType,
        }),
      }
    );

    return response.ok;
  } catch {
    return false;
  }
}

export async function deleteRelationship(relationshipId: string): Promise<boolean> {
  try {
    const response = await fetch(
      `${API_BASE_URL}/artifactmanagement/relationship/${relationshipId}`,
      {
        method: "DELETE",
      }
    );

    return response.ok;
  } catch {
    return false;
  }
}

function relationshipTypeName(type: RelationshipResponse["relationship_type"]) {
  if (typeof type === "string") {
    return type;
  }

  return type?.name;
}

function normalizeRelationship(relationship: RelationshipResponse): Relationship {
  const sourceArtifact = relationship.sourceArtifact ?? relationship.source_artifact;
  const targetArtifact = relationship.targetArtifact ?? relationship.target_artifact;

  return {
    id: relationship.id ?? crypto.randomUUID(),
    sourceArtifactId:
      relationship.sourceArtifactId ?? relationship.source_artifact_id,
    targetArtifactId:
      relationship.targetArtifactId ?? relationship.target_artifact_id,
    sourceKey:
      relationship.sourceKey ??
      sourceArtifact?.key ??
      sourceArtifact?.artifactNumber ??
      "Source",
    sourceTitle:
      relationship.sourceTitle ??
      sourceArtifact?.title ??
      sourceArtifact?.name ??
      "Source artifact",
    targetKey:
      relationship.targetKey ??
      targetArtifact?.key ??
      targetArtifact?.artifactNumber ??
      "Target",
    targetTitle:
      relationship.targetTitle ??
      targetArtifact?.title ??
      targetArtifact?.name ??
      "Target artifact",
    type:
      relationship.type ??
      relationship.relationshipType ??
      relationshipTypeName(relationship.relationship_type) ??
      "relates_to",
    createdBy: relationship.createdBy ?? "Project member",
  };
}
