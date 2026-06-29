package com.minilinkeddin.academique.service.impl;

import com.minilinkeddin.academique.dto.AuthRequest;
import com.minilinkeddin.academique.dto.EnseignantProfilCompletResponse;
import com.minilinkeddin.academique.dto.OffreStageRequest;
import com.minilinkeddin.academique.entity.*;
import com.minilinkeddin.academique.repository.*;
import com.minilinkeddin.academique.service.AuthService;
import com.minilinkeddin.academique.service.EnseignantService;
import com.minilinkeddin.academique.service.NotificationService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

@Service
public class EnseignantServiceImpl implements EnseignantService {

    @Autowired
    private EnseignantRepository enseignantRepository;
    @Autowired
    private UtilisateurRepository utilisateurRepository;
    @Autowired
    private ProfilRepository profilRepository;
    @Autowired
    private ProjetRepository projetRepository;
    @Autowired
    private CommentaireRepository commentaireRepository;
    @Autowired
    private CompetenceRepository competenceRepository;
    @Autowired
    private OffreStageRepository offreStageRepository;
    @Autowired
    private PublicationRepository publicationRepository;
    @Autowired
    private ConnexionRepository connexionRepository;
    @Autowired
    private GroupeRepository groupeRepository;
    @Autowired
    private AuthService authService;
    @Autowired
    private PasswordEncoder passwordEncoder;
    @Autowired
    private NotificationService notificationService;
    @Autowired
    private PublicationLikeRepository publicationLikeRepository;



    // AUTHENTIFICATION
    @Override
    public String seConnecter(String email, String motDePasse) {
        return authService.login(new AuthRequest(email, motDePasse)).getToken();
    }

    @Override
    public void seDeconnecter() {
    }

    @Override
    public void modifierMotDePasse(Long idEnseignant, String ancien, String nouveau) {
        Enseignant e = enseignantRepository.findById(idEnseignant).orElseThrow();
        if (passwordEncoder.matches(ancien, e.getMotDePasse())) {
            e.setMotDePasse(passwordEncoder.encode(nouveau));
            enseignantRepository.save(e);
        } else {
            throw new RuntimeException("Ancien mot de passe incorrect");
        }
    }

    // PROFIL
    @Override
    public Profil creerProfil(Long idEnseignant, String bio, String photo, String departement, String specialite) {
        Enseignant e = enseignantRepository.findById(idEnseignant).orElseThrow();
        e.setDepartement(departement);
        e.setSpecialite(specialite);
        e.setPhotoProfil(photo);
        enseignantRepository.save(e);

        Profil p = new Profil();
        p.setBiographie(bio);
        p.setPhoto(photo);
        p.setVisibilite("PUBLIC");
        p.setDateMAJ(LocalDate.now());
        p.setUtilisateur(e);
        return profilRepository.save(p);
    }

    @Override
    public Profil modifierProfil(Long idEnseignant, String bio, String photo, String departement, String specialite) {
        Enseignant e = enseignantRepository.findById(idEnseignant).orElseThrow();
        e.setDepartement(departement);
        e.setSpecialite(specialite);
        e.setPhotoProfil(photo);
        enseignantRepository.save(e);

        Profil p = e.getProfil();
        if (p != null) {
            p.setBiographie(bio);
            p.setPhoto(photo);
            p.setDateMAJ(LocalDate.now());
            return profilRepository.save(p);
        }
        return null;
    }

    @Override
    public Profil afficherProfil(Long idEnseignant) {
        return enseignantRepository.findById(idEnseignant).map(Enseignant::getProfil).orElse(null);
    }

    @Override
    public byte[] exporterCVenPDF(Long idEnseignant) {
        return ("CV Enseignant ID: " + idEnseignant).getBytes();
    }

    // PROJETS DE RECHERCHE
    @Override
    public Projet publierProjetRecherche(Long idEnseignant, String titre, String description) {
        Projet projet = new Projet();
        projet.setTitre(titre);
        projet.setDescription(description);
        projet.setDateCreation(LocalDate.now());
        projet.setVisibilite("PUBLIC");
        // note: normal element is List<Etudiant>. Pour les chercheurs, on peut adapter
        // le modèle ou utiliser un type publication.
        return projetRepository.save(projet);
    }

    @Override
    public Projet modifierProjetRecherche(Long idProjet, String titre, String description) {
        Projet projet = projetRepository.findById(idProjet).orElseThrow();
        projet.setTitre(titre);
        projet.setDescription(description);
        return projetRepository.save(projet);
    }

    @Override
    public void supprimerProjetRecherche(Long idProjet) {
        projetRepository.deleteById(idProjet);
    }

