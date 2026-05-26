package com.cira.requirementmanagement.adapters.services.implementation;

import com.cira.requirementmanagement.application.services.AgentService;
import com.cira.requirementmanagement.infrastructure.external.agent.AgentApiClient;
import lombok.AllArgsConstructor;
import org.springframework.stereotype.Component;

@Component
@AllArgsConstructor
public class AgentServiceAdapter implements AgentService {
    private final AgentApiClient agentApiClient;

    @Override
    public String askAi(String question) {
        return this.agentApiClient.askAi(question);
    }
}
