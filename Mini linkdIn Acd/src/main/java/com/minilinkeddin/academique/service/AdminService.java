package com.minilinkeddin.academique.service;

import com.minilinkeddin.academique.dto.AdminUserDTO;
import com.minilinkeddin.academique.dto.ReactionAdminDTO;
import com.minilinkeddin.academique.dto.StatsDTO;
import com.minilinkeddin.academique.entity.Commentaire;
import com.minilinkeddin.academique.entity.Publication;
import com.minilinkeddin.academique.entity.Projet;
import com.minilinkeddin.academique.entity.Signal;
import com.minilinkeddin.academique.entity.Groupe;

import java.util.List;

public interface AdminService {

    // GESTION UTILISATEURS
    List<AdminUserDTO> listerUtilisateurs();
    AdminUserDTO afficherUtilisateur(Long idUtilisateur);
    void activerCompte(Long idUtilisateur);
    void desactiverCompte(Long idUtilisateur);
    void supprimerCompte(Long idUtilisateur);
    void changerRole(Long idUtilisateur, String nouveauRole);
    void modifierUtilisateur(Long idUtilisateur, com.minilinkeddin.academique.dto.RegisterRequest request);

    // MODERATION CONTENU
    List<Publication> listerPosts();
    void supprimerPost(Long idPost);
    List<Commentaire> listerCommentaires();
    void supprimerCommentaire(Long idCommentaire);
    List<Projet> listerProjets();
    void supprimerProjet(Long idProjet);

    // MODERATION (Signaux)
    List<Signal> listerSignaux();
    void traiterSignal(Long idSignal, String action);
    Signal trouverSignal(Long id);

    // GROUPES & REACTIONS
    List<Groupe> listerGroupes();
    void supprimerGroupe(Long idGroupe);
    List<ReactionAdminDTO> listerReactions();
    Long countReactions();
    void supprimerReaction(Long idReaction);

    // STATS
    StatsDTO afficherStats();
}
