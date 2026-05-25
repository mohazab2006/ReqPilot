package com.cira.requirementmanagement.domain.artifactmanagement.entities;

import java.util.UUID;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import tools.jackson.databind.JsonNode;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ArtifactFieldValue {

    private UUID id;
    private Artifact artifact;
    private ArtifactFieldDefinition fieldDefinition;
    private JsonNode value;
}
