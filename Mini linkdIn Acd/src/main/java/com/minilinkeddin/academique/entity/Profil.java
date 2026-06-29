package com.minilinkeddin.academique.entity;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDate;
import java.util.List;

@Entity
@Table(name = "profils")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class Profil {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long idProfil;

    private String photo;
    
    @Column(columnDefinition = "TEXT")
    private String biographie;
    
    private String visibilite; // PUBLIC, RESEAU, PRIVE
    
    @Column(columnDefinition = "TEXT")
    private String parcours;
    
    @Column(columnDefinition = "TEXT")
    private String experience;
    
    private LocalDate dateMAJ;

    @com.fasterxml.jackson.annotation.JsonIgnore
    @OneToOne
    @JoinColumn(name = "id_utilisateur", referencedColumnName = "idUtilisateur")
    private Utilisateur utilisateur;

    @com.fasterxml.jackson.annotation.JsonIgnore
    @OneToMany(mappedBy = "profilSignale", cascade = CascadeType.ALL)
    private List<Signal> signauxReçus;
}
