package com.minilinkeddin.academique.repository;

import com.minilinkeddin.academique.entity.Signal;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface SignalRepository extends JpaRepository<Signal, Long> {

    @org.springframework.data.jpa.repository.Modifying
    @org.springframework.transaction.annotation.Transactional
    @org.springframework.data.jpa.repository.Query("DELETE FROM Signal s WHERE s.publicationSignalee.idPublication = :idPublication")
    void deleteByPublicationId(@org.springframework.data.repository.query.Param("idPublication") Long idPublication);
}
