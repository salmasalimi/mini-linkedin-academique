package com.minilinkeddin.academique.service;

import com.minilinkeddin.academique.entity.Annonce;
import java.util.List;

public interface AnnonceService {
    List<Annonce> findAll();
    Annonce findById(Long id);
    Annonce save(Annonce entity);
    Annonce update(Long id, Annonce entity);
    void delete(Long id);
}