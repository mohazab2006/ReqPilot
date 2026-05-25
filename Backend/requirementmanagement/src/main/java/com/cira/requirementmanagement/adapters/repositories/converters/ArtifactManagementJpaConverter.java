package com.cira.requirementmanagement.adapters.repositories.converters;

import com.cira.requirementmanagement.domain.artifactmanagement.entities.ArtifactType;
import com.cira.requirementmanagement.infrastructure.jpa.entities.JpaArtifactType;
import org.mapstruct.Mapper;

import java.util.List;

@Mapper(componentModel = "spring")
public interface ArtifactManagementJpaConverter {
    public List<ArtifactType> convert(List<JpaArtifactType> jpaArtifactTypes);
}
