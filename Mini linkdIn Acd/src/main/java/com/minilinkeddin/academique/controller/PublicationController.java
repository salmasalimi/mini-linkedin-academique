package com.minilinkeddin.academique.controller;

import com.minilinkeddin.academique.entity.Publication;
import com.minilinkeddin.academique.service.PublicationService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/publications")
public class PublicationController {
    @Autowired
    private PublicationService service;

    @GetMapping
    public List<Publication> getAll() {
        return service.findByGroupeIsNull();
    }

    @GetMapping("/{id}")
    public ResponseEntity<Publication> getById(@PathVariable Long id) {
        Publication entity = service.findById(id);
        return entity != null ? ResponseEntity.ok(entity) : ResponseEntity.notFound().build();
    }

    @PostMapping
    public Publication create(@RequestBody Publication entity) {
        return service.save(entity);
    }

    @PutMapping("/{id}")
    public ResponseEntity<Publication> update(@PathVariable Long id, @RequestBody Publication entity) {
        Publication updated = service.update(id, entity);
        return updated != null ? ResponseEntity.ok(updated) : ResponseEntity.notFound().build();
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        service.delete(id);
        return ResponseEntity.ok().build();
    }

    @PostMapping("/{id}/like")
    public ResponseEntity<List<com.minilinkeddin.academique.entity.PublicationLike>> likePublication(
            @PathVariable Long id, 
            @RequestParam Long userId,
            @RequestParam(required = false) String type) {
        service.reagirPost(userId, id, type);
        return ResponseEntity.ok(service.getReactions(id));
    }

    @GetMapping("/{id}/reactions")
    public ResponseEntity<List<com.minilinkeddin.academique.entity.PublicationLike>> getReactions(@PathVariable Long id) {
        return ResponseEntity.ok(service.getReactions(id));
    }
}