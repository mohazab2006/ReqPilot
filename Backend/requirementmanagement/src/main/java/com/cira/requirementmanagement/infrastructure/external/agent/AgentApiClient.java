package com.cira.requirementmanagement.infrastructure.external.agent;

public interface AgentApiClient {
    String askAi(String question);

    boolean ingestArtifacts();
}
