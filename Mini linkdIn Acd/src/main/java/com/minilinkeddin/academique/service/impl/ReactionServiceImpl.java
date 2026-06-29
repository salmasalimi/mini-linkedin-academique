package com.minilinkeddin.academique.service.impl;
import com.minilinkeddin.academique.service.ReactionService;
import com.minilinkeddin.academique.entity.Annonce;
import com.minilinkeddin.academique.entity.Reaction;
import com.minilinkeddin.academique.entity.Utilisateur;
import com.minilinkeddin.academique.repository.AnnonceRepository;
import com.minilinkeddin.academique.repository.ReactionRepository;
import com.minilinkeddin.academique.repository.UtilisateurRepository;
import com.minilinkeddin.academique.service.ReactionService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.Optional;

@Service
public class ReactionServiceImpl implements ReactionService {

    @Autowired
    private ReactionRepository reactionRepo;

    @Autowired
    private AnnonceRepository annonceRepo;

    @Autowired
    private UtilisateurRepository userRepo;

    @Override
    public void toggleReaction(Long annonceId, Long userId, String type) {

        Optional<Reaction> existing =
                reactionRepo.findByAnnonceIdAnnonceAndUtilisateurIdUtilisateur(annonceId, userId);

        Annonce annonce = annonceRepo.findById(annonceId)
                .orElseThrow(() -> new RuntimeException("Annonce non trouvée"));

        if (existing.isPresent()) {
            Reaction r = existing.get();
            if (r.getType().equalsIgnoreCase(type)) {
                reactionRepo.delete(r);
                annonce.setNbReactions(Math.max(0, (annonce.getNbReactions() == null ? 0 : annonce.getNbReactions()) - 1));
                annonceRepo.save(annonce);
            } else {
                r.setType(type);
                reactionRepo.save(r);
            }
            return;
        }

        Reaction r = new Reaction();
        r.setType(type);
        r.setAnnonce(annonce);
        r.setUtilisateur(userRepo.findById(userId).orElseThrow());

        reactionRepo.save(r);
        
        annonce.setNbReactions((annonce.getNbReactions() == null ? 0 : annonce.getNbReactions()) + 1);
        annonceRepo.save(annonce);
    }

    @Override
    public Long countByAnnonce(Long annonceId) {
        return reactionRepo.countByAnnonceId(annonceId);
    }
}
