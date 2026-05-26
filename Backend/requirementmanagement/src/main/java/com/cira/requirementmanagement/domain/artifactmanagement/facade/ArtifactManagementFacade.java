package com.cira.requirementmanagement.domain.artifactmanagement.facade;

import com.cira.requirementmanagement.domain.artifactmanagement.entities.Artifact;
import com.cira.requirementmanagement.domain.artifactmanagement.entities.ArtifactType;
import java.util.List;

public interface ArtifactManagementFacade {
  List<ArtifactType> getAllArtifactTypes();
  List<Artifact> getAllArtifacts();
}
