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
        name = "relationship_type",
        uniqueConstraints = {
                @UniqueConstraint(
                        name = "uq_relationship_type_project_name",
                        columnNames = {"project_id", "name"}
                )
        }
)
public class JpaRelationshipType {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @ManyToOne(optional = false)
    @JoinColumn(name = "project_id", nullable = false)
    private JpaProject project;

    @Column(nullable = false, length = 100)
    private String name;

    @Column(name = "forward_label", nullable = false, length = 100)
    private String forwardLabel;

    @Column(name = "reverse_label", nullable = false, length = 100)
    private String reverseLabel;

    @Column(nullable = false)
    private Boolean directional;

    @Column(name = "system_type", nullable = false)
    private Boolean systemType;

    @PrePersist
    void prePersist() {
        if (directional == null) {
            directional = true;
        }

        if (systemType == null) {
            systemType = false;
        }
    }
}