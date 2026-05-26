package com.cira.requirementmanagement.application.usecases.impl;

import com.cira.requirementmanagement.application.dtos.responses.ViewArtifactTypeDTO;
import com.cira.requirementmanagement.application.dtos.responses.converters.ViewArtifactTypeDtoConverter;
import com.cira.requirementmanagement.application.usecases.ViewAllArtifactTypes;
import com.cira.requirementmanagement.domain.artifactmanagement.entities.ArtifactType;
import com.cira.requirementmanagement.domain.artifactmanagement.facade.ArtifactManagementFacade;
import java.util.List;

import lombok.AllArgsConstructor;
import org.springframework.stereotype.Component;

@Component
@AllArgsConstructor
public class ViewAllArtifactTypesImpl implements ViewAllArtifactTypes {
    private final ArtifactManagementFacade artifactManagementFacade;

    private final ViewArtifactTypeDtoConverter viewArtifactTypeDtoConverter;

    @Override
    public List<ViewArtifactTypeDTO> getArtifactTypes() {
        final List<ArtifactType> artifactTypes = this.artifactManagementFacade.getAllArtifactTypes();
        return this.viewArtifactTypeDtoConverter.convert(artifactTypes);
    }
}
