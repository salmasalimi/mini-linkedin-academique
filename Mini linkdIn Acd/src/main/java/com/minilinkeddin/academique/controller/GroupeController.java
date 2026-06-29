package com.minilinkeddin.academique.controller;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;
import com.minilinkeddin.academique.entity.*;
import com.minilinkeddin.academique.repository.*;

import java.util.*;
import java.time.LocalDateTime;
import java.util.stream.Collectors;
import org.springframework.transaction.annotation.Transactional;

@RestController
@RequestMapping("/api/groupes")
public class GroupeController {

    @Autowired
    private GroupeRepository groupeRepository;
    @Autowired
    private UtilisateurRepository utilisateurRepository;
    @Autowired
    private PublicationRepository publicationRepository;
    @Autowired
    private EvenementRepository evenementRepository;
    @Autowired
    private FichierGroupeRepository fichierGroupeRepository;

    @GetMapping
    public List<Groupe> getAllGroupes() {
        return groupeRepository.findAll();
    }

    @GetMapping("/{userId}/mes-groupes")
    public List<Groupe> getMyGroupes(@PathVariable Long userId) {
        return groupeRepository.findAll().stream()
                .filter(g -> g.getMembres() != null
                        && g.getMembres().stream().anyMatch(u -> u.getIdUtilisateur().equals(userId)))
                .collect(Collectors.toList());
    }

    @PostMapping
    public Groupe createGroupe(@RequestParam Long userId, @RequestParam String nom, @RequestParam String description) {
        Groupe groupe = new Groupe();
        groupe.setNom(nom);
        groupe.setDescription(description);
        groupe.setDateCreation(LocalDateTime.now());

        Utilisateur createur = utilisateurRepository.findById(userId).orElse(null);
        if (createur != null) {
            groupe.setCreateur(createur);
            List<Utilisateur> membres = new ArrayList<>();
            membres.add(createur);
            groupe.setMembres(membres);
        }
        return groupeRepository.save(groupe);
    }

    @PutMapping("/{groupeId}")
    @Transactional
    public org.springframework.http.ResponseEntity<?> updateGroupe(@PathVariable Long groupeId,
            @RequestBody Map<String, String> request) {
        Groupe groupe = groupeRepository.findById(groupeId).orElse(null);
        if (groupe != null) {
            if (request.containsKey("nom"))
                groupe.setNom(request.get("nom"));
            if (request.containsKey("description"))
                groupe.setDescription(request.get("description"));
            groupeRepository.save(groupe);
            return org.springframework.http.ResponseEntity.ok().body(Map.of("message", "Groupe modifié"));
        }
        return org.springframework.http.ResponseEntity.status(404).body(Map.of("message", "Group not found"));
    }

    @DeleteMapping("/{groupeId}")
    @Transactional
    public void deleteGroupe(@PathVariable Long groupeId) {
        List<Publication> pubs = publicationRepository.findAll().stream()
                .filter(p -> p.getGroupe() != null && p.getGroupe().getIdGroupe().equals(groupeId))
                .collect(Collectors.toList());
        publicationRepository.deleteAll(pubs);

        Groupe groupe = groupeRepository.findById(groupeId).orElse(null);
        if (groupe != null) {
            if (groupe.getMembres() != null) {
                groupe.getMembres().clear();
                groupeRepository.save(groupe);
            }
            groupeRepository.delete(groupe);
        }
    }

    @PostMapping("/{groupeId}/rejoindre")
    @Transactional
    public org.springframework.http.ResponseEntity<?> joinGroupe(@PathVariable Long groupeId,
            @RequestParam Long userId) {
        Groupe groupe = groupeRepository.findById(groupeId).orElse(null);
        Utilisateur user = utilisateurRepository.findById(userId).orElse(null);

        if (groupe != null && user != null) {
            if (groupe.getMembres() == null)
                groupe.setMembres(new ArrayList<>());
            boolean alreadyMember = groupe.getMembres().stream().anyMatch(u -> u.getIdUtilisateur().equals(userId));
            if (!alreadyMember) {
                groupe.getMembres().add(user);
                groupeRepository.save(groupe);
            }
            return org.springframework.http.ResponseEntity.ok(Map.of("message", "Joined successfully"));
        }
        return org.springframework.http.ResponseEntity.status(404).body(Map.of("message", "Not found"));
    }

