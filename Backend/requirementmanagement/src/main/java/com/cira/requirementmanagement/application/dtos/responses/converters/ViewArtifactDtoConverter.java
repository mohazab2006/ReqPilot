package com.cira.requirementmanagement.application.dtos.responses.converters;

import com.cira.requirementmanagement.application.dtos.responses.ViewArtifactDTO;
import com.cira.requirementmanagement.domain.artifactmanagement.entities.Artifact;
import org.mapstruct.Mapper;

import java.util.List;

@Mapper(componentModel = "spring")
public interface ViewArtifactDtoConverter {
  List<ViewArtifactDTO> convert(List<Artifact> artifacts);
}
