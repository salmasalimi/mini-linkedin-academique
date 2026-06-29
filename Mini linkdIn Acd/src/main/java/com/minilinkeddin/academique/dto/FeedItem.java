package com.minilinkeddin.academique.dto;

import com.minilinkeddin.academique.entity.Annonce;
import com.minilinkeddin.academique.entity.Cours;
import com.minilinkeddin.academique.entity.OffreStage;
import com.minilinkeddin.academique.entity.Publication;

public class FeedItem {

    private String type; // "ANNONCE" ou "PUBLICATION"

    private Annonce annonce;
    private Publication publication;
    private Cours cours;
    private OffreStage offreStage;

    public FeedItem() {}

    public FeedItem(String type, Annonce annonce, Publication publication, Cours cours, OffreStage offreStage) {
        this.type = type;
        this.annonce = annonce;
        this.publication = publication;
        this.cours = cours;
        this.offreStage = offreStage;
    }

    public String getType() {
        return type;
    }

    public Annonce getAnnonce() {
        return annonce;
    }

    public Publication getPublication() {
        return publication;
    }

    public void setType(String type) {
        this.type = type;
    }

    public void setAnnonce(Annonce annonce) {
        this.annonce = annonce;
    }

    public void setPublication(Publication publication) {
        this.publication = publication;
    }
    public Cours getCours() { return cours; }
    public void setCours(Cours cours) { this.cours = cours; }


    public OffreStage getOffreStage() { return offreStage; }
    public void setOffreStage(OffreStage offreStage) { this.offreStage = offreStage; }
}