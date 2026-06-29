package com.minilinkeddin.academique.repository;

import com.minilinkeddin.academique.entity.Publication;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface PublicationRepository extends JpaRepository<Publication, Long> {
    List<Publication> findByEtudiant_IdUtilisateur(Long idEtudiant);

    List<Publication> findByGroupeIsNull();

    List<Publication> findByGroupe_IdGroupeOrderByDatePublicationDesc(Long idGroupe);

    @Query("SELECT p FROM Publication p WHERE LOWER(p.contenu) LIKE :kw")
    List<Publication> searchGlobal(@Param("kw") String keyword);
}
