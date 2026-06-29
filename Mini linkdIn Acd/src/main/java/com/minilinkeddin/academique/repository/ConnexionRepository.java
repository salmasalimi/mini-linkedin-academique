package com.minilinkeddin.academique.repository;

import com.minilinkeddin.academique.entity.Connexion;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ConnexionRepository extends JpaRepository<Connexion, Long> {
    List<Connexion> findByDemandeur_IdUtilisateurOrReceveur_IdUtilisateur(Long idDemandeur, Long idReceveur);

    long countByDemandeur_IdUtilisateurAndStatut(Long idDemandeur, String statut);

    long countByReceveur_IdUtilisateurAndStatut(Long idReceveur, String statut);
}
