package com.minilinkeddin.academique.repository;

import com.minilinkeddin.academique.entity.FichierGroupe;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface FichierGroupeRepository extends JpaRepository<FichierGroupe, Long> {
    List<FichierGroupe> findByGroupe_IdGroupeOrderByDateUploadDesc(Long idGroupe);
}
