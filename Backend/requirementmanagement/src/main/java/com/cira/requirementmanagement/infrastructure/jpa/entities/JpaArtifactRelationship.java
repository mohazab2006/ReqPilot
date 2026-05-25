package com.cira.requirementmanagement.infrastructure.jpa.entities;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.PrePersist;
import jakarta.persistence.Table;
import jakarta.persistence.UniqueConstraint;

import java.time.Instant;
import java.util.UUID;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Entity
@Table(
        name = "artifact_relationship",
        uniqueConstraints = {
                @UniqueConstraint(
                        name = "uq_artifact_relationship_source_target_type",
                        columnNames = {
                                "source_artifact_id",
                                "target_artifact_id",
                                "relationship_type_id"
                        }
                )
        }
)
public class JpaArtifactRelationship {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @ManyToOne(optional = false)
    @JoinColumn(name = "project_id", nullable = false)
    private JpaProject project;

    @ManyToOne(optional = false)
    @JoinColumn(name = "source_artifact_id", nullable = false)
    private JpaArtifact sourceArtifact;

    @ManyToOne(optional = false)
    @JoinColumn(name = "target_artifact_id", nullable = false)
    private JpaArtifact targetArtifact;

    @ManyToOne(optional = false)
    @JoinColumn(name = "relationship_type_id", nullable = false)
    private JpaRelationshipType relationshipType;

    @Column(name = "created_at", nullable = false)
    private Instant createdAt;

    @Column(name = "created_by", length = 255)
    private String createdBy;

    @PrePersist
    void prePersist() {
        if (createdAt == null) {
            createdAt = Instant.now();
        }
    }
}