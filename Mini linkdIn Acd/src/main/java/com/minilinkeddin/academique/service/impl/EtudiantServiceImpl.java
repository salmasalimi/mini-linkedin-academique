package com.minilinkeddin.academique.service.impl;

import com.minilinkeddin.academique.dto.AuthRequest;
import com.minilinkeddin.academique.dto.EtudiantProfilCompletResponse;
import com.minilinkeddin.academique.dto.ProjetUpsertRequest;
import com.minilinkeddin.academique.dto.UpdateEtudiantProfilRequest;
import com.minilinkeddin.academique.entity.*;
import com.minilinkeddin.academique.repository.*;
import com.minilinkeddin.academique.service.AuthService;
import com.minilinkeddin.academique.service.EtudiantService;
import com.minilinkeddin.academique.service.NotificationService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;
import java.util.Optional;
import java.util.Set;
import java.util.stream.Collectors;

@Service
public class EtudiantServiceImpl implements EtudiantService {

    @Autowired
    private EtudiantRepository etudiantRepository;
    @Autowired
    private UtilisateurRepository utilisateurRepository;
    @Autowired
    private ProfilRepository profilRepository;
    @Autowired
    private CompetenceRepository competenceRepository;
    @Autowired
    private FormationRepository formationRepository;
    @Autowired
    private ProjetRepository projetRepository;
    @Autowired
    private PublicationRepository publicationRepository;
    @Autowired
    private CommentaireRepository commentaireRepository;
    @Autowired
    private ConnexionRepository connexionRepository;
    @Autowired
    private GroupeRepository groupeRepository;
    @Autowired
    private CertificationRepository certificationRepository;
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
        // En JWT stateless, la déconnexion se fait côté client (suppression du token)
    }

    @Override
    public void modifierMotDePasse(Long idEtudiant, String ancien, String nouveau) {
        Etudiant etudiant = etudiantRepository.findById(idEtudiant).orElseThrow();
        if (passwordEncoder.matches(ancien, etudiant.getMotDePasse())) {
            etudiant.setMotDePasse(passwordEncoder.encode(nouveau));
            etudiantRepository.save(etudiant);
        } else {
            throw new RuntimeException("Ancien mot de passe incorrect");
        }
    }

    // PROFIL
    @Override
    public Profil creerProfil(Long idEtudiant, String bio, String photo) {
        Etudiant etudiant = etudiantRepository.findById(idEtudiant).orElseThrow();
        Profil profil = new Profil();
        profil.setBiographie(bio);
        profil.setPhoto(photo);
        profil.setVisibilite("PUBLIC");
        profil.setDateMAJ(LocalDate.now());
        profil.setUtilisateur(etudiant);
        return profilRepository.save(profil);
    }

    @Override
    public Profil modifierProfil(Long idEtudiant, String bio, String photo) {
        Etudiant etudiant = etudiantRepository.findById(idEtudiant).orElseThrow();
        Profil profil = etudiant.getProfil();
        if (profil != null) {
            profil.setBiographie(bio);
            if (photo != null)
                profil.setPhoto(photo);
            profil.setDateMAJ(LocalDate.now());
            return profilRepository.save(profil);
        }
        return null;
    }

    @Override
    public Profil afficherProfil(Long idEtudiant) {
        return etudiantRepository.findById(idEtudiant).map(Etudiant::getProfil).orElse(null);
    }

    public EtudiantProfilCompletResponse afficherProfilComplet(Long idEtudiant) {
        Etudiant etudiant = etudiantRepository.findById(idEtudiant).orElse(null);
        // L'utilisateur n'est pas un étudiant (peut-être un enseignant)
        if (etudiant == null) return null;

        long connections = connexionRepository.countByDemandeur_IdUtilisateurAndStatut(idEtudiant, "ACCEPTEE")
                + connexionRepository.countByReceveur_IdUtilisateurAndStatut(idEtudiant, "ACCEPTEE");

        return new EtudiantProfilCompletResponse(
                etudiant.getIdUtilisateur(),
                etudiant.getNom(),
                etudiant.getPrenom(),
                etudiant.getEmail(),
                etudiant.getPhotoProfil(),
                etudiant.getGenre(),
                etudiant.getFiliere(),
                etudiant.getDiplome(),
                etudiant.getDepartement(),
                etudiant.getSpecialite(),
                etudiant.getUniversite(),
                etudiant.getNiveauEtude(),
                etudiant.getVille(),
                etudiant.getProfil(),
                competenceRepository.findByEtudiant_IdUtilisateur(idEtudiant),
                formationRepository.findByEtudiant_IdUtilisateur(idEtudiant),
                certificationRepository.findByEtudiant_IdUtilisateur(idEtudiant),
                projetRepository.findByEtudiants_IdUtilisateur(idEtudiant),
                connections,
                connections + 15,
                1247
        );
    }

    @Override
    public EtudiantProfilCompletResponse modifierProfilComplet(Long idEtudiant, UpdateEtudiantProfilRequest request) {
        Etudiant etudiant = etudiantRepository.findById(idEtudiant).orElseThrow();
        etudiant.setPhotoProfil(request.getPhotoProfil());
        etudiant.setGenre(request.getGenre());
        etudiant.setFiliere(request.getFiliere());
        etudiant.setUniversite(request.getUniversite());
        etudiant.setNiveauEtude(request.getNiveauEtude());
        etudiant.setVille(request.getVille());
        etudiant.setDepartement(request.getDepartement());
        etudiant.setSpecialite(request.getSpecialite());
        etudiant.setDiplome(request.getDiplome());

        Profil profil = etudiant.getProfil();
        if (profil == null) {
            profil = new Profil();
            profil.setUtilisateur(etudiant);
            profil.setVisibilite("PUBLIC");
        }
        profil.setBiographie(request.getBiographie());
        profil.setDateMAJ(LocalDate.now());
        profilRepository.save(profil);
        etudiantRepository.save(etudiant);

        return afficherProfilComplet(idEtudiant);
    }

    @Override
    public byte[] exporterCVenPDF(Long idEtudiant) {
        // TODO: Utiliser iText ou Apache PDFBox pour générer un vrai PDF
        // Retourne un stub pour l'instant
        String content = "CV de l'étudiant ID: " + idEtudiant;
        return content.getBytes();
    }

    @Override
    public Profil modifierVisibiliteProfil(Long idEtudiant, String visibilite) {
        Etudiant etudiant = etudiantRepository.findById(idEtudiant).orElseThrow();
        Profil profil = etudiant.getProfil();
        if (profil != null) {
            profil.setVisibilite(visibilite);
            return profilRepository.save(profil);
        }
        return null;
    }

    // COMPETENCES & FORMATIONS
    @Override
    public Competence ajouterCompetence(Long idEtudiant, String nom, String niveau) {
        Etudiant etudiant = etudiantRepository.findById(idEtudiant).orElseThrow();
        Competence comp = new Competence();
        comp.setIntitule(nom);
        comp.setNiveau(niveau);
        comp.setEtudiant(etudiant);
        return competenceRepository.save(comp);
    }

    @Override
    public Competence modifierCompetence(Long idCompetence, String nom, String niveau) {
        Competence comp = competenceRepository.findById(idCompetence).orElseThrow();
        comp.setIntitule(nom);
        comp.setNiveau(niveau);
        return competenceRepository.save(comp);
    }

    @Override
    public void supprimerCompetence(Long idCompetence) {
        competenceRepository.deleteById(idCompetence);
    }

    @Override
    public Formation ajouterFormation(Long idEtudiant, String titre, String etablissement, Integer annee) {
        Etudiant etudiant = etudiantRepository.findById(idEtudiant).orElseThrow();
        Formation form = new Formation();
        form.setIntitule(titre);
        form.setEtablissement(etablissement);
        form.setAnnee(annee);
        form.setEtudiant(etudiant);
        return formationRepository.save(form);
    }

    @Override
    public Formation modifierFormation(Long idFormation, String titre, String etablissement, Integer annee) {
        Formation form = formationRepository.findById(idFormation).orElseThrow();
        form.setIntitule(titre);
        form.setEtablissement(etablissement);
        form.setAnnee(annee);
        return formationRepository.save(form);
    }

    @Override
    public void supprimerFormation(Long idFormation) {
        formationRepository.deleteById(idFormation);
    }

    // PROJETS
    @Override
    public Projet publierProjet(Long idEtudiant, String titre, String description, String technologies) {
        Etudiant etudiant = etudiantRepository.findById(idEtudiant).orElseThrow();
        Projet projet = new Projet();
        projet.setTitre(titre);
        projet.setDescription(description);
        projet.setTechnologies(technologies);
        projet.setDateCreation(LocalDate.now());
        projet.setDateFinPrevue(LocalDate.now().plusMonths(3));
        projet.setVisibilite("PUBLIC");
        projet.setStatut("EN_COURS");
        projet.setCategorie("WEB");

        List<Etudiant> membres = new ArrayList<>();
        membres.add(etudiant);
        projet.setEtudiants(membres);
        return projetRepository.save(projet);
    }

    @Override
    public Projet publierProjetV2(Long idEtudiant, ProjetUpsertRequest request) {
        Etudiant etudiant = etudiantRepository.findById(idEtudiant).orElseThrow();
        Projet projet = new Projet();
        projet.setTitre(request.getTitre());
        projet.setDescription(request.getDescription());
        projet.setTechnologies(request.getTechnologies());
        projet.setDateCreation(LocalDate.now());
        projet.setDateFinPrevue(
                request.getDateFinPrevue() != null ? request.getDateFinPrevue() : LocalDate.now().plusMonths(3));
        projet.setVisibilite("PUBLIC");
        projet.setStatut(
                request.getStatut() == null || request.getStatut().isBlank() ? "EN_COURS" : request.getStatut());
        projet.setCategorie(request.getCategorie());
        projet.setMediaType("IMAGE");
        projet.setMediaUrl(request.getMediaUrl());
        projet.setCapturesUrls(request.getCapturesUrls());
        projet.setMemberRoles(request.getMemberRoles());

        List<Etudiant> membres = new ArrayList<>();
        membres.add(etudiant);
        projet.setEtudiants(membres);
        return projetRepository.save(projet);
    }

    @Override
    public Projet modifierProjet(Long idProjet, String titre, String description) {
        Projet projet = projetRepository.findById(idProjet).orElseThrow();
        projet.setTitre(titre);
        projet.setDescription(description);
        return projetRepository.save(projet);
    }

    @Override
    public Projet modifierProjetV2(Long idProjet, ProjetUpsertRequest request) {
        Projet projet = projetRepository.findById(idProjet).orElseThrow();
        projet.setTitre(request.getTitre());
        projet.setDescription(request.getDescription());
        projet.setTechnologies(request.getTechnologies());
        if (request.getStatut() != null)
            projet.setStatut(request.getStatut());
        projet.setCategorie(request.getCategorie());
        projet.setMediaType("IMAGE");
        projet.setMediaUrl(request.getMediaUrl());
        if (request.getDateFinPrevue() != null) {
            projet.setDateFinPrevue(request.getDateFinPrevue());
        } else if (projet.getDateFinPrevue() == null) {
            projet.setDateFinPrevue(LocalDate.now().plusMonths(3));
        }
        projet.setCapturesUrls(request.getCapturesUrls());
        projet.setMemberRoles(request.getMemberRoles());
        return projetRepository.save(projet);
    }

    @Override
    public void supprimerProjet(Long idProjet) {
        projetRepository.deleteById(idProjet);
    }

    @Override
    public List<Projet> listerMesProjets(Long idEtudiant) {
        Etudiant etudiant = etudiantRepository.findById(idEtudiant).orElseThrow();
        return etudiant.getProjets();
    }

    @Override
    public Projet ajouterMembreProjet(Long idProjet, Long idUtilisateur) {
        Projet projet = projetRepository.findById(idProjet).orElseThrow();
        Etudiant membre = etudiantRepository.findById(idUtilisateur).orElseThrow();
        if (!projet.getEtudiants().contains(membre)) {
            projet.getEtudiants().add(membre);
            return projetRepository.save(projet);
        }
        return projet;
    }

    @Override
    public void supprimerMembreProjet(Long idProjet, Long idUtilisateur) {
        Projet projet = projetRepository.findById(idProjet).orElseThrow();
        Etudiant membre = etudiantRepository.findById(idUtilisateur).orElseThrow();
        if (projet.getEtudiants().contains(membre)) {
            projet.getEtudiants().remove(membre);
            projetRepository.save(projet);
        }
    }

    @Override
    public Publication partagerProjet(Long idEtudiant, Long idProjet) {
        Etudiant etudiant = etudiantRepository.findById(idEtudiant).orElseThrow();
        Projet projet = projetRepository.findById(idProjet).orElseThrow();

        StringBuilder sb = new StringBuilder();
        sb.append("📌 Projet: ").append(projet.getTitre()).append("\n\n");
        if (projet.getDescription() != null)
            sb.append(projet.getDescription()).append("\n\n");
        if (projet.getTechnologies() != null && !projet.getTechnologies().isBlank()) {
            sb.append("Technologies: ").append(projet.getTechnologies()).append("\n");
        }
        if (projet.getMediaUrl() != null && !projet.getMediaUrl().isBlank()) {
            sb.append("Media: ").append(projet.getMediaUrl()).append("\n");
        }

        Publication pub = new Publication();
        pub.setEtudiant(etudiant);
        pub.setType("PROJET");
        pub.setNbLikes(0);
        pub.setDatePublication(LocalDateTime.now());
        pub.setContenu(sb.toString().trim());
        return publicationRepository.save(pub);
    }

    // PUBLICATIONS
    @Override
    public Publication publierPost(Long idEtudiant, String contenu) {
        return publierPost(idEtudiant, contenu, "POST");
    }

    @Override
    public Publication publierPost(Long idEtudiant, String contenu, String typePublication) {
        Etudiant etudiant = etudiantRepository.findById(idEtudiant).orElseThrow();
        Publication pub = new Publication();
        pub.setContenu(contenu);
        pub.setDatePublication(LocalDateTime.now());
        pub.setType(typePublication == null || typePublication.isBlank() ? "POST" : typePublication.toUpperCase());
        pub.setNbLikes(0);
        pub.setEtudiant(etudiant);
        return publicationRepository.save(pub);
    }

    @Override
    public Publication modifierPost(Long idPost, String contenu) {
        Publication pub = publicationRepository.findById(idPost).orElseThrow();
        pub.setContenu(contenu);
        return publicationRepository.save(pub);
    }

    @Override
    public void supprimerPost(Long idPost) {
        publicationRepository.deleteById(idPost);
    }

    @Override
    public Commentaire commenterPost(Long idEtudiant, Long idPost, String contenu) {
        Publication pub = publicationRepository.findById(idPost).orElseThrow();
        Commentaire c = new Commentaire();
        c.setContenu(contenu);
        c.setDateCommentaire(LocalDateTime.now());
        c.setPublication(pub);
        Etudiant etudiantAuteur = etudiantRepository.findById(idEtudiant).orElse(null);
        c.setEtudiant(etudiantAuteur);
        Commentaire saved = commentaireRepository.save(c);

        Long idAuteurDest = pub.getEtudiant() != null ? pub.getEtudiant().getIdUtilisateur()
                : (pub.getEnseignant() != null ? pub.getEnseignant().getIdUtilisateur() : null);

        if (idAuteurDest != null && !idAuteurDest.equals(idEtudiant)) {
            Etudiant etudiant = etudiantRepository.findById(idEtudiant).orElse(null);
            String prenom = etudiant != null ? etudiant.getPrenom() : "Quelqu'un";
            String nom = etudiant != null && etudiant.getNom() != null ? etudiant.getNom() : "";
            notificationService.creerNotification(idAuteurDest, idEtudiant,
                    (prenom + " " + nom).trim() + " a commenté votre publication", "COMMENTAIRE",
                    pub.getIdPublication(), pub.getIdPublication(),
                    (pub.getGroupe() != null ? pub.getGroupe().getIdGroupe() : null));
        }

        return saved;
    }

    @Override
    public void supprimerCommentaire(Long idCommentaire) {
        commentaireRepository.deleteById(idCommentaire);
    }

    @Override
    public Publication reagirPost(Long idEtudiant, Long idPost, String typeReaction) {
        Publication pub = publicationRepository.findById(idPost).orElseThrow();
        Utilisateur user = utilisateurRepository.findById(idEtudiant).orElseThrow();
        
        Optional<PublicationLike> existing = publicationLikeRepository.findByPublicationIdPublicationAndUtilisateurIdUtilisateur(idPost, idEtudiant);
        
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

            if (idAuteurDest != null && !idAuteurDest.equals(idEtudiant)) {
                String actorName = (user.getPrenom() + " " + (user.getNom() != null ? user.getNom() : "")).trim();
                notificationService.creerNotification(idAuteurDest, idEtudiant,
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
    public Connexion envoyerDemandeConnexion(Long idEtudiant, Long idUtilisateur) {
        Utilisateur demandeur = utilisateurRepository.findById(idEtudiant).orElseThrow();
        Utilisateur receveur = utilisateurRepository.findById(idUtilisateur).orElseThrow();
        Connexion c = new Connexion();
        c.setDemandeur(demandeur);
        c.setReceveur(receveur);
        c.setStatut("EN_ATTENTE");
        c.setDateDemande(LocalDateTime.now());
        Connexion savedConnexion = connexionRepository.save(c);

        // Envoyer Notification
        String message = demandeur.getPrenom() + " " + demandeur.getNom() + " souhaite se connecter avec vous.";
        notificationService.creerNotification(receveur.getIdUtilisateur(), demandeur.getIdUtilisateur(), message,
                "CONNEXION", savedConnexion.getIdConnexion(), null, null);

        return savedConnexion;
    }

    @Override
    public void annulerDemandeConnexion(Long idConnexion) {
        connexionRepository.deleteById(idConnexion);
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
    public List<Connexion> listerMesConnexions(Long idEtudiant) {
        return connexionRepository.findByDemandeur_IdUtilisateurOrReceveur_IdUtilisateur(idEtudiant, idEtudiant);
    }

    @Override
    public List<Utilisateur> rechercherUtilisateur(Long idUtilisateur, String nom) {

        List<Utilisateur> utilisateurs =
                utilisateurRepository.searchGlobal(nom == null ? "" : nom);

        return utilisateurs.stream()
                .filter(u -> !u.getIdUtilisateur().equals(idUtilisateur))
                .toList();
    }

    // GROUPES
    @Override
    public List<Groupe> listerGroupes(String query) {
        if (query == null || query.isBlank()) {
            return groupeRepository.findAll();
        }
        return groupeRepository.searchWithMembers(query.toLowerCase());
    }

    @Override
    public List<Groupe> listerMesGroupes(Long idEtudiant) {
        return groupeRepository.findByMembres_IdUtilisateur(idEtudiant);
    }

    // GROUPES
    @Override
    public Groupe creerGroupe(Long idEtudiant, String nom, String description) {
        Utilisateur createur = utilisateurRepository.findById(idEtudiant).orElseThrow();
        Groupe g = new Groupe();
        g.setNom(nom);
        g.setDescription(description);
        g.setDateCreation(LocalDateTime.now());
        g.setCreateur(createur);
        List<Utilisateur> membres = new ArrayList<>();
        membres.add(createur);
        g.setMembres(membres);
        return groupeRepository.save(g);
    }

    @Override
    public Groupe rejoindreGroupe(Long idEtudiant, Long idGroupe) {
        Groupe g = groupeRepository.findById(idGroupe).orElseThrow();
        Utilisateur etudiant = utilisateurRepository.findById(idEtudiant).orElseThrow();
        if (!g.getMembres().contains(etudiant)) {
            g.getMembres().add(etudiant);
            return groupeRepository.save(g);
        }
        return g;
    }

    @Override
    public void quitterGroupe(Long idEtudiant, Long idGroupe) {
        Groupe g = groupeRepository.findById(idGroupe).orElseThrow();
        Utilisateur etudiant = utilisateurRepository.findById(idEtudiant).orElseThrow();
        g.getMembres().remove(etudiant);
        groupeRepository.save(g);
    }

    @Override
    public Publication publierDansGroupe(Long idEtudiant, Long idGroupe, String contenu) {
        Utilisateur user = utilisateurRepository.findById(idEtudiant).orElseThrow();
        Groupe groupe = groupeRepository.findById(idGroupe).orElseThrow();

        Publication pub = new Publication();
        pub.setContenu(contenu);
        pub.setDatePublication(LocalDateTime.now());
        pub.setType("POST");
        pub.setNbLikes(0);

        if (user instanceof Etudiant)
            pub.setEtudiant((Etudiant) user);

        pub.setGroupe(groupe);
        return publicationRepository.save(pub);
    }
}
