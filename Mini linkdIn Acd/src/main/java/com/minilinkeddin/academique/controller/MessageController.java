package com.minilinkeddin.academique.controller;

import com.minilinkeddin.academique.dto.ConversationDTO;
import com.minilinkeddin.academique.dto.MessageRequest;
import com.minilinkeddin.academique.entity.Conversation;
import com.minilinkeddin.academique.entity.Message;
import com.minilinkeddin.academique.service.MessageService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Collections;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api")
public class MessageController {

    @Autowired
    private MessageService messageService;

    @GetMapping("/conversations/user/{userId}")
    public ResponseEntity<List<ConversationDTO>> getConversations(@PathVariable Long userId) {
        return ResponseEntity.ok(messageService.getConversationsUser(userId));
    }

    @GetMapping("/conversations/{convId}/messages")
    public ResponseEntity<List<Message>> getMessages(@PathVariable Long convId) {
        return ResponseEntity.ok(messageService.getMessagesConversation(convId));
    }

    @GetMapping("/messages/between/{id1}/{id2}")
    public ResponseEntity<List<Message>> getMessagesBetween(@PathVariable Long id1, @PathVariable Long id2) {
        return ResponseEntity.ok(messageService.getMessagesBetween(id1, id2));
    }

    @PostMapping("/messages")
    public ResponseEntity<?> envoyerMessage(@RequestBody MessageRequest request) {
        try {
            if (request == null) {
                return ResponseEntity.status(400).body(Map.of("message", "Requête invalide"));
            }
            if (request.getSenderId() == null) {
                return ResponseEntity.status(400).body(Map.of("message", "Expéditeur manquant"));
            }
            if (request.getReceiverId() == null) {
                return ResponseEntity.status(400).body(Map.of("message", "Destinataire manquant"));
            }
            if (request.getContent() == null || request.getContent().trim().isEmpty()) {
                return ResponseEntity.status(400).body(Map.of("message", "Message vide"));
            }

            Message msg = messageService.envoyerMessage(
                    request.getSenderId(),
                    request.getReceiverId(),
                    request.getContent(),
                    request.getPieceJointeUrl(),
                    request.getPieceJointeType(),
                    request.getPieceJointeNom());

            return ResponseEntity.ok(msg);

        } catch (Exception e) {
            return ResponseEntity.status(500).body(Map.of("message", "Erreur interne : " + e.getMessage()));
        }
    }

    @PutMapping("/conversations/{convId}/read/{userId}")
    public ResponseEntity<Void> marquerCommeLu(@PathVariable Long convId, @PathVariable Long userId) {
        messageService.marquerMessagesLus(convId, userId);
        return ResponseEntity.ok().build();
    }

    @PutMapping("/presence/{userId}")
    public ResponseEntity<Void> updatePresence(
            @PathVariable Long userId,
            @RequestParam boolean online,
            org.springframework.security.core.Authentication authentication) {

        if (authentication != null) {
            com.minilinkeddin.academique.security.CustomUserDetails userDetails =
                (com.minilinkeddin.academique.security.CustomUserDetails) authentication.getPrincipal();
            if (!userDetails.getId().equals(userId)) {
                return ResponseEntity.status(403).build();
            }
        }
        messageService.updatePresence(userId, online);
        return ResponseEntity.ok().build();
    }

    @DeleteMapping("/messages/{messageId}/user/{userId}")
    public ResponseEntity<Void> supprimerMessage(
            @PathVariable Long messageId,
            @PathVariable Long userId,
            org.springframework.security.core.Authentication authentication) {

        if (authentication != null) {
            com.minilinkeddin.academique.security.CustomUserDetails userDetails =
                (com.minilinkeddin.academique.security.CustomUserDetails) authentication.getPrincipal();
            if (!userDetails.getId().equals(userId)) {
                return ResponseEntity.status(403).build();
            }
        }
        messageService.supprimerMessage(messageId, userId);
        return ResponseEntity.ok().build();
    }

    @PostMapping("/conversations/start")
    public ResponseEntity<Conversation> startConversation(@RequestBody Map<String, Long> payload) {
        Long id1 = payload.get("id1");
        Long id2 = payload.get("id2");
        return ResponseEntity.ok(messageService.getOrCreateConversation(id1, id2));
    }

    @DeleteMapping("/conversations/{convId}/user/{userId}")
    public ResponseEntity<Void> supprimerConversation(@PathVariable Long convId, @PathVariable Long userId) {
        messageService.supprimerConversation(convId, userId);
        return ResponseEntity.ok().build();
    }
}
