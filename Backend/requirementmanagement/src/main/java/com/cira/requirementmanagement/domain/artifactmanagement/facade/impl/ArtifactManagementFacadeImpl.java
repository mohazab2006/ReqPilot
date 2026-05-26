package com.cira.requirementmanagement.domain.artifactmanagement.facade.impl;

import com.cira.requirementmanagement.domain.artifactmanagement.entities.Artifact;
import com.cira.requirementmanagement.domain.artifactmanagement.entities.ArtifactType;
import com.cira.requirementmanagement.domain.artifactmanagement.facade.ArtifactManagementFacade;
import com.cira.requirementmanagement.domain.artifactmanagement.repositories.ArtifactManagementRepository;
import java.util.List;
import lombok.AllArgsConstructor;
import org.springframework.stereotype.Component;

@Component
@AllArgsConstructor
public class ArtifactManagementFacadeImpl implements ArtifactManagementFacade {
  private final ArtifactManagementRepository artifactManagementRepository;

  @Override
  public List<ArtifactType> getAllArtifactTypes() {
    return this.artifactManagementRepository.getAllArtifactTypes();
  }

  @Override
  public List<Artifact> getAllArtifacts() {
    return List.of();
  }
}
