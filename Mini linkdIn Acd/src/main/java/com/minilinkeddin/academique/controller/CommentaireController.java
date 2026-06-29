package com.minilinkeddin.academique.controller;

import com.minilinkeddin.academique.entity.Commentaire;
import com.minilinkeddin.academique.service.CommentaireService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/commentaires")
public class CommentaireController {
    @Autowired
    private CommentaireService service;

    @GetMapping
    public List<Commentaire> getAll() { return service.findAll(); }

    @GetMapping("/{id}")
    public ResponseEntity<Commentaire> getById(@PathVariable Long id) {
        Commentaire entity = service.findById(id);
        return entity != null ? ResponseEntity.ok(entity) : ResponseEntity.notFound().build();
    }

    @PostMapping
    public Commentaire create(@RequestBody Commentaire entity) { return service.save(entity); }

    @PutMapping("/{id}")
    public ResponseEntity<Commentaire> update(@PathVariable Long id, @RequestBody Commentaire entity) {
        Commentaire updated = service.update(id, entity);
        return updated != null ? ResponseEntity.ok(updated) : ResponseEntity.notFound().build();
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        service.delete(id);
        return ResponseEntity.ok().build();
    }
}