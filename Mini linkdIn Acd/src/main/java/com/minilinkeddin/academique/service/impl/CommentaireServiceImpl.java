package com.minilinkeddin.academique.service.impl;

import com.minilinkeddin.academique.entity.Commentaire;
import com.minilinkeddin.academique.repository.CommentaireRepository;
import com.minilinkeddin.academique.service.CommentaireService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import java.util.List;

@Service
public class CommentaireServiceImpl implements CommentaireService {
    @Autowired
    private CommentaireRepository repository;

    @Override
    public List<Commentaire> findAll() { return repository.findAll(); }
    @Override
    public Commentaire findById(Long id) { return repository.findById(id).orElse(null); }
    @Override
    public Commentaire save(Commentaire entity) { return repository.save(entity); }
    @Override
    public Commentaire update(Long id, Commentaire entity) { 
        if(repository.existsById(id)) {
            // generic update
            return repository.save(entity);
        }
        return null; 
    }
    @Override
    public void delete(Long id) { repository.deleteById(id); }
}