import {
  type Artifact,
  type ArtifactType,
  type Relationship,
} from "@/app/lib/mockData";

const API_BASE_URL =
  process.env.NEXT_PUBLIC_BACKEND_URL ?? "http://localhost:8080";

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

export async function ingestArtifacts(): Promise<boolean> {
  const response = await fetch(`${API_BASE_URL}/aiintegration/ingest/artifacts`, {
    method: "POST",
  });

  if (!response.ok) {
    throw new Error(`Artifact ingestion failed with status ${response.status}`);
  }

  return response.json() as Promise<boolean>;
}

export async function getArtifactTypes(): Promise<ArtifactType[]> {
  try {
    const response = await fetch(`${API_BASE_URL}/artifactmanagement/artifacttype/all`, {
      cache: "no-store",
    });

    if (!response.ok) {
      throw new Error(`Artifact type request failed with status ${response.status}`);
    }

    return ((await response.json()) as ArtifactType[] | null) ?? [];
  } catch {
    return [];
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

    return ((await response.json()) as Artifact[] | null) ?? [];
  } catch {
    return [];
  }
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
      `${API_BASE_URL}/artifactmanagement/artifactrelationship/all`,
      {
        cache: "no-store",
      }
    );

    if (!response.ok) {
      throw new Error(`Relationship request failed with status ${response.status}`);
    }

    return ((await response.json()) as Relationship[] | null) ?? [];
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
      `${API_BASE_URL}/artifactmanagement/artifactrelationship`,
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
