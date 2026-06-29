-- Initialisation du Schéma
-- Note : hibernate ddl-auto=update s'occupera de créer les tables et gérer l'héritage JOINED.
-- Vous pouvez définir ci-dessous des extensions PostgreSQL ou des vues spécifiques si nécessaire.

-- CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Table de test ou configuration initiale
CREATE TABLE IF NOT EXISTS system_config (
    id INT AUTO_INCREMENT PRIMARY KEY,
    config_key VARCHAR(100) NOT NULL,
    config_value VARCHAR(255) NOT NULL,
    UNIQUE KEY (config_key)
);

-- Insertion de configuration par défaut
INSERT IGNORE INTO system_config (config_key, config_value) VALUES ('app_name', 'Mini LinkedIn Academique');
