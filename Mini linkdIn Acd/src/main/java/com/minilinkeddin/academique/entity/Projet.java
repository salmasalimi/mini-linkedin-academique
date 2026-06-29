package com.minilinkeddin.academique.entity;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDate;
import java.util.List;

@Entity
@Table(name = "projets")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class Projet {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long idProjet;

    private String titre;

    @Column(columnDefinition = "TEXT")
    private String description;

    private String technologies;
    private String visibilite;
    private String statut; // EN_COURS, TERMINE, EN_PAUSE
    private String categorie; // WEB, MOBILE, IA, RESEAU, BASE_DE_DONNEES
    private String mediaType; // IMAGE, VIDEO
    @Column(columnDefinition = "TEXT")
    private String mediaUrl;
    private LocalDate dateCreation;
    private LocalDate dateFinPrevue;
    @Column(columnDefinition = "TEXT")
    private String capturesUrls; // urls séparées par "||"
    @Column(columnDefinition = "TEXT")
    private String memberRoles; // format: "id:role||id:role"

    @ManyToMany
    @JoinTable(name = "etudiant_projet", joinColumns = @JoinColumn(name = "id_projet"), inverseJoinColumns = @JoinColumn(name = "id_etudiant"))
    private List<Etudiant> etudiants;
}
