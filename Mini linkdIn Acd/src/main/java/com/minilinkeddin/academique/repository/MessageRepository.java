package com.minilinkeddin.academique.repository;

import com.minilinkeddin.academique.entity.Message;
import org.springframework.data.jpa.repository.JpaRepository;

import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface MessageRepository extends JpaRepository<Message, Long> {
    List<Message> findByConversation_IdConversationOrderByDateEnvoiAsc(Long idConversation);

    @Query("SELECT COUNT(m) FROM Message m WHERE m.conversation.idConversation = :idConv AND m.estLu = false AND m.expediteur.idUtilisateur != :idUser")
    Integer countUnreadForUser(@Param("idConv") Long idConv, @Param("idUser") Long idUser);

    Optional<Message> findFirstByConversation_IdConversationOrderByDateEnvoiDesc(Long idConversation);

    void deleteByIdMessageAndExpediteur_IdUtilisateur(Long idMessage, Long idUser);

    void deleteByConversation_IdConversation(Long idConversation);
}
