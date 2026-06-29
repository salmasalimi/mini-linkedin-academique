package com.minilinkeddin.academique.controller;

import com.minilinkeddin.academique.entity.Evenement;
import com.minilinkeddin.academique.entity.Utilisateur;
import com.minilinkeddin.academique.repository.EvenementRepository;
import com.minilinkeddin.academique.repository.UtilisateurRepository;
import jakarta.transaction.Transactional;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.ArrayList;
import java.util.Map;

@RestController
@RequestMapping("/api/evenements")
public class EvenementController {

    @Autowired
    private EvenementRepository evenementRepository;

    @Autowired
    private UtilisateurRepository utilisateurRepository;

    @GetMapping
    public ResponseEntity<java.util.List<Evenement>> getAllEvenements() {
        return ResponseEntity.ok(evenementRepository.findAll());
    }

    @PostMapping("/{eventId}/participer")
    @Transactional
    public ResponseEntity<?> toggleParticipation(@PathVariable Long eventId, @RequestParam Long userId) {
        Evenement event = evenementRepository.findById(eventId).orElse(null);
        Utilisateur user = utilisateurRepository.findById(userId).orElse(null);

        if (event != null && user != null) {
            if (event.getParticipants() == null)
                event.setParticipants(new ArrayList<>());
            boolean isMember = event.getParticipants().stream().anyMatch(u -> u.getIdUtilisateur().equals(userId));
            if (isMember) {
                event.getParticipants().removeIf(u -> u.getIdUtilisateur().equals(userId));
            } else {
                event.getParticipants().add(user);
            }
            evenementRepository.save(event);
            return ResponseEntity.ok(Map.of("message", "Participation updated", "joined", !isMember));
        }
        return ResponseEntity.status(404).body(Map.of("error", "Event or User not found"));
    }

    @GetMapping("/calendar")
    public ResponseEntity<java.util.List<Evenement>> getCalendarEvents(
            @RequestParam int month,
            @RequestParam int year,
            @RequestParam(required = false) Long groupeId) {

        java.time.LocalDateTime start = java.time.LocalDateTime.of(year, month, 1, 0, 0);
        java.time.LocalDateTime end = start.plusMonths(1).minusNanos(1);

        if (groupeId != null) {
            return ResponseEntity.ok(evenementRepository
                    .findByGroupeIdGroupeAndDateEvenementBetweenOrderByDateEvenementAsc(groupeId, start, end));
        } else {
            return ResponseEntity.ok(evenementRepository.findByDateEvenementBetweenOrderByDateEvenementAsc(start, end));
        }
    }

    @PutMapping("/{eventId}")
    @Transactional
    public ResponseEntity<?> updateEvenement(@PathVariable Long eventId, @RequestBody Map<String, Object> payload) {
        Evenement event = evenementRepository.findById(eventId).orElse(null);
        if (event == null)
            return ResponseEntity.status(404).body(Map.of("error", "Event not found"));

        if (payload.containsKey("titre"))
            event.setTitre(payload.get("titre").toString());
        if (payload.containsKey("description"))
            event.setDescription(payload.get("description").toString());
        if (payload.containsKey("lieu"))
            event.setLieu(payload.get("lieu").toString());
        if (payload.containsKey("image"))
            event.setImage(payload.get("image").toString());

        if (payload.containsKey("dateEvenement") && payload.get("dateEvenement") != null) {
            try {
                String dStr = payload.get("dateEvenement").toString();
                if (dStr.matches("\\d+")) {
                    long epoch = Long.parseLong(dStr);
                    event.setDateEvenement(java.time.LocalDateTime.ofInstant(java.time.Instant.ofEpochMilli(epoch),
                            java.time.ZoneId.systemDefault()));
                } else {
                    event.setDateEvenement(java.time.LocalDateTime.parse(dStr.replace("Z", "")));
                }
            } catch (Exception e) {
            }
        }

        evenementRepository.save(event);
        return ResponseEntity.ok(event);
    }

    @DeleteMapping("/{eventId}")
    @Transactional
    public ResponseEntity<?> deleteEvenement(@PathVariable Long eventId) {
        if (!evenementRepository.existsById(eventId))
            return ResponseEntity.status(404).build();
        evenementRepository.deleteById(eventId);
        return ResponseEntity.ok().build();
    }
}
