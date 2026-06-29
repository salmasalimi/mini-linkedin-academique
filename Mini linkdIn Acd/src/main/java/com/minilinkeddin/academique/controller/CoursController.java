package com.minilinkeddin.academique.controller;

import com.minilinkeddin.academique.entity.Cours;
import com.minilinkeddin.academique.service.CoursService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

@RestController
@RequestMapping("/api/cours")

public class CoursController {

    @Autowired
    private CoursService service;

    // =========================
    // COURS D'UN ENSEIGNANT
    // =========================

    @GetMapping("/enseignant/{idEnseignant}")
    public ResponseEntity<List<Cours>> getCoursByEnseignant(
            @PathVariable Long idEnseignant) {

        return ResponseEntity.ok(
                service.findByEnseignant(idEnseignant)
        );
    }

    // =========================
    // TOUS LES COURS
    // =========================

    @GetMapping
    public List<Cours> getAll() {
        return service.findAll();
    }

    // =========================
    // COURS PAR ID
    // =========================

    @GetMapping("/{id}")
    public ResponseEntity<Cours> getById(@PathVariable Long id) {

        Cours entity = service.findById(id);

        return entity != null
                ? ResponseEntity.ok(entity)
                : ResponseEntity.notFound().build();
    }

    // =========================
    // AJOUTER COURS
    // =========================

    @PostMapping(consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<Cours> create(

            @RequestParam String titre,
            @RequestParam String description,
            @RequestParam String module,
            @RequestParam Long idEnseignant,
            @RequestParam("file") MultipartFile file

    ) {

        Cours cours = service.createCours(
                titre,
                description,
                module,
                idEnseignant,
                file
        );

        return ResponseEntity.ok(cours);
    }

    // =========================
    // MODIFIER COURS
    // =========================

    @PutMapping(value = "/{id}", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<Cours> update(

            @PathVariable Long id,

            @RequestParam String titre,
            @RequestParam String description,
            @RequestParam String module,
            @RequestParam Long idEnseignant,

            @RequestParam(value = "file", required = false)
            MultipartFile file

    ) {

        Cours cours = service.updateCours(
                id,
                titre,
                description,
                module,
                idEnseignant,
                file
        );

        return ResponseEntity.ok(cours);
    }

    // =========================
    // SUPPRIMER COURS
    // =========================

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {

        service.delete(id);

        return ResponseEntity.ok().build();
    }
}