package com.cira.requirementmanagement.infrastructure.web.controllers;

import com.cira.requirementmanagement.application.dtos.responses.ViewArtifactTypeDTO;
import com.cira.requirementmanagement.application.usecases.ViewAllArtifactTypes;
import java.util.List;
import lombok.AllArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("artifactmanagement")
@AllArgsConstructor
public class ArtifactManagementController {
    private final ViewAllArtifactTypes viewAllArtifactTypes;

    @GetMapping("artifact/all/type/{artifactType}")
    public ResponseEntity<List<ViewArtifactTypeDTO>> viewAllArtifactsOfType(@PathVariable String artifactType) {
        //TODO
        return ResponseEntity.ok(null);
    }

    @GetMapping("artifact/all/titles")
    public ResponseEntity<List<String>> viewAllArtifactTitles() {
        //TODO
        return ResponseEntity.ok(null);
    }

    @GetMapping("artifacttype/all")
    public ResponseEntity<List<ViewArtifactTypeDTO>> getArtifactManagement() {
        return ResponseEntity.ok(this.viewAllArtifactTypes.getArtifactTypes());
    }
}
