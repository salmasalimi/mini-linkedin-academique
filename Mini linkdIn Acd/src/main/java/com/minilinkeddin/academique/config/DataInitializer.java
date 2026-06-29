package com.minilinkeddin.academique.config;

import com.minilinkeddin.academique.entity.Administrateur;
import com.minilinkeddin.academique.repository.UtilisateurRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.time.LocalDate;

@Configuration
public class DataInitializer {

    @Bean
    public CommandLineRunner initAdmin(UtilisateurRepository utilisateurRepository, PasswordEncoder passwordEncoder) {
        return args -> {
            if (utilisateurRepository.findByEmail("admin@minilinkedin.com").isEmpty()) {
                Administrateur admin = new Administrateur();
                admin.setNom("Admin");
                admin.setPrenom("Super");
                admin.setEmail("admin@minilinkedin.com");
                admin.setMotDePasse(passwordEncoder.encode("admin123"));
                admin.setActif(true);
                admin.setDateCreation(LocalDate.now());
                admin.setNiveauAcces("SUPER_ADMIN");
                
                utilisateurRepository.save(admin);
                System.out.println("=========================================");
                System.out.println("Compte Administrateur créé avec succès !");
                System.out.println("Email : admin@minilinkedin.com");
                System.out.println("Mot de passe : admin123");
                System.out.println("=========================================");
            } else {
                System.out.println("Le compte admin existe déjà.");
            }
        };
    }
}
