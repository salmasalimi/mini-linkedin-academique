package com.minilinkeddin.academique.service;

import com.minilinkeddin.academique.entity.Candidature;
import java.util.List;

public interface CandidatureService {
    Candidature postuler(Long offreId, Long etudiantId, String message, String cvUrl);
    List<Candidature> findByEtudiant(Long etudiantId);
    List<Candidature> findByOffre(Long offreId);
    boolean aDejaPostule(Long offreId, Long etudiantId);
    Candidature changerStatut(Long id, String nouveauStatut);
    void supprimer(Long id);
}
