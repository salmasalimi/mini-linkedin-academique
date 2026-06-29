package com.minilinkeddin.academique.service;

import com.minilinkeddin.academique.entity.Conversation;
import com.minilinkeddin.academique.entity.Message;
import com.minilinkeddin.academique.entity.Utilisateur;
import com.minilinkeddin.academique.repository.ConversationRepository;
import com.minilinkeddin.academique.repository.MessageRepository;
import com.minilinkeddin.academique.repository.UtilisateurRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Service;

import com.minilinkeddin.academique.dto.ConversationDTO;
import java.time.LocalDateTime;
import java.util.Collections;
import java.util.List;
import java.util.stream.Collectors;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional
public class MessageService {

    @Autowired
    private ConversationRepository conversationRepository;

    @Autowired
    private MessageRepository messageRepository;

    @Autowired
    private UtilisateurRepository utilisateurRepository;

    @Autowired
    private SimpMessagingTemplate messagingTemplate;

    @Autowired
    private NotificationService notificationService;

    public List<ConversationDTO> getConversationsUser(Long idUser) {
        List<Conversation> conversations = conversationRepository.findConversationsForUser(idUser);
        return conversations.stream().map(conv -> {
            ConversationDTO dto = new ConversationDTO();
            dto.setIdConversation(conv.getIdConversation());
            dto.setParticipant1(conv.getParticipant1());
            dto.setParticipant2(conv.getParticipant2());
            dto.setDateCreation(conv.getDateCreation());
            Utilisateur other = conv.getParticipant1().getIdUtilisateur().equals(idUser) ? conv.getParticipant2()
                    : conv.getParticipant1();
            dto.setOtherUserOnline(Boolean.TRUE.equals(other.getEnLigne()));
            dto.setOtherUserLastSeen(other.getDerniereActivite());

            Message lastMsg = messageRepository
                    .findFirstByConversation_IdConversationOrderByDateEnvoiDesc(conv.getIdConversation()).orElse(null);
            if (lastMsg != null) {
                dto.setLastMessageContent(buildPreview(lastMsg));
                dto.setLastMessageTime(lastMsg.getDateEnvoi());
            }

            Integer unread = messageRepository.countUnreadForUser(conv.getIdConversation(), idUser);
            dto.setUnreadCount(unread != null ? unread : 0);

            return dto;
        }).collect(Collectors.toList());
    }

    @Transactional
    public Conversation getOrCreateConversation(Long id1, Long id2) {
        if (id1 == null || id2 == null) {
            throw new IllegalArgumentException("Les IDs des participants ne peuvent pas être nuls");
        }
        return conversationRepository.findConversationBetweenUsers(id1, id2)
                .orElseGet(() -> {
                    Conversation newConv = new Conversation();
                    newConv.setParticipant1(utilisateurRepository.findById(id1).orElseThrow());
                    newConv.setParticipant2(utilisateurRepository.findById(id2).orElseThrow());
                    newConv.setDateCreation(LocalDateTime.now());
                    return conversationRepository.save(newConv);
                });
    }

    public List<Message> getMessagesConversation(Long idConversation) {
        return messageRepository.findByConversation_IdConversationOrderByDateEnvoiAsc(idConversation);
    }

    public List<Message> getMessagesBetween(Long id1, Long id2) {
        return conversationRepository.findConversationBetweenUsers(id1, id2)
                .map(conv -> messageRepository
                        .findByConversation_IdConversationOrderByDateEnvoiAsc(conv.getIdConversation()))
                .orElse(Collections.emptyList());
    }

