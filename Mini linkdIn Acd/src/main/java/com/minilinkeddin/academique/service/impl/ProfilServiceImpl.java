package com.minilinkeddin.academique.service.impl;

import com.minilinkeddin.academique.entity.Profil;
import com.minilinkeddin.academique.repository.ProfilRepository;
import com.minilinkeddin.academique.service.ProfilService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import java.util.List;

@Service
public class ProfilServiceImpl implements ProfilService {
    @Autowired
    private ProfilRepository repository;

    @Override
    public List<Profil> findAll() { return repository.findAll(); }
    @Override
    public Profil findById(Long id) { return repository.findById(id).orElse(null); }
    @Override
    public Profil save(Profil entity) { return repository.save(entity); }
    @Override
    public Profil update(Long id, Profil entity) { 
        if(repository.existsById(id)) {
            // generic update
            return repository.save(entity);
        }
        return null; 
    }
    @Override
    public void delete(Long id) { repository.deleteById(id); }
}