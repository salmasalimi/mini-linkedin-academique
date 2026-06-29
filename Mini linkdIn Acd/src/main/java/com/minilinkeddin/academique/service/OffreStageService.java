package com.minilinkeddin.academique.service;

import com.minilinkeddin.academique.entity.OffreStage;
import java.util.List;

public interface OffreStageService {
    List<OffreStage> findAll();
    OffreStage findById(Long id);
    OffreStage save(OffreStage entity);
    OffreStage update(Long id, OffreStage entity);
    void delete(Long id);
}