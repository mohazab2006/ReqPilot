package com.cira.requirementmanagement.domain.artifactmanagement.entities;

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
public class Artifact {

    private UUID id;
    private Project project;
    private ArtifactType artifactType;
    private Integer artifactNumber;
    private String title;
    private Instant createdAt;
    private Instant modifiedAt;
    private String createdBy;

    public String getDisplayId() {
        if (artifactType == null || artifactType.getPrefix() == null || artifactNumber == null) {
            return null;
        }

        return artifactType.getPrefix() + "-" + String.format("%02d", artifactNumber);
    }
}
