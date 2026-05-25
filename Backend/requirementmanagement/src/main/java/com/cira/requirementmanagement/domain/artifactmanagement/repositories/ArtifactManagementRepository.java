package com.cira.requirementmanagement.domain.artifactmanagement.repositories;

import com.cira.requirementmanagement.domain.artifactmanagement.entities.ArtifactType;

import java.util.List;

public interface ArtifactManagementRepository {
    List<ArtifactType> getAllArtifactTypes();
}
