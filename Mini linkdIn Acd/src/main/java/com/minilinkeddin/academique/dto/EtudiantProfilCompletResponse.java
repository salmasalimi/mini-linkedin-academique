package com.minilinkeddin.academique.dto;

import com.minilinkeddin.academique.entity.Certification;
import com.minilinkeddin.academique.entity.Competence;
import com.minilinkeddin.academique.entity.Formation;
import com.minilinkeddin.academique.entity.Profil;
import com.minilinkeddin.academique.entity.Projet;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class EtudiantProfilCompletResponse {
    private Long idUtilisateur;
    private String nom;
    private String prenom;
    private String email;
    private String photoProfil;
    private String genre;

    private String filiere;
    private String diplome;
    private String departement;
    private String specialite;
    private String universite;
    private String niveauEtude;
    private String ville;

    private Profil profil;
    private List<Competence> competences;
    private List<Formation> formations;
    private List<Certification> certifications;
    private List<Projet> projets;

    private long nbConnexions;
    private long nbAbonnes;
    private long nbVuesProfil;
}
