package com.cira.requirementmanagement.adapters.repositories;

import com.cira.requirementmanagement.adapters.repositories.converters.ArtifactManagementJpaConverter;
import com.cira.requirementmanagement.domain.artifactmanagement.entities.ArtifactType;
import com.cira.requirementmanagement.domain.artifactmanagement.repositories.ArtifactManagementRepository;
import java.util.List;

import com.cira.requirementmanagement.infrastructure.jpa.dao.JpaArtifactTypeRepository;
import lombok.AllArgsConstructor;
import org.springframework.stereotype.Component;

@Component
@AllArgsConstructor
public class ArtifactManagementJpaAdapter implements ArtifactManagementRepository {
    private final JpaArtifactTypeRepository jpaArtifactTypeRepository;

    private final ArtifactManagementJpaConverter artifactManagementJpaConverter;

    @Override
    public List<ArtifactType> getAllArtifactTypes() {
        return this.artifactManagementJpaConverter.convert(this.jpaArtifactTypeRepository.findAll());
    }
}
