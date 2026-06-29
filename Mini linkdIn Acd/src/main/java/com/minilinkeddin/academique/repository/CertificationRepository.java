package com.minilinkeddin.academique.repository;

import com.minilinkeddin.academique.entity.Certification;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface CertificationRepository extends JpaRepository<Certification, Long> {
    List<Certification> findByEtudiant_IdUtilisateur(Long idEtudiant);
}
