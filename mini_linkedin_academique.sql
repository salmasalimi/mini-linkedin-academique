-- phpMyAdmin SQL Dump
-- version 5.2.1
-- https://www.phpmyadmin.net/
--
-- Hôte : 127.0.0.1
-- Généré le : dim. 10 mai 2026 à 02:23
-- Version du serveur : 10.4.32-MariaDB
-- Version de PHP : 8.2.12

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Base de données : `mini_linkedin_academique`
--

-- --------------------------------------------------------

--
-- Structure de la table `administrateurs`
--

CREATE TABLE `administrateurs` (
  `niveau_acces` varchar(255) DEFAULT NULL,
  `id_utilisateur` bigint(20) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Déchargement des données de la table `administrateurs`
--

INSERT INTO `administrateurs` (`niveau_acces`, `id_utilisateur`) VALUES
('SUPER_ADMIN', 1);

-- --------------------------------------------------------

--
-- Structure de la table `annonces`
--

CREATE TABLE `annonces` (
  `id_annonce` bigint(20) NOT NULL,
  `contenu` text DEFAULT NULL,
  `date_publication` datetime(6) DEFAULT NULL,
  `titre` varchar(255) DEFAULT NULL,
  `type` varchar(255) DEFAULT NULL,
  `id_administrateur` bigint(20) DEFAULT NULL,
  `id_enseignant` bigint(20) DEFAULT NULL,
  `image_url` varchar(255) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Déchargement des données de la table `annonces`
--

INSERT INTO `annonces` (`id_annonce`, `contenu`, `date_publication`, `titre`, `type`, `id_administrateur`, `id_enseignant`, `image_url`) VALUES
(1, 'Le dépôt des projets de fin de semestre est ouvert jusqu’au 25 mai.', '2026-05-09 20:30:00.000000', 'Dépôt des projets', 'ACADEMIQUE', NULL, 11, 'https://images.unsplash.com/photo-1522202176988-66273c2fd55f'),
(2, 'Une conférence sur l’Intelligence Artificielle sera organisée à l’IGA Casablanca.', '2026-05-09 18:00:00.000000', 'Conférence IA', 'EVENEMENT', NULL, 11, 'https://images.unsplash.com/photo-1484417894907-623942c8ee29');

-- --------------------------------------------------------

--
-- Structure de la table `certifications`
--

CREATE TABLE `certifications` (
  `id_certification` bigint(20) NOT NULL,
  `annee_obtention` int(11) DEFAULT NULL,
  `lien_credential` varchar(255) DEFAULT NULL,
  `organisme` varchar(255) DEFAULT NULL,
  `titre` varchar(255) DEFAULT NULL,
  `id_etudiant` bigint(20) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Déchargement des données de la table `certifications`
--

INSERT INTO `certifications` (`id_certification`, `annee_obtention`, `lien_credential`, `organisme`, `titre`, `id_etudiant`) VALUES
(2, 2026, ' https://coursera.org', 'Coursera', 'React Developer Certification', 5),
(3, 2025, 'https://udemy.com', 'Udemy', 'Laravel Framework Certification', 5),
(4, 2026, 'https://grow.google', 'Google', 'UI/UX Design Fundamentals', 5),
(5, 2023, 'https://aws.amazon.com/verification', 'Amazon Web Services', 'AWS Certified Developer Associate', 6),
(6, 2022, NULL, 'CompTIA', 'CompTIA Security+', 6),
(7, 2023, NULL, 'Google', 'Google UX Design Professional Certificate', 7),
(8, 2022, NULL, 'Interaction Design Foundation', 'Interaction Design Specialization', 7),
(9, 2023, NULL, 'Meta', 'Full Stack Web Development Professional Certificate', 2),
(10, 2022, NULL, 'MongoDB', 'MongoDB Associate Developer', 2);

-- --------------------------------------------------------

--
-- Structure de la table `commentaires`
--

CREATE TABLE `commentaires` (
  `id_commentaire` bigint(20) NOT NULL,
  `contenu` text DEFAULT NULL,
  `date_commentaire` datetime(6) DEFAULT NULL,
  `id_annonce` bigint(20) DEFAULT NULL,
  `id_cours` bigint(20) DEFAULT NULL,
  `id_publication` bigint(20) DEFAULT NULL,
  `id_administrateur` bigint(20) DEFAULT NULL,
  `id_enseignant` bigint(20) DEFAULT NULL,
  `id_etudiant` bigint(20) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Déchargement des données de la table `commentaires`
--

INSERT INTO `commentaires` (`id_commentaire`, `contenu`, `date_commentaire`, `id_annonce`, `id_cours`, `id_publication`, `id_administrateur`, `id_enseignant`, `id_etudiant`) VALUES
(13, 'React est une bibliothèque JavaScript pour créer des interfaces utilisateur. Il est flexible et tu choisis toi-même les outils autour. Angular est un framework complet qui fournit déjà tout (routing, forms, etc.)', '2026-05-03 19:20:03.000000', NULL, NULL, 134, NULL, NULL, 6),
(14, 'Bravo Lucas', '2026-05-03 19:21:02.000000', NULL, NULL, 135, NULL, NULL, 6),
(15, 'Merci beaucou pour partge ce video lucas !', '2026-05-03 19:22:23.000000', NULL, NULL, 137, NULL, NULL, 7),
(16, 'React = plus simple et léger, tu construis ton app avec des briques. Angular = plus structuré et complet, mais plus lourd à apprendre au début', '2026-05-03 19:22:36.000000', NULL, NULL, 134, NULL, NULL, 7),
(17, 'Merci beuacoup Sarah', '2026-05-03 19:31:20.000000', NULL, NULL, 140, NULL, NULL, 6),
(18, 'HashMap : non synchronisé, plus rapide, accepte null (1 clé et plusieurs valeurs). Hashtable : synchronisé, plus lent, n’accepte pas null.', '2026-05-03 19:33:19.000000', NULL, NULL, 139, NULL, NULL, 6),
(19, 'Frontend : partie visible de l’application avec laquelle l’utilisateur interagit (interface, boutons, pages). Backend : partie cachée qui gère la logique, la base de données et le serveur.', '2026-05-03 19:34:16.000000', NULL, NULL, 141, NULL, NULL, 6),
(20, 'Oh thank you pour ce partage Alexandre !', '2026-05-03 19:44:09.000000', NULL, NULL, 142, NULL, NULL, 5),
(21, 'thank you', '2026-05-03 19:44:29.000000', NULL, NULL, 140, NULL, NULL, 5),
(22, 'HashMap : plus rapide, non synchronisé, accepte les valeurs null. Hashtable : sécurisé pour plusieurs threads, synchronisé, n’accepte pas null', '2026-05-03 19:44:55.000000', NULL, NULL, 139, NULL, NULL, 5),
(23, 'Félicitations Lucas 🎉', '2026-05-04 08:28:43.000000', NULL, NULL, 147, NULL, NULL, 6),
(24, 'Bravo Bon courage !', '2026-05-04 08:29:16.000000', NULL, NULL, 144, NULL, NULL, 6),
(25, 'Très fière d’avoir travaillé avec vous sur ce projet ! 💻✨ Une expérience enrichissante avec une équipe motivée et professionnelle. Bravo à tous 👏', '2026-05-04 08:55:55.000000', NULL, NULL, 153, NULL, NULL, 7),
(26, 'Félicitations Lucas pour l’obtention de ta certification 👏 Je te souhaite beaucoup de réussite pour la suite 🚀', '2026-05-04 08:56:50.000000', NULL, NULL, 147, NULL, NULL, 7),
(27, 'Bravo', '2026-05-04 09:09:29.000000', NULL, NULL, 144, NULL, NULL, 7),
(28, 'Félicitations Sarah pour le début de ton stage 🎉 Je te souhaite beaucoup de succès et une belle expérience enrichissante au sein de Design Studio Nova 🚀', '2026-05-04 09:14:00.000000', NULL, NULL, 156, NULL, NULL, 2),
(29, 'Bravo pour ce projet 👏 Fière d’avoir collaboré avec vous sur cette application. Une très belle expérience de travail en équipe ! 🚀', '2026-05-04 09:14:45.000000', NULL, NULL, 153, NULL, NULL, 2),
(30, 'Bravo Lucas pour cette belle réussite 👏 Ta certification est bien méritée, félicitations ! 🎉', '2026-05-04 09:15:12.000000', NULL, NULL, 147, NULL, NULL, 2),
(31, 'Fière d’avoir travaillé avec vous sur ce projet👏 Un projet riche en apprentissage, collaboration et défis techniques. Merci  pour cette belle expérience', '2026-05-04 09:16:24.000000', NULL, NULL, 144, NULL, NULL, 2),
(32, 'Bravo Sarah 👏✨ Très contente pour toi, profite bien de cette belle opportunité pour apprendre et évoluer dans le design UI/UX 💡', '2026-05-04 09:25:39.000000', NULL, NULL, 156, NULL, NULL, 5),
(33, 'Félicitations Sarah 🎉', '2026-05-04 09:27:13.000000', NULL, NULL, 156, NULL, NULL, 6);

-- --------------------------------------------------------

--
-- Structure de la table `competences`
--

CREATE TABLE `competences` (
  `id_competence` bigint(20) NOT NULL,
  `intitule` varchar(255) DEFAULT NULL,
  `niveau` varchar(255) DEFAULT NULL,
  `id_enseignant` bigint(20) DEFAULT NULL,
  `id_etudiant` bigint(20) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Déchargement des données de la table `competences`
--

INSERT INTO `competences` (`id_competence`, `intitule`, `niveau`, `id_enseignant`, `id_etudiant`) VALUES
(1, 'Python', 'DEBUTANT', NULL, 5),
(2, 'Java', 'AVANCE', NULL, 5),
(3, 'JavaScript', 'INTERMEDIAIRE', NULL, 5),
(4, 'SQL', 'AVANCE', NULL, 5),
(5, 'Machine Learning', 'INTERMEDIAIRE', NULL, 5),
(6, 'Git', 'AVANCE', NULL, 5),
(7, 'React', 'AVANCE', NULL, 5),
(8, 'Laravel', 'DEBUTANT', NULL, 5),
(9, 'Java', 'EXPERT', NULL, 6),
(10, 'Spring Boot', 'EXPERT', NULL, 6),
(11, 'Docker', 'AVANCE', NULL, 6),
(12, 'Kubernetes', 'INTERMEDIAIRE', NULL, 6),
(13, 'Cyber Sécurité', 'AVANCE', NULL, 6),
(14, 'AWS', 'INTERMEDIAIRE', NULL, 6),
(15, 'UI/UX Design', 'EXPERT', NULL, 7),
(16, 'Figma', 'EXPERT', NULL, 7),
(17, 'Adobe XD', 'AVANCE', NULL, 7),
(18, 'HTML/CSS', 'AVANCE', NULL, 7),
(19, 'React.js', 'INTERMEDIAIRE', NULL, 7),
(20, 'Design Thinking', 'EXPERT', NULL, 7),
(21, 'React.js', 'EXPERT', NULL, 2),
(22, 'Node.js', 'AVANCE', NULL, 2),
(23, 'TypeScript', 'AVANCE', NULL, 2),
(24, 'MongoDB', 'INTERMEDIAIRE', NULL, 2),
(25, 'Next.js', 'AVANCE', NULL, 2),
(26, 'Tailwind CSS', 'EXPERT', NULL, 2),
(27, 'Spring Boot', 'INTERMEDIAIRE', 11, NULL),
(28, 'React.js', 'AVANCE', 11, NULL),
(29, 'Intelligence Artificielle', 'AVANCE', 11, NULL),
(30, 'Machine Learning', 'EXPERT', 11, NULL);

-- --------------------------------------------------------

--
-- Structure de la table `connexions`
--

CREATE TABLE `connexions` (
  `id_connexion` bigint(20) NOT NULL,
  `date_demande` datetime(6) DEFAULT NULL,
  `statut` varchar(255) DEFAULT NULL,
  `id_demandeur` bigint(20) DEFAULT NULL,
  `id_receveur` bigint(20) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Déchargement des données de la table `connexions`
--

INSERT INTO `connexions` (`id_connexion`, `date_demande`, `statut`, `id_demandeur`, `id_receveur`) VALUES
(5, '2026-04-28 22:14:14.000000', 'EN_ATTENTE', 2, 4),
(8, '2026-04-29 18:03:19.000000', 'ACCEPTEE', 5, 7),
(14, '2026-04-29 18:35:55.000000', 'ACCEPTEE', 2, 6),
(15, '2026-04-29 18:35:57.000000', 'ACCEPTEE', 2, 7),
(16, '2026-04-29 19:57:44.000000', 'ACCEPTEE', 7, 6),
(22, '2026-05-03 15:29:31.000000', 'ACCEPTEE', 6, 5),
(24, '2026-05-03 17:27:29.000000', 'ACCEPTEE', 5, 2),
(26, '2026-05-03 18:15:51.000000', 'EN_ATTENTE', 5, 4),
(27, '2026-05-03 22:33:47.000000', 'EN_ATTENTE', 5, 3),
(28, '2026-05-09 23:13:27.000000', 'EN_ATTENTE', 11, 5),
(29, '2026-05-09 23:13:31.000000', 'EN_ATTENTE', 11, 2);

-- --------------------------------------------------------

--
-- Structure de la table `conversations`
--

CREATE TABLE `conversations` (
  `id_conversation` bigint(20) NOT NULL,
  `date_creation` datetime(6) DEFAULT NULL,
  `id_participant1` bigint(20) DEFAULT NULL,
  `id_participant2` bigint(20) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Déchargement des données de la table `conversations`
--

INSERT INTO `conversations` (`id_conversation`, `date_creation`, `id_participant1`, `id_participant2`) VALUES
(5, '2026-05-03 13:48:33.000000', 5, 6),
(6, '2026-05-03 18:01:34.000000', 5, 7),
(7, '2026-05-04 08:34:57.000000', 6, 7),
(8, '2026-05-04 08:58:47.000000', 7, 2),
(10, '2026-05-04 09:24:18.000000', 2, 6),
(11, '2026-05-04 12:27:08.000000', 2, 5);

-- --------------------------------------------------------

--
-- Structure de la table `cours`
--

CREATE TABLE `cours` (
  `id_cours` bigint(20) NOT NULL,
  `date_publication` date DEFAULT NULL,
  `description` text DEFAULT NULL,
  `module` varchar(255) DEFAULT NULL,
  `titre` varchar(255) DEFAULT NULL,
  `id_enseignant` bigint(20) DEFAULT NULL,
  `fichier` varchar(255) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Déchargement des données de la table `cours`
--

INSERT INTO `cours` (`id_cours`, `date_publication`, `description`, `module`, `titre`, `id_enseignant`, `fichier`) VALUES
(6, '2026-05-09', 'Cours complet sur Spring Boot et les APIs REST.', 'Développement Java EE', 'Introduction à Spring Boot', 11, '1778363480128_TP_ 3 DAO_JEE.pdf'),
(7, '2026-05-08', 'Support du cours React.js avec Hooks et Routing.', 'Développement Frontend', 'React.js Avancé', 11, '1778363464002_Mini LinkedIn Académique.pdf');

-- --------------------------------------------------------

--
-- Structure de la table `enseignants`
--

CREATE TABLE `enseignants` (
  `departement` varchar(255) DEFAULT NULL,
  `laboratoire` varchar(255) DEFAULT NULL,
  `specialite` varchar(255) DEFAULT NULL,
  `id_utilisateur` bigint(20) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Déchargement des données de la table `enseignants`
--

INSERT INTO `enseignants` (`departement`, `laboratoire`, `specialite`, `id_utilisateur`) VALUES
('', '', '', 3),
('Informatique et Réseaux', 'Laboratoire Intelligence Artificielle et Data Science', 'Développement Web et Intelligence Artificielle', 11);

-- --------------------------------------------------------

--
-- Structure de la table `etudiants`
--

CREATE TABLE `etudiants` (
  `departement` varchar(255) DEFAULT NULL,
  `diplome` varchar(255) DEFAULT NULL,
  `filiere` varchar(255) DEFAULT NULL,
  `specialite` varchar(255) DEFAULT NULL,
  `id_utilisateur` bigint(20) NOT NULL,
  `niveau_etude` varchar(255) DEFAULT NULL,
  `universite` varchar(255) DEFAULT NULL,
  `ville` varchar(255) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Déchargement des données de la table `etudiants`
--

INSERT INTO `etudiants` (`departement`, `diplome`, `filiere`, `specialite`, `id_utilisateur`, `niveau_etude`, `universite`, `ville`) VALUES
('IT', 'Ingenieur d\'etat', 'Informatique', 'Développement web et applications intelligentes', 2, 'Master 2', 'Université Paris-Saclay', 'Paris, France'),
('sbtgs', 'snya', 'sksi', 'avva', 4, NULL, NULL, NULL),
('IT', 'Ingenieur d\'etat', 'Informatique', 'Developpeur Full-Stack', 5, 'Master 2', 'Université Paris-Saclay', 'Paris, France'),
('Informatique', 'Master en Informatique', 'Developpement Full-Stack', 'Développement logiciel', 6, 'Master 1', 'Université Paris-Saclay ', 'Paris, France     '),
('Design numérique', 'Master en Design', 'Design / Informatique', 'UI/UX Design', 7, 'Master 1', 'Université Paris-Saclay', 'Paris, France   '),
(NULL, NULL, 'Intelligence Artificielle', NULL, 8, 'Master 2', 'INSAT', 'Ariana, Tunisie'),
(NULL, NULL, 'UX / Design', NULL, 9, 'Licence 3', 'ENIS', 'Sousse, Tunisie');

-- --------------------------------------------------------

--
-- Structure de la table `etudiant_projet`
--

CREATE TABLE `etudiant_projet` (
  `id_projet` bigint(20) NOT NULL,
  `id_etudiant` bigint(20) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Déchargement des données de la table `etudiant_projet`
--

INSERT INTO `etudiant_projet` (`id_projet`, `id_etudiant`) VALUES
(10, 5),
(10, 2),
(11, 5),
(11, 2),
(11, 7),
(12, 5),
(12, 2),
(12, 6),
(13, 5),
(13, 2),
(13, 6),
(13, 7),
(8, 5),
(8, 6),
(8, 7);

-- --------------------------------------------------------

--
-- Structure de la table `evenements`
--

CREATE TABLE `evenements` (
  `id_evenement` bigint(20) NOT NULL,
  `date_evenement` datetime(6) DEFAULT NULL,
  `description` text DEFAULT NULL,
  `lieu` varchar(255) DEFAULT NULL,
  `titre` varchar(255) DEFAULT NULL,
  `id_createur` bigint(20) DEFAULT NULL,
  `id_groupe` bigint(20) DEFAULT NULL,
  `image` text DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Déchargement des données de la table `evenements`
--

INSERT INTO `evenements` (`id_evenement`, `date_evenement`, `description`, `lieu`, `titre`, `id_createur`, `id_groupe`, `image`) VALUES
(4, '2026-05-27 10:01:00.000000', 'Atelier pratique pour apprendre les bases de ReactJS, créer des composants et développer une mini application. Ouvert aux débutants avec des notions en JavaScript.', 'Amphi A, Université Hassan II', 'Workshop ReactJS', 5, 4, 'http://localhost:8083/uploads/18b844c9-069c-4c21-9623-85355ecda1d9.jpg'),
(5, '2026-06-02 13:03:00.000000', 'Session en ligne dédiée aux présentations des projets de fin d’études. Les étudiants partagent leurs travaux devant un jury et échangent autour des solutions proposées.', 'En ligne(Google Meet)', 'Présentation des PFE', 6, 4, ''),
(6, '2026-06-03 21:06:00.000000', 'Conférence sur les bases de l’IA, ses applications et les opportunités dans le domaine.', 'Laboratoire Informatique, Université Hassan II', 'Introduction à l’Intelligence Artificielle', 7, 4, ''),
(7, '2026-05-01 12:08:00.000000', 'Workshop pour aider les étudiants à créer un CV professionnel et se préparer aux entretiens techniques et RH.', 'Amphi B, Université Hassan II', 'Atelier CV & Préparation Entretien', 5, 4, ''),
(8, '2026-05-19 21:24:00.000000', 'Compétition de programmation en Java pour résoudre des problèmes algorithmiques en temps limité.', 'Salle Informatique', 'Coding Challenge Java', 7, 1, 'http://localhost:8083/uploads/a4cb4ad3-5512-4d13-91cd-cc48c18a80a2.jpg'),
(9, '2026-03-17 19:26:00.000000', 'Travail en équipe pour développer une application Java (desktop ou web) avec un thème imposé.', 'Salle de TP Informatique', 'Mini Hackathon Java', 7, 1, 'http://localhost:8083/uploads/c46aaa2a-bb69-46ac-bc55-5f630ef68279.jpg'),
(10, '2026-06-17 20:35:00.000000', 'Présentation sur les bonnes pratiques de développement Java (clean code, design patterns, performance).', 'Amphi B, Université Hassan II', 'Séminaire : Bonnes pratiques Java', 6, 1, 'http://localhost:8083/uploads/b5c09d5c-f78c-4b28-a621-d844c14bbd41.jpg'),
(11, '2026-05-31 11:43:00.000000', 'Introduction à la création et consommation d’API REST avec Java et Spring.', '  Laboratoire Réseaux et Systèmes', 'Workshop Java & API REST', 5, 1, 'http://localhost:8083/uploads/974fe828-28c3-4073-a7d7-423113ff7756.png');

-- --------------------------------------------------------

--
-- Structure de la table `evenement_participants`
--

CREATE TABLE `evenement_participants` (
  `id_evenement` bigint(20) NOT NULL,
  `id_utilisateur` bigint(20) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Déchargement des données de la table `evenement_participants`
--

INSERT INTO `evenement_participants` (`id_evenement`, `id_utilisateur`) VALUES
(9, 7),
(9, 6),
(7, 5),
(7, 6),
(6, 7),
(6, 5),
(6, 2),
(5, 6),
(5, 7),
(5, 2),
(4, 5),
(4, 6),
(4, 7),
(4, 2),
(10, 6),
(10, 5),
(10, 2),
(11, 5),
(11, 2),
(8, 7),
(8, 6),
(8, 5);

-- --------------------------------------------------------

--
-- Structure de la table `fichier_groupes`
--

CREATE TABLE `fichier_groupes` (
  `id_fichier` bigint(20) NOT NULL,
  `date_upload` datetime(6) DEFAULT NULL,
  `dossier` varchar(255) DEFAULT NULL,
  `nb_telechargements` int(11) DEFAULT NULL,
  `nom_fichier` varchar(255) DEFAULT NULL,
  `taille` varchar(255) DEFAULT NULL,
  `type_fichier` varchar(255) DEFAULT NULL,
  `url` varchar(255) DEFAULT NULL,
  `id_groupe` bigint(20) DEFAULT NULL,
  `id_uploader` bigint(20) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Déchargement des données de la table `fichier_groupes`
--

INSERT INTO `fichier_groupes` (`id_fichier`, `date_upload`, `dossier`, `nb_telechargements`, `nom_fichier`, `taille`, `type_fichier`, `url`, `id_groupe`, `id_uploader`) VALUES
(1, '2026-05-03 13:18:45.000000', 'Cours', 4, 'TP 3 JEE + JSTL.pdf', '0.2 MB', 'PDF', 'http://localhost:8083/uploads/40ce3d4b-3ac0-4d01-9458-5d242c06b16e.pdf', 4, 5),
(2, '2026-05-03 13:19:14.000000', 'Cours', 2, 'Fiche Méthode 1- SQLITE Guide d\'Initiation SQLite et SQLiteOpenHelper Android Studio.pdf', '0.1 MB', 'PDF', 'http://localhost:8083/uploads/fada18e0-1ee8-4365-81a2-ac6df2a8921c.pdf', 4, 5),
(3, '2026-05-03 14:06:28.000000', 'Cours', 0, 'TP 3 JEE + JSTL.pdf', '0.2 MB', 'PDF', 'http://localhost:8083/uploads/b96d0ca5-392e-4703-a12f-56fc33726e96.pdf', 1, 5),
(4, '2026-05-03 14:06:46.000000', 'Cours', 0, 'Fiche Méthode 1- SQLITE Guide d\'Initiation SQLite et SQLiteOpenHelper Android Studio.pdf', '0.1 MB', 'PDF', 'http://localhost:8083/uploads/43b91fe0-c1e0-458e-bc57-0eefd31e7e41.pdf', 1, 5),
(5, '2026-05-03 14:07:37.000000', 'Exercices', 0, 'TP_ 3 DAO_JEE.pdf', '0.1 MB', 'PDF', 'http://localhost:8083/uploads/2efd0682-1c03-45fc-afc8-0a48706dde3f.pdf', 1, 5),
(6, '2026-05-03 14:08:18.000000', 'Projets', 0, 'cahier_des_charges.pdf', '0.3 MB', 'PDF', 'http://localhost:8083/uploads/ebbb4d67-a0d2-453d-aa31-7052c5363bb4.pdf', 1, 5),
(7, '2026-05-03 14:09:35.000000', 'Ressources examens', 0, 'Bon de livraison - Ahmed Chatabi - WH_IN_00004.pdf', '0.0 MB', 'PDF', 'http://localhost:8083/uploads/90fba476-ba98-4ce6-82fc-8d7947bf987e.pdf', 1, 5),
(8, '2026-05-03 14:27:02.000000', 'Exercices', 2, 'TP_ 3 DAO_JEE.pdf', '0.1 MB', 'PDF', 'http://localhost:8083/uploads/5f8d3bf3-050f-4843-a51e-2d2a1b25a888.pdf', 4, 5),
(9, '2026-05-03 14:27:57.000000', 'Projets', 3, 'cahier_des_charges.pdf', '0.3 MB', 'PDF', 'http://localhost:8083/uploads/6ba5ea47-6322-49d7-b582-0cab5fabbbcc.pdf', 4, 5),
(10, '2026-05-03 14:28:18.000000', 'Ressources examens', 3, 'Demande de prix - P00005.pdf', '0.0 MB', 'PDF', 'http://localhost:8083/uploads/b0b5c92b-f9b6-439b-80e5-311a865357ca.pdf', 4, 5);

-- --------------------------------------------------------

--
-- Structure de la table `formations`
--

CREATE TABLE `formations` (
  `id_formation` bigint(20) NOT NULL,
  `annee` int(11) DEFAULT NULL,
  `etablissement` varchar(255) DEFAULT NULL,
  `intitule` varchar(255) DEFAULT NULL,
  `niveau` varchar(255) DEFAULT NULL,
  `id_etudiant` bigint(20) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Déchargement des données de la table `formations`
--

INSERT INTO `formations` (`id_formation`, `annee`, `etablissement`, `intitule`, `niveau`, `id_etudiant`) VALUES
(1, 2026, 'Université Paris-Saclay', 'Master 2 Informatique', NULL, 5),
(2, 2023, 'EMSI', 'Master 1 Informatique', NULL, 5),
(3, 2022, 'IGA', 'Licence Informatique', NULL, 5),
(5, 2021, 'bno yasmine', 'bac', NULL, 5),
(8, 2026, 'Université Paris-Saclay ', 'Master 1 Génie Logiciel', NULL, 6),
(9, 2023, 'Institut Supérieur de Gestion', 'Licence en Informatique de Gestion', NULL, 6),
(10, 2026, 'Université Paris-Saclay', 'Master 1 Design & Informatique', NULL, 7),
(11, 2024, 'Sorbonne Université', 'Licence en Design Numérique', NULL, 7),
(12, 2026, 'Université Paris-Saclay', 'Master 2 Informatique', NULL, 2),
(13, 2022, 'Université Paris-Saclay', 'Licence en Informatique', NULL, 2);

-- --------------------------------------------------------

--
-- Structure de la table `groupes`
--

CREATE TABLE `groupes` (
  `id_groupe` bigint(20) NOT NULL,
  `date_creation` datetime(6) DEFAULT NULL,
  `description` text DEFAULT NULL,
  `nom` varchar(255) DEFAULT NULL,
  `id_createur` bigint(20) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Déchargement des données de la table `groupes`
--

INSERT INTO `groupes` (`id_groupe`, `date_creation`, `description`, `nom`, `id_createur`) VALUES
(1, '2026-04-28 20:23:51.000000', 'Groupe dédié aux étudiants intéressés par la programmation Java et les technologies associées comme Spring Boot. Un espace pour apprendre, partager du code, résoudre des bugs et développer des projets backend', 'groupe Java', 5),
(2, '2026-04-28 20:27:40.000000', 'les entreprise stage', 'Groupe Stage ', 5),
(3, '2026-04-28 20:50:14.000000', 'Groupe dédié aux étudiants en phase de projet de fin d’études. Un espace pour partager des idées de sujets, trouver des partenaires, échanger avec des encadrants et s’entraider dans la réalisation des PFE.', 'groupe PFE', 5),
(4, '2026-04-28 20:50:37.000000', 'Ce groupe est dédié aux étudiants passionnés par le développement web. Il permet d’échanger autour des technologies modernes comme HTML, CSS, JavaScript, React, Angular, ainsi que les frameworks backend comme Spring Boot et Node.js.\n\nLes membres peuvent partager leurs projets, poser des questions, résoudre des problèmes techniques, et découvrir des opportunités de stages ou collaborations.\n\nQue vous soyez débutant ou avancé, ce groupe est un espace d’apprentissage, d’entraide et d’innovation dans le domaine du web.', 'developpement web', 5),
(5, '2026-04-29 10:58:49.000000', 'uuuu', 'MIAGE', 5),
(6, '2026-05-02 17:07:42.000000', 'Groupe dédié à l’intelligence artificielle, au machine learning et à la data science. Un espace pour partager des connaissances, projets et ressources, et apprendre ensemble les bases et les techniques avancées de l’IA.', 'groupe IA', 5),
(7, '2026-05-02 17:16:45.000000', 'Groupe dédié aux étudiants passionnés par le développement web (React, Angular, Spring Boot, Node.js). Partage de projets, stages et conseils', 'Développement Web Full Stack', 2),
(8, '2026-05-02 17:17:14.000000', 'Connecter les étudiants entre eux, partager opportunités académiques et professionnelles.', 'Réseau Étudiants & Opportunités', 2),
(9, '2026-05-02 17:17:51.000000', 'Trouver des partenaires pour projets, hackathons et travaux en groupe', 'Projets Universitaires & Collaboration', 2);

-- --------------------------------------------------------

--
-- Structure de la table `groupe_membres`
--

CREATE TABLE `groupe_membres` (
  `id_groupe` bigint(20) NOT NULL,
  `id_utilisateur` bigint(20) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Déchargement des données de la table `groupe_membres`
--

INSERT INTO `groupe_membres` (`id_groupe`, `id_utilisateur`) VALUES
(9, 2),
(1, 2),
(1, 5),
(1, 6),
(1, 7),
(1, 8),
(4, 5),
(4, 2),
(4, 4),
(4, 6),
(4, 7),
(4, 8),
(4, 9),
(3, 2),
(2, 2);

-- --------------------------------------------------------

--
-- Structure de la table `messages`
--

CREATE TABLE `messages` (
  `id_message` bigint(20) NOT NULL,
  `contenu` text DEFAULT NULL,
  `date_envoi` datetime(6) DEFAULT NULL,
  `est_lu` bit(1) NOT NULL,
  `id_conversation` bigint(20) DEFAULT NULL,
  `id_expediteur` bigint(20) DEFAULT NULL,
  `piece_jointe_nom` varchar(255) DEFAULT NULL,
  `piece_jointe_type` varchar(255) DEFAULT NULL,
  `piece_jointe_url` varchar(255) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Déchargement des données de la table `messages`
--

INSERT INTO `messages` (`id_message`, `contenu`, `date_envoi`, `est_lu`, `id_conversation`, `id_expediteur`, `piece_jointe_nom`, `piece_jointe_type`, `piece_jointe_url`) VALUES
(18, 'salut', '2026-05-03 15:29:46.000000', b'1', 5, 6, NULL, NULL, NULL),
(19, 'ca va', '2026-05-03 15:29:59.000000', b'1', 5, 6, NULL, NULL, NULL),
(20, 'OUI ca va bien et toi ?', '2026-05-03 15:31:12.000000', b'1', 5, 5, NULL, NULL, NULL),
(21, 'Bonjour! Merci pour votre message.', '2026-05-03 18:02:22.000000', b'1', 6, 5, NULL, NULL, NULL),
(22, 'Seriez-vous disponible pour en discuter cette semaine?', '2026-05-03 18:02:52.000000', b'1', 6, 5, NULL, NULL, NULL),
(23, 'Bonjours Lucas§ Oui bien Sur', '2026-05-03 18:03:40.000000', b'1', 6, 7, NULL, NULL, NULL),
(24, 'Je suis disponible mercredi apres-midi', '2026-05-03 18:03:56.000000', b'1', 6, 7, NULL, NULL, NULL),
(25, 'Parfait ! Est-ce que 14h30 vous conviendrait?', '2026-05-03 18:05:30.000000', b'1', 6, 5, NULL, NULL, NULL),
(26, 'OUI je vais bien', '2026-05-03 18:07:08.000000', b'0', 5, 6, NULL, NULL, NULL),
(27, 'je veux partage avec toi un cours', '2026-05-03 18:07:20.000000', b'0', 5, 6, NULL, NULL, NULL),
(28, 'cours jdbc📚', '2026-05-03 18:07:45.000000', b'0', 5, 6, 'JDBC.pdf', 'application/pdf', 'http://localhost:8083/uploads/9cc044b5-2a8a-49d7-bdf8-32bd4b4780f1.pdf'),
(29, 'OUI , 14h30 me convient tres bien je veux envoie une invitation 🙂', '2026-05-03 18:10:15.000000', b'1', 6, 7, NULL, NULL, NULL),
(31, 'salut sarah', '2026-05-04 08:35:02.000000', b'1', 7, 6, NULL, NULL, NULL),
(32, 'tu peux envoyer moi le scerean ?', '2026-05-04 08:35:36.000000', b'1', 7, 6, NULL, NULL, NULL),
(33, 'hello', '2026-05-04 08:58:12.000000', b'0', 7, 7, NULL, NULL, NULL),
(34, 'oui bien sur', '2026-05-04 08:58:30.000000', b'0', 7, 7, '1777830428242.png', 'image/png', 'http://localhost:8083/uploads/6aa92eb9-6b42-48ec-991d-f876779efb7d.png'),
(36, 'SALMA tu es la ?', '2026-05-04 09:27:52.000000', b'1', 10, 6, NULL, NULL, NULL),
(37, 'OUI JE SUIS la', '2026-05-04 09:31:27.000000', b'0', 10, 2, NULL, NULL, NULL),
(38, 'sarah ca va ?', '2026-05-04 09:31:37.000000', b'0', 8, 2, NULL, NULL, NULL),
(39, 'cc', '2026-05-04 12:27:13.000000', b'0', 11, 2, NULL, NULL, NULL);

-- --------------------------------------------------------

--
-- Structure de la table `notifications`
--

CREATE TABLE `notifications` (
  `id_notification` bigint(20) NOT NULL,
  `contenu` varchar(255) DEFAULT NULL,
  `date_creation` datetime(6) DEFAULT NULL,
  `est_lue` bit(1) NOT NULL,
  `type` varchar(255) DEFAULT NULL,
  `id_acteur` bigint(20) DEFAULT NULL,
  `id_destinataire` bigint(20) DEFAULT NULL,
  `reference_id` bigint(20) DEFAULT NULL,
  `group_id` bigint(20) DEFAULT NULL,
  `post_id` bigint(20) DEFAULT NULL,
  `statut` varchar(255) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Déchargement des données de la table `notifications`
--

INSERT INTO `notifications` (`id_notification`, `contenu`, `date_creation`, `est_lue`, `type`, `id_acteur`, `id_destinataire`, `reference_id`, `group_id`, `post_id`, `statut`) VALUES
(1, 'Lucas Martin souhaite se connecter avec vous.', '2026-04-28 23:15:26.000000', b'0', 'CONNEXION', 5, 4, 6, NULL, NULL, NULL),
(2, 'Lucas Martin souhaite se connecter avec vous.', '2026-04-29 10:36:19.000000', b'0', 'CONNEXION', 5, 3, 7, NULL, NULL, NULL),
(3, 'Lucas Martin souhaite se connecter avec vous.', '2026-04-29 18:03:19.000000', b'0', 'CONNEXION', 5, 7, 8, NULL, NULL, NULL),
(6, 'Lucas Martin souhaite se connecter avec vous.', '2026-04-29 18:35:11.000000', b'0', 'CONNEXION', 5, 8, 11, NULL, NULL, NULL),
(7, 'Lucas Martin souhaite se connecter avec vous.', '2026-04-29 18:35:12.000000', b'0', 'CONNEXION', 5, 9, 12, NULL, NULL, NULL),
(9, 'Salma MOTYA souhaite se connecter avec vous.', '2026-04-29 18:35:55.000000', b'1', 'CONNEXION', 2, 6, 14, NULL, NULL, 'TRAITEE'),
(10, 'Salma MOTYA souhaite se connecter avec vous.', '2026-04-29 18:35:57.000000', b'1', 'CONNEXION', 2, 7, 15, NULL, NULL, NULL),
(18, 'Lucas Martin souhaite se connecter avec vous.', '2026-05-02 14:45:20.000000', b'0', 'CONNEXION', 5, 3, 21, NULL, NULL, NULL),
(19, 'Vous a envoyé un nouveau message', '2026-05-03 13:13:12.000000', b'0', 'MESSAGE', 5, 7, 1, NULL, NULL, NULL),
(20, 'Vous a envoyé un nouveau message', '2026-05-03 13:13:23.000000', b'0', 'MESSAGE', 5, 7, 2, NULL, NULL, NULL),
(24, 'Vous a envoyé un nouveau message', '2026-05-03 13:25:45.000000', b'0', 'MESSAGE', 5, 6, 6, NULL, NULL, NULL),
(25, 'Vous a envoyé un nouveau message', '2026-05-03 13:27:20.000000', b'0', 'MESSAGE', 5, 6, 7, NULL, NULL, NULL),
(26, 'Vous a envoyé un nouveau message', '2026-05-03 13:31:54.000000', b'0', 'MESSAGE', 5, 6, 8, NULL, NULL, NULL),
(27, 'Vous a envoyé un nouveau message', '2026-05-03 13:32:05.000000', b'0', 'MESSAGE', 5, 6, 9, NULL, NULL, NULL),
(28, 'Vous a envoyé un nouveau message', '2026-05-03 13:34:28.000000', b'0', 'MESSAGE', 5, 6, 10, NULL, NULL, NULL),
(29, 'Vous a envoyé un nouveau message', '2026-05-03 13:34:42.000000', b'0', 'MESSAGE', 5, 6, 11, NULL, NULL, NULL),
(30, 'Vous a envoyé un nouveau message', '2026-05-03 13:40:37.000000', b'0', 'MESSAGE', 5, 6, 12, NULL, NULL, NULL),
(31, 'Vous a envoyé un nouveau message', '2026-05-03 13:42:10.000000', b'0', 'MESSAGE', 5, 6, 13, NULL, NULL, NULL),
(32, 'Vous a envoyé un nouveau message', '2026-05-03 13:42:34.000000', b'0', 'MESSAGE', 5, 6, 14, NULL, NULL, NULL),
(33, 'Vous a envoyé un nouveau message', '2026-05-03 13:45:49.000000', b'1', 'MESSAGE', 5, 6, 15, NULL, NULL, NULL),
(44, 'Quelqu\'un a aimé votre publication', '2026-05-03 15:08:20.000000', b'0', 'LIKE', NULL, 7, 112, NULL, NULL, NULL),
(45, 'Lucas Martin a commenté votre publication', '2026-05-03 15:08:30.000000', b'0', 'COMMENTAIRE', 5, 7, 112, NULL, NULL, NULL),
(54, 'Vous a envoyé un nouveau message', '2026-05-03 15:31:12.000000', b'1', 'MESSAGE', 5, 6, 20, NULL, NULL, NULL),
(59, 'Lucas Martin souhaite se connecter avec vous.', '2026-05-03 17:27:34.000000', b'0', 'CONNEXION', 5, 8, 25, NULL, NULL, 'EN_ATTENTE'),
(60, 'Vous a envoyé un nouveau message', '2026-05-03 18:02:22.000000', b'0', 'MESSAGE', 5, 7, 21, NULL, NULL, NULL),
(61, 'Vous a envoyé un nouveau message', '2026-05-03 18:02:52.000000', b'1', 'MESSAGE', 5, 7, 22, NULL, NULL, NULL),
(62, 'Vous a envoyé un nouveau message', '2026-05-03 18:03:40.000000', b'0', 'MESSAGE', 7, 5, 23, NULL, NULL, NULL),
(63, 'Vous a envoyé un nouveau message', '2026-05-03 18:03:56.000000', b'1', 'MESSAGE', 7, 5, 24, NULL, NULL, NULL),
(64, 'Vous a envoyé un nouveau message', '2026-05-03 18:05:30.000000', b'0', 'MESSAGE', 5, 7, 25, NULL, NULL, NULL),
(65, 'Vous a envoyé un nouveau message', '2026-05-03 18:07:08.000000', b'0', 'MESSAGE', 6, 5, 26, NULL, NULL, NULL),
(66, 'Vous a envoyé un nouveau message', '2026-05-03 18:07:20.000000', b'0', 'MESSAGE', 6, 5, 27, NULL, NULL, NULL),
(67, 'Vous a envoyé un nouveau message', '2026-05-03 18:07:45.000000', b'0', 'MESSAGE', 6, 5, 28, NULL, NULL, NULL),
(68, 'Vous a envoyé un nouveau message', '2026-05-03 18:10:15.000000', b'0', 'MESSAGE', 7, 5, 29, NULL, NULL, NULL),
(69, 'Lucas Martin souhaite se connecter avec vous.', '2026-05-03 18:15:51.000000', b'0', 'CONNEXION', 5, 4, 26, NULL, NULL, 'EN_ATTENTE'),
(70, 'Alexandre Martin a aimé votre publication', '2026-05-03 19:19:57.000000', b'0', 'LIKE', 6, 5, 134, 4, 134, NULL),
(71, 'Alexandre Martin a commenté votre publication', '2026-05-03 19:20:03.000000', b'0', 'COMMENTAIRE', 6, 5, 134, 4, 134, NULL),
(72, 'Alexandre Martin a aimé votre publication', '2026-05-03 19:20:44.000000', b'0', 'LIKE', 6, 5, 134, 4, 134, NULL),
(73, 'Alexandre Martin a aimé votre publication', '2026-05-03 19:20:50.000000', b'0', 'LIKE', 6, 5, 135, 4, 135, NULL),
(74, 'Alexandre Martin a commenté votre publication', '2026-05-03 19:21:02.000000', b'0', 'COMMENTAIRE', 6, 5, 135, 4, 135, NULL),
(75, 'Alexandre Martin a aimé votre publication', '2026-05-03 19:21:10.000000', b'0', 'LIKE', 6, 5, 137, 4, 137, NULL),
(76, 'Sarah Chen a aimé votre publication', '2026-05-03 19:22:02.000000', b'0', 'LIKE', 7, 5, 137, 4, 137, NULL),
(77, 'Sarah Chen a commenté votre publication', '2026-05-03 19:22:23.000000', b'0', 'COMMENTAIRE', 7, 5, 137, 4, 137, NULL),
(78, 'Sarah Chen a aimé votre publication', '2026-05-03 19:22:24.000000', b'0', 'LIKE', 7, 5, 135, 4, 135, NULL),
(79, 'Sarah Chen a aimé votre publication', '2026-05-03 19:22:26.000000', b'0', 'LIKE', 7, 5, 134, 4, 134, NULL),
(80, 'Sarah Chen a commenté votre publication', '2026-05-03 19:22:36.000000', b'1', 'COMMENTAIRE', 7, 5, 134, 4, 134, NULL),
(81, 'Alexandre Martin a aimé votre publication', '2026-05-03 19:31:08.000000', b'0', 'LIKE', 6, 7, 140, 1, 140, NULL),
(82, 'Alexandre Martin a commenté votre publication', '2026-05-03 19:31:20.000000', b'0', 'COMMENTAIRE', 6, 7, 140, 1, 140, NULL),
(83, 'Alexandre Martin a aimé votre publication', '2026-05-03 19:32:19.000000', b'0', 'LIKE', 6, 7, 139, 1, 139, NULL),
(84, 'Alexandre Martin a commenté votre publication', '2026-05-03 19:33:19.000000', b'1', 'COMMENTAIRE', 6, 7, 139, 1, 139, NULL),
(85, 'Alexandre Martin a aimé votre publication', '2026-05-03 19:33:57.000000', b'0', 'LIKE', 6, 7, 141, 4, 141, NULL),
(86, 'Alexandre Martin a commenté votre publication', '2026-05-03 19:34:16.000000', b'0', 'COMMENTAIRE', 6, 7, 141, 4, 141, NULL),
(87, 'Alexandre Martin a aimé votre publication', '2026-05-03 19:34:21.000000', b'1', 'LIKE', 6, 5, 137, 4, 137, NULL),
(88, 'Lucas Martin a aimé votre publication', '2026-05-03 19:43:46.000000', b'0', 'LIKE', 5, 6, 142, 1, 142, NULL),
(89, 'Lucas Martin a commenté votre publication', '2026-05-03 19:44:09.000000', b'1', 'COMMENTAIRE', 5, 6, 142, 1, 142, NULL),
(90, 'Lucas Martin a aimé votre publication', '2026-05-03 19:44:12.000000', b'0', 'LIKE', 5, 7, 140, 1, 140, NULL),
(91, 'Lucas Martin a commenté votre publication', '2026-05-03 19:44:29.000000', b'0', 'COMMENTAIRE', 5, 7, 140, 1, 140, NULL),
(92, 'Lucas Martin a aimé votre publication', '2026-05-03 19:44:34.000000', b'0', 'LIKE', 5, 7, 139, 1, 139, NULL),
(93, 'Lucas Martin a commenté votre publication', '2026-05-03 19:44:55.000000', b'0', 'COMMENTAIRE', 5, 7, 139, 1, 139, NULL),
(94, 'Lucas Martin a aimé votre publication', '2026-05-03 19:45:16.000000', b'0', 'LIKE', 5, 7, 141, 4, 141, NULL),
(95, 'Lucas Martin souhaite se connecter avec vous.', '2026-05-03 22:33:47.000000', b'0', 'CONNEXION', 5, 3, 27, NULL, NULL, 'EN_ATTENTE'),
(96, 'Vous a envoyé un nouveau message', '2026-05-03 22:44:41.000000', b'1', 'MESSAGE', 5, 2, 30, NULL, NULL, NULL),
(97, 'Alexandre Martin a aimé votre publication', '2026-05-04 08:28:01.000000', b'0', 'LIKE', 6, 5, 147, NULL, 147, NULL),
(98, 'Alexandre Martin a commenté votre publication', '2026-05-04 08:28:43.000000', b'0', 'COMMENTAIRE', 6, 5, 147, NULL, 147, NULL),
(99, 'Alexandre Martin a aimé votre publication', '2026-05-04 08:28:48.000000', b'0', 'LIKE', 6, 5, 144, NULL, 144, NULL),
(100, 'Alexandre Martin a aimé votre publication', '2026-05-04 08:28:49.000000', b'0', 'LIKE', 6, 5, 143, NULL, 143, NULL),
(101, 'Alexandre Martin a commenté votre publication', '2026-05-04 08:29:16.000000', b'0', 'COMMENTAIRE', 6, 5, 144, NULL, 144, NULL),
(102, 'Vous a envoyé un nouveau message', '2026-05-04 08:35:02.000000', b'0', 'MESSAGE', 6, 7, 31, NULL, NULL, NULL),
(103, 'Vous a envoyé un nouveau message', '2026-05-04 08:35:36.000000', b'1', 'MESSAGE', 6, 7, 32, NULL, NULL, NULL),
(104, 'Sarah Chen a aimé votre publication', '2026-05-04 08:54:36.000000', b'0', 'LIKE', 7, 6, 153, NULL, 153, NULL),
(105, 'Sarah Chen a commenté votre publication', '2026-05-04 08:55:55.000000', b'0', 'COMMENTAIRE', 7, 6, 153, NULL, 153, NULL),
(106, 'Sarah Chen a commenté votre publication', '2026-05-04 08:56:50.000000', b'0', 'COMMENTAIRE', 7, 5, 147, NULL, 147, NULL),
(107, 'Vous a envoyé un nouveau message', '2026-05-04 08:58:12.000000', b'0', 'MESSAGE', 7, 6, 33, NULL, NULL, NULL),
(108, 'Vous a envoyé un nouveau message', '2026-05-04 08:58:30.000000', b'0', 'MESSAGE', 7, 6, 34, NULL, NULL, NULL),
(109, 'Sarah Chen a aimé votre publication', '2026-05-04 09:09:16.000000', b'0', 'LIKE', 7, 5, 144, NULL, 144, NULL),
(110, 'Sarah Chen a commenté votre publication', '2026-05-04 09:09:29.000000', b'0', 'COMMENTAIRE', 7, 5, 144, NULL, 144, NULL),
(111, 'Salma MOTYA a aimé votre publication', '2026-05-04 09:13:23.000000', b'1', 'LIKE', 2, 7, 156, NULL, 156, NULL),
(112, 'Salma MOTYA a commenté votre publication', '2026-05-04 09:14:00.000000', b'1', 'COMMENTAIRE', 2, 7, 156, NULL, 156, NULL),
(113, 'Salma MOTYA a aimé votre publication', '2026-05-04 09:14:09.000000', b'0', 'LIKE', 2, 6, 153, NULL, 153, NULL),
(114, 'Salma MOTYA a commenté votre publication', '2026-05-04 09:14:45.000000', b'0', 'COMMENTAIRE', 2, 6, 153, NULL, 153, NULL),
(115, 'Salma MOTYA a aimé votre publication', '2026-05-04 09:14:50.000000', b'0', 'LIKE', 2, 5, 147, NULL, 147, NULL),
(116, 'Salma MOTYA a commenté votre publication', '2026-05-04 09:15:12.000000', b'0', 'COMMENTAIRE', 2, 5, 147, NULL, 147, NULL),
(117, 'Salma MOTYA a aimé votre publication', '2026-05-04 09:15:16.000000', b'0', 'LIKE', 2, 5, 144, NULL, 144, NULL),
(118, 'Salma MOTYA a commenté votre publication', '2026-05-04 09:16:24.000000', b'0', 'COMMENTAIRE', 2, 5, 144, NULL, 144, NULL),
(119, 'Vous a envoyé un nouveau message', '2026-05-04 09:24:49.000000', b'1', 'MESSAGE', 5, 2, 35, NULL, NULL, NULL),
(120, 'Lucas Martin a aimé votre publication', '2026-05-04 09:24:55.000000', b'0', 'LIKE', 5, 7, 156, NULL, 156, NULL),
(121, 'Lucas Martin a commenté votre publication', '2026-05-04 09:25:39.000000', b'0', 'COMMENTAIRE', 5, 7, 156, NULL, 156, NULL),
(122, 'Lucas Martin a aimé votre publication', '2026-05-04 09:25:43.000000', b'0', 'LIKE', 5, 6, 153, NULL, 153, NULL),
(123, 'Alexandre Martin a aimé votre publication', '2026-05-04 09:26:57.000000', b'0', 'LIKE', 6, 7, 156, NULL, 156, NULL),
(124, 'Alexandre Martin a commenté votre publication', '2026-05-04 09:27:13.000000', b'1', 'COMMENTAIRE', 6, 7, 156, NULL, 156, NULL),
(125, 'Alexandre Martin a aimé votre publication', '2026-05-04 09:27:21.000000', b'0', 'LIKE', 6, 5, 147, NULL, 147, NULL),
(126, 'Alexandre Martin a aimé votre publication', '2026-05-04 09:27:25.000000', b'1', 'LIKE', 6, 5, 144, NULL, 144, NULL),
(127, 'Vous a envoyé un nouveau message', '2026-05-04 09:27:52.000000', b'1', 'MESSAGE', 6, 2, 36, NULL, NULL, NULL),
(128, 'Vous a envoyé un nouveau message', '2026-05-04 09:31:27.000000', b'0', 'MESSAGE', 2, 6, 37, NULL, NULL, NULL),
(129, 'Vous a envoyé un nouveau message', '2026-05-04 09:31:37.000000', b'0', 'MESSAGE', 2, 7, 38, NULL, NULL, NULL),
(130, 'Vous a envoyé un nouveau message', '2026-05-04 12:27:13.000000', b'0', 'MESSAGE', 2, 5, 39, NULL, NULL, NULL),
(131, 'allouch bilal souhaite se connecter avec vous.', '2026-05-09 23:13:27.000000', b'0', 'CONNEXION', 11, 5, 28, NULL, NULL, 'EN_ATTENTE'),
(132, 'allouch bilal souhaite se connecter avec vous.', '2026-05-09 23:13:31.000000', b'0', 'CONNEXION', 11, 2, 29, NULL, NULL, 'EN_ATTENTE');

-- --------------------------------------------------------

--
-- Structure de la table `offres_stages`
--

CREATE TABLE `offres_stages` (
  `id_offre` bigint(20) NOT NULL,
  `date_limit` date DEFAULT NULL,
  `description` text DEFAULT NULL,
  `duree` varchar(255) DEFAULT NULL,
  `titre` varchar(255) DEFAULT NULL,
  `id_administrateur` bigint(20) DEFAULT NULL,
  `competences` varchar(255) DEFAULT NULL,
  `email_rh` varchar(255) DEFAULT NULL,
  `mode_stage` varchar(255) DEFAULT NULL,
  `nom_entreprise` varchar(255) DEFAULT NULL,
  `type_stage` varchar(255) DEFAULT NULL,
  `ville` varchar(255) DEFAULT NULL,
  `id_enseignant` bigint(20) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Déchargement des données de la table `offres_stages`
--

INSERT INTO `offres_stages` (`id_offre`, `date_limit`, `description`, `duree`, `titre`, `id_administrateur`, `competences`, `email_rh`, `mode_stage`, `nom_entreprise`, `type_stage`, `ville`, `id_enseignant`) VALUES
(1, '2026-05-14', 'bbbbbbbbbbbbbb', ' jjjj', 'its end with us', NULL, 'javavvab', 'loikjgfc@academique.fr', 'remote', 'bbbbbbbbbbbbbbbb', ',mmmmmmmmmmmmmm', 'nnnnnnnnnnnnnnnnnnn', NULL),
(2, '2026-06-01', 'nnnnnnnnnnnnnnnnnbbbbbbbbbbbbbbbbb', '3 mois', 'Stage Développeur Java Spring Boot2', NULL, 'Java, Spring Boot, REST API, MySQL', 'hr@techma.com', 'Télétravail', 'Techma Solutions', 'PFA', 'Casablanca', 11);

-- --------------------------------------------------------

--
-- Structure de la table `profils`
--

CREATE TABLE `profils` (
  `id_profil` bigint(20) NOT NULL,
  `biographie` text DEFAULT NULL,
  `datemaj` date DEFAULT NULL,
  `experience` text DEFAULT NULL,
  `parcours` text DEFAULT NULL,
  `photo` varchar(255) DEFAULT NULL,
  `visibilite` varchar(255) DEFAULT NULL,
  `id_utilisateur` bigint(20) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Déchargement des données de la table `profils`
--

INSERT INTO `profils` (`id_profil`, `biographie`, `datemaj`, `experience`, `parcours`, `photo`, `visibilite`, `id_utilisateur`) VALUES
(1, 'Développeuse passionnée par la création d’applications web modernes et intuitives. J’aime transformer des idées en solutions digitales concrètes et fonctionnelles.\n\nCurieuse et motivée, je cherche constamment à améliorer mes compétences en développement et à relever de nouveaux défis techniques au sein d’une équipe dynamique.', '2026-05-04', NULL, NULL, NULL, 'PUBLIC', 2),
(2, NULL, '2026-04-22', NULL, NULL, NULL, 'PUBLIC', 3),
(3, NULL, '2026-04-22', NULL, NULL, NULL, 'PUBLIC', 4),
(4, 'Étudiant en Master 2 Informatique à l’Université Paris-Saclay, je suis spécialisé dans le développement logiciel, l’IA et la gestion de données.\n\nCurieux, rigoureux et autonome, j’aime relever des défis techniques et travailler en équipe.\n\nJe suis actuellement à la recherche d’une alternance ou d’un stage de fin d’études à partir de Mai 2026.', '2026-05-04', NULL, NULL, NULL, 'PUBLIC', 5),
(5, 'Étudiante en ingénierie des systèmes informatiques, passionnée par le développement web et les solutions digitales.\n\nMotivée, curieuse et organisée, j’aime travailler en équipe et relever des défis techniques.\n\nÀ la recherche d’un stage (PFE) pour mettre en pratique mes compétences et contribuer à des projets innovants.', '2026-05-04', NULL, NULL, NULL, 'PUBLIC', 6),
(6, 'Designer passionnée, je m’intéresse à la création d’interfaces modernes, intuitives et centrées sur l’expérience utilisateur.\n\nCréative, attentive aux détails et à l’écoute, j’aime transformer des idées en designs visuels clairs et impactants. Mon objectif est de concevoir des expériences digitales à la fois esthétiques et fonctionnelles.\n\nJe suis toujours à la recherche de nouvelles inspirations et opportunités pour développer mes compétences en design UI/UX.', '2026-05-04', NULL, NULL, NULL, 'PUBLIC', 7),
(7, 'Profil démo pour ajout membres de projet.', '2026-04-27', NULL, NULL, NULL, 'PUBLIC', 8),
(8, 'Profil démo pour ajout membres de projet.', '2026-04-27', NULL, NULL, NULL, 'PUBLIC', 9),
(10, 'Enseignant en développement informatique et intelligence artificielle à l’IGA Casablanca, passionné par les technologies web modernes, les systèmes intelligents et l’innovation digitale. J’accompagne les étudiants dans la réalisation de projets académiques et professionnels en mettant l’accent sur la pratique, la créativité et le travail collaboratif.', '2026-05-09', NULL, NULL, '', 'PUBLIC', 11);

-- --------------------------------------------------------

--
-- Structure de la table `projets`
--

CREATE TABLE `projets` (
  `id_projet` bigint(20) NOT NULL,
  `date_creation` date DEFAULT NULL,
  `description` text DEFAULT NULL,
  `technologies` varchar(255) DEFAULT NULL,
  `titre` varchar(255) DEFAULT NULL,
  `visibilite` varchar(255) DEFAULT NULL,
  `media_type` varchar(255) DEFAULT NULL,
  `media_url` text DEFAULT NULL,
  `statut` varchar(255) DEFAULT NULL,
  `categorie` varchar(255) DEFAULT NULL,
  `captures_urls` text DEFAULT NULL,
  `date_fin_prevue` date DEFAULT NULL,
  `member_roles` text DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Déchargement des données de la table `projets`
--

INSERT INTO `projets` (`id_projet`, `date_creation`, `description`, `technologies`, `titre`, `visibilite`, `media_type`, `media_url`, `statut`, `categorie`, `captures_urls`, `date_fin_prevue`, `member_roles`) VALUES
(8, '2026-02-27', 'Application web de commerce électronique permettant aux utilisateurs de consulter des produits, effectuer des recherches, ajouter des articles au panier et passer des commandes en ligne de manière simple et sécurisée. Elle offre également un espace d’administration pour gérer les produits, les catégories, les clients et le suivi des commandes.', 'React, Spring Boot, MySQL', 'Application E-commerce', 'PUBLIC', 'IMAGE', '/uploads/881b33e2-b17e-4560-9a59-1804ed06612a.jpg', 'EN_COURS', 'WEB', '/uploads/9e437523-3193-4ef1-9c0b-d391b5ad95c2.jpg||https://www.figma.com/fr-fr/communaute/file/1397800326692703991/ezmart-e-commerce-admin-dashboard-ui-design||/uploads/174ae1ad-4a98-412b-b237-2821bbf2756c.jpg||', '2026-06-29', '5:Développeur||6:Data Scientist||7:Designer'),
(10, '2026-04-27', 'Application intelligente permettant de planifier, suivre et organiser les tâches d’un projet. L’IA aide à prédire les retards, répartir les ressources et proposer des améliorations de productivité', 'Spring Boot, Python, MySQL, React, TensorFlow', 'Application de Gestion de Projet avec IA', 'PUBLIC', 'IMAGE', '/uploads/f2b875bc-63a6-4bda-811e-38c98523ebb4.jpg', 'TERMINE', 'IA', '/uploads/b673a70b-f794-4175-a6be-6ae6e3dd7759.png||/uploads/c628b8a0-5981-4e66-a90e-1d65ed139cf2.png||/uploads/5ddc69bd-5777-4c3d-b59b-79b31e73292c.png||/uploads/370e72f3-54ca-4480-8cf7-49281dac3621.png', '2026-05-07', '5:Développeur||2:Chef de projet'),
(11, '2026-04-27', 'Application mobile permettant aux équipes de gérer leurs projets à distance, suivre l’avancement des tâches, recevoir des notifications et collaborer en temps réel.', 'React, Node.js, MongoDB, Git, Docker', 'Application Mobile de Gestion de Projet', 'PUBLIC', 'IMAGE', '/uploads/98ca10b8-fbce-4a75-8c08-08f680d07165.jpg', 'EN_PAUSE', 'MOBILE', '/uploads/80502e6a-3aaf-4f9f-a8d2-4d75417d9eeb.png||/uploads/cae05efd-3104-422c-ba29-508db8a83ad6.png||/uploads/54002d3b-d15b-4f7b-b771-2d3fe0b7bca3.png||/uploads/ba9ccc6f-fe3b-4fdb-b5bf-881b59dcef73.png', '2026-07-27', '5:Développeur||2:Chef de projet||7:Designer'),
(12, '2026-04-27', 'Plateforme dédiée à la planification et au suivi des projets d’installation, maintenance et sécurisation des réseaux informatiques dans les entreprises.', 'Kubernetes, Docker', 'Système de Gestion de Projet Réseau Informatique', 'PUBLIC', 'IMAGE', '/uploads/5f5ec54b-3772-4c4d-b3b7-cb63f44937bb.jpg', 'EN_COURS', 'RESEAU', '||||||', '2026-07-28', '5:Développeur||2:Designer||6:Chef de projet'),
(13, '2026-04-27', 'Application web permettant aux membres d’une équipe de créer des projets, attribuer des tâches, gérer les délais et communiquer efficacement dans un espace collaboratif.', 'TypeScript, MySQL, Kubernetes', 'Application Web de Gestion de Projet Collaborative', 'PUBLIC', 'IMAGE', '/uploads/5c15e3b7-850e-4a85-9b94-322af186ffac.jpg', 'TERMINE', 'WEB', '/uploads/78f6dc6e-2e19-498b-ad34-b265ff286794.png||/uploads/2ffb39a0-0982-4507-8fae-0d9b36e63325.png||/uploads/bbcdbd6c-fcd4-4d4d-ad75-1ba24422204a.png||/uploads/04adea94-00f9-4a08-9469-b94c4486a579.png', '2026-07-27', '5:Data Scientist||2:Développeur||6:Chef de projet||7:Designer');

-- --------------------------------------------------------

--
-- Structure de la table `publications`
--

CREATE TABLE `publications` (
  `id_publication` bigint(20) NOT NULL,
  `contenu` text DEFAULT NULL,
  `date_publication` datetime(6) DEFAULT NULL,
  `nb_likes` int(11) DEFAULT NULL,
  `type` varchar(255) DEFAULT NULL,
  `id_administrateur` bigint(20) DEFAULT NULL,
  `id_enseignant` bigint(20) DEFAULT NULL,
  `id_etudiant` bigint(20) DEFAULT NULL,
  `id_groupe` bigint(20) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Déchargement des données de la table `publications`
--

INSERT INTO `publications` (`id_publication`, `contenu`, `date_publication`, `nb_likes`, `type`, `id_administrateur`, `id_enseignant`, `id_etudiant`, `id_groupe`) VALUES
(134, 'Salut, quelqu’un peut m’expliquer la différence entre React et Angular ? Je débute et je suis un peu perdu', '2026-05-03 19:11:39.000000', 3, 'POST', NULL, NULL, 5, 4),
(135, 'Intelligence Artificielle\nL’intelligence artificielle (IA) est une technologie qui permet aux machines d’imiter l’intelligence humaine, comme apprendre, analyser des données et prendre des décisions\n[FILE]:http://localhost:8083/uploads/c2e83827-89c3-41d4-96fd-17e7e5ab23df.pdf|PDF|intelligence_artificielle.pdf', '2026-05-03 19:14:57.000000', 2, 'POST', NULL, NULL, 5, 4),
(137, 'video CRM\n[LINK]:https://www.youtube.com/shorts/21GS0tFGX7A', '2026-05-03 19:18:10.000000', 3, 'POST', NULL, NULL, 5, 4),
(139, 'Bonjour mes amis\nJ\'ai une question:Quel est la différence entre HashMap et Hashtable en Java ?', '2026-05-03 19:28:39.000000', 2, 'POST', NULL, NULL, 7, 1),
(140, 'Bon tuto Java Spring Boot pour débutants : \n[LINK]:https://www.youtube.com/watch?v=BEYHKXcmZwg&list=PLXJw8DkEYeSOW1jEDlxLP194KWQJACW3Z', '2026-05-03 19:29:32.000000', 2, 'POST', NULL, NULL, 7, 1),
(141, 'Quelle est la différence entre frontend et backend ?', '2026-05-03 19:30:22.000000', 2, 'POST', NULL, NULL, 7, 4),
(142, 'Aujourd’hui j’ai appris les Collections en Java : List, Set et Map\nje partage avec vous un cours \n[FILE]:http://localhost:8083/uploads/3707fd62-cc53-4da3-8e1b-a800e17bcdd9.pdf|PDF|Java_Collections_Cours.pdf', '2026-05-03 19:39:46.000000', 2, 'POST', NULL, NULL, 6, 1),
(143, 'ccc', '2026-05-03 20:07:18.000000', 2, 'POST', NULL, NULL, 5, NULL),
(144, 'projet en groupe\n\n[PROJECT]:10|Application de Gestion de Projet avec IA\n📌 Projet: Application de Gestion de Projet avec IA\nDescription: Application intelligente permettant de planifier, suivre et organiser les tâches d’un projet. L’IA aide à prédire les retards, répartir les ressources et proposer des améliorations de productivité\nTechnologies: Spring Boot, Python, MySQL, React, TensorFlow\nMembres: Lucas Martin, Salma MOTYA\nFin prévue: 2026-04-27\n[FILE]:http://localhost:8083/uploads/be7f0cea-5c0b-4bf3-8c0e-4cf901948ac2.jpg|IMAGE|Application de Gestion de Projet avec IA.jpg', '2026-05-03 22:39:33.000000', 4, 'PROJET', NULL, NULL, 5, NULL),
(147, '🎉 Heureuse d’annoncer l’obtention de ma certification Laravel Framework !  Cette expérience m’a permis de renforcer mes compétences en développement web avec Laravel : MVC, bases de données, sécurité et création d’applications performantes. 🚀  #Laravel #PHP #WebDevelopment #Certification\n[FILE]:http://localhost:8083/uploads/9c169944-d62b-4502-ad34-f3f5ec5cfbdf.png|IMAGE|ChatGPT Image 4 mai 2026, 00_10_07.png', '2026-05-03 23:10:41.000000', 3, 'CERTIFICATION', NULL, NULL, 5, NULL),
(153, '🚀 **Projet terminé : Application Web de Gestion de Projet Collaborative**  Je suis ravie de partager la réalisation de notre application web dédiée à la gestion de projets en équipe 💻✨  🔹 **Objectif :** Faciliter la collaboration entre les membres d’une équipe en centralisant la gestion des projets, des tâches et de la communication.  🔹 **Fonctionnalités principales :** ✔️ Création et gestion de projets ✔️ Attribution des tâches aux membres ✔️ Suivi des délais et de l’avancement ✔️ Espace collaboratif pour une meilleure communication  🔹 **Technologies utilisées :** 🛠️ TypeScript | MySQL | Kubernetes  👥 **Équipe :**  * Lucas Martin – Data Scientist * Salma Motya – Développeur * Alexandre Martin – Chef de projet * Sarah Chen – Designer  📅 **Période :** Avril 2026 → Juillet 2026  Ce projet m’a permis de renforcer mes compétences en développement web, travail en équipe et gestion de projet.  N’hésitez pas à me donner vos retours ou à échanger avec moi 🤝  #WebDevelopment #ProjectManagement #Collaboration #TypeScript #Kubernetes #MySQL\n\n[PROJECT]:13|Application Web de Gestion de Projet Collaborative\n📌 Projet: Application Web de Gestion de Projet Collaborative\nDescription: Application web permettant aux membres d’une équipe de créer des projets, attribuer des tâches, gérer les délais et communiquer efficacement dans un espace collaboratif.\nTechnologies: TypeScript, MySQL, Kubernetes\nMembres: Lucas Martin, Salma MOTYA, Alexandre Martin, Sarah Chen\nFin prévue: 2026-07-27\n[FILE]:http://localhost:8083/uploads/5c15e3b7-850e-4a85-9b94-322af186ffac.jpg|IMAGE|Application Web de Gestion de Projet Collaborative.jpg', '2026-05-04 08:32:20.000000', 4, 'PROJET', NULL, NULL, 6, NULL),
(156, 'Je suis heureuse de partager le début de mon stage de 3 mois en tant que Designer UI/UX au sein de Design Studio Nova 🎨✨ 📅 Période : du 05/05/2026 au 05/08/2026 Ce stage représente une belle opportunité pour moi de renforcer mes compétences en design d’interfaces, expérience utilisateur et création de solutions digitales centrées sur l’humain 💡 Je suis motivée à apprendre, à relever de nouveaux défis et à contribuer à des projets créatifs et innovants 🚀 Merci à toute l’équipe pour l’accueil ! #Stage #UIUXDesign #Design #ExperienceUtilisateur #Internship #Learning\n[FILE]:http://localhost:8083/uploads/1b506858-dbe4-433a-ab02-e536aceb850b.png|IMAGE|ChatGPT Image 4 mai 2026, 10_06_57.png', '2026-05-04 09:07:41.000000', 3, 'STAGE', NULL, NULL, 7, NULL),
(164, '💡 Atelier pratique sur l’Intelligence Artificielle et le Machine Learning cette semaine au laboratoire IA.', '2026-05-08 15:20:00.000000', 18, 'EVENEMENT', NULL, 11, NULL, NULL),
(165, '📚 Nouveau support de cours disponible pour le module Développement Web Avancé.\r\nIMAGE:https://images.unsplash.com/photo-1515879218367-8466d910aaa4', '2026-05-07 18:45:00.000000', 30, 'COURS', NULL, 11, NULL, NULL),
(171, 'NNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNN\n[FILE]:/uploads/2b4a0705-db1c-4bdf-8f55-6d64ee7727be.png|IMAGE|2b4a0705-db1c-4bdf-8f55-6d64ee7727be.png', '2026-05-09 22:54:43.000000', NULL, 'POST', NULL, 11, NULL, NULL),
(172, '9999999999999999999999999999999999999999999999999999\n[FILE]:/uploads/2b4a0705-db1c-4bdf-8f55-6d64ee7727be.png|IMAGE|2b4a0705-db1c-4bdf-8f55-6d64ee7727be.png', '2026-05-09 22:54:56.000000', NULL, 'POST', NULL, 11, NULL, NULL);

-- --------------------------------------------------------

--
-- Structure de la table `reaction`
--

CREATE TABLE `reaction` (
  `id` bigint(20) NOT NULL,
  `type` varchar(255) DEFAULT NULL,
  `id_annonce` bigint(20) DEFAULT NULL,
  `id_utilisateur` bigint(20) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Structure de la table `saved_items`
--

CREATE TABLE `saved_items` (
  `id_saved` bigint(20) NOT NULL,
  `id_item` bigint(20) DEFAULT NULL,
  `id_utilisateur` bigint(20) DEFAULT NULL,
  `type` enum('OFFRE','POST','EVENT','GROUPE') DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Déchargement des données de la table `saved_items`
--

INSERT INTO `saved_items` (`id_saved`, `id_item`, `id_utilisateur`, `type`) VALUES
(2, 141, 5, 'POST'),
(3, 137, 5, 'POST'),
(4, 133, 5, 'POST'),
(5, 132, 5, 'POST'),
(11, 1, 5, 'GROUPE'),
(13, 8, 5, 'EVENT'),
(15, 6, 5, 'GROUPE'),
(16, 7, 5, 'GROUPE'),
(17, 147, 6, 'POST'),
(18, 3, 6, 'GROUPE'),
(19, 2, 6, 'GROUPE'),
(20, 5, 6, 'EVENT'),
(21, 7, 6, 'EVENT'),
(22, 144, 7, 'POST'),
(23, 153, 7, 'POST'),
(24, 7, 7, 'GROUPE'),
(25, 9, 7, 'GROUPE'),
(26, 9, 7, 'EVENT'),
(27, 5, 7, 'EVENT'),
(28, 156, 2, 'POST'),
(29, 147, 2, 'POST'),
(30, 8, 2, 'GROUPE'),
(31, 2, 2, 'GROUPE'),
(32, 6, 2, 'EVENT'),
(33, 11, 2, 'EVENT'),
(34, 156, 5, 'POST');

-- --------------------------------------------------------

--
-- Structure de la table `signaux`
--

CREATE TABLE `signaux` (
  `id_signal` bigint(20) NOT NULL,
  `date_signal` datetime(6) DEFAULT NULL,
  `raison` varchar(255) DEFAULT NULL,
  `statut` varchar(255) DEFAULT NULL,
  `id_administrateur` bigint(20) DEFAULT NULL,
  `id_profil_signale` bigint(20) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Structure de la table `utilisateurs`
--

CREATE TABLE `utilisateurs` (
  `id_utilisateur` bigint(20) NOT NULL,
  `actif` bit(1) DEFAULT NULL,
  `date_creation` date DEFAULT NULL,
  `email` varchar(255) DEFAULT NULL,
  `mot_de_passe` varchar(255) DEFAULT NULL,
  `nom` varchar(255) DEFAULT NULL,
  `photo_profil` varchar(255) DEFAULT NULL,
  `prenom` varchar(255) DEFAULT NULL,
  `derniere_activite` datetime(6) DEFAULT NULL,
  `en_ligne` bit(1) DEFAULT NULL,
  `genre` varchar(255) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Déchargement des données de la table `utilisateurs`
--

INSERT INTO `utilisateurs` (`id_utilisateur`, `actif`, `date_creation`, `email`, `mot_de_passe`, `nom`, `photo_profil`, `prenom`, `derniere_activite`, `en_ligne`, `genre`) VALUES
(1, b'1', '2026-04-22', 'admin@minilinkedin.com', '$2a$10$dW/OKaIm7MxA2ay3Pb8Uh.26haomTkJrnN2VxAUhwd3rM4NQu3VpO', 'Admin', NULL, 'Super', NULL, NULL, NULL),
(2, b'1', '2026-04-22', 'salmamotya66@gmail.com', '$2a$10$abPU8fCOGJy9ytGi6ThjTehEDedHxdzxFohz/L4dfVuOvg/dCW5La', 'MOTYA', '/uploads/43129deb-fab8-470d-8da0-03316048be26.jpg', 'Salma', '2026-05-04 12:27:39.000000', b'0', NULL),
(3, b'1', '2026-04-22', 'drissdoukali50@gmail.com', '$2a$10$43lcn7iJjuJVyS/fF1CL3uUaMQFqk7BIAKvHZRB.OGjqY2AaSQwy6', 'doukali', NULL, 'driss', '2026-05-04 12:29:28.000000', b'0', NULL),
(4, b'1', '2026-04-22', 'ikramat60@gmail.com', '$2a$10$ANIMFPLJUM9Vccs9OPU0re0dqq5oN6pdgf50cM86w4Vv4AL5.DVja', 'att', NULL, 'ikram', NULL, NULL, NULL),
(5, b'1', '2026-04-27', 'lucas.martin@universite-paris-saclay.fr', '$2a$10$wRPSNCL2bIIvCLuj1KEZ4.talGR4iiaRHUcWqT67ivOjJVSZg2Gtm', 'Martin', '/uploads/33b494e7-77f0-41ba-ac92-f410777afc1a.jpg', 'Lucas', '2026-05-04 12:19:36.000000', b'0', NULL),
(6, b'1', '2026-04-27', 'alexandre.martin@academie-connect.tn', '$2a$10$c6tTQGnUJzKRZjngtyly.eEj/KYjiWDDRkNz7KbDxgmfACV24hBe2', 'Martin', 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=200&q=80&auto=format&fit=crop', 'Alexandre', '2026-05-04 09:27:55.000000', b'1', NULL),
(7, b'1', '2026-04-27', 'sarah.chen@academie-connect.tn', '$2a$10$V5uXPcQpHEPTFsrIsXGwb.w5LCEDHHUDS/Gp2pqigrvnKgdtijLuG', 'Chen', 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=200&q=80&auto=format&fit=crop', 'Sarah', '2026-05-04 09:29:08.000000', b'1', NULL),
(8, b'1', '2026-04-27', 'thomas.bernard@academie-connect.tn', '$2a$10$pXc0vfoMXWge3k8dOh3uHeSM7OUdZaC9LPtYT5gKdzIcK3lkRJU.i', 'Bernard', 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&q=80&auto=format&fit=crop', 'Thomas', NULL, NULL, NULL),
(9, b'1', '2026-04-27', 'emma.dubois@academie-connect.tn', '$2a$10$G2xwnD.1YZNqQ8y1Bf3zEeWNnwXeJ5zqaR/m3cGxsw6DTjgYGvbEy', 'Dubois', 'https://images.unsplash.com/photo-1487412720507-e7ab37603c6f?w=200&q=80&auto=format&fit=crop', 'Emma', NULL, NULL, NULL),
(11, b'1', '2026-05-09', 'AllouchBilal@academique.fr', '$2a$10$XHqZu3rnDaeGWidZ9dVNJuVlI8m1NRDFH4PS00lWdzXt0p1MJWKMi', 'bilal', NULL, 'allouch', '2026-05-09 21:42:04.000000', b'0', NULL);

--
-- Index pour les tables déchargées
--

--
-- Index pour la table `administrateurs`
--
ALTER TABLE `administrateurs`
  ADD PRIMARY KEY (`id_utilisateur`);

--
-- Index pour la table `annonces`
--
ALTER TABLE `annonces`
  ADD PRIMARY KEY (`id_annonce`),
  ADD KEY `FK7t49l3aw7eh3dpcrpb9s87i5x` (`id_administrateur`),
  ADD KEY `FKdriyfqy9od2lpugpjamiinhh4` (`id_enseignant`);

--
-- Index pour la table `certifications`
--
ALTER TABLE `certifications`
  ADD PRIMARY KEY (`id_certification`),
  ADD KEY `FKc0yu02s3fjmcjjh33ouekeutk` (`id_etudiant`);

--
-- Index pour la table `commentaires`
--
ALTER TABLE `commentaires`
  ADD PRIMARY KEY (`id_commentaire`),
  ADD KEY `FK4wo4wktr1cf8hx4u7h18u4jgk` (`id_annonce`),
  ADD KEY `FKf5wb7n36cpi8arej8qmk9ldhc` (`id_cours`),
  ADD KEY `FKtb8tpf6fqiuc084xy8242k6bq` (`id_publication`),
  ADD KEY `FKou2ot2p3xwd8v5s0d43iseuhk` (`id_administrateur`),
  ADD KEY `FKnwg1bi7gwm3u1betg8nja0hxl` (`id_enseignant`),
  ADD KEY `FKrvqkkb24iq2htds5mlmum4g47` (`id_etudiant`);

--
-- Index pour la table `competences`
--
ALTER TABLE `competences`
  ADD PRIMARY KEY (`id_competence`),
  ADD KEY `FKj6rwvumpj9s13mdjybyriwi08` (`id_enseignant`),
  ADD KEY `FKe2c2pdhtwos11kia53l0o7gdb` (`id_etudiant`);

--
-- Index pour la table `connexions`
--
ALTER TABLE `connexions`
  ADD PRIMARY KEY (`id_connexion`),
  ADD KEY `FKr0j8pcsjlw7ar6e3s9a4g3hjo` (`id_demandeur`),
  ADD KEY `FKbcpfc5hi3ke7424b0noq81ngl` (`id_receveur`);

--
-- Index pour la table `conversations`
--
ALTER TABLE `conversations`
  ADD PRIMARY KEY (`id_conversation`),
  ADD KEY `FK3imi48g8kq1k036l7i72w2bw7` (`id_participant1`),
  ADD KEY `FKkuxv62brw2xy8wmkxgv4s434u` (`id_participant2`);

--
-- Index pour la table `cours`
--
ALTER TABLE `cours`
  ADD PRIMARY KEY (`id_cours`),
  ADD KEY `FKglksbnhmwlxfr6vpkc247r7d6` (`id_enseignant`);

--
-- Index pour la table `enseignants`
--
ALTER TABLE `enseignants`
  ADD PRIMARY KEY (`id_utilisateur`);

--
-- Index pour la table `etudiants`
--
ALTER TABLE `etudiants`
  ADD PRIMARY KEY (`id_utilisateur`);

--
-- Index pour la table `etudiant_projet`
--
ALTER TABLE `etudiant_projet`
  ADD KEY `FKs02mrgc2vqd8qtp3hc0lxevvr` (`id_etudiant`),
  ADD KEY `FK4j37lb5s7th3y8h2ug641nooh` (`id_projet`);

--
-- Index pour la table `evenements`
--
ALTER TABLE `evenements`
  ADD PRIMARY KEY (`id_evenement`),
  ADD KEY `FKcxorueqskyigbhx93mpi1m9w` (`id_createur`),
  ADD KEY `FK6m873wkplb1865yxy8p29qjdi` (`id_groupe`);

--
-- Index pour la table `evenement_participants`
--
ALTER TABLE `evenement_participants`
  ADD KEY `FKfn5d17nuqljit8piojletas8p` (`id_utilisateur`),
  ADD KEY `FK8kjox417hgobnapeb7nip9t24` (`id_evenement`);

--
-- Index pour la table `fichier_groupes`
--
ALTER TABLE `fichier_groupes`
  ADD PRIMARY KEY (`id_fichier`),
  ADD KEY `FK8pmcwcb7neiifp1gxs832w9ik` (`id_groupe`),
  ADD KEY `FKaenvvmg1o2at285pypxiqb0j2` (`id_uploader`);

--
-- Index pour la table `formations`
--
ALTER TABLE `formations`
  ADD PRIMARY KEY (`id_formation`),
  ADD KEY `FKfuae3ghuolnqjiaua54b1no6b` (`id_etudiant`);

--
-- Index pour la table `groupes`
--
ALTER TABLE `groupes`
  ADD PRIMARY KEY (`id_groupe`),
  ADD KEY `FKdsjqcw1huyxdy8lt11iftfb88` (`id_createur`);

--
-- Index pour la table `groupe_membres`
--
ALTER TABLE `groupe_membres`
  ADD KEY `FKrq7vxi0p6lv1y55vlnf62w551` (`id_utilisateur`),
  ADD KEY `FK1shwpj88xlxm64lrpww619yru` (`id_groupe`);

--
-- Index pour la table `messages`
--
ALTER TABLE `messages`
  ADD PRIMARY KEY (`id_message`),
  ADD KEY `FK15pncav1yft13vh4ir6qt6o4y` (`id_conversation`),
  ADD KEY `FKpu9qdi2qv342ishge11jhruai` (`id_expediteur`);

--
-- Index pour la table `notifications`
--
ALTER TABLE `notifications`
  ADD PRIMARY KEY (`id_notification`),
  ADD KEY `FKr83ahx1uq3dlfi8u3pgsoi8hi` (`id_acteur`),
  ADD KEY `FKa6hb3a1gk48ri0rn2bippqr1m` (`id_destinataire`);

--
-- Index pour la table `offres_stages`
--
ALTER TABLE `offres_stages`
  ADD PRIMARY KEY (`id_offre`),
  ADD KEY `FKlkwtuxf02168lw35dihq3tk4y` (`id_administrateur`),
  ADD KEY `FKbvy1dpid3mbwj6fd5ikoeis59` (`id_enseignant`);

--
-- Index pour la table `profils`
--
ALTER TABLE `profils`
  ADD PRIMARY KEY (`id_profil`),
  ADD UNIQUE KEY `UK_4qv6bgvc43o9gqd1204ulxhfn` (`id_utilisateur`);

--
-- Index pour la table `projets`
--
ALTER TABLE `projets`
  ADD PRIMARY KEY (`id_projet`);

--
-- Index pour la table `publications`
--
ALTER TABLE `publications`
  ADD PRIMARY KEY (`id_publication`),
  ADD KEY `FKker96dne2afm5d8931mk7jg5c` (`id_administrateur`),
  ADD KEY `FKbf6ogo24y7jjhij546vl35xs1` (`id_enseignant`),
  ADD KEY `FKhnsv3kwgcw508kwaioxdi3i48` (`id_etudiant`),
  ADD KEY `FKb6h1068uwyqb70qf4n8lcn8jn` (`id_groupe`);

--
-- Index pour la table `reaction`
--
ALTER TABLE `reaction`
  ADD PRIMARY KEY (`id`),
  ADD KEY `FKrac83qwp3pjeikyye93adgwir` (`id_annonce`),
  ADD KEY `FKm3v8h6rbt4ha711gw05akwp5y` (`id_utilisateur`);

--
-- Index pour la table `saved_items`
--
ALTER TABLE `saved_items`
  ADD PRIMARY KEY (`id_saved`);

--
-- Index pour la table `signaux`
--
ALTER TABLE `signaux`
  ADD PRIMARY KEY (`id_signal`),
  ADD KEY `FK1wmiwf9jn3ly7vw0ho86h8ppy` (`id_administrateur`),
  ADD KEY `FKonlj7q1a744erctuiwpj3rqhs` (`id_profil_signale`);

--
-- Index pour la table `utilisateurs`
--
ALTER TABLE `utilisateurs`
  ADD PRIMARY KEY (`id_utilisateur`),
  ADD UNIQUE KEY `UK_6ldvumu3hqvnmmxy1b6lsxwqy` (`email`);

--
-- AUTO_INCREMENT pour les tables déchargées
--

--
-- AUTO_INCREMENT pour la table `annonces`
--
ALTER TABLE `annonces`
  MODIFY `id_annonce` bigint(20) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=3;

--
-- AUTO_INCREMENT pour la table `certifications`
--
ALTER TABLE `certifications`
  MODIFY `id_certification` bigint(20) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=11;

--
-- AUTO_INCREMENT pour la table `commentaires`
--
ALTER TABLE `commentaires`
  MODIFY `id_commentaire` bigint(20) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=34;

--
-- AUTO_INCREMENT pour la table `competences`
--
ALTER TABLE `competences`
  MODIFY `id_competence` bigint(20) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=31;

--
-- AUTO_INCREMENT pour la table `connexions`
--
ALTER TABLE `connexions`
  MODIFY `id_connexion` bigint(20) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=30;

--
-- AUTO_INCREMENT pour la table `conversations`
--
ALTER TABLE `conversations`
  MODIFY `id_conversation` bigint(20) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=12;

--
-- AUTO_INCREMENT pour la table `cours`
--
ALTER TABLE `cours`
  MODIFY `id_cours` bigint(20) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=8;

--
-- AUTO_INCREMENT pour la table `evenements`
--
ALTER TABLE `evenements`
  MODIFY `id_evenement` bigint(20) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=12;

--
-- AUTO_INCREMENT pour la table `fichier_groupes`
--
ALTER TABLE `fichier_groupes`
  MODIFY `id_fichier` bigint(20) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=11;

--
-- AUTO_INCREMENT pour la table `formations`
--
ALTER TABLE `formations`
  MODIFY `id_formation` bigint(20) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=14;

--
-- AUTO_INCREMENT pour la table `groupes`
--
ALTER TABLE `groupes`
  MODIFY `id_groupe` bigint(20) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=10;

--
-- AUTO_INCREMENT pour la table `messages`
--
ALTER TABLE `messages`
  MODIFY `id_message` bigint(20) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=40;

--
-- AUTO_INCREMENT pour la table `notifications`
--
ALTER TABLE `notifications`
  MODIFY `id_notification` bigint(20) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=133;

--
-- AUTO_INCREMENT pour la table `offres_stages`
--
ALTER TABLE `offres_stages`
  MODIFY `id_offre` bigint(20) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=4;

--
-- AUTO_INCREMENT pour la table `profils`
--
ALTER TABLE `profils`
  MODIFY `id_profil` bigint(20) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=11;

--
-- AUTO_INCREMENT pour la table `projets`
--
ALTER TABLE `projets`
  MODIFY `id_projet` bigint(20) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=16;

--
-- AUTO_INCREMENT pour la table `publications`
--
ALTER TABLE `publications`
  MODIFY `id_publication` bigint(20) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=173;

--
-- AUTO_INCREMENT pour la table `reaction`
--
ALTER TABLE `reaction`
  MODIFY `id` bigint(20) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT pour la table `saved_items`
--
ALTER TABLE `saved_items`
  MODIFY `id_saved` bigint(20) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=35;

--
-- AUTO_INCREMENT pour la table `signaux`
--
ALTER TABLE `signaux`
  MODIFY `id_signal` bigint(20) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT pour la table `utilisateurs`
--
ALTER TABLE `utilisateurs`
  MODIFY `id_utilisateur` bigint(20) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=12;

--
-- Contraintes pour les tables déchargées
--

--
-- Contraintes pour la table `administrateurs`
--
ALTER TABLE `administrateurs`
  ADD CONSTRAINT `FK3t552mo4ikphu8wmk601i4d7j` FOREIGN KEY (`id_utilisateur`) REFERENCES `utilisateurs` (`id_utilisateur`);

--
-- Contraintes pour la table `annonces`
--
ALTER TABLE `annonces`
  ADD CONSTRAINT `FK7t49l3aw7eh3dpcrpb9s87i5x` FOREIGN KEY (`id_administrateur`) REFERENCES `administrateurs` (`id_utilisateur`),
  ADD CONSTRAINT `FKdriyfqy9od2lpugpjamiinhh4` FOREIGN KEY (`id_enseignant`) REFERENCES `enseignants` (`id_utilisateur`);

--
-- Contraintes pour la table `certifications`
--
ALTER TABLE `certifications`
  ADD CONSTRAINT `FKc0yu02s3fjmcjjh33ouekeutk` FOREIGN KEY (`id_etudiant`) REFERENCES `etudiants` (`id_utilisateur`);

--
-- Contraintes pour la table `commentaires`
--
ALTER TABLE `commentaires`
  ADD CONSTRAINT `FK4wo4wktr1cf8hx4u7h18u4jgk` FOREIGN KEY (`id_annonce`) REFERENCES `annonces` (`id_annonce`),
  ADD CONSTRAINT `FKf5wb7n36cpi8arej8qmk9ldhc` FOREIGN KEY (`id_cours`) REFERENCES `cours` (`id_cours`),
  ADD CONSTRAINT `FKnwg1bi7gwm3u1betg8nja0hxl` FOREIGN KEY (`id_enseignant`) REFERENCES `enseignants` (`id_utilisateur`),
  ADD CONSTRAINT `FKou2ot2p3xwd8v5s0d43iseuhk` FOREIGN KEY (`id_administrateur`) REFERENCES `administrateurs` (`id_utilisateur`),
  ADD CONSTRAINT `FKrvqkkb24iq2htds5mlmum4g47` FOREIGN KEY (`id_etudiant`) REFERENCES `etudiants` (`id_utilisateur`),
  ADD CONSTRAINT `FKtb8tpf6fqiuc084xy8242k6bq` FOREIGN KEY (`id_publication`) REFERENCES `publications` (`id_publication`);

--
-- Contraintes pour la table `competences`
--
ALTER TABLE `competences`
  ADD CONSTRAINT `FKe2c2pdhtwos11kia53l0o7gdb` FOREIGN KEY (`id_etudiant`) REFERENCES `etudiants` (`id_utilisateur`),
  ADD CONSTRAINT `FKj6rwvumpj9s13mdjybyriwi08` FOREIGN KEY (`id_enseignant`) REFERENCES `enseignants` (`id_utilisateur`);

--
-- Contraintes pour la table `connexions`
--
ALTER TABLE `connexions`
  ADD CONSTRAINT `FKbcpfc5hi3ke7424b0noq81ngl` FOREIGN KEY (`id_receveur`) REFERENCES `utilisateurs` (`id_utilisateur`),
  ADD CONSTRAINT `FKr0j8pcsjlw7ar6e3s9a4g3hjo` FOREIGN KEY (`id_demandeur`) REFERENCES `utilisateurs` (`id_utilisateur`);

--
-- Contraintes pour la table `conversations`
--
ALTER TABLE `conversations`
  ADD CONSTRAINT `FK3imi48g8kq1k036l7i72w2bw7` FOREIGN KEY (`id_participant1`) REFERENCES `utilisateurs` (`id_utilisateur`),
  ADD CONSTRAINT `FKkuxv62brw2xy8wmkxgv4s434u` FOREIGN KEY (`id_participant2`) REFERENCES `utilisateurs` (`id_utilisateur`);

--
-- Contraintes pour la table `cours`
--
ALTER TABLE `cours`
  ADD CONSTRAINT `FKglksbnhmwlxfr6vpkc247r7d6` FOREIGN KEY (`id_enseignant`) REFERENCES `enseignants` (`id_utilisateur`);

--
-- Contraintes pour la table `enseignants`
--
ALTER TABLE `enseignants`
  ADD CONSTRAINT `FKoq1onfosbywwafiauokucaiam` FOREIGN KEY (`id_utilisateur`) REFERENCES `utilisateurs` (`id_utilisateur`);

--
-- Contraintes pour la table `etudiants`
--
ALTER TABLE `etudiants`
  ADD CONSTRAINT `FKhtxac531wsrr04pyc7e4udlly` FOREIGN KEY (`id_utilisateur`) REFERENCES `utilisateurs` (`id_utilisateur`);

--
-- Contraintes pour la table `etudiant_projet`
--
ALTER TABLE `etudiant_projet`
  ADD CONSTRAINT `FK4j37lb5s7th3y8h2ug641nooh` FOREIGN KEY (`id_projet`) REFERENCES `projets` (`id_projet`),
  ADD CONSTRAINT `FKs02mrgc2vqd8qtp3hc0lxevvr` FOREIGN KEY (`id_etudiant`) REFERENCES `etudiants` (`id_utilisateur`);

--
-- Contraintes pour la table `evenements`
--
ALTER TABLE `evenements`
  ADD CONSTRAINT `FK6m873wkplb1865yxy8p29qjdi` FOREIGN KEY (`id_groupe`) REFERENCES `groupes` (`id_groupe`),
  ADD CONSTRAINT `FKcxorueqskyigbhx93mpi1m9w` FOREIGN KEY (`id_createur`) REFERENCES `utilisateurs` (`id_utilisateur`);

--
-- Contraintes pour la table `evenement_participants`
--
ALTER TABLE `evenement_participants`
  ADD CONSTRAINT `FK8kjox417hgobnapeb7nip9t24` FOREIGN KEY (`id_evenement`) REFERENCES `evenements` (`id_evenement`),
  ADD CONSTRAINT `FKfn5d17nuqljit8piojletas8p` FOREIGN KEY (`id_utilisateur`) REFERENCES `utilisateurs` (`id_utilisateur`);

--
-- Contraintes pour la table `fichier_groupes`
--
ALTER TABLE `fichier_groupes`
  ADD CONSTRAINT `FK8pmcwcb7neiifp1gxs832w9ik` FOREIGN KEY (`id_groupe`) REFERENCES `groupes` (`id_groupe`),
  ADD CONSTRAINT `FKaenvvmg1o2at285pypxiqb0j2` FOREIGN KEY (`id_uploader`) REFERENCES `utilisateurs` (`id_utilisateur`);

--
-- Contraintes pour la table `formations`
--
ALTER TABLE `formations`
  ADD CONSTRAINT `FKfuae3ghuolnqjiaua54b1no6b` FOREIGN KEY (`id_etudiant`) REFERENCES `etudiants` (`id_utilisateur`);

--
-- Contraintes pour la table `groupes`
--
ALTER TABLE `groupes`
  ADD CONSTRAINT `FKdsjqcw1huyxdy8lt11iftfb88` FOREIGN KEY (`id_createur`) REFERENCES `utilisateurs` (`id_utilisateur`);

--
-- Contraintes pour la table `groupe_membres`
--
ALTER TABLE `groupe_membres`
  ADD CONSTRAINT `FK1shwpj88xlxm64lrpww619yru` FOREIGN KEY (`id_groupe`) REFERENCES `groupes` (`id_groupe`),
  ADD CONSTRAINT `FKrq7vxi0p6lv1y55vlnf62w551` FOREIGN KEY (`id_utilisateur`) REFERENCES `utilisateurs` (`id_utilisateur`);

--
-- Contraintes pour la table `messages`
--
ALTER TABLE `messages`
  ADD CONSTRAINT `FK15pncav1yft13vh4ir6qt6o4y` FOREIGN KEY (`id_conversation`) REFERENCES `conversations` (`id_conversation`),
  ADD CONSTRAINT `FKpu9qdi2qv342ishge11jhruai` FOREIGN KEY (`id_expediteur`) REFERENCES `utilisateurs` (`id_utilisateur`);

--
-- Contraintes pour la table `notifications`
--
ALTER TABLE `notifications`
  ADD CONSTRAINT `FKa6hb3a1gk48ri0rn2bippqr1m` FOREIGN KEY (`id_destinataire`) REFERENCES `utilisateurs` (`id_utilisateur`),
  ADD CONSTRAINT `FKr83ahx1uq3dlfi8u3pgsoi8hi` FOREIGN KEY (`id_acteur`) REFERENCES `utilisateurs` (`id_utilisateur`);

--
-- Contraintes pour la table `offres_stages`
--
ALTER TABLE `offres_stages`
  ADD CONSTRAINT `FKbvy1dpid3mbwj6fd5ikoeis59` FOREIGN KEY (`id_enseignant`) REFERENCES `enseignants` (`id_utilisateur`),
  ADD CONSTRAINT `FKlkwtuxf02168lw35dihq3tk4y` FOREIGN KEY (`id_administrateur`) REFERENCES `administrateurs` (`id_utilisateur`);

--
-- Contraintes pour la table `profils`
--
ALTER TABLE `profils`
  ADD CONSTRAINT `FKtbcjofk1x3ksysfl38hgarguu` FOREIGN KEY (`id_utilisateur`) REFERENCES `utilisateurs` (`id_utilisateur`);

--
-- Contraintes pour la table `publications`
--
ALTER TABLE `publications`
  ADD CONSTRAINT `FKb6h1068uwyqb70qf4n8lcn8jn` FOREIGN KEY (`id_groupe`) REFERENCES `groupes` (`id_groupe`),
  ADD CONSTRAINT `FKbf6ogo24y7jjhij546vl35xs1` FOREIGN KEY (`id_enseignant`) REFERENCES `enseignants` (`id_utilisateur`),
  ADD CONSTRAINT `FKhnsv3kwgcw508kwaioxdi3i48` FOREIGN KEY (`id_etudiant`) REFERENCES `etudiants` (`id_utilisateur`),
  ADD CONSTRAINT `FKker96dne2afm5d8931mk7jg5c` FOREIGN KEY (`id_administrateur`) REFERENCES `administrateurs` (`id_utilisateur`);

--
-- Contraintes pour la table `reaction`
--
ALTER TABLE `reaction`
  ADD CONSTRAINT `FKm3v8h6rbt4ha711gw05akwp5y` FOREIGN KEY (`id_utilisateur`) REFERENCES `utilisateurs` (`id_utilisateur`),
  ADD CONSTRAINT `FKrac83qwp3pjeikyye93adgwir` FOREIGN KEY (`id_annonce`) REFERENCES `annonces` (`id_annonce`);

--
-- Contraintes pour la table `signaux`
--
ALTER TABLE `signaux`
  ADD CONSTRAINT `FK1wmiwf9jn3ly7vw0ho86h8ppy` FOREIGN KEY (`id_administrateur`) REFERENCES `administrateurs` (`id_utilisateur`),
  ADD CONSTRAINT `FKonlj7q1a744erctuiwpj3rqhs` FOREIGN KEY (`id_profil_signale`) REFERENCES `profils` (`id_profil`);
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
