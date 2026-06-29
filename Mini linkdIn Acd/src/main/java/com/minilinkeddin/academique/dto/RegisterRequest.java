package com.minilinkeddin.academique.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class RegisterRequest {
    @NotBlank(message = "Le nom est obligatoire")
    private String nom;

    @NotBlank(message = "Le prénom est obligatoire")
    private String prenom;

    @NotBlank(message = "L'email est obligatoire")
    private String email;

    @NotBlank(message = "Le mot de passe est obligatoire")
    private String motDePasse;

    private String genre; // "M" ou "F"
    private String role; // "ETUDIANT" ou "ENSEIGNANT"

    // Pour etudiant
    private String filiere;
    private String dipolme;

    // Pour enseignant
    private String laboratoire;

    // Commun
    private String departement;
    private String specialite;

    // Code de validation (optionnel, pour enseignant)
    private String codeValidation;
}
