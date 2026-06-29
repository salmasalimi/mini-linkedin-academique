package com.minilinkeddin.academique.service.impl;

import com.minilinkeddin.academique.dto.AuthRequest;
import com.minilinkeddin.academique.dto.AuthResponse;
import com.minilinkeddin.academique.dto.RegisterRequest;
import com.minilinkeddin.academique.entity.Enseignant;
import com.minilinkeddin.academique.entity.Etudiant;
import com.minilinkeddin.academique.entity.Profil;
import com.minilinkeddin.academique.entity.Utilisateur;
import com.minilinkeddin.academique.repository.UtilisateurRepository;
import com.minilinkeddin.academique.service.AuthService;
import com.minilinkeddin.academique.security.JwtTokenProvider;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.time.LocalDate;

@Service
public class AuthServiceImpl implements AuthService {

    @Autowired
    private UtilisateurRepository utilisateurRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Autowired
    private AuthenticationManager authenticationManager;

    @Autowired
    private JwtTokenProvider jwtTokenProvider;

    @Override
    public AuthResponse login(AuthRequest request) {
        System.out.println("Tentative de login pour : " + request.getEmail());

        Utilisateur utilisateur = utilisateurRepository.findByEmail(request.getEmail())
                .orElseThrow(() -> new RuntimeException("Utilisateur non trouvé avec cet email"));

        if (!passwordEncoder.matches(request.getMotDePasse(), utilisateur.getMotDePasse())) {
            throw new RuntimeException("Mot de passe incorrect");
        }

        if (!utilisateur.getActif()) {
            if (utilisateur instanceof Enseignant) {
                throw new RuntimeException(
                        "Votre compte enseignant est en attente d'approbation par un administrateur.");
            } else {
                throw new RuntimeException("Ce compte est désactivé.");
            }
        }

        Authentication authentication = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(request.getEmail(), request.getMotDePasse()));

        SecurityContextHolder.getContext().setAuthentication(authentication);

        String token = jwtTokenProvider.generateToken(authentication);

        // On détermine le rôle en fonction du type d'objet instancié (Héritage)
        String roleStr = "ROLE_USER";
        if (utilisateur instanceof Enseignant) {
            roleStr = "ROLE_ENSEIGNANT";
        } else if (utilisateur instanceof Etudiant) {
            roleStr = "ROLE_ETUDIANT";
        } else if (utilisateur instanceof com.minilinkeddin.academique.entity.Administrateur) {
            roleStr = "ROLE_ADMIN";
        }

        return new AuthResponse(
                token,
                "Bearer",
                utilisateur.getIdUtilisateur(),
                utilisateur.getNom(),
                utilisateur.getPrenom(),
                roleStr);
    }

    @Override
    public String register(RegisterRequest request) {
        if (utilisateurRepository.existsByEmail(request.getEmail())) {
            throw new RuntimeException("Cet email est déjà utilisé.");
        }

        Profil basiqueProfil = new Profil();
        basiqueProfil.setVisibilite("PUBLIC");
        basiqueProfil.setDateMAJ(LocalDate.now());

        if ("ENSEIGNANT".equalsIgnoreCase(request.getRole())) {
            Enseignant enseignant = new Enseignant();
            enseignant.setNom(request.getNom());
            enseignant.setPrenom(request.getPrenom());
            enseignant.setEmail(request.getEmail());
            enseignant.setMotDePasse(passwordEncoder.encode(request.getMotDePasse()));
            enseignant.setDateCreation(LocalDate.now());
            enseignant.setGenre(request.getGenre());
            enseignant.setDepartement(request.getDepartement());
            enseignant.setSpecialite(request.getSpecialite());
            enseignant.setLaboratoire(request.getLaboratoire());
            enseignant.setProfil(basiqueProfil);
            basiqueProfil.setUtilisateur(enseignant);

            String codeSecretAttendu = "PROF-2024";
            if (request.getCodeValidation() != null && request.getCodeValidation().equals(codeSecretAttendu)) {
                enseignant.setActif(true);
                utilisateurRepository.save(enseignant);
                return "Inscription réussie ! Votre code a été validé et votre compte Enseignant est actif.";
            } else {
                enseignant.setActif(false);
                utilisateurRepository.save(enseignant);
                return "Inscription réussie ! Votre compte Enseignant est en attente d'approbation par un administrateur.";
            }

        } else {
            Etudiant etudiant = new Etudiant();
            etudiant.setNom(request.getNom());
            etudiant.setPrenom(request.getPrenom());
            etudiant.setEmail(request.getEmail());
            etudiant.setMotDePasse(passwordEncoder.encode(request.getMotDePasse()));
            etudiant.setDateCreation(LocalDate.now());
            etudiant.setGenre(request.getGenre());
            etudiant.setFiliere(request.getFiliere());
            etudiant.setDepartement(request.getDepartement());
            etudiant.setSpecialite(request.getSpecialite());
            etudiant.setDiplome(request.getDipolme()); // Correction : diplome (et non dipolme)
            etudiant.setProfil(basiqueProfil);
            basiqueProfil.setUtilisateur(etudiant);

            utilisateurRepository.save(etudiant);
            return "Etudiant enregistré avec succès.";
        }
    }
}