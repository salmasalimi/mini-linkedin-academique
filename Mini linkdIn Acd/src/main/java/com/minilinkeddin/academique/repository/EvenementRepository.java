package com.minilinkeddin.academique.repository;

import com.minilinkeddin.academique.entity.Evenement;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.time.LocalDateTime;

@Repository
public interface EvenementRepository extends JpaRepository<Evenement, Long> {
    List<Evenement> findByGroupeIdGroupe(Long idGroupe);

    List<Evenement> findByDateEvenementBetweenOrderByDateEvenementAsc(LocalDateTime start, LocalDateTime end);

    List<Evenement> findByGroupeIdGroupeAndDateEvenementBetweenOrderByDateEvenementAsc(Long idGroupe,
            LocalDateTime start, LocalDateTime end);
}
