package com.cira.requirementmanagement.domain.aiintegration.facade.impl;

import com.cira.requirementmanagement.domain.aiintegration.facade.AiIntegrationFacade;
import com.cira.requirementmanagement.infrastructure.external.agent.AgentApiClient;
import lombok.AllArgsConstructor;
import org.springframework.stereotype.Component;

@Component
@AllArgsConstructor
public class AiIntegrationFacadeImpl implements AiIntegrationFacade {
  private final AgentApiClient agentApiClient;

  @Override
  public String askAi(String question) {
    return this.agentApiClient.askAi(question);
  }

  @Override
  public boolean ingestArtifacts() {
    return this.agentApiClient.ingestArtifacts();
  }
}
