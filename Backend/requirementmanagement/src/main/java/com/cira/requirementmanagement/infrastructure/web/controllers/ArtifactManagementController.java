package com.cira.requirementmanagement.infrastructure.web.controllers;

import com.cira.requirementmanagement.application.dtos.responses.ViewArtifactDTO;
import com.cira.requirementmanagement.application.dtos.responses.ViewArtifactTypeDTO;
import com.cira.requirementmanagement.application.usecases.ViewAllArtifactTypes;
import java.util.List;
import java.util.UUID;

import com.cira.requirementmanagement.application.usecases.ViewAllArtifacts;
import lombok.AllArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("artifactmanagement")
@AllArgsConstructor
public class ArtifactManagementController {
  private final ViewAllArtifactTypes viewAllArtifactTypes;
  private final ViewAllArtifacts viewAllArtifacts;

  @GetMapping("artifact/all/type/{artifactType}")
  public ResponseEntity<List<ViewArtifactDTO>> viewAllArtifactsOfType(
      @PathVariable String artifactType) {
    // TODO
    return ResponseEntity.ok(null);
  }

  @GetMapping("artifact/all")
  public ResponseEntity<List<ViewArtifactDTO>> viewAllArtifacts() {
    return ResponseEntity.ok(this.viewAllArtifacts.viewAllArtifacts());
  }

  @GetMapping("artifact/all/titles")
  public ResponseEntity<List<String>> viewAllArtifactTitles() {
    // TODO
    return ResponseEntity.ok(null);
  }

  @PostMapping("artifact")
  public ResponseEntity<UUID> createArtifact() {
    // TODO
    return ResponseEntity.ok(null);
  }

  @PutMapping("artifact/{artifactId}")
  public ResponseEntity<UUID> editArtifact(@PathVariable UUID artifactId) {
    // TODO
    return ResponseEntity.ok(null);
  }

  @DeleteMapping("artifact/{artifactId}")
  public ResponseEntity<Boolean> deleteArtifact(@PathVariable UUID artifact) {
    // TODO
    return ResponseEntity.ok(null);
  }

  @GetMapping("artifact/{artifactId}")
  public ResponseEntity<UUID> viewArtifact(@PathVariable UUID artifactId) {
    // TODO
    return ResponseEntity.ok(null);
  }

  @GetMapping("artifacttype/all")
  public ResponseEntity<List<ViewArtifactTypeDTO>> viewAllArtifactTypes() {
    return ResponseEntity.ok(this.viewAllArtifactTypes.getArtifactTypes());
  }

  @GetMapping("artifacttype/{artifactTypeName}")
  public ResponseEntity<ViewArtifactTypeDTO> viewArtifactType(@PathVariable String artifactTypeName) {
    //TODO
    return ResponseEntity.ok(null);
  }
}
