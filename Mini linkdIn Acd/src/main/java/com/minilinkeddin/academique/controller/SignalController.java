package com.minilinkeddin.academique.controller;

import com.minilinkeddin.academique.entity.Signal;
import com.minilinkeddin.academique.service.SignalService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

import com.minilinkeddin.academique.entity.Publication;
import com.minilinkeddin.academique.repository.PublicationRepository;
import java.time.LocalDateTime;
import java.util.Map;

@RestController
@RequestMapping("/api/signaux")
public class SignalController {
    @Autowired
    private SignalService service;

    @Autowired
    private PublicationRepository publicationRepository;

    @PostMapping("/publication/{publicationId}")
    public ResponseEntity<?> signalerPublication(
            @PathVariable Long publicationId,
            @RequestBody Map<String, String> body) {

        String raison = body.getOrDefault("raison", "Contenu inapproprié");

        Publication publication = publicationRepository.findById(publicationId)
                .orElse(null);
        if (publication == null) {
            return ResponseEntity.notFound().build();
        }

        // Vérifier si un signal EN_ATTENTE existe déjà pour cette publication
        boolean dejaSignale = service.findAll().stream()
                .anyMatch(s -> s.getPublicationSignalee() != null
                        && s.getPublicationSignalee().getIdPublication().equals(publicationId)
                        && "EN_ATTENTE".equals(s.getStatut()));

        if (dejaSignale) {
            return ResponseEntity.status(409)
                    .body(Map.of("message", "Cette publication a déjà été signalée."));
        }

        Signal signal = new Signal();
        signal.setRaison(raison);
        signal.setStatut("EN_ATTENTE");
        signal.setDateSignal(LocalDateTime.now());
        signal.setPublicationSignalee(publication);

        Signal saved = service.save(signal);
        return ResponseEntity.ok(saved);
    }

    @GetMapping
    public List<Signal> getAll() { return service.findAll(); }

    @GetMapping("/{id}")
    public ResponseEntity<Signal> getById(@PathVariable Long id) {
        Signal entity = service.findById(id);
        return entity != null ? ResponseEntity.ok(entity) : ResponseEntity.notFound().build();
    }

    @PostMapping
    public Signal create(@RequestBody Signal entity) { return service.save(entity); }

    @PutMapping("/{id}")
    public ResponseEntity<Signal> update(@PathVariable Long id, @RequestBody Signal entity) {
        Signal updated = service.update(id, entity);
        return updated != null ? ResponseEntity.ok(updated) : ResponseEntity.notFound().build();
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        service.delete(id);
        return ResponseEntity.ok().build();
    }
}