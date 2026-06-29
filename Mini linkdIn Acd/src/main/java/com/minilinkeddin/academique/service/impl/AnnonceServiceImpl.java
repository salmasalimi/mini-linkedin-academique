package com.minilinkeddin.academique.service.impl;

import com.minilinkeddin.academique.entity.Annonce;
import com.minilinkeddin.academique.repository.AnnonceRepository;
import com.minilinkeddin.academique.service.AnnonceService;
import jakarta.transaction.Transactional;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import java.time.LocalDateTime;
import java.util.List;

@Service
public class AnnonceServiceImpl implements AnnonceService {
    @Autowired
    private AnnonceRepository repository;

    @Override
    public List<Annonce> findAll() { return repository.findAll(); }
    @Override
    public Annonce findById(Long id) { return repository.findById(id).orElse(null); }
    @Override
    public Annonce save(Annonce entity) { 
        if (entity.getIdAnnonce() == null) {
            entity.setDatePublication(LocalDateTime.now());
        }
        return repository.save(entity); 
    }
    @Override

    public Annonce update(Long id, Annonce entity) {
        return repository.findById(id).map(existing -> {

            existing.setTitre(entity.getTitre());
            existing.setContenu(entity.getContenu());
            existing.setType(entity.getType());
            existing.setDatePublication(entity.getDatePublication());

            // ✅ FIX IMPORTANT
            if (entity.getImageUrl() != null && !entity.getImageUrl().isEmpty()) {
                existing.setImageUrl(entity.getImageUrl());
            }

            return repository.save(existing);

        }).orElse(null);
    }
    @Override
    @Transactional
    public void delete(Long id) {

        Annonce annonce = repository.findById(id)
                .orElseThrow(() -> new RuntimeException("Annonce not found"));

        repository.delete(annonce);
    }
}