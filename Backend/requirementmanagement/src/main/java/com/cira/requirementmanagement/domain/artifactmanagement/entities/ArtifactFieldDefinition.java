package com.cira.requirementmanagement.domain.artifactmanagement.entities;

import com.cira.requirementmanagement.domain.artifactmanagement.enums.ArtifactFieldType;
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
public class ArtifactFieldDefinition {

    private UUID id;
    private ArtifactType artifactType;
    private String fieldKey;
    private String displayName;
    private ArtifactFieldType fieldType;
    private Boolean required;
    private Boolean systemField;
    private Integer sortOrder;
}
