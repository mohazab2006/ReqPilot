package com.cira.requirementmanagement.domain.artifactmanagement.entities;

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
public class ArtifactFieldOption {

    private UUID id;
    private ArtifactFieldDefinition fieldDefinition;
    private String optionKey;
    private String displayName;
    private Integer sortOrder;
}
