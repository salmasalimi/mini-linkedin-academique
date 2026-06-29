package com.minilinkeddin.academique.repository;

import com.minilinkeddin.academique.entity.Commentaire;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface CommentaireRepository extends JpaRepository<Commentaire, Long> {
    @org.springframework.transaction.annotation.Transactional
    void deleteByPublicationIdPublication(Long idPublication);
}
