package com.minilinkeddin.academique.controller;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;
import org.springframework.transaction.annotation.Transactional;
import com.minilinkeddin.academique.entity.*;
import com.minilinkeddin.academique.repository.*;

import java.util.*;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api")
public class SearchController {

    @Autowired
    private UtilisateurRepository utilisateurRepository;
    @Autowired
    private ProjetRepository projetRepository;
    @Autowired
    private CompetenceRepository competenceRepository;
    @Autowired
    private PublicationRepository publicationRepository;
    @Autowired
    private GroupeRepository groupeRepository;

    @GetMapping("/search")
    @Transactional(readOnly = true)
    public Map<String, Object> globalSearch(@RequestParam(name = "q", defaultValue = "") String query) {
        Map<String, Object> results = new HashMap<>();

        try {
            if (query.trim().isEmpty()) {
                results.put("utilisateurs", Collections.emptyList());
                results.put("projets", Collections.emptyList());
                results.put("competences", Collections.emptyList());
                results.put("publications", Collections.emptyList());
                results.put("groupes", Collections.emptyList());
                return results;
            }

            String kw = "%" + query.trim().toLowerCase() + "%";

            List<Map<String, Object>> utilisateurs = utilisateurRepository.searchGlobal(kw).stream()
                    .map(u -> {
                        Map<String, Object> map = new HashMap<>();
                        map.put("id", u.getIdUtilisateur());
                        map.put("nom", u.getNom());
                        map.put("prenom", u.getPrenom());
                        String photoVal = u.getPhotoProfil();
                        if ((photoVal == null || photoVal.isBlank()) && u.getProfil() != null) {
                            photoVal = u.getProfil().getPhoto();
                        }
                        map.put("photo", photoVal != null ? photoVal : "");

                        String role = "Utilisateur";
                        if (u instanceof Etudiant) {
                            role = "Étudiant";
                        } else if (u instanceof Enseignant) {
                            role = "Enseignant / Chercheur";
                        } else if (u instanceof Administrateur) {
                            role = "Administrateur";
                        }

                        map.put("role", role);
                        return map;
                    })
                    .collect(Collectors.toList());

            List<Map<String, Object>> projets = projetRepository.searchGlobal(kw).stream()
                    .map(p -> {
                        Map<String, Object> map = new HashMap<>();
                        map.put("id", p.getIdProjet());
                        map.put("titre", p.getTitre());
                        map.put("description", p.getDescription());
                        map.put("categorie", p.getCategorie());
                        return map;
                    })
                    .collect(Collectors.toList());

            List<Map<String, Object>> competences = competenceRepository.searchGlobal(kw).stream()
                    .map(c -> {
                        Map<String, Object> map = new HashMap<>();
                        map.put("id", c.getIdCompetence());
                        map.put("nom", c.getIntitule());
                        map.put("niveau", c.getNiveau());
                        return map;
                    })
                    .collect(Collectors.toList());

            List<Map<String, Object>> publications = publicationRepository.searchGlobal(kw).stream()
                    .map(p -> {
                        Map<String, Object> map = new HashMap<>();
                        map.put("id", p.getIdPublication());
                        map.put("contenu", p.getContenu());
                        map.put("date", p.getDatePublication());
                        map.put("type", p.getType());
                        if (p.getEtudiant() != null) {
                            map.put("auteur", p.getEtudiant().getPrenom() + " " + p.getEtudiant().getNom());
                        }
                        return map;
                    })
                    .collect(Collectors.toList());

            List<Map<String, Object>> groupes = groupeRepository.searchGlobal(kw).stream()
                    .map(g -> {
                        Map<String, Object> map = new HashMap<>();
                        map.put("id", g.getIdGroupe());
                        map.put("nom", g.getNom());
                        map.put("description", g.getDescription());
                        map.put("membres", g.getMembres() != null ? g.getMembres().size() : 0);
                        return map;
                    })
                    .collect(Collectors.toList());

            results.put("utilisateurs", utilisateurs);
            results.put("projets", projets);
            results.put("competences", competences);
            results.put("publications", publications);
            results.put("groupes", groupes);

            return results;
        } catch (Exception e) {
            java.io.StringWriter sw = new java.io.StringWriter();
            java.io.PrintWriter pw = new java.io.PrintWriter(sw);
            e.printStackTrace(pw);
            results.put("error_message", e.getMessage());
            results.put("error_trace", sw.toString());
            return results;
        }
    }
}
