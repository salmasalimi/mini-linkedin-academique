package com.minilinkeddin.academique.service.impl;

import com.minilinkeddin.academique.entity.Publication;
import com.minilinkeddin.academique.entity.PublicationLike;
import com.minilinkeddin.academique.repository.PublicationLikeRepository;
import com.minilinkeddin.academique.repository.PublicationRepository;
import com.minilinkeddin.academique.service.NotificationService;
import com.minilinkeddin.academique.service.PublicationService;
import com.minilinkeddin.academique.repository.CommentaireRepository;
import com.minilinkeddin.academique.repository.SavedItemRepository;
import com.minilinkeddin.academique.repository.NotificationRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Service
public class PublicationServiceImpl implements PublicationService {
    @Autowired
    private PublicationRepository repository;

    @Autowired
    private com.minilinkeddin.academique.repository.UtilisateurRepository utilisateurRepository;

    @Autowired
    private PublicationLikeRepository publicationLikeRepository;

    @Autowired
    private CommentaireRepository commentaireRepository;

    @Autowired
    private SavedItemRepository savedItemRepository;

    @Autowired
    private NotificationRepository notificationRepository;

    @Autowired
    private NotificationService notificationService;

    @Autowired
    private com.minilinkeddin.academique.repository.SignalRepository signalRepository;

    @Override
    public List<Publication> findAll() {
        List<Publication> list = repository.findAll();
        for (Publication p : list) {
            p.setNbLikes(publicationLikeRepository.countByIdPublication(p.getIdPublication()).intValue());
        }
        return list;
    }

    @Override
    public List<Publication> findByGroupeIsNull() {
        List<Publication> list = repository.findByGroupeIsNull();
        for (Publication p : list) {
            p.setNbLikes(publicationLikeRepository.countByIdPublication(p.getIdPublication()).intValue());
        }
        return list;
    }

    @Override
    public Publication findById(Long id) {
        Publication entity = repository.findById(id).orElse(null);
        if (entity != null) {
            entity.setNbLikes(publicationLikeRepository.countByIdPublication(id).intValue());
        }
        return entity;
    }

    @Override
    public Publication save(Publication entity) {
        if (entity.getEtudiant() != null && entity.getEtudiant().getIdUtilisateur() != null) {
            com.minilinkeddin.academique.entity.Utilisateur u = utilisateurRepository
                    .findById(entity.getEtudiant().getIdUtilisateur()).orElse(null);
            if (u instanceof com.minilinkeddin.academique.entity.Etudiant)
                entity.setEtudiant((com.minilinkeddin.academique.entity.Etudiant) u);
        }
        if (entity.getEnseignant() != null && entity.getEnseignant().getIdUtilisateur() != null) {
            com.minilinkeddin.academique.entity.Utilisateur u = utilisateurRepository
                    .findById(entity.getEnseignant().getIdUtilisateur()).orElse(null);
            if (u instanceof com.minilinkeddin.academique.entity.Enseignant)
                entity.setEnseignant((com.minilinkeddin.academique.entity.Enseignant) u);
        }
        if (entity.getAdministrateur() != null && entity.getAdministrateur().getIdUtilisateur() != null) {
            com.minilinkeddin.academique.entity.Utilisateur u = utilisateurRepository
                    .findById(entity.getAdministrateur().getIdUtilisateur()).orElse(null);
            if (u instanceof com.minilinkeddin.academique.entity.Administrateur)
                entity.setAdministrateur((com.minilinkeddin.academique.entity.Administrateur) u);
        }
        
        // S'assurer que la date de publication est celle du serveur lors de la création pour éviter les décalages de fuseau horaire
        if (entity.getIdPublication() == null) {
            entity.setDatePublication(LocalDateTime.now());
        }
        
        return repository.save(entity);
    }

    @Override
    public Publication update(Long id, Publication entity) {
        if (repository.existsById(id)) {
            entity.setIdPublication(id);
            if (entity.getEnseignant() != null && entity.getEnseignant().getIdUtilisateur() != null) {
                com.minilinkeddin.academique.entity.Utilisateur u = utilisateurRepository
                        .findById(entity.getEnseignant().getIdUtilisateur()).orElse(null);
                if (u instanceof com.minilinkeddin.academique.entity.Enseignant)
                    entity.setEnseignant((com.minilinkeddin.academique.entity.Enseignant) u);
            }
            if (entity.getEtudiant() != null && entity.getEtudiant().getIdUtilisateur() != null) {
                com.minilinkeddin.academique.entity.Utilisateur u = utilisateurRepository
                        .findById(entity.getEtudiant().getIdUtilisateur()).orElse(null);
                if (u instanceof com.minilinkeddin.academique.entity.Etudiant)
                    entity.setEtudiant((com.minilinkeddin.academique.entity.Etudiant) u);
            }
            if (entity.getAdministrateur() != null && entity.getAdministrateur().getIdUtilisateur() != null) {
                com.minilinkeddin.academique.entity.Utilisateur u = utilisateurRepository
                        .findById(entity.getAdministrateur().getIdUtilisateur()).orElse(null);
                if (u instanceof com.minilinkeddin.academique.entity.Administrateur)
                    entity.setAdministrateur((com.minilinkeddin.academique.entity.Administrateur) u);
            }
            return repository.save(entity);
        }
        return null;
    }

