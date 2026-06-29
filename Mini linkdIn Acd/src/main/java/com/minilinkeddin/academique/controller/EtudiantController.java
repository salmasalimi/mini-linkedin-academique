package com.minilinkeddin.academique.controller;

import com.minilinkeddin.academique.dto.EtudiantProfilCompletResponse;
import com.minilinkeddin.academique.dto.ProjetUpsertRequest;
import com.minilinkeddin.academique.dto.UpdateEtudiantProfilRequest;
import com.minilinkeddin.academique.entity.*;
import com.minilinkeddin.academique.service.EtudiantService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/etudiants")
public class EtudiantController {

    @Autowired
    private EtudiantService etudiantService;

    // AUTHENTIFICATION
    @PostMapping("/login")
    public ResponseEntity<String> seConnecter(@RequestParam String email, @RequestParam String motDePasse) {
        return ResponseEntity.ok(etudiantService.seConnecter(email, motDePasse));
    }

    @PostMapping("/logout")
    public ResponseEntity<Void> seDeconnecter() {
        etudiantService.seDeconnecter();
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

        etudiantService.modifierMotDePasse(id, ancien, nouveau);
        return ResponseEntity.ok().build();
    }

    // PROFIL
    @PostMapping("/{id}/profil")
    public ResponseEntity<Profil> creerProfil(@PathVariable Long id, @RequestParam String bio,
            @RequestParam String photo) {
        return ResponseEntity.status(HttpStatus.CREATED).body(etudiantService.creerProfil(id, bio, photo));
    }

    @PutMapping("/{id}/profil")
    public ResponseEntity<Profil> modifierProfil(@PathVariable Long id, @RequestParam String bio,
            @RequestParam String photo) {
        return ResponseEntity.ok(etudiantService.modifierProfil(id, bio, photo));
    }

    @GetMapping("/{id}/profil")
    public ResponseEntity<Profil> afficherProfil(@PathVariable Long id) {
        return ResponseEntity.ok(etudiantService.afficherProfil(id));
    }

    @GetMapping("/{id}/profil-complet")
    public ResponseEntity<EtudiantProfilCompletResponse> afficherProfilComplet(@PathVariable Long id) {
        EtudiantProfilCompletResponse response = etudiantService.afficherProfilComplet(id);
        if (response == null) {
            // Cet ID n'appartient pas à un étudiant (probablement un enseignant)
            return ResponseEntity.notFound().build();
        }
        return ResponseEntity.ok(response);
    }

    @PutMapping("/{id}/profil-complet")
    public ResponseEntity<EtudiantProfilCompletResponse> modifierProfilComplet(
            @PathVariable Long id,
            @RequestBody UpdateEtudiantProfilRequest request) {
        return ResponseEntity.ok(etudiantService.modifierProfilComplet(id, request));
    }

    @GetMapping(value = "/{id}/cv")
    public ResponseEntity<byte[]> exporterCVenPDF(@PathVariable Long id) {
        byte[] pdfBytes = etudiantService.exporterCVenPDF(id);
        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_PDF);
        headers.set(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=cv_etudiant_" + id + ".pdf");
        return new ResponseEntity<>(pdfBytes, headers, HttpStatus.OK);
    }

    @PutMapping("/{id}/profil/visibilite")
    public ResponseEntity<Profil> modifierVisibiliteProfil(@PathVariable Long id, @RequestParam String visibilite) {
        return ResponseEntity.ok(etudiantService.modifierVisibiliteProfil(id, visibilite));
    }

    // COMPETENCES & FORMATIONS
    @PostMapping("/{id}/competences")
    public ResponseEntity<Competence> ajouterCompetence(@PathVariable Long id, @RequestParam String nom,
            @RequestParam String niveau) {
        return ResponseEntity.status(HttpStatus.CREATED).body(etudiantService.ajouterCompetence(id, nom, niveau));
    }

    @PutMapping("/{id}/competences/{idCompetence}")
    public ResponseEntity<Competence> modifierCompetence(@PathVariable Long id, @PathVariable Long idCompetence,
            @RequestParam String nom, @RequestParam String niveau) {
        return ResponseEntity.ok(etudiantService.modifierCompetence(idCompetence, nom, niveau));
    }

    @DeleteMapping("/{id}/competences/{idCompetence}")
    public ResponseEntity<Void> supprimerCompetence(@PathVariable Long id, @PathVariable Long idCompetence) {
        etudiantService.supprimerCompetence(idCompetence);
        return ResponseEntity.ok().build();
    }

