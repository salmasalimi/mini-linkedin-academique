package com.minilinkeddin.academique.repository;

import com.minilinkeddin.academique.entity.Projet;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ProjetRepository extends JpaRepository<Projet, Long> {
    List<Projet> findByEtudiants_IdUtilisateur(Long idEtudiant);

    @Query("SELECT p FROM Projet p WHERE " +
            "LOWER(p.titre) LIKE :kw OR " +
            "LOWER(p.description) LIKE :kw")
    List<Projet> searchGlobal(@Param("kw") String keyword);
}
