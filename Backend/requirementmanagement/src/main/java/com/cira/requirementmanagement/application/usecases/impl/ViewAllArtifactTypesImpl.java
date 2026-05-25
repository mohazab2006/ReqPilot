package com.cira.requirementmanagement.application.usecases.impl;

import com.cira.requirementmanagement.application.dtos.responses.ViewArtifactTypeDTO;
import com.cira.requirementmanagement.application.dtos.responses.converters.ViewArtifactTypeDtoConverter;
import com.cira.requirementmanagement.application.usecases.ViewAllArtifactTypes;
import com.cira.requirementmanagement.domain.artifactmanagement.entities.ArtifactType;
import com.cira.requirementmanagement.domain.artifactmanagement.facade.ArtifactManagementFacade;
import java.util.List;
import org.springframework.stereotype.Component;

@Component
public class ViewAllArtifactTypesImpl implements ViewAllArtifactTypes {
    private ArtifactManagementFacade artifactManagementFacade;

    private ViewArtifactTypeDtoConverter viewArtifactTypeDtoConverter;

    @Override
    public List<ViewArtifactTypeDTO> getArtifactTypes() {
        final List<ArtifactType> artifactTypes = this.artifactManagementFacade.getAllArtifactTypes();
        return this.viewArtifactTypeDtoConverter.convert(artifactTypes);
    }
}
