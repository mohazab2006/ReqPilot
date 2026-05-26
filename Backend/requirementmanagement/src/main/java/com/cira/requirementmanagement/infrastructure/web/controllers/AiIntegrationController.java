package com.cira.requirementmanagement.infrastructure.web.controllers;

import com.cira.requirementmanagement.application.usecases.AskAi;
import com.cira.requirementmanagement.application.usecases.IngestArtifacts;
import lombok.AllArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("aiintegration")
@AllArgsConstructor
public class AiIntegrationController {
    private final AskAi askAi;
    private final IngestArtifacts ingestArtifacts;

    @PostMapping("askai/{question}")
    public ResponseEntity<String> askAi(@PathVariable String question) {
        return ResponseEntity.ok(this.askAi.askAi(question));
    }
    
    @PostMapping("ingest/artifacts")
    public ResponseEntity<Boolean> ingestArtifacts() {
        return ResponseEntity.ok(this.ingestArtifacts.ingestArtifacts());
    }
}
