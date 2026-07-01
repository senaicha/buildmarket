-- ============================================================
-- BuildMarket — Schéma de base de données
-- MySQL 8.0+ / MariaDB 10.6+
-- ============================================================

CREATE DATABASE IF NOT EXISTS buildmarket CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE buildmarket;

-- ── UTILISATEURS ──────────────────────────────────────────
CREATE TABLE IF NOT EXISTS utilisateurs (
  id            INT AUTO_INCREMENT PRIMARY KEY,
  nom           VARCHAR(100)  NOT NULL,
  prenom        VARCHAR(100)  NOT NULL,
  email         VARCHAR(255)  NOT NULL UNIQUE,
  mot_de_passe  VARCHAR(255)  NOT NULL,
  role          ENUM('acheteur','vendeur','admin') NOT NULL DEFAULT 'acheteur',
  telephone     VARCHAR(20),
  localisation  VARCHAR(255),
  statut        ENUM('actif','inactif','suspendu') NOT NULL DEFAULT 'actif',
  date_creation TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  date_maj      TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- ── VENDEURS (extension de utilisateurs) ──────────────────
CREATE TABLE IF NOT EXISTS vendeurs (
  id              INT AUTO_INCREMENT PRIMARY KEY,
  utilisateur_id  INT NOT NULL UNIQUE,
  nom_boutique    VARCHAR(255) NOT NULL,
  description     TEXT,
  adresse         VARCHAR(500),
  statut_valid    ENUM('en_attente','valide','rejete') NOT NULL DEFAULT 'en_attente',
  date_validation TIMESTAMP NULL,
  FOREIGN KEY (utilisateur_id) REFERENCES utilisateurs(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- ── PRODUITS ──────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS produits (
  id           INT AUTO_INCREMENT PRIMARY KEY,
  vendeur_id   INT NOT NULL,
  nom          VARCHAR(255) NOT NULL,
  categorie    VARCHAR(100) NOT NULL,
  description  TEXT,
  quantite     DECIMAL(10,2) NOT NULL DEFAULT 0,
  unite        VARCHAR(50) NOT NULL DEFAULT 'unité',
  prix         DECIMAL(12,2) NOT NULL,
  disponible   BOOLEAN NOT NULL DEFAULT TRUE,
  date_creation TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  date_maj     TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (vendeur_id) REFERENCES vendeurs(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- ── DEMANDES ──────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS demandes (
  id            INT AUTO_INCREMENT PRIMARY KEY,
  acheteur_id   INT NOT NULL,
  materiau      VARCHAR(255) NOT NULL,
  categorie     VARCHAR(100),
  quantite      DECIMAL(10,2),
  unite         VARCHAR(50) DEFAULT 'unité',
  budget        DECIMAL(12,2),
  description   TEXT,
  localisation  VARCHAR(255),
  statut        ENUM('ouverte','en_cours','cloturee') NOT NULL DEFAULT 'ouverte',
  date_creation TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  date_maj      TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (acheteur_id) REFERENCES utilisateurs(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- ── OFFRES ────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS offres (
  id            INT AUTO_INCREMENT PRIMARY KEY,
  demande_id    INT NOT NULL,
  vendeur_id    INT NOT NULL,
  montant       DECIMAL(12,2) NOT NULL,
  delai_jours   INT,
  commentaire   TEXT,
  statut        ENUM('en_attente','acceptee','refusee') NOT NULL DEFAULT 'en_attente',
  date_creation TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (demande_id) REFERENCES demandes(id) ON DELETE CASCADE,
  FOREIGN KEY (vendeur_id) REFERENCES vendeurs(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- ── MESSAGES ──────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS messages (
  id              INT AUTO_INCREMENT PRIMARY KEY,
  expediteur_id   INT NOT NULL,
  destinataire_id INT NOT NULL,
  contenu         TEXT NOT NULL,
  lu              BOOLEAN NOT NULL DEFAULT FALSE,
  date_envoi      TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (expediteur_id)   REFERENCES utilisateurs(id) ON DELETE CASCADE,
  FOREIGN KEY (destinataire_id) REFERENCES utilisateurs(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- ── AVIS ──────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS avis (
  id            INT AUTO_INCREMENT PRIMARY KEY,
  acheteur_id   INT NOT NULL,
  vendeur_id    INT NOT NULL,
  note          TINYINT NOT NULL CHECK (note BETWEEN 1 AND 5),
  commentaire   TEXT,
  date_creation TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY unique_avis (acheteur_id, vendeur_id),
  FOREIGN KEY (acheteur_id) REFERENCES utilisateurs(id) ON DELETE CASCADE,
  FOREIGN KEY (vendeur_id)  REFERENCES vendeurs(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- ── SIGNALEMENTS ──────────────────────────────────────────
CREATE TABLE IF NOT EXISTS signalements (
  id             INT AUTO_INCREMENT PRIMARY KEY,
  utilisateur_id INT NOT NULL,
  cible_type     ENUM('utilisateur','produit','demande','offre') NOT NULL,
  cible_id       INT NOT NULL,
  description    TEXT NOT NULL,
  statut         ENUM('ouvert','en_traitement','resolu','rejete') NOT NULL DEFAULT 'ouvert',
  date_creation  TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  date_maj       TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (utilisateur_id) REFERENCES utilisateurs(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- ── ADMIN INITIAL ─────────────────────────────────────────
-- Mot de passe : Admin1234!
-- Pour recréer ce hash : node -e "require('bcryptjs').hash('Admin1234!',10).then(console.log)"
INSERT INTO utilisateurs (nom, prenom, email, mot_de_passe, role)
SELECT 'Admin', 'BuildMarket', 'admin@buildmarket.sn',
  '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', 'admin'
WHERE NOT EXISTS (
  SELECT 1 FROM utilisateurs WHERE email = 'admin@buildmarket.sn'
);
