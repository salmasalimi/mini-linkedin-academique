package com.minilinkeddin.academique.controller;

import com.minilinkeddin.academique.entity.Annonce;
import com.minilinkeddin.academique.service.AnnonceService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/annonces")
public class AnnonceController {
    @Autowired
    private AnnonceService service;

    @GetMapping
    public List<Annonce> getAll() { return service.findAll(); }

    @GetMapping("/{id}")
    public ResponseEntity<Annonce> getById(@PathVariable Long id) {
        Annonce entity = service.findById(id);
        return entity != null ? ResponseEntity.ok(entity) : ResponseEntity.notFound().build();
    }

    @PostMapping
    public Annonce create(@RequestBody Annonce entity) {

        System.out.println("🔥 CONTROLLER HIT");

        return service.save(entity);
    }
    @PutMapping("/{id}")
    public ResponseEntity<Annonce> update(@PathVariable Long id, @RequestBody Annonce entity) {
        Annonce updated = service.update(id, entity);
        return updated != null ? ResponseEntity.ok(updated) : ResponseEntity.notFound().build();
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        service.delete(id);
        return ResponseEntity.ok().build();
    }


}