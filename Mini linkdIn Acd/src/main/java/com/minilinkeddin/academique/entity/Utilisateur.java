package com.minilinkeddin.academique.entity;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.fasterxml.jackson.annotation.JsonProperty;
import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDate;
import java.time.LocalDateTime;

@Entity
@Table(name = "utilisateurs")
@Inheritance(strategy = InheritanceType.JOINED)
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@JsonIgnoreProperties({ "hibernateLazyInitializer", "handler" })
public abstract class Utilisateur {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long idUtilisateur;

    private String nom;
    private String prenom;

    @Column(unique = true)
    private String email;

    private String motDePasse;
    private String photoProfil;
    private String genre; // M or F
    private LocalDate dateCreation;
    private Boolean actif = true;
    private Boolean enLigne = false;
    private LocalDateTime derniereActivite;

    @OneToOne(mappedBy = "utilisateur", cascade = CascadeType.ALL)
    private Profil profil;

    @JsonProperty("typeUtilisateur")
    public abstract String getTypeUtilisateur();

    @JsonProperty("role")
    public String getRole() {
        String type = getTypeUtilisateur();
        if ("ETUDIANT".equals(type))
            return "ROLE_ETUDIANT";
        if ("ENSEIGNANT".equals(type))
            return "ROLE_ENSEIGNANT";
        if ("ADMIN".equals(type))
            return "ROLE_ADMIN";
        return "ROLE_USER";
    }
}
