package com.minilinkeddin.academique.entity;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDateTime;
import java.util.List;

@Entity
@Table(name = "annonces")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@JsonIgnoreProperties({ "hibernateLazyInitializer", "handler" })
public class Annonce {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long idAnnonce;

    private String titre;

    @Column(columnDefinition = "TEXT")
    private String contenu;

    private String type;

    private LocalDateTime datePublication;

    @Column(name = "image_url")
    private String imageUrl;

    private Integer nbReactions = 0;

    /* ================= ADMIN ================= */

    @ManyToOne
    @JoinColumn(name = "id_administrateur")
    private Administrateur administrateur;

    /* ================= ENSEIGNANT ================= */

    @ManyToOne
    @JoinColumn(name = "id_enseignant")
    private Enseignant enseignant;

    /* ================= COMMENTAIRES ================= */

    @OneToMany(
            mappedBy = "annonce",
            cascade = CascadeType.ALL,
            orphanRemoval = true
    )
    @JsonIgnoreProperties(value = {"annonce", "utilisateur"})
    private List<Commentaire> commentaires;

    /* ================= REACTIONS ================= */

    @OneToMany(
            mappedBy = "annonce",
            cascade = CascadeType.ALL,
            orphanRemoval = true
    )
    @JsonIgnoreProperties(value = {"annonce", "utilisateur"})
    private List<Reaction> reactions;
}