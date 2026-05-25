package com.cira.requirementmanagement.application.dtos.responses;

import java.time.Instant;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class ViewArtifactTypeDTO {
    private String name;
    private String prefix;
    private Boolean systemType;
    private Instant createdAt;
}
