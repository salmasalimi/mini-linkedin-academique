package com.minilinkeddin.academique.service.impl;

import com.minilinkeddin.academique.entity.OffreStage;
import com.minilinkeddin.academique.repository.OffreStageRepository;
import com.minilinkeddin.academique.service.OffreStageService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import java.time.LocalDateTime;
import java.util.List;

@Service
public class OffreStageServiceImpl implements OffreStageService {
    @Autowired
    private OffreStageRepository repository;

    @Autowired
    private com.minilinkeddin.academique.repository.CandidatureRepository candidatureRepository;

    @Override
    public List<OffreStage> findAll() {
        List<OffreStage> offres = repository.findAll();
        offres.forEach(o -> o.setNbCandidatures(candidatureRepository.countByOffre_IdOffre(o.getIdOffre())));
        return offres;
    }

    @Override
    public OffreStage findById(Long id) {
        OffreStage o = repository.findById(id).orElse(null);
        if (o != null) {
            o.setNbCandidatures(candidatureRepository.countByOffre_IdOffre(o.getIdOffre()));
        }
        return o;
    }
    @Override
    public OffreStage save(OffreStage entity) { 
        if (entity.getDatePublication() == null) {
            entity.setDatePublication(LocalDateTime.now());
        }
        return repository.save(entity); 
    }
    @Override
    public OffreStage update(Long id, OffreStage entity) { 
        if(repository.existsById(id)) {
            // generic update
            return repository.save(entity);
        }
        return null; 
    }
    @Override
    public void delete(Long id) { repository.deleteById(id); }
}