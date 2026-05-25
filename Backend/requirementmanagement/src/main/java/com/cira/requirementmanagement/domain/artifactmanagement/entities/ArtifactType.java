package com.cira.requirementmanagement.domain.artifactmanagement.entities;

import java.time.Instant;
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
public class ArtifactType {

    private UUID id;
    private Project project;
    private String name;
    private String prefix;
    private Integer nextArtifactNumber;
    private Boolean systemType;
    private Instant createdAt;
    private List<ArtifactFieldDefinition> artifactFieldDefinitions;
}