    @Override
    public List<Projet> listerProjetRecherche(Long idEnseignant) {
        // Return projects...
        return projetRepository.findAll();
    }

    @Override
    public Commentaire commenterProjetEtudiant(Long idEnseignant, Long idProjet, String contenu) {
        // Commenting a project means linking to Publication or Cours in our MCD.
        // We will simulate it via Commentaire attached to a Publication if needed.
        Commentaire c = new Commentaire();
        c.setContenu("[Commentaire Projet " + idProjet + "] " + contenu);
        c.setDateCommentaire(LocalDateTime.now());
        return commentaireRepository.save(c);
    }

    // COMPETENCES
    @Override
    public Competence validerCompetenceEtudiant(Long idEnseignant, Long idEtudiant, Long idCompetence) {
        Competence c = competenceRepository.findById(idCompetence).orElseThrow();
        Enseignant e = enseignantRepository.findById(idEnseignant).orElseThrow();
        c.setEnseignant(e); // Valide par enseignant
        return competenceRepository.save(c);
    }

    @Override
    public void recommanderEtudiant(Long idEnseignant, Long idEtudiant, String message) {
        // Envoi d'une reco: on ajoute dans Profil biographie pour simuler.
        Utilisateur etudiant = utilisateurRepository.findById(idEtudiant).orElseThrow();
        if (etudiant.getProfil() != null) {
            etudiant.getProfil().setBiographie(etudiant.getProfil().getBiographie() + "\nRecommendation: " + message);
            profilRepository.save(etudiant.getProfil());
        }
    }

    // PUBLICATIONS
    @Override
    public OffreStage publierOffre(Long idEnseignant, OffreStageRequest request) {

        Enseignant enseignant = enseignantRepository.findById(idEnseignant)
                .orElseThrow(() -> new RuntimeException("Enseignant introuvable : " + idEnseignant));

        OffreStage offre = new OffreStage();
        offre.setTitre(request.getTitre());
        offre.setDescription(request.getDescription());
        offre.setNomEntreprise(request.getNomEntreprise());
        offre.setVille(request.getVille());
        offre.setTypeStage(request.getTypeStage());
        offre.setModeStage(request.getModeStage());
        offre.setCompetences(request.getCompetences());
        offre.setEmailRh(request.getEmailRh());
        offre.setDuree(request.getDuree());
        offre.setDateLimit(request.getDateLimit());
        offre.setDatePublication(LocalDateTime.now());
        offre.setEnseignant(enseignant);          // ← lien crucial

        return offreStageRepository.save(offre);
    }

    @Override
    public OffreStage modifierOffre(Long idOffre, OffreStageRequest request) {

        OffreStage offre = offreStageRepository.findById(idOffre)
                .orElseThrow(() -> new RuntimeException("Offre introuvable : " + idOffre));

        offre.setTitre(request.getTitre());
        offre.setDescription(request.getDescription());
        offre.setNomEntreprise(request.getNomEntreprise());
        offre.setVille(request.getVille());
        offre.setTypeStage(request.getTypeStage());
        offre.setModeStage(request.getModeStage());
        offre.setCompetences(request.getCompetences());
        offre.setEmailRh(request.getEmailRh());
        offre.setDuree(request.getDuree());
        offre.setDateLimit(request.getDateLimit());

        return offreStageRepository.save(offre);
    }

    @Override
    public void supprimerOffre(Long idOffre) {
        offreStageRepository.deleteById(idOffre);
    }

    @Override
    public Commentaire commenterPost(Long idEnseignant, Long idPost, String contenu) {
        Publication pub = publicationRepository.findById(idPost).orElseThrow();
        Commentaire c = new Commentaire();
        c.setContenu(contenu);
        c.setDateCommentaire(LocalDateTime.now());
        c.setPublication(pub);
        Enseignant ensAuteur = enseignantRepository.findById(idEnseignant).orElse(null);
        c.setEnseignant(ensAuteur);
        Commentaire saved = commentaireRepository.save(c);

        Long idAuteurDest = pub.getEtudiant() != null ? pub.getEtudiant().getIdUtilisateur()
                : (pub.getEnseignant() != null ? pub.getEnseignant().getIdUtilisateur() : null);

        if (idAuteurDest != null && !idAuteurDest.equals(idEnseignant)) {
            Enseignant ens = enseignantRepository.findById(idEnseignant).orElse(null);
            String prenom = ens != null ? ens.getPrenom() : "Un enseignant";
            String nom = ens != null && ens.getNom() != null ? ens.getNom() : "";
            notificationService.creerNotification(idAuteurDest, idEnseignant,
                    (prenom + " " + nom).trim() + " a commenté votre publication", "COMMENTAIRE",
                    pub.getIdPublication(), pub.getIdPublication(),
                    (pub.getGroupe() != null ? pub.getGroupe().getIdGroupe() : null));
        }

        return saved;
    }

