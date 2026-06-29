package com.minilinkeddin.academique.controller;

import com.minilinkeddin.academique.dto.AdminUserDTO;
import com.minilinkeddin.academique.dto.ReactionAdminDTO;
import com.minilinkeddin.academique.dto.StatsDTO;
import com.minilinkeddin.academique.entity.Commentaire;
import com.minilinkeddin.academique.entity.Publication;
import com.minilinkeddin.academique.entity.Projet;
import com.minilinkeddin.academique.entity.Signal;
import com.minilinkeddin.academique.entity.Groupe;
import com.minilinkeddin.academique.entity.Reaction;
import com.minilinkeddin.academique.service.AdminService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.web.client.RestTemplate;
import org.springframework.http.*;
import java.util.*;

@RestController
@RequestMapping("/api/admin")
@PreAuthorize("hasRole('ADMIN')")
public class AdminController {

    @Value("${groq.api.key}")
    private String groqApiKey;

    @Autowired
    private AdminService adminService;

    // GESTION UTILISATEURS
    @GetMapping("/users")
    public ResponseEntity<List<AdminUserDTO>> listerUtilisateurs() {
        return ResponseEntity.ok(adminService.listerUtilisateurs());
    }

    @GetMapping("/users/{id}")
    public ResponseEntity<AdminUserDTO> afficherUtilisateur(@PathVariable Long id) {
        return ResponseEntity.ok(adminService.afficherUtilisateur(id));
    }

    @PutMapping("/users/{id}")
    public ResponseEntity<Void> modifierUtilisateur(@PathVariable Long id, @RequestBody com.minilinkeddin.academique.dto.RegisterRequest request) {
        adminService.modifierUtilisateur(id, request);
        return ResponseEntity.ok().build();
    }

    @PutMapping("/users/{id}/activer")
    public ResponseEntity<Void> activerCompte(@PathVariable Long id) {
        adminService.activerCompte(id);
        return ResponseEntity.ok().build();
    }

    @PutMapping("/users/{id}/desactiver")
    public ResponseEntity<Void> desactiverCompte(@PathVariable Long id) {
        adminService.desactiverCompte(id);
        return ResponseEntity.ok().build();
    }

    @DeleteMapping("/users/{id}")
    public ResponseEntity<Void> supprimerCompte(@PathVariable Long id) {
        adminService.supprimerCompte(id);
        return ResponseEntity.ok().build();
    }

    @PutMapping("/users/{id}/role")
    public ResponseEntity<Void> modifierRole(@PathVariable Long id, @RequestParam String role) {
        adminService.changerRole(id, role);
        return ResponseEntity.ok().build();
    }

    // MODERATION CONTENU
    @GetMapping("/posts")
    public ResponseEntity<List<Publication>> listerPosts() {
        return ResponseEntity.ok(adminService.listerPosts());
    }

    @DeleteMapping("/posts/{id}")
    public ResponseEntity<Void> supprimerPost(@PathVariable Long id) {
        adminService.supprimerPost(id);
        return ResponseEntity.ok().build();
    }

    @GetMapping("/commentaires")
    public ResponseEntity<List<Commentaire>> listerCommentaires() {
        return ResponseEntity.ok(adminService.listerCommentaires());
    }

    @DeleteMapping("/commentaires/{id}")
    public ResponseEntity<Void> supprimerCommentaire(@PathVariable Long id) {
        adminService.supprimerCommentaire(id);
        return ResponseEntity.ok().build();
    }

    @GetMapping("/projets")
    public ResponseEntity<List<Projet>> listerProjets() {
        return ResponseEntity.ok(adminService.listerProjets());
    }

    @DeleteMapping("/projets/{id}")
    public ResponseEntity<Void> supprimerProjet(@PathVariable Long id) {
        adminService.supprimerProjet(id);
        return ResponseEntity.ok().build();
    }

    // MODERATION & SIGNAUX
    @GetMapping("/signaux")
    public ResponseEntity<List<Signal>> listerSignaux() {
        return ResponseEntity.ok(adminService.listerSignaux());
    }

    @PostMapping("/signaux/{id}/traiter")
    public ResponseEntity<Void> traiterSignal(@PathVariable Long id, @RequestParam String action) {
        adminService.traiterSignal(id, action);
        return ResponseEntity.ok().build();
    }

