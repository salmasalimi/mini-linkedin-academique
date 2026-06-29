package com.minilinkeddin.academique.entity;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "publication_likes", uniqueConstraints = {
    @UniqueConstraint(columnNames = {"id_publication", "id_utilisateur"})
})
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class PublicationLike {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "id_publication")
    @JsonIgnoreProperties({"commentaires", "likes"})
    private Publication publication;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "id_utilisateur")
    @JsonIgnoreProperties({"password", "roles", "profil"})
    private Utilisateur utilisateur;

    private String typeReaction; // LIKE, LOVE, BRAVO, FELICITATION

    private LocalDateTime dateReaction;
}
