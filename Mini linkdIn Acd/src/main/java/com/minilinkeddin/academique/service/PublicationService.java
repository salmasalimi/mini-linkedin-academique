package com.minilinkeddin.academique.service;

import com.minilinkeddin.academique.entity.Publication;
import java.util.List;

public interface PublicationService {
    List<Publication> findAll();

    List<Publication> findByGroupeIsNull();

    Publication findById(Long id);

    Publication save(Publication entity);

    Publication update(Long id, Publication entity);

    void delete(Long id);

    Publication reagirPost(Long idUtilisateur, Long idPost, String typeReaction);

    List<com.minilinkeddin.academique.entity.PublicationLike> getReactions(Long idPost);

}