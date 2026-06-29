package com.minilinkeddin.academique.entity;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDateTime;

@Entity
@Table(name = "notifications")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class Notification {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long idNotification;

    private String contenu;

    private String type; // e.g., "CONNEXION", "MESSAGE", "LIKE", "COMMENTAIRE"

    private LocalDateTime dateCreation;

    private boolean estLue = false;

    private Long referenceId;

    private Long postId;
    private Long groupId;

    // For CONNEXION notifications: EN_ATTENTE | TRAITEE
    private String statut;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "id_destinataire")
    private Utilisateur destinataire;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "id_acteur", nullable = true)
    private Utilisateur acteur;
}
