package com.minilinkeddin.academique.repository;

import com.minilinkeddin.academique.entity.Conversation;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface ConversationRepository extends JpaRepository<Conversation, Long> {

    @Query("SELECT c FROM Conversation c WHERE (c.participant1.idUtilisateur = :idUser OR c.participant2.idUtilisateur = :idUser) ORDER BY c.dateCreation DESC")
    List<Conversation> findConversationsForUser(@Param("idUser") Long idUser);

    @Query("SELECT c FROM Conversation c WHERE (c.participant1.idUtilisateur = :id1 AND c.participant2.idUtilisateur = :id2) OR (c.participant1.idUtilisateur = :id2 AND c.participant2.idUtilisateur = :id1)")
    Optional<Conversation> findConversationBetweenUsers(@Param("id1") Long id1, @Param("id2") Long id2);
}
