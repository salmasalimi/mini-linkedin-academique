package com.minilinkeddin.academique.dto;

import lombok.Getter;
import lombok.Setter;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;

import java.time.LocalDate;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class OffreStageRequest {

    private String titre;
    private String description;
    private String nomEntreprise;
    private String ville;
    private String typeStage;   // PFE, PFA, Stage d'été
    private String modeStage;   // Présentiel, Télétravail, Hybride
    private String competences;
    private String emailRh;
    private String duree;
    private LocalDate dateLimit;
}