    @Override
    @org.springframework.transaction.annotation.Transactional
    public void delete(Long id) {
        // 1. Delete comments manually
        try {
            commentaireRepository.deleteByPublicationIdPublication(id);
        } catch (Exception e) {
            System.err.println("Error deleting comments for publication " + id + ": " + e.getMessage());
        }

        // 2. Delete likes manually
        try {
            List<PublicationLike> likes = publicationLikeRepository.findByPublicationIdPublication(id);
            publicationLikeRepository.deleteAll(likes);
        } catch (Exception e) {
            System.err.println("Error deleting likes for publication " + id + ": " + e.getMessage());
        }

        // 3. Delete saved items manually
        try {
            savedItemRepository.deleteByTypeAndIdItem(com.minilinkeddin.academique.entity.SavedItem.SavedType.POST, id);
        } catch (Exception e) {
            System.err.println("Error deleting saved items for publication " + id + ": " + e.getMessage());
        }

        // 4. Delete notifications manually
        try {
            notificationRepository.deleteByPostId(id);
        } catch (Exception e) {
            System.err.println("Error deleting notifications for publication " + id + ": " + e.getMessage());
        }

        // 5. Delete signals manually
        try {
            signalRepository.deleteByPublicationId(id);
        } catch (Exception e) {
            System.err.println("Error deleting signals for publication " + id + ": " + e.getMessage());
        }

        // 6. Delete the publication
        repository.deleteById(id);
    }

    @Override
    public Publication reagirPost(Long idUtilisateur, Long idPost, String typeReaction) {
        Publication pub = repository.findById(idPost).orElseThrow();
        com.minilinkeddin.academique.entity.Utilisateur user = utilisateurRepository.findById(idUtilisateur).orElseThrow();
        
        Optional<PublicationLike> existing = publicationLikeRepository.findByPublicationIdPublicationAndUtilisateurIdUtilisateur(idPost, idUtilisateur);
        
        String reactionType = (typeReaction == null || typeReaction.isBlank()) ? "LIKE" : typeReaction.toUpperCase();

        if (existing.isPresent()) {
            PublicationLike like = existing.get();
            if (like.getTypeReaction().equals(reactionType)) {
                publicationLikeRepository.delete(like);
                publicationLikeRepository.flush();
            } else {
                like.setTypeReaction(reactionType);
                like.setDateReaction(LocalDateTime.now());
                publicationLikeRepository.save(like);
                publicationLikeRepository.flush();
            }
        } else {
            PublicationLike newLike = PublicationLike.builder()
                    .publication(pub)
                    .utilisateur(user)
                    .typeReaction(reactionType)
                    .dateReaction(LocalDateTime.now())
                    .build();
            publicationLikeRepository.save(newLike);
            publicationLikeRepository.flush();

            // NOTIFICATION
            Long idAuteurDest = pub.getEtudiant() != null ? pub.getEtudiant().getIdUtilisateur()
                    : (pub.getEnseignant() != null ? pub.getEnseignant().getIdUtilisateur() : null);

            if (idAuteurDest != null && !idAuteurDest.equals(idUtilisateur)) {
                String actorName = (user.getPrenom() + " " + (user.getNom() != null ? user.getNom() : "")).trim();
                notificationService.creerNotification(idAuteurDest, idUtilisateur,
                        actorName + " a réagi (" + reactionType + ") à votre publication", "LIKE",
                        pub.getIdPublication(), pub.getIdPublication(),
                        (pub.getGroupe() != null ? pub.getGroupe().getIdGroupe() : null));
            }
        }

        pub.setNbLikes(publicationLikeRepository.countByIdPublication(idPost).intValue());
        return repository.save(pub);
    }

    @Override
    public List<PublicationLike> getReactions(Long idPost) {
        return publicationLikeRepository.findByPublicationIdPublication(idPost);
    }
}