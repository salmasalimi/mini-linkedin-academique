package com.minilinkeddin.academique.entity;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Entity
@Table(name = "formations")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class Formation {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long idFormation;

    private String intitule;
    private String niveau;
    private String etablissement;
    private Integer annee;

    @ManyToOne
    @JoinColumn(name = "id_etudiant")
    private Etudiant etudiant;
}
