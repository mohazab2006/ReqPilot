package com.cira.requirementmanagement.application.usecases.impl;

import com.cira.requirementmanagement.application.usecases.IngestArtifacts;
import com.cira.requirementmanagement.domain.aiintegration.facade.AiIntegrationFacade;
import lombok.AllArgsConstructor;
import org.springframework.stereotype.Component;

@Component
@AllArgsConstructor
public class IngestArtifactsImpl implements IngestArtifacts {
    private final AiIntegrationFacade aiIntegrationFacade;

    @Override
    public boolean ingestArtifacts() {
        return this.aiIntegrationFacade.ingestArtifacts();
    }
}
