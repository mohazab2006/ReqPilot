package com.cira.requirementmanagement.application.usecases.impl;

import com.cira.requirementmanagement.application.usecases.AskAi;
import com.cira.requirementmanagement.domain.aiintegration.facade.AiIntegrationFacade;
import lombok.AllArgsConstructor;
import org.springframework.stereotype.Component;

@Component
@AllArgsConstructor
public class AskAiImpl implements AskAi {
    private final AiIntegrationFacade aiIntegrationFacade;

    @Override
    public String askAi(String question) {
        return this.aiIntegrationFacade.askAi(question);
    }
}
