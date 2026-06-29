package com.minilinkeddin.academique.entity;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDateTime;
import java.util.List;

@Entity
@Table(name = "groupes")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@JsonIgnoreProperties({ "hibernateLazyInitializer", "handler" })
public class Groupe {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long idGroupe;

    private String nom;

    @Column(columnDefinition = "TEXT")
    private String description;

    private LocalDateTime dateCreation;

    @ManyToOne
    @JoinColumn(name = "id_createur")
    private Utilisateur createur;

    @ManyToMany
    @JoinTable(name = "groupe_membres", joinColumns = @JoinColumn(name = "id_groupe"), inverseJoinColumns = @JoinColumn(name = "id_utilisateur"))
    private List<Utilisateur> membres;

    @OneToMany(mappedBy = "groupe", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<Evenement> evenements;
}
