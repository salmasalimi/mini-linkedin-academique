package com.minilinkeddin.academique.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDate;

@Data
@AllArgsConstructor
@NoArgsConstructor
@Builder
public class AdminUserDTO {
    private Long idUtilisateur;
    private String nom;
    private String prenom;
    private String email;
    private LocalDate dateCreation;
    private Boolean actif;
    private String role; // "ETUDIANT", "ENSEIGNANT", "ADMIN"
}
