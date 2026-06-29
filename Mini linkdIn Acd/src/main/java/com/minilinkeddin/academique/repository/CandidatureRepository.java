package com.minilinkeddin.academique.repository;

import com.minilinkeddin.academique.entity.Candidature;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface CandidatureRepository extends JpaRepository<Candidature, Long> {
    List<Candidature> findByEtudiant_IdUtilisateur(Long etudiantId);
    List<Candidature> findByOffre_IdOffre(Long offreId);
    boolean existsByOffre_IdOffreAndEtudiant_IdUtilisateur(Long offreId, Long etudiantId);
    long countByOffre_IdOffre(Long idOffre);
}
