package com.minilinkeddin.academique.entity;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDate;
import java.time.LocalDateTime;

@Entity
@Table(name = "offres_stages")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class OffreStage {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long idOffre;

    private String titre;

    @Column(columnDefinition = "TEXT")
    private String description;

    private String nomEntreprise;
    private String ville;
    private String typeStage; // PFE, PFA, Stage d'été
    private String modeStage; // Présentiel, Télétravail, Hybride
    private String competences;
    private String emailRh;
    private String duree;

    private LocalDate dateLimit;

    private LocalDateTime datePublication = LocalDateTime.now();

    private Integer nbLikes = 0;

    @ManyToOne
    @JoinColumn(name = "id_administrateur")
    private Administrateur administrateur;

    @ManyToOne
    @JoinColumn(name = "id_enseignant")
    private Enseignant enseignant;

    @Transient
    private Long nbCandidatures;
}
