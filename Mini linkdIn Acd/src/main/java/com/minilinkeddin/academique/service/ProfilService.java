package com.minilinkeddin.academique.service;

import com.minilinkeddin.academique.entity.Profil;
import java.util.List;

public interface ProfilService {
    List<Profil> findAll();
    Profil findById(Long id);
    Profil save(Profil entity);
    Profil update(Long id, Profil entity);
    void delete(Long id);
}