    @Override
    public Publication reagirPost(Long idEnseignant, Long idPost, String typeReaction) {
        Publication pub = publicationRepository.findById(idPost).orElseThrow();
        Utilisateur user = utilisateurRepository.findById(idEnseignant).orElseThrow();
        
        Optional<PublicationLike> existing = publicationLikeRepository.findByPublicationIdPublicationAndUtilisateurIdUtilisateur(idPost, idEnseignant);
        
        String reactionType = (typeReaction == null || typeReaction.isBlank()) ? "LIKE" : typeReaction.toUpperCase();

        if (existing.isPresent()) {
            PublicationLike like = existing.get();
            if (like.getTypeReaction().equals(reactionType)) {
                // UNLIKE
                publicationLikeRepository.delete(like);
                publicationLikeRepository.flush();
            } else {
                // CHANGER LE TYPE DE REACTION
                like.setTypeReaction(reactionType);
                like.setDateReaction(LocalDateTime.now());
                publicationLikeRepository.save(like);
                publicationLikeRepository.flush();
            }
        } else {
            // NOUVEAU LIKE
            PublicationLike newLike = PublicationLike.builder()
                    .publication(pub)
                    .utilisateur(user)
                    .typeReaction(reactionType)
                    .dateReaction(LocalDateTime.now())
                    .build();
            publicationLikeRepository.save(newLike);
            publicationLikeRepository.flush();

            // NOTIFICATION
            Long idAuteurDest = pub.getEtudiant() != null ? pub.getEtudiant().getIdUtilisateur()
                    : (pub.getEnseignant() != null ? pub.getEnseignant().getIdUtilisateur() : null);

            if (idAuteurDest != null && !idAuteurDest.equals(idEnseignant)) {
                String actorName = (user.getPrenom() + " " + (user.getNom() != null ? user.getNom() : "")).trim();
                notificationService.creerNotification(idAuteurDest, idEnseignant,
                        actorName + " a réagi (" + reactionType + ") à votre publication", "LIKE",
                        pub.getIdPublication(), pub.getIdPublication(),
                        (pub.getGroupe() != null ? pub.getGroupe().getIdGroupe() : null));
            }
        }

        pub.setNbLikes(publicationLikeRepository.countByIdPublication(idPost).intValue());
        return publicationRepository.save(pub);
    }

    // RESEAU
    @Override
    public Connexion envoyerDemandeConnexion(Long idEnseignant, Long idUtilisateur) {
        Utilisateur demandeur = utilisateurRepository.findById(idEnseignant).orElseThrow();
        Utilisateur receveur = utilisateurRepository.findById(idUtilisateur).orElseThrow();
        Connexion c = new Connexion();
        c.setDemandeur(demandeur);
        c.setReceveur(receveur);
        c.setStatut("EN_ATTENTE");
        c.setDateDemande(LocalDateTime.now());
        Connexion savedConnexion = connexionRepository.save(c);

        String message = demandeur.getPrenom() + " " + demandeur.getNom() + " souhaite se connecter avec vous.";
        notificationService.creerNotification(receveur.getIdUtilisateur(), demandeur.getIdUtilisateur(), message,
                "CONNEXION", savedConnexion.getIdConnexion(), null, null);

        return savedConnexion;
    }

    @Override
    public Connexion accepterDemande(Long idConnexion) {
        Connexion c = connexionRepository.findById(idConnexion).orElseThrow();
        c.setStatut("ACCEPTEE");
        return connexionRepository.save(c);
    }

    @Override
    public Connexion refuserDemande(Long idConnexion) {
        Connexion c = connexionRepository.findById(idConnexion).orElseThrow();
        c.setStatut("REFUSEE");
        return connexionRepository.save(c);
    }

    @Override
    public void supprimerConnexion(Long idConnexion) {
        connexionRepository.deleteById(idConnexion);
    }

    @Override
    public List<Connexion> listerMesConnexions(Long idEnseignant) {
        return connexionRepository.findByDemandeur_IdUtilisateurOrReceveur_IdUtilisateur(idEnseignant, idEnseignant);
    }

