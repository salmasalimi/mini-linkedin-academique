package com.minilinkeddin.academique.service.impl;

import com.minilinkeddin.academique.entity.Candidature;
import com.minilinkeddin.academique.entity.Etudiant;
import com.minilinkeddin.academique.entity.OffreStage;
import com.minilinkeddin.academique.entity.Notification;
import com.minilinkeddin.academique.repository.CandidatureRepository;
import com.minilinkeddin.academique.repository.EtudiantRepository;
import com.minilinkeddin.academique.repository.NotificationRepository;
import com.minilinkeddin.academique.repository.OffreStageRepository;
import com.minilinkeddin.academique.service.CandidatureService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;

@Service
public class CandidatureServiceImpl implements CandidatureService {

    @Autowired
    private CandidatureRepository repository;

    @Autowired
    private OffreStageRepository offreRepository;

    @Autowired
    private EtudiantRepository etudiantRepository;

    @Autowired
    private NotificationRepository notificationRepository;

    @Override
    public Candidature postuler(Long offreId, Long etudiantId, String message, String cvUrl) {
        if (aDejaPostule(offreId, etudiantId)) {
            throw new RuntimeException("Vous avez déjà postulé à cette offre.");
        }

        OffreStage offre = offreRepository.findById(offreId)
                .orElseThrow(() -> new RuntimeException("Offre non trouvée"));
        Etudiant etudiant = etudiantRepository.findById(etudiantId)
                .orElseThrow(() -> new RuntimeException("Étudiant non trouvé"));

        Candidature candidature = new Candidature();
        candidature.setOffre(offre);
        candidature.setEtudiant(etudiant);
        candidature.setMessageMotivation(message);
        candidature.setCvUrl(cvUrl);
        candidature.setDateCandidature(LocalDateTime.now());
        candidature.setStatut("EN_ATTENTE");

        return repository.save(candidature);
    }

    @Override
    public List<Candidature> findByEtudiant(Long etudiantId) {
        return repository.findByEtudiant_IdUtilisateur(etudiantId);
    }

    @Override
    public List<Candidature> findByOffre(Long offreId) {
        return repository.findByOffre_IdOffre(offreId);
    }

    @Override
    public boolean aDejaPostule(Long offreId, Long etudiantId) {
        return repository.existsByOffre_IdOffreAndEtudiant_IdUtilisateur(offreId, etudiantId);
    }

    @Override
    public Candidature changerStatut(Long id, String nouveauStatut) {
        Candidature candidature = repository.findById(id)
                .orElseThrow(() -> new RuntimeException("Candidature non trouvée"));
        candidature.setStatut(nouveauStatut);
        Candidature saved = repository.save(candidature);

        // Créer une notification pour l'étudiant
        try {
            Notification notif = new Notification();
            String message = String.format("Votre candidature pour l'offre '%s' a été %s", 
                candidature.getOffre().getTitre(), 
                nouveauStatut.toLowerCase().replace('_', ' '));
            
            notif.setContenu(message);
            notif.setType("CANDIDATURE");
            notif.setDateCreation(LocalDateTime.now());
            notif.setDestinataire(candidature.getEtudiant());
            notif.setReferenceId(candidature.getIdCandidature());
            notificationRepository.save(notif);
        } catch (Exception e) {
            // Log error but don't fail the status change
            System.err.println("Erreur creation notification: " + e.getMessage());
        }

        return saved;
    }

    @Override
    public void supprimer(Long id) {
        repository.deleteById(id);
    }
}
