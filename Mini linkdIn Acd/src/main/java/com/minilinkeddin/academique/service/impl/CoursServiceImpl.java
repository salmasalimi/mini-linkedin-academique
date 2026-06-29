package com.minilinkeddin.academique.service.impl;

import com.minilinkeddin.academique.entity.Cours;
import com.minilinkeddin.academique.entity.Enseignant;
import com.minilinkeddin.academique.repository.CoursRepository;
import com.minilinkeddin.academique.repository.EnseignantRepository;
import com.minilinkeddin.academique.service.CoursService;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.nio.file.*;
import java.time.LocalDate;
import java.util.List;

@Service
public class CoursServiceImpl implements CoursService {

    @Autowired
    private CoursRepository repository;

    @Autowired
    private EnseignantRepository enseignantRepository;

    // =========================
    // FIND ALL
    // =========================

    @Override
    public List<Cours> findAll() {
        return repository.findAll();
    }

    // =========================
    // FIND BY ID
    // =========================

    @Override
    public Cours findById(Long id) {
        return repository.findById(id).orElse(null);
    }

    // =========================
    // SAVE
    // =========================

    @Override
    public Cours save(Cours entity) {
        return repository.save(entity);
    }

    // =========================
    // UPDATE SIMPLE
    // =========================

    @Override
    public Cours update(Long id, Cours entity) {

        if (repository.existsById(id)) {
            entity.setIdCours(id);
            return repository.save(entity);
        }

        return null;
    }

    // =========================
    // DELETE
    // =========================

    @Override
    public void delete(Long id) {
        repository.deleteById(id);
    }

    // =========================
    // FIND BY ENSEIGNANT
    // =========================

    @Override
    public List<Cours> findByEnseignant(Long idEnseignant) {

        return repository.findByEnseignantIdUtilisateur(idEnseignant);
    }

    // =========================
    // CREATE COURS
    // =========================

    @Override
    public Cours createCours(
            String titre,
            String description,
            String module,
            Long idEnseignant,
            MultipartFile file
    ) {

        try {

            Enseignant enseignant = enseignantRepository
                    .findById(idEnseignant)
                    .orElseThrow(() -> new RuntimeException("Enseignant introuvable"));

            // dossier uploads
            Path uploadPath = Paths.get("uploads");

            if (!Files.exists(uploadPath)) {
                Files.createDirectories(uploadPath);
            }

            // nom fichier
            String fileName = System.currentTimeMillis()
                    + "_"
                    + file.getOriginalFilename();

            // save file
            Files.copy(
                    file.getInputStream(),
                    uploadPath.resolve(fileName),
                    StandardCopyOption.REPLACE_EXISTING
            );

            // create cours
            Cours cours = new Cours();

            cours.setTitre(titre);
            cours.setDescription(description);
            cours.setModule(module);
            cours.setDatePublication(java.time.LocalDateTime.now());
            cours.setFichier(fileName);
            cours.setEnseignant(enseignant);

            return repository.save(cours);

        } catch (Exception e) {
            throw new RuntimeException(e);
        }
    }

    // =========================
    // UPDATE COURS
    // =========================

    @Override
    public Cours updateCours(
            Long id,
            String titre,
            String description,
            String module,
            Long idEnseignant,
            MultipartFile file
    ) {

        try {

            Cours cours = repository.findById(id)
                    .orElseThrow(() -> new RuntimeException("Cours introuvable"));

            Enseignant enseignant = enseignantRepository
                    .findById(idEnseignant)
                    .orElseThrow(() -> new RuntimeException("Enseignant introuvable"));

            cours.setTitre(titre);
            cours.setDescription(description);
            cours.setModule(module);
            cours.setEnseignant(enseignant);

            // nouveau fichier
            if (file != null && !file.isEmpty()) {

                Path uploadPath = Paths.get("uploads");

                if (!Files.exists(uploadPath)) {
                    Files.createDirectories(uploadPath);
                }

                String fileName = System.currentTimeMillis()
                        + "_"
                        + file.getOriginalFilename();

                Files.copy(
                        file.getInputStream(),
                        uploadPath.resolve(fileName),
                        StandardCopyOption.REPLACE_EXISTING
                );

                cours.setFichier(fileName);
            }

            return repository.save(cours);

        } catch (Exception e) {
            throw new RuntimeException(e);
        }
    }
}