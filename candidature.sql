--
-- Structure de la table `candidatures`
--

CREATE TABLE IF NOT EXISTS `candidatures` (
  `id_candidature` bigint(20) NOT NULL AUTO_INCREMENT,
  `id_offre` bigint(20) DEFAULT NULL,
  `id_etudiant` bigint(20) DEFAULT NULL,
  `date_candidature` datetime(6) DEFAULT NULL,
  `statut` varchar(255) DEFAULT NULL,
  `message_motivation` text DEFAULT NULL,
  `cv_url` varchar(255) DEFAULT NULL,
  PRIMARY KEY (`id_candidature`),
  KEY `FK_offre_candidature` (`id_offre`),
  KEY `FK_etudiant_candidature` (`id_etudiant`),
  CONSTRAINT `FK_candidature_offre` FOREIGN KEY (`id_offre`) REFERENCES `offres_stages` (`id_offre`) ON DELETE CASCADE,
  CONSTRAINT `FK_candidature_etudiant` FOREIGN KEY (`id_etudiant`) REFERENCES `etudiants` (`id_utilisateur`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- Note : Assurez-vous que la table 'offres_stages' et 'etudiants' existent avant d'exécuter ce script.
