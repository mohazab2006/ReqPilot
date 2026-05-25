package com.cira.requirementmanagement.domain.artifactmanagement.entities;

import java.time.Instant;
import java.util.UUID;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ArtifactRelationship {

    private UUID id;
    private Project project;
    private Artifact sourceArtifact;
    private Artifact targetArtifact;
    private ArtifactRelationshipType relationshipType;
    private Instant createdAt;
    private String createdBy;
}
