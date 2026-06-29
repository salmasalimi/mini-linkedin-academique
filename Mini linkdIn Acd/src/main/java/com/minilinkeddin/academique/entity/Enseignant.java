package com.minilinkeddin.academique.entity;

import jakarta.persistence.CascadeType;
import jakarta.persistence.Entity;
import jakarta.persistence.OneToMany;
import jakarta.persistence.Table;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import com.fasterxml.jackson.annotation.JsonIgnore;
import java.util.List;

@Entity
@Table(name = "enseignants")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class Enseignant extends Utilisateur {

    private String departement;
    private String specialite;
    private String laboratoire;

    @JsonIgnore
    @OneToMany(mappedBy = "enseignant", cascade = CascadeType.ALL)
    private List<Publication> publications;

    @JsonIgnore
    @OneToMany(mappedBy = "enseignant", cascade = CascadeType.ALL)
    private List<Cours> cours;

    @JsonIgnore
    @OneToMany(mappedBy = "enseignant", cascade = CascadeType.ALL)
    private List<Competence> competencesGerees;

    // ✅ AJOUTER CECI
    @JsonIgnore
    @OneToMany(mappedBy = "enseignant", cascade = CascadeType.ALL)
    private List<OffreStage> offresStage;

    @Override
    public String getTypeUtilisateur() {
        return "ENSEIGNANT";
    }
}
