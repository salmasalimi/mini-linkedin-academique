package com.minilinkeddin.academique.repository;

import com.minilinkeddin.academique.entity.Cours;
import com.minilinkeddin.academique.entity.OffreStage;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface OffreStageRepository extends JpaRepository<OffreStage, Long> {
    List<OffreStage> findByEnseignantIdUtilisateur(Long idEnseignant);

}
