package com.cira.requirementmanagement.adapters.repositories.converters;

import com.cira.requirementmanagement.domain.artifactmanagement.entities.ArtifactType;
import com.cira.requirementmanagement.infrastructure.jpa.entities.JpaArtifactType;
import java.util.List;
import org.mapstruct.Mapper;

@Mapper(componentModel = "spring")
public interface ArtifactManagementJpaConverter {
    List<ArtifactType> convert(List<JpaArtifactType> jpaArtifactTypes);
}
