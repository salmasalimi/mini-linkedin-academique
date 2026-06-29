package com.minilinkeddin.academique.service;

import com.minilinkeddin.academique.entity.Notification;
import com.minilinkeddin.academique.entity.Utilisateur;
import com.minilinkeddin.academique.repository.NotificationRepository;
import com.minilinkeddin.academique.repository.UtilisateurRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;

@Service
@Transactional
public class NotificationService {

    @Autowired
    private NotificationRepository notificationRepository;

    @Autowired
    private UtilisateurRepository utilisateurRepository;

    @Autowired
    private SimpMessagingTemplate messagingTemplate;

    public List<Notification> getNotificationsForUser(Long idUser) {
        return notificationRepository.findByDestinataire_IdUtilisateurOrderByDateCreationDesc(idUser);
    }

    public Notification creerNotification(Long idDestinataire, Long idActeur, String contenu, String type,
            Long referenceId, Long postId, Long groupId) {
        System.out.println("[NOTIF_DEBUG] Creating notif for dest=" + idDestinataire + ", actor=" + idActeur);
        Utilisateur destinataire = utilisateurRepository.findById(idDestinataire).orElseThrow();
        Utilisateur acteur = idActeur != null ? utilisateurRepository.findById(idActeur).orElse(null) : null;

        Notification notif = new Notification();
        notif.setDestinataire(destinataire);
        notif.setActeur(acteur);
        notif.setContenu(contenu);
        notif.setType(type);
        notif.setReferenceId(referenceId);
        notif.setPostId(postId);
        notif.setGroupId(groupId);
        notif.setDateCreation(LocalDateTime.now());
        notif.setEstLue(false);
        if ("CONNEXION".equals(type)) {
            notif.setStatut("EN_ATTENTE");
        }

        System.out.println("[NOTIF_DEBUG] Saving notif...");
        Notification saved = notificationRepository.save(notif);
        System.out.println("[NOTIF_DEBUG] Notif saved with ID: " + saved.getIdNotification());

        // Broadcast to WebSocket queue if the receiver is not the sender
        if (idActeur == null || !idActeur.equals(idDestinataire)) {
            messagingTemplate.convertAndSend(
                    "/queue/notifications/" + idDestinataire.toString(),
                    saved);
        }

        return saved;
    }

    public void marquerCommeTraitee(Long idNotification) {
        Notification n = notificationRepository.findById(idNotification).orElseThrow();
        n.setStatut("TRAITEE");
        n.setEstLue(true);
        notificationRepository.save(n);
    }

    public void marquerCommeLue(Long idNotification) {
        Notification n = notificationRepository.findById(idNotification).orElseThrow();
        n.setEstLue(true);
        notificationRepository.save(n);
    }

    public void marquerToutCommeLu(Long idUser) {
        List<Notification> notifs = notificationRepository
                .findByDestinataire_IdUtilisateurOrderByDateCreationDesc(idUser);
        for (Notification n : notifs) {
            if (!n.isEstLue()) {
                n.setEstLue(true);
                notificationRepository.save(n);
            }
        }
    }

    @Transactional
    public void supprimerToutesNotifications(Long idUser) {
        notificationRepository.deleteByDestinataire_IdUtilisateur(idUser);
    }

    @Transactional
    public void supprimerNotification(Long idNotification, Long idUser) {
        Notification n = notificationRepository.findById(idNotification).orElse(null);
        if (n != null && n.getDestinataire().getIdUtilisateur().equals(idUser)) {
            notificationRepository.delete(n);
        }
    }
}
