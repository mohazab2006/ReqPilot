package com.cira.requirementmanagement.application.usecases;

import com.cira.requirementmanagement.application.dtos.responses.ViewArtifactDTO;

import java.util.List;

public interface ViewAllArtifacts {
    List<ViewArtifactDTO> viewAllArtifacts();
}
