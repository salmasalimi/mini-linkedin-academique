package com.minilinkeddin.academique.repository;

import com.minilinkeddin.academique.entity.Notification;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface NotificationRepository extends JpaRepository<Notification, Long> {
    List<Notification> findByDestinataire_IdUtilisateurOrderByDateCreationDesc(Long idDestinataire);

    void deleteByDestinataire_IdUtilisateur(Long idDestinataire);

    @org.springframework.transaction.annotation.Transactional
    void deleteByPostId(Long postId);
}
