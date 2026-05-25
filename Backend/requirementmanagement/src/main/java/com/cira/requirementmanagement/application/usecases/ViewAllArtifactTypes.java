package com.cira.requirementmanagement.application.usecases;

import com.cira.requirementmanagement.application.dtos.responses.ViewArtifactTypeDTO;

import java.util.List;

public interface ViewAllArtifactTypes {
    List<ViewArtifactTypeDTO> getArtifactTypes();
}
