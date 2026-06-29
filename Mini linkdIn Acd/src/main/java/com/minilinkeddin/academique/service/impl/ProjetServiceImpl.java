package com.minilinkeddin.academique.service.impl;

import com.minilinkeddin.academique.entity.Projet;
import com.minilinkeddin.academique.repository.ProjetRepository;
import com.minilinkeddin.academique.service.ProjetService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import java.util.List;

@Service
public class ProjetServiceImpl implements ProjetService {
    @Autowired
    private ProjetRepository repository;

    @Override
    public List<Projet> findAll() { return repository.findAll(); }
    @Override
    public Projet findById(Long id) { return repository.findById(id).orElse(null); }
    @Override
    public Projet save(Projet entity) { return repository.save(entity); }
    @Override
    public Projet update(Long id, Projet entity) { 
        if(repository.existsById(id)) {
            // generic update
            return repository.save(entity);
        }
        return null; 
    }
    @Override
    public void delete(Long id) { repository.deleteById(id); }
}