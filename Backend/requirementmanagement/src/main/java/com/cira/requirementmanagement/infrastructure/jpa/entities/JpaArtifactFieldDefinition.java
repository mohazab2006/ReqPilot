package com.cira.requirementmanagement.infrastructure.jpa.entities;

import com.cira.requirementmanagement.domain.artifactmanagement.enums.ArtifactFieldType;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.PrePersist;
import jakarta.persistence.Table;
import jakarta.persistence.UniqueConstraint;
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
        name = "artifact_field_definition",
        uniqueConstraints = {
                @UniqueConstraint(
                        name = "uq_artifact_field_definition_type_key",
                        columnNames = {"artifact_type_id", "field_key"}
                )
        }
)
public class JpaArtifactFieldDefinition {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @ManyToOne(optional = false)
    @JoinColumn(name = "artifact_type_id", nullable = false)
    private JpaArtifactType artifactType;

    @Column(name = "field_key", nullable = false, length = 100)
    private String fieldKey;

    @Column(name = "display_name", nullable = false, length = 255)
    private String displayName;

    @Enumerated(EnumType.STRING)
    @Column(name = "field_type", nullable = false, length = 50)
    private ArtifactFieldType fieldType;

    @Column(nullable = false)
    private Boolean required;

    @Column(name = "system_field", nullable = false)
    private Boolean systemField;

    @Column(name = "sort_order", nullable = false)
    private Integer sortOrder;

    @PrePersist
    void prePersist() {
        if (required == null) {
            required = false;
        }

        if (systemField == null) {
            systemField = false;
        }

        if (sortOrder == null) {
            sortOrder = 0;
        }
    }
}