    @PostMapping("/{groupeId}/quitter")
    @Transactional
    public org.springframework.http.ResponseEntity<?> leaveGroupe(@PathVariable Long groupeId,
            @RequestParam Long userId) {
        Groupe groupe = groupeRepository.findById(groupeId).orElse(null);

        if (groupe != null && groupe.getMembres() != null) {
            groupe.getMembres().removeIf(u -> u.getIdUtilisateur().equals(userId));
            groupeRepository.save(groupe);
            return org.springframework.http.ResponseEntity.ok(Map.of("message", "Left successfully"));
        }
        return org.springframework.http.ResponseEntity.status(404).body(Map.of("message", "Not found"));
    }

    @PostMapping("/{groupeId}/publications")
    @Transactional
    public org.springframework.http.ResponseEntity<?> addPublication(@PathVariable Long groupeId,
            @RequestBody Map<String, Object> payload) {

        Long userId = null;
        if (payload.containsKey("userId")) {
            userId = Long.valueOf(payload.get("userId").toString());
        }
        String contenu = payload.containsKey("content") ? (String) payload.get("content") : "";

        Groupe groupe = groupeRepository.findById(groupeId).orElse(null);
        Utilisateur user = userId != null ? utilisateurRepository.findById(userId).orElse(null) : null;

        if (groupe != null && user != null) {
            Publication pub = new Publication();
            pub.setContenu(contenu);
            pub.setDatePublication(LocalDateTime.now());
            pub.setType("POST");
            pub.setNbLikes(0);

            if (user instanceof Etudiant)
                pub.setEtudiant((Etudiant) user);
            else if (user instanceof Enseignant)
                pub.setEnseignant((Enseignant) user);
            else if (user instanceof Administrateur)
                pub.setAdministrateur((Administrateur) user);

            pub.setGroupe(groupe);
            publicationRepository.save(pub);
            return org.springframework.http.ResponseEntity.ok(Map.of("message", "Publication created"));
        }
        return org.springframework.http.ResponseEntity.status(404).body(Map.of("message", "Not found"));
    }

    @GetMapping("/{groupeId}/publications")
    public List<Publication> getPublicationsForGroupe(@PathVariable Long groupeId) {
        return publicationRepository.findByGroupe_IdGroupeOrderByDatePublicationDesc(groupeId);
    }

    @GetMapping("/{groupeId}/evenements")
    @Transactional
    public org.springframework.http.ResponseEntity<?> getEvenementsForGroupe(@PathVariable Long groupeId) {
        List<Evenement> events = evenementRepository.findByGroupeIdGroupe(groupeId);
        return org.springframework.http.ResponseEntity.ok(events);
    }

