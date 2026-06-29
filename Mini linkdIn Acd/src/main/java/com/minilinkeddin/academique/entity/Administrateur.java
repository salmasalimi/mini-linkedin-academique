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
@Table(name = "administrateurs")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class Administrateur extends Utilisateur {

    private String niveauAcces;

    @JsonIgnore
    @OneToMany(mappedBy = "administrateur", cascade = CascadeType.ALL)
    private List<Annonce> annonces;

    @JsonIgnore
    @OneToMany(mappedBy = "administrateur", cascade = CascadeType.ALL)
    private List<OffreStage> offresStages;

    @JsonIgnore
    @OneToMany(mappedBy = "administrateur", cascade = CascadeType.ALL)
    private List<Signal> signauxTraites;

    @Override
    public String getTypeUtilisateur() {
        return "ADMIN";
    }
}
