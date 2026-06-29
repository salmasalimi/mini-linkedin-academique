package com.minilinkeddin.academique.repository;

import com.minilinkeddin.academique.entity.Reaction;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.Optional;

public interface ReactionRepository extends JpaRepository<Reaction, Long> {

    Optional<Reaction> findByAnnonceIdAnnonceAndUtilisateurIdUtilisateur(Long annonceId, Long userId);

    @Query("SELECT COUNT(r) FROM Reaction r WHERE r.annonce.idAnnonce = :id")
    Long countByAnnonceId(@Param("id") Long id);
}