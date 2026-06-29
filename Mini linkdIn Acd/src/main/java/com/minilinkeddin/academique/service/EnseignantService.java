package com.minilinkeddin.academique.service;

import com.minilinkeddin.academique.dto.EnseignantProfilCompletResponse;
import com.minilinkeddin.academique.dto.OffreStageRequest;
import com.minilinkeddin.academique.entity.*;

import java.util.List;

public interface EnseignantService {
    // AUTHENTIFICATION
    String seConnecter(String email, String motDePasse);

    void seDeconnecter();

    void modifierMotDePasse(Long idEnseignant, String ancien, String nouveau);

    // PROFIL
    Profil creerProfil(Long idEnseignant, String bio, String photo, String departement, String specialite);

    Profil modifierProfil(Long idEnseignant, String bio, String photo, String departement, String specialite);

    Profil afficherProfil(Long idEnseignant);

    byte[] exporterCVenPDF(Long idEnseignant);

    // PROJETS DE RECHERCHE
    Projet publierProjetRecherche(Long idEnseignant, String titre, String description);

    Projet modifierProjetRecherche(Long idProjet, String titre, String description);

    void supprimerProjetRecherche(Long idProjet);

    List<Projet> listerProjetRecherche(Long idEnseignant);

    Commentaire commenterProjetEtudiant(Long idEnseignant, Long idProjet, String contenu);

    // COMPETENCES
    Competence validerCompetenceEtudiant(Long idEnseignant, Long idEtudiant, Long idCompetence);

    void recommanderEtudiant(Long idEnseignant, Long idEtudiant, String message);


    // PUBLICATIONS
    OffreStage publierOffre(Long idEnseignant, OffreStageRequest request);



    OffreStage modifierOffre(Long idOffre, OffreStageRequest request);

    void supprimerOffre(Long idOffre);

    Commentaire commenterPost(Long idEnseignant, Long idPost, String contenu);

    Publication reagirPost(Long idEnseignant, Long idPost, String typeReaction);

    // RESEAU
    Connexion envoyerDemandeConnexion(Long idEnseignant, Long idUtilisateur);

    Connexion accepterDemande(Long idConnexion);

    Connexion refuserDemande(Long idConnexion);

    void supprimerConnexion(Long idConnexion);

    List<Connexion> listerMesConnexions(Long idEnseignant);

    // GROUPES
    Groupe creerGroupe(Long idEnseignant, String nom, String description);

    Groupe rejoindreGroupe(Long idEnseignant, Long idGroupe);

    void modererGroupe(Long idEnseignant, Long idGroupe, Long idPost, String action);

    Publication publierDansGroupe(Long idEnseignant, Long idGroupe, String contenu);

    EnseignantProfilCompletResponse afficherProfilComplet(Long idEnseignant);


    //ici
    List<Competence> listerCompetences(Long idEnseignant);

    Competence ajouterCompetence(Long idEnseignant, String nom, String niveau);

    Competence modifierCompetence(Long idCompetence, String nom, String niveau);

    void supprimerCompetence(Long idCompetence);

    List<Utilisateur> rechercherUtilisateur(Long id, String nom);

    List<OffreStage> listerOffres(Long id);
}