    @PostMapping("/{id}/formations")
    public ResponseEntity<Formation> ajouterFormation(@PathVariable Long id, @RequestParam String titre,
            @RequestParam String etablissement, @RequestParam Integer annee) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(etudiantService.ajouterFormation(id, titre, etablissement, annee));
    }

    @PutMapping("/{id}/formations/{idFormation}")
    public ResponseEntity<Formation> modifierFormation(@PathVariable Long id, @PathVariable Long idFormation,
            @RequestParam String titre, @RequestParam String etablissement, @RequestParam Integer annee) {
        return ResponseEntity.ok(etudiantService.modifierFormation(idFormation, titre, etablissement, annee));
    }

    @DeleteMapping("/{id}/formations/{idFormation}")
    public ResponseEntity<Void> supprimerFormation(@PathVariable Long id, @PathVariable Long idFormation) {
        etudiantService.supprimerFormation(idFormation);
        return ResponseEntity.ok().build();
    }

    // PROJETS
    @PostMapping("/{id}/projets")
    public ResponseEntity<Projet> publierProjet(@PathVariable Long id, @RequestParam String titre,
            @RequestParam String description, @RequestParam String technologies) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(etudiantService.publierProjet(id, titre, description, technologies));
    }

    @PostMapping("/{id}/projets/v2")
    public ResponseEntity<Projet> publierProjetV2(@PathVariable Long id, @RequestBody ProjetUpsertRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(etudiantService.publierProjetV2(id, request));
    }

    @PutMapping("/{id}/projets/{idProjet}")
    public ResponseEntity<Projet> modifierProjet(@PathVariable Long id, @PathVariable Long idProjet,
            @RequestParam String titre, @RequestParam String description) {
        return ResponseEntity.ok(etudiantService.modifierProjet(idProjet, titre, description));
    }

    @PutMapping("/{id}/projets/{idProjet}/v2")
    public ResponseEntity<Projet> modifierProjetV2(@PathVariable Long id, @PathVariable Long idProjet,
            @RequestBody ProjetUpsertRequest request) {
        return ResponseEntity.ok(etudiantService.modifierProjetV2(idProjet, request));
    }

    @DeleteMapping("/{id}/projets/{idProjet}")
    public ResponseEntity<Void> supprimerProjet(@PathVariable Long id, @PathVariable Long idProjet) {
        etudiantService.supprimerProjet(idProjet);
        return ResponseEntity.ok().build();
    }

    @GetMapping("/{id}/projets")
    public ResponseEntity<List<Projet>> listerMesProjets(@PathVariable Long id) {
        return ResponseEntity.ok(etudiantService.listerMesProjets(id));
    }

    @PostMapping("/{id}/projets/{idProjet}/membres/{idUtilisateur}")
    public ResponseEntity<Projet> ajouterMembreProjet(@PathVariable Long id, @PathVariable Long idProjet,
            @PathVariable Long idUtilisateur) {
        return ResponseEntity.ok(etudiantService.ajouterMembreProjet(idProjet, idUtilisateur));
    }

    @DeleteMapping("/{id}/projets/{idProjet}/membres/{idUtilisateur}")
    public ResponseEntity<Void> supprimerMembreProjet(@PathVariable Long id, @PathVariable Long idProjet,
            @PathVariable Long idUtilisateur) {
        etudiantService.supprimerMembreProjet(idProjet, idUtilisateur);
        return ResponseEntity.ok().build();
    }

    @PostMapping("/{id}/projets/{idProjet}/partager")
    public ResponseEntity<Publication> partagerProjet(@PathVariable Long id, @PathVariable Long idProjet) {
        return ResponseEntity.status(HttpStatus.CREATED).body(etudiantService.partagerProjet(id, idProjet));
    }

    // PUBLICATIONS
    @PostMapping("/{id}/publications")
    public ResponseEntity<Publication> publierPost(
            @PathVariable Long id,
            @RequestBody String contenu,
            @RequestParam(defaultValue = "POST") String type) {
        return ResponseEntity.status(HttpStatus.CREATED).body(etudiantService.publierPost(id, contenu, type));
    }

    @PutMapping("/{id}/publications/{idPost}")
    public ResponseEntity<Publication> modifierPost(@PathVariable Long id, @PathVariable Long idPost,
            @RequestBody String contenu) {
        return ResponseEntity.ok(etudiantService.modifierPost(idPost, contenu));
    }

    @DeleteMapping("/{id}/publications/{idPost}")
    public ResponseEntity<Void> supprimerPost(@PathVariable Long id, @PathVariable Long idPost) {
        etudiantService.supprimerPost(idPost);
        return ResponseEntity.ok().build();
    }

    @PostMapping("/{id}/publications/{idPost}/commentaires")
    public ResponseEntity<Commentaire> commenterPost(@PathVariable Long id, @PathVariable Long idPost,
            @RequestBody String contenu) {
        return ResponseEntity.status(HttpStatus.CREATED).body(etudiantService.commenterPost(id, idPost, contenu));
    }

    @DeleteMapping("/{id}/commentaires/{idCommentaire}")
    public ResponseEntity<Void> supprimerCommentaire(@PathVariable Long id, @PathVariable Long idCommentaire) {
        etudiantService.supprimerCommentaire(idCommentaire);
        return ResponseEntity.ok().build();
    }

    @PostMapping("/{id}/publications/{idPost}/reactions")
    public ResponseEntity<Publication> reagirPost(@PathVariable Long id, @PathVariable Long idPost,
            @RequestParam String typeReaction) {
        return ResponseEntity.ok(etudiantService.reagirPost(id, idPost, typeReaction));
    }

    // RESEAU
    @PostMapping("/{id}/reseau/demandes/{idUtilisateur}")
    public ResponseEntity<Connexion> envoyerDemandeConnexion(@PathVariable Long id, @PathVariable Long idUtilisateur) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(etudiantService.envoyerDemandeConnexion(id, idUtilisateur));
    }

    @DeleteMapping("/{id}/reseau/demandes/{idConnexion}/annuler")
    public ResponseEntity<Void> annulerDemandeConnexion(@PathVariable Long id, @PathVariable Long idConnexion) {
        etudiantService.annulerDemandeConnexion(idConnexion);
        return ResponseEntity.ok().build();
    }

    @PutMapping("/{id}/reseau/demandes/{idConnexion}/accepter")
    public ResponseEntity<Connexion> accepterDemande(@PathVariable Long id, @PathVariable Long idConnexion) {
        return ResponseEntity.ok(etudiantService.accepterDemande(idConnexion));
    }

    @PutMapping("/{id}/reseau/demandes/{idConnexion}/refuser")
    public ResponseEntity<Connexion> refuserDemande(@PathVariable Long id, @PathVariable Long idConnexion) {
        return ResponseEntity.ok(etudiantService.refuserDemande(idConnexion));
    }

    @DeleteMapping("/{id}/reseau/connexions/{idConnexion}")
    public ResponseEntity<Void> supprimerConnexion(@PathVariable Long id, @PathVariable Long idConnexion) {
        etudiantService.supprimerConnexion(idConnexion);
        return ResponseEntity.ok().build();
    }

    @GetMapping("/{id}/reseau/connexions")
    public ResponseEntity<List<Connexion>> listerMesConnexions(@PathVariable Long id) {
        return ResponseEntity.ok(etudiantService.listerMesConnexions(id));
    }

    @GetMapping("/{id}/reseau/recherche")
    public ResponseEntity<List<Utilisateur>> rechercherUtilisateur(@PathVariable Long id, @RequestParam String nom) {
        return ResponseEntity.ok(etudiantService.rechercherUtilisateur(id, nom));
    }

    // GROUPES
    @GetMapping("/{id}/groupes")
    public ResponseEntity<List<Groupe>> listerMesGroupes(@PathVariable Long id) {
        return ResponseEntity.ok(etudiantService.listerMesGroupes(id));
    }

    @GetMapping("/{id}/groupes/tous")
    public ResponseEntity<List<Groupe>> listerGroupes(@PathVariable Long id,
            @RequestParam(required = false) String query) {
        return ResponseEntity.ok(etudiantService.listerGroupes(query));
    }

    @PostMapping("/{id}/groupes")
    public ResponseEntity<Groupe> creerGroupe(@PathVariable Long id, @RequestParam String nom,
            @RequestParam String description) {
        return ResponseEntity.status(HttpStatus.CREATED).body(etudiantService.creerGroupe(id, nom, description));
    }

    @PostMapping("/{id}/groupes/{idGroupe}/rejoindre")
    public ResponseEntity<Groupe> rejoindreGroupe(@PathVariable Long id, @PathVariable Long idGroupe) {
        return ResponseEntity.ok(etudiantService.rejoindreGroupe(id, idGroupe));
    }

    @PostMapping("/{id}/groupes/{idGroupe}/quitter")
    public ResponseEntity<Void> quitterGroupe(@PathVariable Long id, @PathVariable Long idGroupe) {
        etudiantService.quitterGroupe(id, idGroupe);
        return ResponseEntity.ok().build();
    }

    @PostMapping("/{id}/groupes/{idGroupe}/publications")
    public ResponseEntity<Publication> publierDansGroupe(@PathVariable Long id, @PathVariable Long idGroupe,
            @RequestBody String contenu) {
        return ResponseEntity.status(HttpStatus.CREATED).body(etudiantService.publierDansGroupe(id, idGroupe, contenu));
    }
}
