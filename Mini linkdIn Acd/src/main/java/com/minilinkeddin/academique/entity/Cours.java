package com.minilinkeddin.academique.entity;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDateTime;
import java.util.List;

@Entity
@Table(name = "cours")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class Cours {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long idCours;

    private String titre;

    @Column(columnDefinition = "TEXT")
    private String description;

    private String module;

    private LocalDateTime datePublication;


    // nom ou chemin du fichier
    private String fichier;

    @ManyToOne
    @JoinColumn(name = "id_enseignant")
    private Enseignant enseignant;

    @com.fasterxml.jackson.annotation.JsonIgnore
    @OneToMany(mappedBy = "cours", cascade = CascadeType.ALL)
    private List<Commentaire> commentaires;
}
