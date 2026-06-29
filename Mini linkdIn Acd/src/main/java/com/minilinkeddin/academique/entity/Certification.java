package com.minilinkeddin.academique.entity;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Entity
@Table(name = "certifications")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class Certification {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long idCertification;

    private String titre;
    private String organisme;
    private Integer anneeObtention;
    private String lienCredential;

    @ManyToOne
    @JoinColumn(name = "id_etudiant")
    private Etudiant etudiant;
}
