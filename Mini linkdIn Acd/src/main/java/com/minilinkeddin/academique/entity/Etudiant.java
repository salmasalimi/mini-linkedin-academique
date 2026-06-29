package com.minilinkeddin.academique.entity;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import com.fasterxml.jackson.annotation.JsonIgnore;
import java.util.List;

@Entity
@Table(name = "etudiants")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class Etudiant extends Utilisateur {

    private String filiere;
    private String departement;
    private String specialite;
    private String diplome;
    private String universite;
    private String niveauEtude;
    private String ville;

    @JsonIgnore
    @ManyToMany(mappedBy = "etudiants")
    private List<Projet> projets;

    @JsonIgnore
    @OneToMany(mappedBy = "etudiant", cascade = CascadeType.ALL)
    private List<Formation> formations;

    @JsonIgnore
    @OneToMany(mappedBy = "etudiant", cascade = CascadeType.ALL)
    private List<Competence> competences;

    @JsonIgnore
    @OneToMany(mappedBy = "etudiant", cascade = CascadeType.ALL)
    private List<Publication> publications;

    @Override
    public String getTypeUtilisateur() {
        return "ETUDIANT";
    }
}
