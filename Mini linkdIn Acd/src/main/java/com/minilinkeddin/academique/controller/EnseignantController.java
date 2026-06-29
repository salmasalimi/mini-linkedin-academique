package com.minilinkeddin.academique.controller;

import com.minilinkeddin.academique.dto.EnseignantProfilCompletResponse;
import com.minilinkeddin.academique.dto.OffreStageRequest;
import com.minilinkeddin.academique.entity.*;
import com.minilinkeddin.academique.service.EnseignantService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/enseignants")
public class EnseignantController {

    @Autowired
    private EnseignantService enseignantService;

    // AUTHENTIFICATION
    @PostMapping("/login")
    public ResponseEntity<String> seConnecter(@RequestParam String email, @RequestParam String motDePasse) {
        return ResponseEntity.ok(enseignantService.seConnecter(email, motDePasse));
    }

    @PostMapping("/logout")
    public ResponseEntity<Void> seDeconnecter() {
        enseignantService.seDeconnecter();
        return ResponseEntity.ok().build();
    }

    @PutMapping("/{id}/mot-de-passe")
    public ResponseEntity<Void> modifierMotDePasse(
            @PathVariable Long id,
            @RequestParam String ancien,
            @RequestParam String nouveau,
            org.springframework.security.core.Authentication authentication) {

        if (authentication == null || authentication.getName() == null) {
            return ResponseEntity.status(401).build();
        }

        // Vérifier que l'utilisateur connecté correspond à l'id demandé
        com.minilinkeddin.academique.security.CustomUserDetails userDetails =
            (com.minilinkeddin.academique.security.CustomUserDetails) authentication.getPrincipal();
        if (!userDetails.getId().equals(id)) {
            return ResponseEntity.status(403).build();
        }

        enseignantService.modifierMotDePasse(id, ancien, nouveau);
        return ResponseEntity.ok().build();
    }

