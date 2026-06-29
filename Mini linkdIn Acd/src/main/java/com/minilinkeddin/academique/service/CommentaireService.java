package com.minilinkeddin.academique.service;

import com.minilinkeddin.academique.entity.Commentaire;
import java.util.List;

public interface CommentaireService {
    List<Commentaire> findAll();
    Commentaire findById(Long id);
    Commentaire save(Commentaire entity);
    Commentaire update(Long id, Commentaire entity);
    void delete(Long id);
}