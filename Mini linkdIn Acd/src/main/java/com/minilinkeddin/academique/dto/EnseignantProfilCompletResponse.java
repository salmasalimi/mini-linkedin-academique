package com.minilinkeddin.academique.dto;


import com.minilinkeddin.academique.entity.Competence;
import com.minilinkeddin.academique.entity.Cours;
import com.minilinkeddin.academique.entity.Profil;
import com.minilinkeddin.academique.entity.Publication;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class EnseignantProfilCompletResponse {

    // USER
    private Long idUtilisateur;
    private String nom;
    private String prenom;
    private String email;
    private String photoProfil;
    private String genre;

    // ENSEIGNANT
    private String departement;
    private String specialite;
    private String laboratoire;

    // PROFIL
    private Profil profil;

    // LISTES
    private List<Competence> competences;
    private List<Cours> cours;
    private List<Publication> publications;

    // STATS (optionnel)
    private long nbPublications;
    private long nbCours;
    private long nbEtudiantsEncadres;
}