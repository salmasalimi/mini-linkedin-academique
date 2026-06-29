package com.minilinkeddin.academique.dto;

import lombok.Data;

@Data
public class UpdateEtudiantProfilRequest {
    private String photoProfil;
    private String genre;
    private String biographie;

    private String filiere;
    private String universite;
    private String niveauEtude;
    private String ville;
    private String departement;
    private String specialite;
    private String diplome;
}
