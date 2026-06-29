package com.minilinkeddin.academique.repository;

import com.minilinkeddin.academique.entity.PublicationLike;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface PublicationLikeRepository extends JpaRepository<PublicationLike, Long> {
    
    Optional<PublicationLike> findByPublicationIdPublicationAndUtilisateurIdUtilisateur(Long idPublication, Long idUtilisateur);
    
    Long countByPublicationIdPublication(Long idPublication);
    
    List<PublicationLike> findByUtilisateurIdUtilisateur(Long idUtilisateur);

    List<PublicationLike> findByPublicationIdPublication(Long idPublication);

    @Query("SELECT COUNT(pl) FROM PublicationLike pl WHERE pl.publication.idPublication = :id")
    Long countByIdPublication(@Param("id") Long id);
}
