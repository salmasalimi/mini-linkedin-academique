package com.minilinkeddin.academique.repository;

import com.minilinkeddin.academique.entity.Cours;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface CoursRepository extends JpaRepository<Cours, Long> {

    List<Cours> findByEnseignantIdUtilisateur(Long idEnseignant);
}
