package com.minilinkeddin.academique.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@AllArgsConstructor
@NoArgsConstructor
@Builder
public class ReactionAdminDTO {
    private Long id;
    private String typeReaction;
    private Long idPublication;
    private Long idUtilisateur;
    private String nomUtilisateur;
    private String dateReaction;
}
