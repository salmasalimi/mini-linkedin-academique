package com.minilinkeddin.academique.repository;

import com.minilinkeddin.academique.entity.Groupe;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface GroupeRepository extends JpaRepository<Groupe, Long> {
    List<Groupe> findByMembres_IdUtilisateur(Long idUtilisateur);

    @Query("SELECT DISTINCT g FROM Groupe g LEFT JOIN g.membres m WHERE " +
            "LOWER(g.nom) LIKE LOWER(CONCAT('%', :kw, '%')) OR " +
            "LOWER(g.description) LIKE LOWER(CONCAT('%', :kw, '%')) OR " +
            "LOWER(m.prenom) LIKE LOWER(CONCAT('%', :kw, '%')) OR " +
            "LOWER(m.nom) LIKE LOWER(CONCAT('%', :kw, '%'))")
    List<Groupe> searchWithMembers(@Param("kw") String kw);

    @Query("SELECT g FROM Groupe g WHERE " +
            "LOWER(g.nom) LIKE :kw OR " +
            "LOWER(g.description) LIKE :kw")
    List<Groupe> searchGlobal(@Param("kw") String keyword);
}
