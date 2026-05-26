package com.cira.requirementmanagement.infrastructure.jpa.entities;

import jakarta.persistence.CascadeType;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.OneToMany;
import jakarta.persistence.PrePersist;
import jakarta.persistence.Table;
import jakarta.persistence.UniqueConstraint;
import java.time.Instant;
import java.util.ArrayList;
import java.util.List;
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
    name = "artifact_type",
    uniqueConstraints = {
      @UniqueConstraint(
          name = "uq_artifact_type_project_name",
          columnNames = {"project_id", "name"}),
      @UniqueConstraint(
          name = "uq_artifact_type_project_prefix",
          columnNames = {"project_id", "prefix"})
    })
public class JpaArtifactType {

  @Id
  @GeneratedValue(strategy = GenerationType.UUID)
  private UUID id;

  @ManyToOne(optional = false)
  @JoinColumn(name = "project_id", nullable = false)
  private JpaProject project;

  @Column(nullable = false, length = 100)
  private String name;

  @Column(nullable = false, length = 20)
  private String prefix;

  @Column(name = "next_artifact_number", nullable = false)
  private Integer nextArtifactNumber;

  @Column(name = "system_type", nullable = false)
  private Boolean systemType;

  @Column(name = "created_at", nullable = false)
  private Instant createdAt;

  @OneToMany(
          mappedBy = "artifactType"
  )
  @Builder.Default
  private List<JpaArtifactFieldDefinition> artifactFieldDefinitions = new ArrayList<>();

  @PrePersist
  void prePersist() {
    if (nextArtifactNumber == null) {
      nextArtifactNumber = 1;
    }

    if (systemType == null) {
      systemType = false;
    }

    if (createdAt == null) {
      createdAt = Instant.now();
    }
  }

  public int consumeNextArtifactNumber() {
    int current = nextArtifactNumber;
    nextArtifactNumber++;
    return current;
  }
}
