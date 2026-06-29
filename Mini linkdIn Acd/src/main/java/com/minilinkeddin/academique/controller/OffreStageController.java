package com.minilinkeddin.academique.controller;

import com.minilinkeddin.academique.entity.Administrateur;
import com.minilinkeddin.academique.entity.OffreStage;
import com.minilinkeddin.academique.service.OffreStageService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/offres-stage")
public class OffreStageController {
    @Autowired
    private OffreStageService service;

    @GetMapping
    public List<OffreStage> getAll() { return service.findAll(); }

    @GetMapping("/{id}")
    public ResponseEntity<OffreStage> getById(@PathVariable Long id) {
        OffreStage entity = service.findById(id);
        return entity != null ? ResponseEntity.ok(entity) : ResponseEntity.notFound().build();
    }

    @PostMapping
    public OffreStage create(@RequestBody OffreStage entity, @RequestParam(required = false) Long adminId) { 
        if (adminId != null) {
            Administrateur admin = new Administrateur();
            admin.setIdUtilisateur(adminId);
            entity.setAdministrateur(admin);
        }
        return service.save(entity); 
    }

    @PutMapping("/{id}")
    public ResponseEntity<OffreStage> update(@PathVariable Long id, @RequestBody OffreStage entity) {
        OffreStage updated = service.update(id, entity);
        return updated != null ? ResponseEntity.ok(updated) : ResponseEntity.notFound().build();
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        service.delete(id);
        return ResponseEntity.ok().build();
    }
}