    public Message envoyerMessage(Long expediteurId, Long destinataireId, String contenu, String pieceJointeUrl,
            String pieceJointeType, String pieceJointeNom) {
        if (expediteurId == null || destinataireId == null) {
            throw new IllegalArgumentException("Expediteur et Destinataire sont obligatoires");
        }

        try {
            System.out.println("[DEBUG_MSG] Fetching exp/dest...");
            Utilisateur expediteur = utilisateurRepository.findById(expediteurId)
                    .orElseThrow(() -> new RuntimeException("Expediteur non trouvé: " + expediteurId));
            Utilisateur destinataire = utilisateurRepository.findById(destinataireId)
                    .orElseThrow(() -> new RuntimeException("Destinataire non trouvé: " + destinataireId));

            // Mettre à jour la présence de l'expéditeur
            System.out.println("[DEBUG_MSG] Updating presence...");
            expediteur.setEnLigne(true);
            expediteur.setDerniereActivite(LocalDateTime.now());
            utilisateurRepository.save(expediteur);

            // Rechercher ou créer la conversation
            Conversation conversation = conversationRepository
                    .findConversationBetweenUsers(expediteurId, destinataireId)
                    .orElse(null);
            if (conversation == null) {
                conversation = new Conversation();
                conversation.setParticipant1(expediteur);
                conversation.setParticipant2(destinataire);
                conversation.setDateCreation(LocalDateTime.now());
                conversation = conversationRepository.save(conversation);
            }

            // Créer le message
            Message message = new Message();
            message.setConversation(conversation);
            message.setExpediteur(expediteur);

            // On s'assure que le contenu n'est pas null si c'est un message texte
            String finalContenu = (contenu != null) ? contenu.trim() : "";
            message.setContenu(finalContenu);

            message.setPieceJointeUrl(pieceJointeUrl);
            message.setPieceJointeType(pieceJointeType);
            message.setPieceJointeNom(pieceJointeNom);
            message.setDateEnvoi(LocalDateTime.now());
            message.setEstLu(false);

            Message savedMessage = messageRepository.save(message);

            // Broadcast via WebSocket (si le destinataire est connecté)
            try {
                messagingTemplate.convertAndSend(
                        "/queue/messages/" + destinataireId.toString(),
                        savedMessage);
            } catch (Exception e) {
                System.err.println("Erreur broadcast WebSocket: " + e.getMessage());
            }

            // Notification (ne doit pas bloquer l'envoi si elle échoue)
            try {
                notificationService.creerNotification(
                        destinataireId,
                        expediteurId,
                        "Vous a envoyé un nouveau message",
                        "MESSAGE",
                        savedMessage.getIdMessage(), null, null);
            } catch (Exception e) {
                System.err.println("Erreur création notification: " + e.getMessage());
            }

            return savedMessage;
        } catch (Exception e) {
            System.err.println("Erreur fatale dans envoyerMessage: " + e.getMessage());
            e.printStackTrace();
            throw e; // Relancer pour que le controller renvoie une 500 avec le message si possible
        }
    }

    public void marquerMessagesLus(Long idConversation, Long idUserReader) {
        updatePresence(idUserReader, true);
        List<Message> messages = messageRepository.findByConversation_IdConversationOrderByDateEnvoiAsc(idConversation);
        for (Message m : messages) {
            if (!m.getExpediteur().getIdUtilisateur().equals(idUserReader) && !m.isEstLu()) {
                m.setEstLu(true);
                messageRepository.save(m);
            }
        }
    }

    public void updatePresence(Long userId, boolean online) {
        Utilisateur utilisateur = utilisateurRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("Utilisateur non trouvé"));
        utilisateur.setEnLigne(online);
        utilisateur.setDerniereActivite(LocalDateTime.now());
        Utilisateur saved = utilisateurRepository.save(utilisateur);

        // Broadcast presence
        messagingTemplate.convertAndSend("/topic/presence", saved);
    }

    public void supprimerMessage(Long idMessage, Long idUser) {
        messageRepository.deleteByIdMessageAndExpediteur_IdUtilisateur(idMessage, idUser);
    }

    public void supprimerConversation(Long idConversation, Long idUser) {
        Conversation conversation = conversationRepository.findById(idConversation)
                .orElseThrow(() -> new RuntimeException("Conversation introuvable"));
        boolean allowed = conversation.getParticipant1().getIdUtilisateur().equals(idUser)
                || conversation.getParticipant2().getIdUtilisateur().equals(idUser);
        if (!allowed) {
            throw new RuntimeException("Accès refusé");
        }
        messageRepository.deleteByConversation_IdConversation(idConversation);
        conversationRepository.deleteById(idConversation);
    }

    private String buildPreview(Message message) {
        String contenu = message.getContenu();
        if (contenu != null && !contenu.isBlank()) {
            return contenu;
        }
        if (message.getPieceJointeType() != null && !message.getPieceJointeType().isBlank()) {
            return "Piece jointe";
        }
        return "Nouveau message";
    }

    private String sanitizeForMysqlUtf8(String text) {
        // Cette méthode supprimait les caractères spéciaux (> 0xFFFF) comme les emojis.
        // On la désactive ou on la rend moins agressive car elle peut rendre le message
        // vide.
        if (text == null)
            return "";
        return text;
    }
}
