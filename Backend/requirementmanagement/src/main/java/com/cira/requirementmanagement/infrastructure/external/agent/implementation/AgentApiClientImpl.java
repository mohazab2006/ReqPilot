package com.cira.requirementmanagement.infrastructure.external.agent.implementation;

import com.cira.requirementmanagement.infrastructure.external.agent.AgentApiClient;
import com.cira.requirementmanagement.infrastructure.external.dtos.AskAIRequestDTO;
import lombok.AllArgsConstructor;
import org.springframework.stereotype.Component;
import org.springframework.web.reactive.function.client.WebClient;

@Component
@AllArgsConstructor
public class AgentApiClientImpl implements AgentApiClient {
  private static final String BASE_URL = "http://localhost:8001/api";
  private static final int DEFAULT_TOP_K = 5;

  private final WebClient webClient;

  @Override
  public String askAi(String question) {
    final String url = BASE_URL + "/chat";

    try {
      final String response =
          this.webClient
              .post()
              .uri(url)
              .bodyValue(new AskAIRequestDTO(question, DEFAULT_TOP_K))
              .retrieve()
              .bodyToMono(String.class)
              .block();

      return response;
    } catch (Exception e) {
      return "Error: " + e.getMessage();
    }
  }

  @Override
  public boolean ingestArtifacts() {
    final String url = BASE_URL + "/ingest/artifacts";

    try {
      this.webClient.post().uri(url).retrieve().bodyToMono(String.class).block();
      return true;
    } catch (Exception e) {
      System.out.println("Error: " + e.getMessage());
      return false;
    }
  }
}
