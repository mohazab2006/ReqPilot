package com.cira.requirementmanagement.application.dtos.responses.converters;

import com.cira.requirementmanagement.application.dtos.responses.ViewArtifactTypeDTO;
import com.cira.requirementmanagement.domain.artifactmanagement.entities.ArtifactType;
import org.mapstruct.Mapper;

import java.util.List;

@Mapper(componentModel = "spring")
public interface ViewArtifactTypeDtoConverter {
  List<ViewArtifactTypeDTO> convert(List<ArtifactType> artifactTypes);
}