    // PROFIL
    @PostMapping("/{id}/profil")
    public ResponseEntity<Profil> creerProfil(@PathVariable Long id, @RequestParam String bio,
            @RequestParam String photo, @RequestParam String departement, @RequestParam String specialite) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(enseignantService.creerProfil(id, bio, photo, departement, specialite));
    }

    @PutMapping("/{id}/profil")
    public ResponseEntity<Profil> modifierProfil(@PathVariable Long id, @RequestParam String bio,
            @RequestParam String photo, @RequestParam String departement, @RequestParam String specialite) {
        return ResponseEntity.ok(enseignantService.modifierProfil(id, bio, photo, departement, specialite));
    }

    @GetMapping("/{id}/profil")
    public ResponseEntity<Profil> afficherProfil(@PathVariable Long id) {
        return ResponseEntity.ok(enseignantService.afficherProfil(id));
    }

    @GetMapping(value = "/{id}/cv")
    public ResponseEntity<byte[]> exporterCVenPDF(@PathVariable Long id) {
        byte[] pdfBytes = enseignantService.exporterCVenPDF(id);
        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_PDF);
        headers.set(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=cv_enseignant_" + id + ".pdf");
        return new ResponseEntity<>(pdfBytes, headers, HttpStatus.OK);
    }

    // PROJETS DE RECHERCHE
    @PostMapping("/{id}/projets-recherche")
    public ResponseEntity<Projet> publierProjetRecherche(@PathVariable Long id, @RequestParam String titre,
            @RequestParam String description) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(enseignantService.publierProjetRecherche(id, titre, description));
    }

    @PutMapping("/{id}/projets-recherche/{idProjet}")
    public ResponseEntity<Projet> modifierProjetRecherche(@PathVariable Long id, @PathVariable Long idProjet,
            @RequestParam String titre, @RequestParam String description) {
        return ResponseEntity.ok(enseignantService.modifierProjetRecherche(idProjet, titre, description));
    }

    @DeleteMapping("/{id}/projets-recherche/{idProjet}")
    public ResponseEntity<Void> supprimerProjetRecherche(@PathVariable Long id, @PathVariable Long idProjet) {
        enseignantService.supprimerProjetRecherche(idProjet);
        return ResponseEntity.ok().build();
    }

    @GetMapping("/{id}/projets-recherche")
    public ResponseEntity<List<Projet>> listerProjetRecherche(@PathVariable Long id) {
        return ResponseEntity.ok(enseignantService.listerProjetRecherche(id));
    }

    @PostMapping("/{id}/projets/{idProjet}/commentaires")
    public ResponseEntity<Commentaire> commenterProjetEtudiant(@PathVariable Long id, @PathVariable Long idProjet,
            @RequestBody String contenu) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(enseignantService.commenterProjetEtudiant(id, idProjet, contenu));
    }

    // COMPETENCES
    @PutMapping("/{id}/etudiants/{idEtudiant}/competences/{idCompetence}/valider")
    public ResponseEntity<Competence> validerCompetenceEtudiant(@PathVariable Long id, @PathVariable Long idEtudiant,
            @PathVariable Long idCompetence) {
        return ResponseEntity.ok(enseignantService.validerCompetenceEtudiant(id, idEtudiant, idCompetence));
    }

    @PostMapping("/{id}/etudiants/{idEtudiant}/recommander")
    public ResponseEntity<Void> recommanderEtudiant(@PathVariable Long id, @PathVariable Long idEtudiant,
            @RequestBody String message) {
        enseignantService.recommanderEtudiant(id, idEtudiant, message);
        return ResponseEntity.ok().build();
    }


    ///icii
    // COMPETENCES
    @PostMapping("/{id}/competences")
    public ResponseEntity<Competence> ajouterCompetence(
            @PathVariable Long id,
            @RequestParam String nom,
            @RequestParam String niveau) {

        return ResponseEntity.status(HttpStatus.CREATED)
                .body(enseignantService.ajouterCompetence(id, nom, niveau));
    }

    @PutMapping("/{id}/competences/{idCompetence}")
    public ResponseEntity<Competence> modifierCompetence(
            @PathVariable Long id,
            @PathVariable Long idCompetence,
            @RequestParam String nom,
            @RequestParam String niveau) {

        return ResponseEntity.ok(
                enseignantService.modifierCompetence(idCompetence, nom, niveau)
        );
    }

    @DeleteMapping("/{id}/competences/{idCompetence}")
    public ResponseEntity<Void> supprimerCompetence(
            @PathVariable Long id,
            @PathVariable Long idCompetence) {

        enseignantService.supprimerCompetence(idCompetence);
        return ResponseEntity.ok().build();
    }

    @GetMapping("/{id}/competences")
    public ResponseEntity<List<Competence>> listerCompetences(@PathVariable Long id) {
        return ResponseEntity.ok(enseignantService.listerCompetences(id));
    }

    // PUBLICATIONS

    @GetMapping("/{id}/offres-stage")
    public ResponseEntity<List<OffreStage>> listerOffres(
            @PathVariable Long id) {

        return ResponseEntity.ok(
                enseignantService.listerOffres(id)
        );
    }
    @PostMapping("/{id}/offres-stage")
    public ResponseEntity<OffreStage> publierOffre(
            @PathVariable Long id,
            @RequestBody OffreStageRequest request) {          // ← @RequestBody DTO
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(enseignantService.publierOffre(id, request));
    }
    @PutMapping("/{id}/offres-stage/{idOffre}")
    public ResponseEntity<OffreStage> modifierOffre(
            @PathVariable Long id,
            @PathVariable Long idOffre,
            @RequestBody OffreStageRequest request) {          // ← @RequestBody DTO
        return ResponseEntity.ok(enseignantService.modifierOffre(idOffre, request));
    }

    @DeleteMapping("/{id}/offres-stage/{idOffre}")
    public ResponseEntity<Void> supprimerOffre(@PathVariable Long id, @PathVariable Long idOffre) {
        enseignantService.supprimerOffre(idOffre);
        return ResponseEntity.ok().build();
    }


    @PostMapping("/{id}/publications/{idPost}/commentaires")
    public ResponseEntity<Commentaire> commenterPost(@PathVariable Long id, @PathVariable Long idPost,
            @RequestBody String contenu) {
        return ResponseEntity.status(HttpStatus.CREATED).body(enseignantService.commenterPost(id, idPost, contenu));
    }

    @PostMapping("/{id}/publications/{idPost}/reactions")
    public ResponseEntity<Publication> reagirPost(@PathVariable Long id, @PathVariable Long idPost,
            @RequestParam String typeReaction) {
        return ResponseEntity.ok(enseignantService.reagirPost(id, idPost, typeReaction));
    }

    // RESEAU
    @PostMapping("/{id}/reseau/demandes/{idUtilisateur}")
    public ResponseEntity<Connexion> envoyerDemandeConnexion(@PathVariable Long id, @PathVariable Long idUtilisateur) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(enseignantService.envoyerDemandeConnexion(id, idUtilisateur));
    }

    @PutMapping("/{id}/reseau/demandes/{idConnexion}/accepter")
    public ResponseEntity<Connexion> accepterDemande(@PathVariable Long id, @PathVariable Long idConnexion) {
        return ResponseEntity.ok(enseignantService.accepterDemande(idConnexion));
    }

    @PutMapping("/{id}/reseau/demandes/{idConnexion}/refuser")
    public ResponseEntity<Connexion> refuserDemande(@PathVariable Long id, @PathVariable Long idConnexion) {
        return ResponseEntity.ok(enseignantService.refuserDemande(idConnexion));
    }

    @DeleteMapping("/{id}/reseau/connexions/{idConnexion}")
    public ResponseEntity<Void> supprimerConnexion(@PathVariable Long id, @PathVariable Long idConnexion) {
        enseignantService.supprimerConnexion(idConnexion);
        return ResponseEntity.ok().build();
    }

    @GetMapping("/{id}/reseau/connexions")
    public ResponseEntity<List<Connexion>> listerMesConnexions(@PathVariable Long id) {
        return ResponseEntity.ok(enseignantService.listerMesConnexions(id));
    }

    // GROUPES
    @PostMapping("/{id}/groupes")
    public ResponseEntity<Groupe> creerGroupe(@PathVariable Long id, @RequestParam String nom,
            @RequestParam String description) {
        return ResponseEntity.status(HttpStatus.CREATED).body(enseignantService.creerGroupe(id, nom, description));
    }

    @PostMapping("/{id}/groupes/{idGroupe}/rejoindre")
    public ResponseEntity<Groupe> rejoindreGroupe(@PathVariable Long id, @PathVariable Long idGroupe) {
        return ResponseEntity.ok(enseignantService.rejoindreGroupe(id, idGroupe));
    }

    @PostMapping("/{id}/groupes/{idGroupe}/moderer/{idPost}")
    public ResponseEntity<Void> modererGroupe(@PathVariable Long id, @PathVariable Long idGroupe,
            @PathVariable Long idPost, @RequestParam String action) {
        enseignantService.modererGroupe(id, idGroupe, idPost, action);
        return ResponseEntity.ok().build();
    }

    @PostMapping("/{id}/groupes/{idGroupe}/publications")
    public ResponseEntity<Publication> publierDansGroupe(@PathVariable Long id, @PathVariable Long idGroupe,
            @RequestBody String contenu) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(enseignantService.publierDansGroupe(id, idGroupe, contenu));
    }

    @GetMapping("/{id}/profil-complet")
    public ResponseEntity<EnseignantProfilCompletResponse> getProfilComplet(@PathVariable Long id) {
        EnseignantProfilCompletResponse response = enseignantService.afficherProfilComplet(id);
        if (response == null) {
            return ResponseEntity.notFound().build();
        }
        return ResponseEntity.ok(response);
    }

    @GetMapping("/{id}/reseau/recherche")
    public ResponseEntity<List<Utilisateur>> rechercherUtilisateur(
            @PathVariable Long id,
            @RequestParam String nom) {

        return ResponseEntity.ok(
                enseignantService.rechercherUtilisateur(id, nom)
        );
    }
}
