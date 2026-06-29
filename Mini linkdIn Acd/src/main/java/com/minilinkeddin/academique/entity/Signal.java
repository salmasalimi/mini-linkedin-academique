package com.minilinkeddin.academique.entity;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "signaux")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor
public class Signal {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long idSignal;

    private String raison;
    private String statut;
    private LocalDateTime dateSignal;

    @ManyToOne
    @JoinColumn(name = "id_profil_signale")
    private Profil profilSignale;

    @ManyToOne
    @JoinColumn(name = "id_administrateur")
    private Administrateur administrateur;

    // Nouveau champ : publication signalée
    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "id_publication_signalee")
    private Publication publicationSignalee;
}