    @PostMapping("/signaux/{id}/analyser-ia")
    public ResponseEntity<Map<String, String>> analyserAvecIA(@PathVariable Long id) {
        Signal signal = adminService.trouverSignal(id);
        if (signal == null) {
            return ResponseEntity.notFound().build();
        }

        // Construire le contenu à analyser
        String contenuPublication = "";
        if (signal.getPublicationSignalee() != null) {
            contenuPublication = signal.getPublicationSignalee().getContenu();
            // Nettoyer les balises internes ([FILE]:..., [LINK]:..., [PROJECT]:...)
            contenuPublication = contenuPublication.replaceAll("\\[FILE\\]:.*?(\\n|$)", "")
                    .replaceAll("\\[LINK\\]:.*?(\\n|$)", "")
                    .replaceAll("\\[PROJECT\\]:.*?(\\n|$)", "")
                    .trim();
            if (contenuPublication.length() > 1000) {
                contenuPublication = contenuPublication.substring(0, 1000) + "...";
            }
        }

        String prompt = String.format(
            "Tu es un modérateur de contenu pour une plateforme académique. " +
            "Analyse le signalement suivant et donne une recommandation courte et claire.\n\n" +
            "Raison du signalement : %s\n" +
            "Contenu de la publication signalée : %s\n\n" +
            "Réponds en français uniquement avec :\n" +
            "1. Une décision : SUPPRIMER ou CONSERVER\n" +
            "2. Une justification en 1-2 phrases maximum.\n" +
            "Format : DÉCISION: [SUPPRIMER/CONSERVER] — JUSTIFICATION: [ta justification]",
            signal.getRaison(),
            contenuPublication.isEmpty() ? "(contenu non disponible)" : contenuPublication
        );

        try {
            RestTemplate restTemplate = new RestTemplate();

            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_JSON);
            headers.set("Authorization", "Bearer " + groqApiKey);

            Map<String, Object> requestBody = new LinkedHashMap<>();
            requestBody.put("model", "llama-3.1-8b-instant");
            requestBody.put("max_tokens", 200);
            requestBody.put("messages", List.of(
                Map.of("role", "user", "content", prompt)
            ));

            HttpEntity<Map<String, Object>> request = new HttpEntity<>(requestBody, headers);

            ResponseEntity<Map> response = restTemplate.postForEntity(
                "https://api.groq.com/openai/v1/chat/completions",
                request,
                Map.class
            );

            // Extraire le texte de la réponse (compatible OpenAI API)
            List<Map<String, Object>> choices = (List<Map<String, Object>>) response.getBody().get("choices");
            Map<String, Object> message = (Map<String, Object>) choices.get(0).get("message");
            String texteIA = (String) message.get("content");

            return ResponseEntity.ok(Map.of("analyse", texteIA));

        } catch (Exception e) {
            return ResponseEntity.status(500)
                    .body(Map.of("analyse", "Erreur lors de l'analyse IA : " + e.getMessage()));
        }
    }

    // GROUPES
    @GetMapping("/groupes")
    public ResponseEntity<List<Groupe>> listerGroupes() {
        return ResponseEntity.ok(adminService.listerGroupes());
    }

    @DeleteMapping("/groupes/{id}")
    public ResponseEntity<Void> supprimerGroupe(@PathVariable Long id) {
        adminService.supprimerGroupe(id);
        return ResponseEntity.ok().build();
    }

    // REACTIONS
    @GetMapping("/reactions")
    public ResponseEntity<List<ReactionAdminDTO>> listerReactions() {
        return ResponseEntity.ok(adminService.listerReactions());
    }

    @GetMapping("/reactions/count")
    public ResponseEntity<Long> countReactions() {
        return ResponseEntity.ok(adminService.countReactions());
    }

    @DeleteMapping("/reactions/{id}")
    public ResponseEntity<Void> supprimerReaction(@PathVariable Long id) {
        adminService.supprimerReaction(id);
        return ResponseEntity.noContent().build();
    }

    // DASHBOARD STATS
    @GetMapping("/stats")
    public ResponseEntity<StatsDTO> afficherStats() {
        return ResponseEntity.ok(adminService.afficherStats());
    }
}