package com.minilinkeddin.academique.service;

import com.minilinkeddin.academique.dto.EtudiantProfilCompletResponse;
import com.minilinkeddin.academique.dto.UpdateEtudiantProfilRequest;
import com.minilinkeddin.academique.entity.*;

import java.util.List;

public interface EtudiantService {

    // AUTHENTIFICATION
    String seConnecter(String email, String motDePasse);

    void seDeconnecter();

    void modifierMotDePasse(Long idEtudiant, String ancien, String nouveau);

    // PROFIL
    Profil creerProfil(Long idEtudiant, String bio, String photo);

    Profil modifierProfil(Long idEtudiant, String bio, String photo);

    Profil afficherProfil(Long idEtudiant);

    EtudiantProfilCompletResponse afficherProfilComplet(Long idEtudiant);

    EtudiantProfilCompletResponse modifierProfilComplet(Long idEtudiant, UpdateEtudiantProfilRequest request);

    byte[] exporterCVenPDF(Long idEtudiant);

    Profil modifierVisibiliteProfil(Long idEtudiant, String visibilite);

    // COMPETENCES & FORMATIONS
    Competence ajouterCompetence(Long idEtudiant, String nom, String niveau);

    Competence modifierCompetence(Long idCompetence, String nom, String niveau);

    void supprimerCompetence(Long idCompetence);

    Formation ajouterFormation(Long idEtudiant, String titre, String etablissement, Integer annee);

    Formation modifierFormation(Long idFormation, String titre, String etablissement, Integer annee);

    void supprimerFormation(Long idFormation);

    // PROJETS
    Projet publierProjet(Long idEtudiant, String titre, String description, String technologies);

    Projet publierProjetV2(Long idEtudiant, com.minilinkeddin.academique.dto.ProjetUpsertRequest request);

    Projet modifierProjet(Long idProjet, String titre, String description);

    Projet modifierProjetV2(Long idProjet, com.minilinkeddin.academique.dto.ProjetUpsertRequest request);

    void supprimerProjet(Long idProjet);

    List<Projet> listerMesProjets(Long idEtudiant);

    Projet ajouterMembreProjet(Long idProjet, Long idUtilisateur);

    void supprimerMembreProjet(Long idProjet, Long idUtilisateur);

    Publication partagerProjet(Long idEtudiant, Long idProjet);

    // PUBLICATIONS
    Publication publierPost(Long idEtudiant, String contenu);

    Publication publierPost(Long idEtudiant, String contenu, String typePublication);

    Publication modifierPost(Long idPost, String contenu);

    void supprimerPost(Long idPost);

    Commentaire commenterPost(Long idEtudiant, Long idPost, String contenu);

    void supprimerCommentaire(Long idCommentaire);

    Publication reagirPost(Long idEtudiant, Long idPost, String typeReaction);

    // RESEAU
    Connexion envoyerDemandeConnexion(Long idEtudiant, Long idUtilisateur);

    void annulerDemandeConnexion(Long idConnexion);

    Connexion accepterDemande(Long idConnexion);

    Connexion refuserDemande(Long idConnexion);

    void supprimerConnexion(Long idConnexion);

    List<Connexion> listerMesConnexions(Long idEtudiant);

    List<Utilisateur> rechercherUtilisateur(Long currentUserId, String nom);

    // GROUPES
    List<Groupe> listerGroupes(String query);

    List<Groupe> listerMesGroupes(Long idEtudiant);

    Groupe creerGroupe(Long idEtudiant, String nom, String description);

    Groupe rejoindreGroupe(Long idEtudiant, Long idGroupe);

    void quitterGroupe(Long idEtudiant, Long idGroupe);

    Publication publierDansGroupe(Long idEtudiant, Long idGroupe, String contenu);
}