    // GROUPES
    @Override
    public Groupe creerGroupe(Long idEnseignant, String nom, String description) {
        Enseignant e = enseignantRepository.findById(idEnseignant).orElseThrow();
        Groupe g = new Groupe();
        g.setNom(nom);
        g.setDescription(description);
        g.setDateCreation(LocalDateTime.now());
        g.setCreateur(e);
        List<Utilisateur> membres = new ArrayList<>();
        membres.add(e);
        g.setMembres(membres);
        return groupeRepository.save(g);
    }

    @Override
    public Groupe rejoindreGroupe(Long idEnseignant, Long idGroupe) {
        Groupe g = groupeRepository.findById(idGroupe).orElseThrow();
        Enseignant e = enseignantRepository.findById(idEnseignant).orElseThrow();
        if (!g.getMembres().contains(e)) {
            g.getMembres().add(e);
            return groupeRepository.save(g);
        }
        return g;
    }

    @Override
    public void modererGroupe(Long idEnseignant, Long idGroupe, Long idPost, String action) {
        // Enseignant can moderate group post (delete post)
        if ("DELETE".equals(action)) {
            publicationRepository.deleteById(idPost);
        }
    }

    @Override
    public Publication publierDansGroupe(Long idEnseignant, Long idGroupe, String contenu) {
        Enseignant e = enseignantRepository.findById(idEnseignant).orElseThrow();
        Groupe groupe = groupeRepository.findById(idGroupe).orElseThrow();
        Publication p = new Publication();
        p.setContenu(contenu);
        p.setDatePublication(LocalDateTime.now());
        p.setEnseignant(e);
        p.setType("GROUP_POST");
        p.setGroupe(groupe);
        return publicationRepository.save(p);
    }


    @Override
    public EnseignantProfilCompletResponse afficherProfilComplet(Long idEnseignant) {

        Enseignant e = enseignantRepository.findById(idEnseignant).orElse(null);
        // L'utilisateur n'est pas un enseignant (peut-être un étudiant)
        if (e == null) return null;

        if (e.getPhotoProfil() == null && e.getProfil() != null && e.getProfil().getPhoto() != null) {
            e.setPhotoProfil(e.getProfil().getPhoto());
            enseignantRepository.save(e);
        }

        EnseignantProfilCompletResponse dto = new EnseignantProfilCompletResponse();

        // USER
        dto.setIdUtilisateur(e.getIdUtilisateur());
        dto.setNom(e.getNom());
        dto.setPrenom(e.getPrenom());
        dto.setEmail(e.getEmail());
        dto.setPhotoProfil(e.getPhotoProfil());
        dto.setGenre(e.getGenre());

        // ENSEIGNANT
        dto.setDepartement(e.getDepartement());
        dto.setSpecialite(e.getSpecialite());
        dto.setLaboratoire(e.getLaboratoire());

        // PROFIL
        dto.setProfil(e.getProfil());

        // COMPETENCES
        dto.setCompetences(e.getCompetencesGerees());

        // COURS
        dto.setCours(e.getCours());

        // PUBLICATIONS
        dto.setPublications(e.getPublications());

        // STATS
        dto.setNbCours(e.getCours() != null ? e.getCours().size() : 0);
        dto.setNbPublications(e.getPublications() != null ? e.getPublications().size() : 0);

        return dto;
    }


    @Override
   
    public List<Competence> listerCompetences(Long idEnseignant) {
        return competenceRepository.findByEnseignant_IdUtilisateur(idEnseignant);
    }

    public Competence ajouterCompetence(Long idEnseignant, String nom, String niveau) {
        Enseignant e = enseignantRepository.findById(idEnseignant)
                .orElseThrow();

        Competence c = new Competence();
        c.setIntitule(nom);
        c.setNiveau(niveau);
        c.setEnseignant(e);

        return competenceRepository.save(c);
    }

    @Override
    public Competence modifierCompetence(Long idCompetence, String nom, String niveau) {
        Competence c = competenceRepository.findById(idCompetence)
                .orElseThrow();

        c.setIntitule(nom);
        c.setNiveau(niveau);

        return competenceRepository.save(c);
    }

    @Override
    public void supprimerCompetence(Long idCompetence) {
        competenceRepository.deleteById(idCompetence);
    }



    @Override
    public List<Utilisateur> rechercherUtilisateur(Long idUtilisateur, String nom) {

        List<Utilisateur> utilisateurs =
                utilisateurRepository.searchGlobal(nom == null ? "" : nom);

        return utilisateurs.stream()
                .filter(u -> !u.getIdUtilisateur().equals(idUtilisateur))
                .toList();
    }

    @Override
    public List<OffreStage> listerOffres(Long id){
        return offreStageRepository.findByEnseignantIdUtilisateur(id);
    }
}
