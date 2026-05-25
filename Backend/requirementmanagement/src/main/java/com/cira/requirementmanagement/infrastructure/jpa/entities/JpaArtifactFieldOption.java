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
        name = "artifact_field_option",
        uniqueConstraints = {
                @UniqueConstraint(
                        name = "uq_artifact_field_option_definition_key",
                        columnNames = {"field_definition_id", "option_key"}
                )
        }
)
public class JpaArtifactFieldOption {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @ManyToOne(optional = false)
    @JoinColumn(name = "field_definition_id", nullable = false)
    private JpaArtifactFieldDefinition fieldDefinition;

    @Column(name = "option_key", nullable = false, length = 100)
    private String optionKey;

    @Column(name = "display_name", nullable = false, length = 255)
    private String displayName;

    @Column(name = "sort_order", nullable = false)
    private Integer sortOrder;

    @PrePersist
    void prePersist() {
        if (sortOrder == null) {
            sortOrder = 0;
        }
    }
}