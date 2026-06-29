package com.minilinkeddin.academique.entity;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Entity
@Table(name = "saved_items")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class SavedItem {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long idSaved;

    @Enumerated(EnumType.STRING)
    private SavedType type; // OFFRE, POST, EVENT, GROUPE

    private Long idItem;

    private Long idUtilisateur;

    public enum SavedType {
        OFFRE, POST, EVENT, GROUPE
    }
}
