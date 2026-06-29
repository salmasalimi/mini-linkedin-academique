package com.minilinkeddin.academique.repository;

import com.minilinkeddin.academique.entity.Utilisateur;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface UtilisateurRepository extends JpaRepository<Utilisateur, Long> {

    boolean existsByEmail(String email);

    Optional<Utilisateur> findByEmail(String email);

    List<Utilisateur> findByNomContainingIgnoreCaseOrPrenomContainingIgnoreCase(
            String nom,
            String prenom
    );

    @Query("""
        SELECT u FROM Utilisateur u
        WHERE
            LOWER(COALESCE(u.nom,'')) LIKE LOWER(CONCAT('%', :kw, '%'))
            OR LOWER(COALESCE(u.prenom,'')) LIKE LOWER(CONCAT('%', :kw, '%'))
            OR LOWER(COALESCE(u.email,'')) LIKE LOWER(CONCAT('%', :kw, '%'))
    """)
    List<Utilisateur> searchGlobal(@Param("kw") String keyword);
}