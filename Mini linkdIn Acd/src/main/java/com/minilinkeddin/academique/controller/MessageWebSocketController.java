package com.minilinkeddin.academique.controller;

import org.springframework.messaging.handler.annotation.MessageMapping;
import org.springframework.messaging.handler.annotation.Payload;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Controller;

import java.util.Map;

@Controller
public class MessageWebSocketController {

    private final SimpMessagingTemplate messagingTemplate;

    public MessageWebSocketController(SimpMessagingTemplate messagingTemplate) {
        this.messagingTemplate = messagingTemplate;
    }

    @MessageMapping("/call.signal")
    public void handleCallSignaling(@Payload Map<String, Object> payload) {
        String targetUserId = (String) payload.get("targetUserId");
        if (targetUserId != null) {
            messagingTemplate.convertAndSendToUser(
                    targetUserId,
                    "/queue/calls",
                    payload);
        }
    }

    @MessageMapping("/chat.typing")
    public void handleTyping(@Payload Map<String, Object> payload) {
        String targetUserId = (String) payload.get("targetUserId");
        if (targetUserId != null) {
            messagingTemplate.convertAndSendToUser(
                    targetUserId,
                    "/queue/typing",
                    payload);
        }
    }
}
