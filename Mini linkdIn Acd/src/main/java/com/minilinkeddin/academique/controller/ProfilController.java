package com.minilinkeddin.academique.controller;

import com.minilinkeddin.academique.entity.Profil;
import com.minilinkeddin.academique.service.ProfilService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/profil")
public class ProfilController {
    @Autowired
    private ProfilService service;

    @GetMapping
    public List<Profil> getAll() { return service.findAll(); }

    @GetMapping("/{id}")
    public ResponseEntity<Profil> getById(@PathVariable Long id) {
        Profil entity = service.findById(id);
        return entity != null ? ResponseEntity.ok(entity) : ResponseEntity.notFound().build();
    }

    @PostMapping
    public Profil create(@RequestBody Profil entity) { return service.save(entity); }

    @PutMapping("/{id}")
    public ResponseEntity<Profil> update(@PathVariable Long id, @RequestBody Profil entity) {
        Profil updated = service.update(id, entity);
        return updated != null ? ResponseEntity.ok(updated) : ResponseEntity.notFound().build();
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        service.delete(id);
        return ResponseEntity.ok().build();
    }
}