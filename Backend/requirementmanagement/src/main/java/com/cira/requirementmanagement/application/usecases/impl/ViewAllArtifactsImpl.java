package com.cira.requirementmanagement.application.usecases.impl;

import com.cira.requirementmanagement.application.dtos.responses.ViewArtifactDTO;
import com.cira.requirementmanagement.application.dtos.responses.converters.ViewArtifactDtoConverter;
import com.cira.requirementmanagement.application.usecases.ViewAllArtifacts;
import com.cira.requirementmanagement.domain.artifactmanagement.entities.Artifact;
import com.cira.requirementmanagement.domain.artifactmanagement.facade.ArtifactManagementFacade;
import lombok.AllArgsConstructor;
import org.springframework.stereotype.Component;

import java.util.List;

@Component
@AllArgsConstructor
public class ViewAllArtifactsImpl implements ViewAllArtifacts {
  private final ArtifactManagementFacade artifactManagementFacade;

  private final ViewArtifactDtoConverter viewArtifactDtoConverter;

  @Override
  public List<ViewArtifactDTO> viewAllArtifacts() {
    final List<Artifact> artifacts = this.artifactManagementFacade.getAllArtifacts();

    return this.viewArtifactDtoConverter.convert(artifacts);
  }
}
