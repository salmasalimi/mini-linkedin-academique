package com.minilinkeddin.academique.dto;

import com.minilinkeddin.academique.entity.Utilisateur;
import lombok.Data;
import java.time.LocalDateTime;

@Data
public class ConversationDTO {
    private Long idConversation;
    private Utilisateur participant1;
    private Utilisateur participant2;
    private LocalDateTime dateCreation;
    private String lastMessageContent;
    private LocalDateTime lastMessageTime;
    private Integer unreadCount;
    private Boolean otherUserOnline;
    private LocalDateTime otherUserLastSeen;
}
