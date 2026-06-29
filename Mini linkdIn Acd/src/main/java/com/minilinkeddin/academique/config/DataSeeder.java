package com.minilinkeddin.academique.config;

import com.minilinkeddin.academique.entity.*;
import com.minilinkeddin.academique.repository.*;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Configuration
public class DataSeeder {

        @Bean
        CommandLineRunner testSearchGlobalQueries(UtilisateurRepository utilisateurRepository) {
                return args -> {
                        try {
                                System.out.println("=============== TEST JPA QUERIES ===============");
                                List<Utilisateur> result = utilisateurRepository.searchGlobal("salma");
                                System.out.println("TEST MYSQL SALMA -> Users matched: " + result.size());
                                System.out.println("===============================================");
                        } catch (Exception e) {
                                System.out.println("TEST MYSQL SALMA CRASH: " + e.getMessage());
                                e.printStackTrace();
                        }
                };
        }

        @Bean
        CommandLineRunner seedDemoData(
                        UtilisateurRepository utilisateurRepository,
                        CompetenceRepository competenceRepository,
                        FormationRepository formationRepository,
                        PublicationRepository publicationRepository,
                        ProjetRepository projetRepository,
                        CertificationRepository certificationRepository,
                        PasswordEncoder passwordEncoder) {
                return args -> {
                        final String email = "lucas.martin@universite-paris-saclay.fr";
                        Etudiant lucas;
                        var existing = utilisateurRepository.findByEmail(email);
                        if (existing.isPresent() && existing.get() instanceof Etudiant e) {
                                lucas = e;
                        } else if (existing.isPresent()) {
                                // Email exists but not student -> do not override
                                return;
                        } else {
                                lucas = new Etudiant();
                                lucas.setNom("Martin");
                                lucas.setPrenom("Lucas");
                                lucas.setEmail(email);
                                lucas.setMotDePasse(passwordEncoder.encode("lucas1234"));
                                lucas.setDateCreation(LocalDate.now());
                                lucas.setActif(true);
                                lucas.setGenre("M");

                                lucas.setFiliere("Informatique");
                                lucas.setUniversite("Université Paris-Saclay");
                                lucas.setNiveauEtude("Master 2");
                                lucas.setVille("Paris, France");
                                lucas.setDepartement("Informatique");
                                lucas.setSpecialite("Développement logiciel");
                                lucas.setDiplome("Master");
                                lucas.setPhotoProfil(
                                                "https://images.unsplash.com/photo-1520975958221-928f1f52f771?w=400&q=80&auto=format&fit=crop");

                                Profil profil = new Profil();
                                profil.setUtilisateur(lucas);
                                profil.setVisibilite("PUBLIC");
                                profil.setDateMAJ(LocalDate.now());
                                profil.setBiographie(
                                                "Étudiant en Master 2 Informatique à l’Université Paris-Saclay, je suis spécialisé dans le développement logiciel, l’IA et la gestion de données.\n\n"
                                                                +
                                                                "Curieux, rigoureux et autonome, j’aime relever des défis techniques et travailler en équipe.\n\n"
                                                                +
                                                                "Je suis actuellement à la recherche d’une alternance ou d’un stage de fin d’études à partir de septembre 2024.");
                                lucas.setProfil(profil);

                                lucas = (Etudiant) utilisateurRepository.save(lucas);
                        }

                        if (competenceRepository.findByEtudiant_IdUtilisateur(lucas.getIdUtilisateur()).isEmpty()) {
                                List<Competence> competences = new ArrayList<>();
                                competences.add(new Competence(null, "Python", "AVANCE", lucas, null));
                                competences.add(new Competence(null, "Java", "AVANCE", lucas, null));
                                competences.add(new Competence(null, "JavaScript", "INTERMEDIAIRE", lucas, null));
                                competences.add(new Competence(null, "SQL", "AVANCE", lucas, null));
                                competences.add(new Competence(null, "Machine Learning", "INTERMEDIAIRE", lucas, null));
                                competences.add(new Competence(null, "Git", "AVANCE", lucas, null));
                                competenceRepository.saveAll(competences);
                        }

                        if (formationRepository.findByEtudiant_IdUtilisateur(lucas.getIdUtilisateur()).isEmpty()) {
                                List<Formation> formations = new ArrayList<>();
                                formations.add(
                                                new Formation(null, "Master 2 Informatique", null,
                                                                "Université Paris-Saclay", 2024, lucas));
                                formations.add(
                                                new Formation(null, "Master 1 Informatique", null,
                                                                "Université Paris-Saclay", 2023, lucas));
                                formations
                                                .add(new Formation(null, "Licence Informatique", null,
                                                                "Université Paris-Saclay", 2022, lucas));
                                formationRepository.saveAll(formations);
                        }

                        if (projetRepository.findByEtudiants_IdUtilisateur(lucas.getIdUtilisateur()).isEmpty()) {
                                Projet p1 = new Projet();
                                p1.setTitre("Application de Gestion de Projet avec IA");
                                p1.setDescription(
                                                "Solution intelligente de gestion de projet intégrant l'IA pour l'analyse prédictive, l'allocation des ressources et l'automatisation des rapports.");
                                p1.setTechnologies("React, Spring Boot, Python, TensorFlow, MySQL");
                                p1.setVisibilite("PUBLIC");
                                p1.setStatut("EN_COURS");
                                p1.setCategorie("IA");
                                p1.setDateCreation(LocalDate.now().minusMonths(2));
                                p1.setMediaUrl("https://images.unsplash.com/photo-1677442136019-21780ecad995?auto=format&fit=crop&q=80&w=1000");
                                p1.setCapturesUrls(String.join("||",
                                                "https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&q=80&w=1000",
                                                "https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&q=80&w=1000",
                                                "https://images.unsplash.com/photo-1531403009284-440f080d1e12?auto=format&fit=crop&q=80&w=1000",
                                                "https://images.unsplash.com/photo-1551434678-e076c223a692?auto=format&fit=crop&q=80&w=1000"));
                                p1.setMemberRoles("1:Chef de projet");
                                p1.setEtudiants(List.of(lucas));

                                Projet p2 = new Projet();
                                p2.setTitre("Classification d’images avec Deep Learning");
                                p2.setDescription(
                                                "Modèle CNN pour la classification d’images avec TensorFlow/Keras + pipeline d’entraînement.");
                                p2.setTechnologies("Python, TensorFlow, Keras");
                                p2.setVisibilite("PUBLIC");
                                p2.setDateCreation(LocalDate.now().minusMonths(5));
                                p2.setEtudiants(List.of(lucas));

                                projetRepository.saveAll(List.of(p1, p2));
                        }

                        if (publicationRepository.findByEtudiant_IdUtilisateur(lucas.getIdUtilisateur()).isEmpty()) {
                                Publication pub1 = new Publication();
                                pub1.setEtudiant(lucas);
                                pub1.setType("PROJET");
                                pub1.setNbLikes(45);
                                pub1.setDatePublication(LocalDateTime.now().minusHours(2));
                                pub1.setContenu(
                                                "Présentation de mon projet PFE :\n" +
                                                                "Je suis ravi de partager ce nouveau projet de fin d’études : une plateforme web de gestion des stages et projets académiques.\n\n"
                                                                +
                                                                "Technos : React, Spring Boot, MySQL, JWT.");

                                Publication pub2 = new Publication();
                                pub2.setEtudiant(lucas);
                                pub2.setType("STAGE");
                                pub2.setNbLikes(38);
                                pub2.setDatePublication(LocalDateTime.now().minusHours(4));
                                pub2.setContenu(
                                                "À la recherche d’un stage !\n" +
                                                                "Étudiant en informatique, spécialisé en développement web et IA.\n"
                                                                +
                                                                "Disponible à partir de Juillet 2024.\n\n" +
                                                                "Compétences : React, Node.js, Python, MongoDB, Git, Docker.");

                                Publication pub3 = new Publication();
                                pub3.setEtudiant(lucas);
                                pub3.setType("CERTIFICATION");
                                pub3.setNbLikes(67);
                                pub3.setDatePublication(LocalDateTime.now().minusDays(1));
                                pub3.setContenu(
                                                "Certification obtenue !\n" +
                                                                "J’ai obtenu une certification en Data Analysis avec Python. Une belle étape dans mon parcours.");

                                publicationRepository.saveAll(List.of(pub1, pub2, pub3));
                        }

                        Etudiant alex;
                        var alexExisting = utilisateurRepository.findByEmail("alexandre.martin@academie-connect.tn");
                        if (alexExisting.isPresent() && alexExisting.get() instanceof Etudiant e) {
                                alex = e;
                        } else {
                                alex = new Etudiant();
                                alex.setNom("Martin");
                                alex.setPrenom("Alexandre");
                                alex.setEmail("alexandre.martin@academie-connect.tn");
                                alex.setMotDePasse(passwordEncoder.encode("demo1234"));
                                alex.setDateCreation(LocalDate.now());
                                alex.setActif(true);
                                alex.setGenre("M");
                                alex.setFiliere("Génie logiciel");
                                alex.setUniversite("Université de Tunis");
                                alex.setNiveauEtude("Master 2");
                                alex.setVille("Tunis, Tunisie");
                                alex.setPhotoProfil(
                                                "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=200&q=80&auto=format&fit=crop");

                                Profil p = new Profil();
                                p.setUtilisateur(alex);
                                p.setVisibilite("PUBLIC");
                                p.setDateMAJ(LocalDate.now());
                                p.setBiographie("Passionné par le génie logiciel et la cybersécurité. Étudiant en Master 2 à l'Université de Tunis. Je cherche à approfondir mes connaissances en architecture microservices et cloud computing.");
                                alex.setProfil(p);
                                alex = utilisateurRepository.save(alex);
                        }

                        if (competenceRepository.findByEtudiant_IdUtilisateur(alex.getIdUtilisateur()).isEmpty()) {
                                List<Competence> comps = new ArrayList<>();
                                comps.add(new Competence(null, "Java", "EXPERT", alex, null));
                                comps.add(new Competence(null, "Spring Boot", "EXPERT", alex, null));
                                comps.add(new Competence(null, "Docker", "AVANCE", alex, null));
                                comps.add(new Competence(null, "Kubernetes", "INTERMEDIAIRE", alex, null));
                                comps.add(new Competence(null, "Cyber Sécurité", "AVANCE", alex, null));
                                comps.add(new Competence(null, "AWS", "INTERMEDIAIRE", alex, null));
                                competenceRepository.saveAll(comps);
                        }

                        if (formationRepository.findByEtudiant_IdUtilisateur(alex.getIdUtilisateur()).isEmpty()) {
                                List<Formation> forms = new ArrayList<>();
                                forms.add(new Formation(null, "Master 2 Génie Logiciel", null, "Université de Tunis",
                                                2024, alex));
                                forms.add(new Formation(null, "Master 1 Génie Logiciel", null, "Université de Tunis",
                                                2023, alex));
                                forms.add(new Formation(null, "Licence en Informatique de Gestion", null,
                                                "Institut Supérieur de Gestion", 2022, alex));
                                formationRepository.saveAll(forms);
                        }

                        if (certificationRepository.findByEtudiant_IdUtilisateur(alex.getIdUtilisateur()).isEmpty()) {
                                List<Certification> certs = new ArrayList<>();
                                certs.add(new Certification(null, "AWS Certified Developer Associate",
                                                "Amazon Web Services", 2023, "https://aws.amazon.com/verification",
                                                alex));
                                certs.add(new Certification(null, "CompTIA Security+", "CompTIA", 2022, null, alex));
                                certificationRepository.saveAll(certs);
                        }

                        if (projetRepository.findByEtudiants_IdUtilisateur(alex.getIdUtilisateur()).isEmpty()) {
                                Projet p1 = new Projet();
                                p1.setTitre("Plateforme Microservices E-commerce");
                                p1.setDescription(
                                                "Architecture résiliente utilisant Spring Cloud et Docker pour une boutique en ligne hautement disponible.");
                                p1.setTechnologies("Spring Boot, Spring Cloud, Docker, Kafka");
                                p1.setVisibilite("PUBLIC");
                                p1.setStatut("TERMINE");
                                p1.setCategorie("WEB");
                                p1.setDateCreation(LocalDate.now().minusMonths(6));
                                p1.setEtudiants(List.of(alex));

                                Projet p2 = new Projet();
                                p2.setTitre("Analyseur de Vulnérabilités Réseau");
                                p2.setDescription(
                                                "Outil Python pour scanner les réseaux locaux et identifier les failles de sécurité courantes.");
                                p2.setTechnologies("Python, Scapy, Nmap");
                                p2.setVisibilite("PUBLIC");
                                p2.setStatut("EN_COURS");
                                p2.setCategorie("SECURITE");
                                p2.setDateCreation(LocalDate.now().minusMonths(3));
                                p2.setEtudiants(List.of(alex));

                                projetRepository.saveAll(List.of(p1, p2));
                        }

                        Etudiant sarah;
                        var sarahExisting = utilisateurRepository.findByEmail("sarah.chen@academie-connect.tn");
                        if (sarahExisting.isPresent() && sarahExisting.get() instanceof Etudiant e) {
                                sarah = e;
                        } else {
                                sarah = new Etudiant();
                                sarah.setNom("Chen");
                                sarah.setPrenom("Sarah");
                                sarah.setEmail("sarah.chen@academie-connect.tn");
                                sarah.setMotDePasse(passwordEncoder.encode("demo1234"));
                                sarah.setDateCreation(LocalDate.now());
                                sarah.setActif(true);
                                sarah.setGenre("F");
                                sarah.setFiliere("Design / Informatique");
                                sarah.setUniversite("Université Paris-Saclay");
                                sarah.setNiveauEtude("Master 1");
                                sarah.setVille("Paris, France");
                                sarah.setPhotoProfil(
                                                "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=200&q=80&auto=format&fit=crop");

                                Profil p = new Profil();
                                p.setUtilisateur(sarah);
                                p.setVisibilite("PUBLIC");
                                p.setDateMAJ(LocalDate.now());
                                p.setBiographie("Designer passionnée, je m'intéresse à la création d'interfaces modernes, intuitives et centrées sur l'expérience utilisateur. Créative, attentive aux détails et à l'écoute, j'aime transformer des idées en designs visuels clairs et impactants.");
                                sarah.setProfil(p);
                                sarah = utilisateurRepository.save(sarah);
                        }

                        if (competenceRepository.findByEtudiant_IdUtilisateur(sarah.getIdUtilisateur()).isEmpty()) {
                                List<Competence> comps = new ArrayList<>();
                                comps.add(new Competence(null, "UI/UX Design", "EXPERT", sarah, null));
                                comps.add(new Competence(null, "Figma", "EXPERT", sarah, null));
                                comps.add(new Competence(null, "Adobe XD", "AVANCE", sarah, null));
                                comps.add(new Competence(null, "HTML/CSS", "AVANCE", sarah, null));
                                comps.add(new Competence(null, "React.js", "INTERMEDIAIRE", sarah, null));
                                comps.add(new Competence(null, "Design Thinking", "EXPERT", sarah, null));
                                competenceRepository.saveAll(comps);
                        }

                        if (formationRepository.findByEtudiant_IdUtilisateur(sarah.getIdUtilisateur()).isEmpty()) {
                                List<Formation> forms = new ArrayList<>();
                                forms.add(new Formation(null, "Master 1 Design & Informatique", null,
                                                "Université Paris-Saclay", 2024, sarah));
                                forms.add(new Formation(null, "Licence en Design Numérique", null,
                                                "Sorbonne Université", 2023, sarah));
                                formationRepository.saveAll(forms);
                        }

                        if (certificationRepository.findByEtudiant_IdUtilisateur(sarah.getIdUtilisateur()).isEmpty()) {
                                List<Certification> certs = new ArrayList<>();
                                certs.add(new Certification(null, "Google UX Design Professional Certificate", "Google",
                                                2023, null, sarah));
                                certs.add(new Certification(null, "Interaction Design Specialization",
                                                "Interaction Design Foundation", 2022, null, sarah));
                                certificationRepository.saveAll(certs);
                        }

                        if (projetRepository.findByEtudiants_IdUtilisateur(sarah.getIdUtilisateur()).isEmpty()) {
                                Projet p1 = new Projet();
                                p1.setTitre("Redesign de l'application Eco-Track");
                                p1.setDescription(
                                                "Refonte complète de l'interface utilisateur pour améliorer l'engagement et l'accessibilité d'une application de suivi carbonne.");
                                p1.setTechnologies("Figma, React, CSS Modules");
                                p1.setVisibilite("PUBLIC");
                                p1.setStatut("TERMINE");
                                p1.setCategorie("DESIGN");
                                p1.setDateCreation(LocalDate.now().minusMonths(4));
                                p1.setEtudiants(List.of(sarah));

                                Projet p2 = new Projet();
                                p2.setTitre("Système de Design Academia");
                                p2.setDescription(
                                                "Création d'une bibliothèque de composants React réutilisables et documentés pour des applications académiques.");
                                p2.setTechnologies("React, Storybook, Figma");
                                p2.setVisibilite("PUBLIC");
                                p2.setStatut("EN_COURS");
                                p2.setCategorie("WEB");
                                p2.setDateCreation(LocalDate.now().minusMonths(1));
                                p2.setEtudiants(List.of(sarah));

                                projetRepository.saveAll(List.of(p1, p2));
                        }

                        Etudiant salma;
                        var salmaExisting = utilisateurRepository.findByEmail("salmamotya66@gmail.com");
                        if (salmaExisting.isPresent() && salmaExisting.get() instanceof Etudiant e) {
                                salma = e;
                        } else {
                                salma = new Etudiant();
                                salma.setNom("MOTYA");
                                salma.setPrenom("Salma");
                                salma.setEmail("salmamotya66@gmail.com");
                                salma.setMotDePasse(passwordEncoder.encode("demo1234"));
                                salma.setDateCreation(LocalDate.now());
                                salma.setActif(true);
                                salma.setGenre("F");
                                salma.setFiliere("Informatique");
                                salma.setUniversite("Université Paris-Saclay");
                                salma.setNiveauEtude("Master 2");
                                salma.setVille("Paris, France");
                                salma.setPhotoProfil(
                                                "https://images.unsplash.com/photo-1573497019940-1c28c88b4f3e?w=200&q=80&auto=format&fit=crop");

                                Profil p = new Profil();
                                p.setUtilisateur(salma);
                                p.setVisibilite("PUBLIC");
                                p.setDateMAJ(LocalDate.now());
                                p.setBiographie("Développeuse passionnée par la création d'applications web modernes et intuitives. J'aime transformer des idées en solutions digitales concrètes et fonctionnelles. Curieuse et motivée, je cherche constamment à améliorer mes compétences en développement et à relever de nouveaux défis techniques au sein d'une équipe dynamique.");
                                salma.setProfil(p);
                                salma = utilisateurRepository.save(salma);
                        }

                        if (competenceRepository.findByEtudiant_IdUtilisateur(salma.getIdUtilisateur()).isEmpty()) {
                                List<Competence> comps = new ArrayList<>();
                                comps.add(new Competence(null, "React.js", "EXPERT", salma, null));
                                comps.add(new Competence(null, "Node.js", "AVANCE", salma, null));
                                comps.add(new Competence(null, "TypeScript", "AVANCE", salma, null));
                                comps.add(new Competence(null, "MongoDB", "INTERMEDIAIRE", salma, null));
                                comps.add(new Competence(null, "Next.js", "AVANCE", salma, null));
                                comps.add(new Competence(null, "Tailwind CSS", "EXPERT", salma, null));
                                competenceRepository.saveAll(comps);
                        }

                        if (formationRepository.findByEtudiant_IdUtilisateur(salma.getIdUtilisateur()).isEmpty()) {
                                List<Formation> forms = new ArrayList<>();
                                forms.add(new Formation(null, "Master 2 Informatique", null, "Université Paris-Saclay",
                                                2024, salma));
                                forms.add(new Formation(null, "Licence en Informatique", null,
                                                "Université Paris-Saclay", 2022, salma));
                                formationRepository.saveAll(forms);
                        }

                        if (certificationRepository.findByEtudiant_IdUtilisateur(salma.getIdUtilisateur()).isEmpty()) {
                                List<Certification> certs = new ArrayList<>();
                                certs.add(new Certification(null, "Full Stack Web Development Professional Certificate",
                                                "Meta", 2023, null, salma));
                                certs.add(new Certification(null, "MongoDB Associate Developer", "MongoDB", 2022, null,
                                                salma));
                                certificationRepository.saveAll(certs);
                        }

                        if (projetRepository.findByEtudiants_IdUtilisateur(salma.getIdUtilisateur()).isEmpty()) {
                                Projet p1 = new Projet();
                                p1.setTitre("Plateforme de Mentorat Académique");
                                p1.setDescription(
                                                "Application web permettant aux étudiants de trouver des mentors selon leurs compétences et besoins.");
                                p1.setTechnologies("Next.js, Node.js, MongoDB, Socket.io");
                                p1.setVisibilite("PUBLIC");
                                p1.setStatut("TERMINE");
                                p1.setCategorie("WEB");
                                p1.setDateCreation(LocalDate.now().minusMonths(5));
                                p1.setEtudiants(List.of(salma));

                                Projet p2 = new Projet();
                                p2.setTitre("Dashboard Analytics Temps Réel");
                                p2.setDescription(
                                                "Visualisation de données boursières en temps réel avec intégration de graphiques dynamiques.");
                                p2.setTechnologies("React, Chart.js, WebSockets, Firebase");
                                p2.setVisibilite("PUBLIC");
                                p2.setStatut("EN_COURS");
                                p2.setCategorie("DATA");
                                p2.setDateCreation(LocalDate.now().minusMonths(2));
                                p2.setEtudiants(List.of(salma));

                                projetRepository.saveAll(List.of(p1, p2));
                        }
                        seedStudentIfMissing(
                                        utilisateurRepository,
                                        passwordEncoder,
                                        "thomas.bernard@academie-connect.tn",
                                        "Thomas",
                                        "Bernard",
                                        "Intelligence Artificielle",
                                        "INSAT",
                                        "Master 2",
                                        "Ariana, Tunisie",
                                        "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&q=80&auto=format&fit=crop",
                                        "M");
                        seedStudentIfMissing(
                                        utilisateurRepository,
                                        passwordEncoder,
                                        "emma.dubois@academie-connect.tn",
                                        "Emma",
                                        "Dubois",
                                        "UX / Design",
                                        "ENIS",
                                        "Licence 3",
                                        "Sousse, Tunisie",
                                        "https://images.unsplash.com/photo-1487412720507-e7ab37603c6f?w=200&q=80&auto=format&fit=crop",
                                        "F");
                };

        }

        private void seedStudentIfMissing(
                        UtilisateurRepository utilisateurRepository,
                        PasswordEncoder passwordEncoder,
                        String email,
                        String prenom,
                        String nom,
                        String filiere,
                        String universite,
                        String niveauEtude,
                        String ville,
                        String photoUrl,
                        String genre) {
                if (utilisateurRepository.existsByEmail(email))
                        return;

                Etudiant e = new Etudiant();
                e.setPrenom(prenom);
                e.setNom(nom);
                e.setEmail(email);
                e.setMotDePasse(passwordEncoder.encode("demo1234"));
                e.setDateCreation(LocalDate.now());
                e.setActif(true);
                e.setFiliere(filiere);
                e.setUniversite(universite);
                e.setNiveauEtude(niveauEtude);
                e.setVille(ville);
                e.setPhotoProfil(photoUrl);
                e.setGenre(genre);

                Profil p = new Profil();
                p.setUtilisateur(e);
                p.setVisibilite("PUBLIC");
                p.setDateMAJ(LocalDate.now());
                p.setBiographie("Profil démo pour ajout membres de projet.");
                e.setProfil(p);

                utilisateurRepository.save(e);
        }
}
