package com.minilinkeddin.academique.controller;

import com.minilinkeddin.academique.entity.Candidature;
import com.minilinkeddin.academique.service.CandidatureService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/candidatures")
public class CandidatureController {

    @Autowired
    private CandidatureService service;

    @PostMapping(consumes = org.springframework.http.MediaType.APPLICATION_JSON_VALUE)
    public ResponseEntity<?> postulerJson(@RequestBody Map<String, Object> payload) {
        try {
            Long offreId = Long.valueOf(payload.get("offreId").toString());
            Long etudiantId = Long.valueOf(payload.get("etudiantId").toString());
            String message = (String) payload.get("message");
            String cvUrl = (String) payload.get("cvUrl");

            Candidature c = service.postuler(offreId, etudiantId, message, cvUrl);
            return ResponseEntity.ok(c);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    @PostMapping(consumes = org.springframework.http.MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<?> postulerMultipart(
            @RequestParam Long idOffre,
            @RequestParam Long idEtudiant,
            @RequestParam String messageMot,
            @RequestParam(required = false) org.springframework.web.multipart.MultipartFile cv,
            @RequestParam(required = false) String cvUrl) {
        try {
            if (service.aDejaPostule(idOffre, idEtudiant)) {
                return ResponseEntity.status(org.springframework.http.HttpStatus.CONFLICT)
                        .body("Vous avez déjà postulé à cette offre");
            }

            String finalCvUrl = cvUrl;

            // Uploader le fichier cv s'il est fourni
            if (cv != null && !cv.isEmpty()) {
                String original = org.springframework.util.StringUtils.cleanPath(cv.getOriginalFilename() == null ? "file" : cv.getOriginalFilename());
                String ext = "";
                int dot = original.lastIndexOf('.');
                if (dot >= 0 && dot < original.length() - 1) {
                    ext = original.substring(dot).toLowerCase();
                }

                String filename = java.util.UUID.randomUUID() + ext;
                java.nio.file.Path uploadDir = java.nio.file.Paths.get("uploads").toAbsolutePath().normalize();
                java.nio.file.Files.createDirectories(uploadDir);
                java.nio.file.Path target = uploadDir.resolve(filename).normalize();

                // Safety check
                if (!target.startsWith(uploadDir)) {
                    return ResponseEntity.badRequest().body("Chemin du fichier invalide");
                }

                java.nio.file.Files.copy(cv.getInputStream(), target, java.nio.file.StandardCopyOption.REPLACE_EXISTING);
                finalCvUrl = "/uploads/" + filename;
            }

            Candidature c = service.postuler(idOffre, idEtudiant, messageMot, finalCvUrl);
            return ResponseEntity.status(org.springframework.http.HttpStatus.CREATED).body(c);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    @GetMapping("/check")
    public ResponseEntity<Boolean> check(@RequestParam Long idOffre, @RequestParam Long idEtudiant) {
        return ResponseEntity.ok(service.aDejaPostule(idOffre, idEtudiant));
    }

    @GetMapping("/etudiant/{id}")
    public List<Candidature> getByEtudiant(@PathVariable Long id) {
        return service.findByEtudiant(id);
    }

    @GetMapping("/offre/{id}")
    public List<Candidature> getByOffre(@PathVariable Long id) {
        return service.findByOffre(id);
    }

    @PutMapping("/{id}/statut")
    public ResponseEntity<Candidature> changerStatut(@PathVariable Long id, @RequestParam String nouveauStatut) {
        return ResponseEntity.ok(service.changerStatut(id, nouveauStatut));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> supprimer(@PathVariable Long id) {
        service.supprimer(id);
        return ResponseEntity.ok().build();
    }
}
