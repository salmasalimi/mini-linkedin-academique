package com.minilinkeddin.academique.repository;

import com.minilinkeddin.academique.entity.Competence;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface CompetenceRepository extends JpaRepository<Competence, Long> {
    List<Competence> findByEtudiant_IdUtilisateur(Long idEtudiant);
    List<Competence> findByEnseignant_IdUtilisateur(Long idEnseignant);
    @Query("SELECT c FROM Competence c WHERE LOWER(c.intitule) LIKE :kw")
    List<Competence> searchGlobal(@Param("kw") String keyword);
}
