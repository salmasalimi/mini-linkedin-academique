package com.minilinkeddin.academique.entity;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import com.fasterxml.jackson.annotation.JsonIgnore;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;

import java.time.LocalDateTime;

@Entity
@Table(name = "fichier_groupes")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@JsonIgnoreProperties({ "hibernateLazyInitializer", "handler" })
public class FichierGroupe {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long idFichier;

    private String nomFichier;
    private String typeFichier;
    private String url;
    private String taille; // e.g. "2.4 MB"
    private String dossier; // "Cours", "Projets", "Exercices", "Ressources examens"
    private Integer nbTelechargements = 0;
    private LocalDateTime dateUpload;

    @ManyToOne
    @JoinColumn(name = "id_groupe")
    @JsonIgnore
    private Groupe groupe;

    @ManyToOne
    @JoinColumn(name = "id_uploader")
    private Utilisateur uploader;
}
