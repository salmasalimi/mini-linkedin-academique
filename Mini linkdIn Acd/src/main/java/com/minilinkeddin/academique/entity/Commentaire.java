package com.minilinkeddin.academique.entity;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDateTime;

@Entity
@Table(name = "commentaires")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class Commentaire {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long idCommentaire;

    @Column(columnDefinition = "TEXT")
    private String contenu;

    private LocalDateTime dateCommentaire;

    @ManyToOne
    @JoinColumn(name = "id_publication")
    private Publication publication;

    @ManyToOne
    @JoinColumn(name = "id_etudiant")
    private Etudiant etudiant;

    @ManyToOne
    @JoinColumn(name = "id_enseignant")
    private Enseignant enseignant;

    @ManyToOne
    @JoinColumn(name = "id_administrateur")
    private Administrateur administrateur;

    @ManyToOne
    @JoinColumn(name = "id_cours")
    private Cours cours;

    @ManyToOne
    @JoinColumn(name = "id_annonce")
    private Annonce annonce;
}
