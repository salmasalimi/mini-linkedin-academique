package com.minilinkeddin.academique.entity;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDateTime;

@Entity
@Table(name = "candidatures")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class Candidature {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long idCandidature;

    @ManyToOne
    @JoinColumn(name = "id_offre")
    private OffreStage offre;

    @ManyToOne
    @JoinColumn(name = "id_etudiant")
    private Etudiant etudiant;

    private LocalDateTime dateCandidature;

    private String statut; // EN_ATTENTE, ACCEPTEE, REFUSEE

    @Column(columnDefinition = "TEXT")
    private String messageMotivation;

    private String cvUrl;
}
