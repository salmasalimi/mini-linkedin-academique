package com.minilinkeddin.academique.service;

public interface ReactionService {
    void toggleReaction(Long annonceId, Long userId, String type);

    Long countByAnnonce(Long annonceId);
}