    @PostMapping("/{groupeId}/evenements")
    @Transactional
    public org.springframework.http.ResponseEntity<?> addEvenement(
            @PathVariable Long groupeId,
            @RequestParam Long userId,
            @RequestBody Map<String, Object> payload) {

        Groupe groupe = groupeRepository.findById(groupeId).orElse(null);
        Utilisateur user = utilisateurRepository.findById(userId).orElse(null);

        if (groupe != null && user != null) {
            Evenement evtPayload = new Evenement();
            if (payload.containsKey("titre"))
                evtPayload.setTitre(payload.get("titre").toString());
            if (payload.containsKey("description"))
                evtPayload.setDescription(payload.get("description").toString());
            if (payload.containsKey("lieu"))
                evtPayload.setLieu(payload.get("lieu").toString());
            if (payload.containsKey("image"))
                evtPayload.setImage(payload.get("image").toString());

            try {
                if (payload.containsKey("dateEvenement") && payload.get("dateEvenement") != null) {
                    String dStr = payload.get("dateEvenement").toString();
                    if (dStr.matches("\\d+")) {
                        long epoch = Long.parseLong(dStr);
                        evtPayload.setDateEvenement(LocalDateTime.ofInstant(java.time.Instant.ofEpochMilli(epoch),
                                java.time.ZoneId.systemDefault()));
                    } else if (dStr.endsWith("Z")) {
                        evtPayload.setDateEvenement(LocalDateTime.parse(dStr.substring(0, dStr.length() - 1)));
                    } else {
                        evtPayload.setDateEvenement(LocalDateTime.parse(dStr));
                    }
                } else {
                    evtPayload.setDateEvenement(LocalDateTime.now().plusDays(7));
                }
            } catch (Exception e) {
                evtPayload.setDateEvenement(LocalDateTime.now().plusDays(7));
            }

            evtPayload.setGroupe(groupe);
            evtPayload.setCreateur(user);
            evtPayload.setParticipants(new ArrayList<>());
            evtPayload.getParticipants().add(user);

            Evenement saved = evenementRepository.save(evtPayload);
            return org.springframework.http.ResponseEntity.ok(saved);
        }
        return org.springframework.http.ResponseEntity.status(404).body(Map.of("message", "Group or User not found"));
    }

    @GetMapping("/{groupeId}/fichiers")
    public List<FichierGroupe> getFichiersForGroupe(@PathVariable Long groupeId) {
        return fichierGroupeRepository.findByGroupe_IdGroupeOrderByDateUploadDesc(groupeId);
    }

    @PostMapping("/{groupeId}/fichiers")
    @Transactional
    public org.springframework.http.ResponseEntity<?> addFichier(
            @PathVariable Long groupeId,
            @RequestParam Long userId,
            @RequestBody FichierGroupe fichierPayload) {

        try {
            Groupe groupe = groupeRepository.findById(groupeId).orElse(null);
            Utilisateur user = utilisateurRepository.findById(userId).orElse(null);

            if (groupe != null && user != null) {
                fichierPayload.setGroupe(groupe);
                fichierPayload.setUploader(user);
                fichierPayload.setDateUpload(LocalDateTime.now());
                fichierPayload.setNbTelechargements(0);

                if (fichierPayload.getDossier() == null)
                    fichierPayload.setDossier("Cours");
                if (fichierPayload.getTypeFichier() == null)
                    fichierPayload.setTypeFichier("PDF");
                if (fichierPayload.getTaille() == null)
                    fichierPayload.setTaille("Inconnue");

                FichierGroupe saved = fichierGroupeRepository.save(fichierPayload);
                return org.springframework.http.ResponseEntity.ok(saved);
            }
            return org.springframework.http.ResponseEntity.status(404)
                    .body(Map.of("message", "Group or User not found"));
        } catch (Exception e) {
            e.printStackTrace();
            return org.springframework.http.ResponseEntity.status(500)
                    .body(Map.of("message", "Internal Error: " + e.toString(), "error", e.getMessage()));
        }
    }

    @PostMapping("/fichiers/{fichierId}/telecharger")
    @Transactional
    public org.springframework.http.ResponseEntity<?> incrementerTelechargement(@PathVariable Long fichierId) {
        FichierGroupe fichier = fichierGroupeRepository.findById(fichierId).orElse(null);
        if (fichier != null) {
            fichier.setNbTelechargements(
                    (fichier.getNbTelechargements() == null ? 0 : fichier.getNbTelechargements()) + 1);
            fichierGroupeRepository.save(fichier);
            return org.springframework.http.ResponseEntity
                    .ok(Map.of("message", "Compteur incrémenté", "nouveauTotal", fichier.getNbTelechargements()));
        }
        return org.springframework.http.ResponseEntity.status(404).body(Map.of("message", "Fichier non trouvé"));
    }
}
