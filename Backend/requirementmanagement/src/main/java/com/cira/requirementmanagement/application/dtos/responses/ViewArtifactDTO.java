package com.cira.requirementmanagement.application.dtos.responses;

import com.cira.requirementmanagement.domain.artifactmanagement.entities.ArtifactType;
import java.time.Instant;
import java.util.UUID;

public record ViewArtifactDTO(
    UUID id,
    ArtifactType artifactType,
    Integer artifactNumber,
    String title,
    Instant createdAt,
    Instant modifiedAt,
    String createdBy) {}
