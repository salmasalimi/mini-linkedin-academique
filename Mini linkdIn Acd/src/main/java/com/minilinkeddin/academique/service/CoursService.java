package com.minilinkeddin.academique.service;

import com.minilinkeddin.academique.entity.Cours;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

public interface CoursService {
    List<Cours> findAll();
    Cours findById(Long id);
    Cours save(Cours entity);
    Cours update(Long id, Cours entity);
    void delete(Long id);


    List<Cours> findByEnseignant(Long idEnseignant);

    Cours updateCours(
            Long id,
            String titre,
            String description,
            String module,
            Long idEnseignant,
            MultipartFile file
    );

    Cours createCours(
            String titre,
            String description,
            String module,
            Long idEnseignant,
            MultipartFile file
    );
}