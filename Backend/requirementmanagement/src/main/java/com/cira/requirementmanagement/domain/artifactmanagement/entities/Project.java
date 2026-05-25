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
public class Project {

    private UUID id;
    private String name;
    private String projectKey;
    private Instant createdAt;
}
