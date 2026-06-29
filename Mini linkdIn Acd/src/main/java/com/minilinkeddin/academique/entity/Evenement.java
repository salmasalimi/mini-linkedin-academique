package com.minilinkeddin.academique.entity;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import com.fasterxml.jackson.annotation.JsonIgnore;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.fasterxml.jackson.annotation.JsonProperty;

import java.time.LocalDateTime;
import java.util.List;

@Entity
@Table(name = "evenements")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@JsonIgnoreProperties({ "hibernateLazyInitializer", "handler" })
public class Evenement {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long idEvenement;

    private String titre;

    @Column(columnDefinition = "TEXT")
    private String description;

    private LocalDateTime dateEvenement;
    private String lieu;
    private String image;

    @ManyToOne
    @JoinColumn(name = "id_groupe")
    @JsonIgnore
    private Groupe groupe;

    @ManyToOne
    @JoinColumn(name = "id_createur")
    private Utilisateur createur;

    @ManyToMany
    @JoinTable(name = "evenement_participants", joinColumns = @JoinColumn(name = "id_evenement"), inverseJoinColumns = @JoinColumn(name = "id_utilisateur"))
    private List<Utilisateur> participants;

    @JsonProperty("idGroupe")
    public Long getGroupId() {
        return groupe != null ? groupe.getIdGroupe() : null;
    }
}
