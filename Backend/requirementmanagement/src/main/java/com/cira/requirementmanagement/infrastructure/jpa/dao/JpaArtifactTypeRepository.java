package com.cira.requirementmanagement.infrastructure.jpa.dao;

import com.cira.requirementmanagement.infrastructure.jpa.entities.JpaArtifactType;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.Optional;
import java.util.UUID;

public interface JpaArtifactTypeRepository extends JpaRepository<JpaArtifactType, UUID> {

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("""
        select at
        from JpaArtifactType at
        where at.id = :id
    """)
    Optional<JpaArtifactType> findByIdForUpdate(@Param("id") UUID id);

    /* Note: This is an example of artifact creation. Make sure it is all in one transaction!
        ArtifactType artifactType = artifactTypeRepository
            .findByIdForUpdate(artifactTypeId)
            .orElseThrow();

        int number = artifactType.consumeNextArtifactNumber();

        Artifact artifact = Artifact.builder()
            .project(artifactType.getProject())
            .artifactType(artifactType)
            .artifactNumber(number)
            .title(request.title())
            .createdBy(currentUser)
            .build();

        artifactRepository.save(artifact);
     */
}