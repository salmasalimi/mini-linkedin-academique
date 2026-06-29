package com.minilinkeddin.academique.dto;

import lombok.Data;

import java.time.LocalDate;

@Data
public class ProjetUpsertRequest {
    private String titre;
    private String description;
    private String technologies; // ex: "React, Node.js"
    private String statut; // EN_COURS, TERMINE, EN_PAUSE
    private String categorie; // WEB, MOBILE, IA, RESEAU, BASE_DE_DONNEES
    private String mediaType; // IMAGE
    private String mediaUrl; // url image
    private LocalDate dateFinPrevue;
    private String capturesUrls; // urls séparées par "||"
    private String memberRoles; // format: "id:role||id:role"
}

