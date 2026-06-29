package com.minilinkeddin.academique.service;

import com.minilinkeddin.academique.entity.Projet;
import java.util.List;

public interface ProjetService {
    List<Projet> findAll();
    Projet findById(Long id);
    Projet save(Projet entity);
    Projet update(Long id, Projet entity);
    void delete(Long id);
}