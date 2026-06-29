package com.minilinkeddin.academique.service.impl;

import com.minilinkeddin.academique.dto.AdminUserDTO;
import com.minilinkeddin.academique.dto.ReactionAdminDTO;
import com.minilinkeddin.academique.dto.StatsDTO;
import com.minilinkeddin.academique.entity.*;
import com.minilinkeddin.academique.repository.*;
import com.minilinkeddin.academique.service.AdminService;
import jakarta.persistence.EntityManager;
import jakarta.persistence.PersistenceContext;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class AdminServiceImpl implements AdminService {

    @Autowired private UtilisateurRepository utilisateurRepository;
    @Autowired private PublicationRepository publicationRepository;
    @Autowired private CommentaireRepository commentaireRepository;
    @Autowired private ProjetRepository projetRepository;
    @Autowired private GroupeRepository groupeRepository;
    @Autowired private SignalRepository signalRepository;
    @Autowired private ReactionRepository reactionRepository;
    @Autowired private PublicationLikeRepository publicationLikeRepository;
    
    @Autowired private org.springframework.security.crypto.password.PasswordEncoder passwordEncoder;

    @PersistenceContext
    private EntityManager entityManager;

    private AdminUserDTO mapToDTO(Utilisateur u) {
        String role = "ETUDIANT";
        if (u instanceof Enseignant) role = "ENSEIGNANT";
        if (u instanceof Administrateur) role = "ADMIN";
        
        return AdminUserDTO.builder()
                .idUtilisateur(u.getIdUtilisateur())
                .nom(u.getNom())
                .prenom(u.getPrenom())
                .email(u.getEmail())
                .dateCreation(u.getDateCreation())
                .actif(u.getActif())
                .role(role)
                .build();
    }

    @Override
    @SuppressWarnings("unchecked")
    public List<AdminUserDTO> listerUtilisateurs() {
        // Native query so we fetch ALL rows from utilisateurs including those
        // that may have no matching row in etudiants / enseignants / administrateurs
        // (Hibernate's findAll() silently drops them because Utilisateur is abstract + JOINED)
        String sql = """
            SELECT
                u.id_utilisateur,
                u.nom,
                u.prenom,
                u.email,
                u.date_creation,
                u.actif,
                u.photo_profil,
                CASE
                    WHEN a.id_utilisateur IS NOT NULL THEN 'ADMIN'
                    WHEN en.id_utilisateur IS NOT NULL THEN 'ENSEIGNANT'
                    WHEN et.id_utilisateur IS NOT NULL THEN 'ETUDIANT'
                    ELSE 'ETUDIANT'
                END AS role
            FROM utilisateurs u
            LEFT JOIN administrateurs a ON a.id_utilisateur = u.id_utilisateur
            LEFT JOIN enseignants en ON en.id_utilisateur = u.id_utilisateur
            LEFT JOIN etudiants et ON et.id_utilisateur = u.id_utilisateur
            ORDER BY u.id_utilisateur
        """;

        List<Object[]> rows = entityManager.createNativeQuery(sql).getResultList();

        return rows.stream().map(r -> {
            // id_utilisateur
            long id = ((Number) r[0]).longValue();
            // nom, prenom, email
            String nom    = (String) r[1];
            String prenom = (String) r[2];
            String email  = (String) r[3];
            // date_creation – MySQL DATE → java.sql.Date, DATETIME → Timestamp
            java.time.LocalDate dateCreation = null;
            if (r[4] != null) {
                if (r[4] instanceof java.sql.Timestamp ts) {
                    dateCreation = ts.toLocalDateTime().toLocalDate();
                } else {
                    dateCreation = ((java.sql.Date) r[4]).toLocalDate();
                }
            }
            // actif – MySQL TINYINT(1) comes as Byte (0/1) or Boolean depending on driver
            boolean actif = false;
            if (r[5] != null) {
                if (r[5] instanceof Boolean b) {
                    actif = b;
                } else {
                    actif = ((Number) r[5]).intValue() != 0;
                }
            }
            // role (index 7, we skip index 6 = photo_profil)
            String role = (String) r[7];
            return AdminUserDTO.builder()
                    .idUtilisateur(id)
                    .nom(nom)
                    .prenom(prenom)
                    .email(email)
                    .dateCreation(dateCreation)
                    .actif(actif)
                    .role(role)
                    .build();
        }).collect(Collectors.toList());
    }

    @Override
    public AdminUserDTO afficherUtilisateur(Long idUtilisateur) {
        Utilisateur u = utilisateurRepository.findById(idUtilisateur)
                .orElseThrow(() -> new RuntimeException("Utilisateur non trouvé"));
        return mapToDTO(u);
    }

    @Override
    public void activerCompte(Long idUtilisateur) {
        Utilisateur u = utilisateurRepository.findById(idUtilisateur).orElseThrow();
        u.setActif(true);
        utilisateurRepository.save(u);
    }

    @Override
    public void desactiverCompte(Long idUtilisateur) {
        Utilisateur u = utilisateurRepository.findById(idUtilisateur).orElseThrow();
        u.setActif(false);
        utilisateurRepository.save(u);
    }

    @Override
    public void supprimerCompte(Long idUtilisateur) {
        utilisateurRepository.deleteById(idUtilisateur);
    }

    @Override
    @Transactional
    public void modifierUtilisateur(Long idUtilisateur, com.minilinkeddin.academique.dto.RegisterRequest request) {
        Utilisateur u = utilisateurRepository.findById(idUtilisateur)
                .orElseThrow(() -> new RuntimeException("Utilisateur non trouvé"));

        if (request.getNom() != null && !request.getNom().isEmpty()) u.setNom(request.getNom());
        if (request.getPrenom() != null && !request.getPrenom().isEmpty()) u.setPrenom(request.getPrenom());
        if (request.getEmail() != null && !request.getEmail().isEmpty()) u.setEmail(request.getEmail());
        if (request.getMotDePasse() != null && !request.getMotDePasse().isEmpty()) {
            u.setMotDePasse(passwordEncoder.encode(request.getMotDePasse()));
        }

        if (u instanceof Etudiant) {
            Etudiant e = (Etudiant) u;
            if (request.getDepartement() != null) e.setDepartement(request.getDepartement());
            if (request.getSpecialite() != null) e.setSpecialite(request.getSpecialite());
            if (request.getFiliere() != null) e.setFiliere(request.getFiliere());
            if (request.getDipolme() != null) e.setDiplome(request.getDipolme());
        } else if (u instanceof Enseignant) {
            Enseignant e = (Enseignant) u;
            if (request.getDepartement() != null) e.setDepartement(request.getDepartement());
            if (request.getSpecialite() != null) e.setSpecialite(request.getSpecialite());
            if (request.getLaboratoire() != null) e.setLaboratoire(request.getLaboratoire());
        }

        utilisateurRepository.save(u);
        
        // Handle role change if required
        if (request.getRole() != null && !request.getRole().isEmpty()) {
            changerRole(idUtilisateur, request.getRole());
        }
    }

    @Override
    @Transactional
    public void changerRole(Long idUtilisateur, String nouveauRole) {
        Utilisateur u = utilisateurRepository.findById(idUtilisateur)
                .orElseThrow(() -> new RuntimeException("Utilisateur non trouvé"));

        String currentRole = "ETUDIANT";
        if (u instanceof Enseignant) currentRole = "ENSEIGNANT";
        else if (u instanceof Administrateur) currentRole = "ADMIN";

        if (currentRole.equals(nouveauRole.toUpperCase())) {
            return; // Pas de changement
        }

        // Native SQL to switch roles by deleting from old subclass table and inserting into new
        // Note: This maintains the exact same ID and foreign keys in 'utilisateurs' parent table
        if (currentRole.equals("ETUDIANT")) {
            entityManager.createNativeQuery("DELETE FROM etudiants WHERE id_utilisateur = :id")
                         .setParameter("id", idUtilisateur)
                         .executeUpdate();
        } else if (currentRole.equals("ENSEIGNANT")) {
            entityManager.createNativeQuery("DELETE FROM enseignants WHERE id_utilisateur = :id")
                         .setParameter("id", idUtilisateur)
                         .executeUpdate();
        } else if (currentRole.equals("ADMIN")) {
            entityManager.createNativeQuery("DELETE FROM administrateurs WHERE id_utilisateur = :id")
                         .setParameter("id", idUtilisateur)
                         .executeUpdate();
        }

        if (nouveauRole.equalsIgnoreCase("ETUDIANT")) {
            entityManager.createNativeQuery("INSERT INTO etudiants (id_utilisateur) VALUES (:id)")
                         .setParameter("id", idUtilisateur)
                         .executeUpdate();
        } else if (nouveauRole.equalsIgnoreCase("ENSEIGNANT")) {
            entityManager.createNativeQuery("INSERT INTO enseignants (id_utilisateur) VALUES (:id)")
                         .setParameter("id", idUtilisateur)
                         .executeUpdate();
        } else if (nouveauRole.equalsIgnoreCase("ADMIN")) {
            // Need to insert into administrateurs, handle 'niveauAcces' with null
            entityManager.createNativeQuery("INSERT INTO administrateurs (id_utilisateur, niveau_acces) VALUES (:id, :lvl)")
                         .setParameter("id", idUtilisateur)
                         .setParameter("lvl", "TOTAL")
                         .executeUpdate();
        }
    }

    @Override
    public List<Publication> listerPosts() {
        return publicationRepository.findAll();
    }

    @Override
    public void supprimerPost(Long idPost) {
        publicationRepository.deleteById(idPost);
    }

    @Override
    public List<Commentaire> listerCommentaires() {
        return commentaireRepository.findAll();
    }

    @Override
    public void supprimerCommentaire(Long idCommentaire) {
        commentaireRepository.deleteById(idCommentaire);
    }

    @Override
    public List<Projet> listerProjets() {
        return projetRepository.findAll();
    }

    @Override
    public void supprimerProjet(Long idProjet) {
        projetRepository.deleteById(idProjet);
    }

    @Override
    public List<Signal> listerSignaux() {
        return signalRepository.findAll();
    }

    @Override
    @Transactional
    public void traiterSignal(Long idSignal, String action) {
        Signal signal = signalRepository.findById(idSignal)
                .orElseThrow(() -> new RuntimeException("Signal non trouvé"));
        
        if ("ACCEPTER".equalsIgnoreCase(action)) {
            signal.setStatut("TRAITE");
            // Optionnel : supprimer le contenu lié si nécessaire
        } else if ("REJETER".equalsIgnoreCase(action)) {
            signal.setStatut("REJETE");
        }
        signalRepository.save(signal);
    }

    @Override
    public Signal trouverSignal(Long id) {
        return signalRepository.findById(id).orElse(null);
    }

    @Override
    public List<Groupe> listerGroupes() {
        return groupeRepository.findAll();
    }

    @Override
    public void supprimerGroupe(Long idGroupe) {
        groupeRepository.deleteById(idGroupe);
    }

    @Override
    public List<ReactionAdminDTO> listerReactions() {
        java.time.format.DateTimeFormatter formatter = java.time.format.DateTimeFormatter.ofPattern("dd/MM/yyyy HH:mm");
        return publicationLikeRepository.findAll().stream()
                .sorted((a, b) -> {
                    java.time.LocalDateTime dA = a.getDateReaction() != null ? a.getDateReaction() : java.time.LocalDateTime.now();
                    java.time.LocalDateTime dB = b.getDateReaction() != null ? b.getDateReaction() : java.time.LocalDateTime.now();
                    return dB.compareTo(dA);
                })
                .map(like -> {
                    Utilisateur u = like.getUtilisateur();
                    String userFullName = u != null ? ((u.getPrenom() != null ? u.getPrenom() : "") + " " + (u.getNom() != null ? u.getNom() : "")).trim() : "Utilisateur Inconnu";
                    String dateStr = like.getDateReaction() != null ? like.getDateReaction().format(formatter) : java.time.LocalDateTime.now().format(formatter);
                    return ReactionAdminDTO.builder()
                            .id(like.getId())
                            .typeReaction(like.getTypeReaction())
                            .idPublication(like.getPublication() != null ? like.getPublication().getIdPublication() : null)
                            .idUtilisateur(u != null ? u.getIdUtilisateur() : null)
                            .nomUtilisateur(userFullName)
                            .dateReaction(dateStr)
                            .build();
                })
                .collect(Collectors.toList());
    }

    @Override
    public Long countReactions() {
        return publicationLikeRepository.count();
    }

    @Override
    @Transactional
    public void supprimerReaction(Long idReaction) {
        PublicationLike like = publicationLikeRepository.findById(idReaction).orElse(null);
        if (like != null) {
            Publication pub = like.getPublication();
            publicationLikeRepository.delete(like);
            publicationLikeRepository.flush();
            if (pub != null) {
                Long newCount = publicationLikeRepository.countByIdPublication(pub.getIdPublication());
                pub.setNbLikes(newCount.intValue());
                publicationRepository.save(pub);
            }
        }
    }

    @Override
    @SuppressWarnings("unchecked")
    public StatsDTO afficherStats() {
        // Use native queries so orphan rows in utilisateurs (no child-table row) are counted
        long totalUtilisateurs = ((Number) entityManager
                .createNativeQuery("SELECT COUNT(*) FROM utilisateurs").getSingleResult()).longValue();
        long totalEtudiants = ((Number) entityManager
                .createNativeQuery("SELECT COUNT(*) FROM etudiants").getSingleResult()).longValue();
        long totalEnseignants = ((Number) entityManager
                .createNativeQuery("SELECT COUNT(*) FROM enseignants").getSingleResult()).longValue();
        long comptesActifs = ((Number) entityManager
                .createNativeQuery("SELECT COUNT(*) FROM utilisateurs WHERE actif = true").getSingleResult()).longValue();
        long comptesInactifs = totalUtilisateurs - comptesActifs;

        long totalPosts = publicationRepository.count();
        long totalProjets = projetRepository.count();
        long totalGroupes = groupeRepository.count();

        return StatsDTO.builder()
                .totalUtilisateurs(totalUtilisateurs)
                .totalEtudiants(totalEtudiants)
                .totalEnseignants(totalEnseignants)
                .totalPosts(totalPosts)
                .totalProjets(totalProjets)
                .totalGroupes(totalGroupes)
                .comptesActifs(comptesActifs)
                .comptesInactifs(comptesInactifs)
                .build();
    }
}
