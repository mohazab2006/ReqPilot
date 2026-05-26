package com.cira.requirementmanagement.application.dtos.responses;

import java.time.Instant;

public record ViewArtifactTypeDTO(
    String name, String prefix, Boolean systemType, Instant createdAt) {}
