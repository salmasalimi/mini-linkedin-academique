package com.minilinkeddin.academique.entity;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import jakarta.persistence.*;
import lombok.*;

@Entity
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class Reaction {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String type; // LIKE, LOVE, BRAVO, etc.

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "id_annonce")
    @JsonIgnoreProperties({"reactions", "commentaires", "hibernateLazyInitializer", "handler"})
    private Annonce annonce;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "id_utilisateur")
    @JsonIgnoreProperties({"password", "roles", "hibernateLazyInitializer", "handler"})
    private Utilisateur utilisateur;
}