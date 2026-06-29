package com.minilinkeddin.academique.entity;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDateTime;

@Entity
@Table(name = "connexions")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class Connexion {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long idConnexion;

    @ManyToOne
    @JoinColumn(name = "id_demandeur")
    private Utilisateur demandeur;

    @ManyToOne
    @JoinColumn(name = "id_receveur")
    private Utilisateur receveur;

    private String statut; // EN_ATTENTE, ACCEPTEE, REFUSEE

    private LocalDateTime dateDemande;
}
