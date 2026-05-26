package com.cira.requirementmanagement.domain.aiintegration.facade;

public interface AiIntegrationFacade {
    String askAi(String question);
    boolean ingestArtifacts();
}
