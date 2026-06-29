package com.minilinkeddin.academique.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@AllArgsConstructor
@NoArgsConstructor
@Builder
public class StatsDTO {
    private long totalUtilisateurs;
    private long totalEtudiants;
    private long totalEnseignants;
    private long totalPosts;
    private long totalProjets;
    private long totalGroupes;
    private long comptesActifs;
    private long comptesInactifs;
}
