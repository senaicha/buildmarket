# BuildMarket — Application Full-Stack

Plateforme de mise en relation entre acheteurs et vendeurs de matériaux de construction, assistée par intelligence artificielle.

---

## Architecture

```
buildmarket/
├── backend/                  # API REST — Node.js + Express + MySQL
│   ├── config/
│   │   ├── db.js             # Connexion MySQL (pool)
│   │   └── schema.sql        # Schéma complet de la base de données
│   ├── controllers/
│   │   ├── authController.js        # Inscription, connexion, profil
│   │   ├── demandesController.js    # CRUD demandes
│   │   └── controllers.js           # Offres, Produits, Messages, Avis, Admin, IA
│   ├── middleware/
│   │   └── auth.js           # Vérification JWT + contrôle des rôles
│   ├── routes/
│   │   └── api.js            # Toutes les routes API REST
│   ├── server.js             # Point d'entrée Express
│   ├── .env.example          # Variables d'environnement (à copier en .env)
│   └── package.json
│
└── frontend/                 # Interface — React + Vite + Tailwind CSS
    ├── src/
    │   ├── api/
    │   │   └── client.js     # Instance Axios avec intercepteurs JWT
    │   ├── components/
    │   │   ├── common/
    │   │   │   └── UI.jsx    # Tous les composants réutilisables (icônes, cartes, modales...)
    │   │   └── layout/
    │   │       └── AppLayout.jsx  # Sidebar + topbar (layout principal)
    │   ├── context/
    │   │   └── AuthContext.jsx    # Gestion de l'état d'authentification global
    │   ├── pages/
    │   │   ├── Landing.jsx        # Page d'accueil publique
    │   │   ├── Auth.jsx           # Connexion + Inscription
    │   │   ├── buyer/
    │   │   │   └── BuyerPages.jsx # Dashboard, Demandes, Messages, Assistant IA
    │   │   ├── seller/
    │   │   │   └── SellerPages.jsx # Dashboard, Catalogue, Demandes, Stats
    │   │   └── admin/
    │   │       └── AdminPages.jsx  # Dashboard, Utilisateurs, Validation, Signalements
    │   ├── styles/
    │   │   └── index.css     # Design system Tailwind (design tokens du prototype)
    │   ├── App.jsx           # Router React avec routes protégées par rôle
    │   └── main.jsx          # Point d'entrée React
    ├── index.html
    ├── vite.config.js
    ├── tailwind.config.js
    ├── postcss.config.js
    └── package.json
```

---

## Prérequis

- Node.js 18+
- MySQL 8.0+ (ou MariaDB 10.6+)
- npm ou yarn

---

## Installation

### 1. Cloner ou extraire le projet

```bash
cd buildmarket
```

### 2. Configurer la base de données

Connectez-vous à MySQL et exécutez le schéma :

```bash
mysql -u root -p < backend/config/schema.sql
```

Cela crée la base `buildmarket` avec toutes les tables et un compte admin initial.

**Compte admin par défaut :**
- Email : `admin@buildmarket.sn`
- Mot de passe : `Admin1234!`

### 3. Configurer le backend

```bash
cd backend
cp .env.example .env
```

Éditez `.env` avec vos valeurs :

```env
PORT=5000
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=votre_mot_de_passe_mysql
DB_NAME=buildmarket
JWT_SECRET=changez_ce_secret_en_production
JWT_EXPIRES_IN=7d
NODE_ENV=development
```

Installez les dépendances et démarrez :

```bash
npm install
npm run dev
```

L'API sera disponible sur `http://localhost:5000`.

### 4. Configurer le frontend

```bash
cd ../frontend
npm install
npm run dev
```

L'interface sera disponible sur `http://localhost:5173`.

---

## Lancer le projet (résumé)

**Terminal 1 — Backend :**
```bash
cd buildmarket/backend && npm run dev
```

**Terminal 2 — Frontend :**
```bash
cd buildmarket/frontend && npm run dev
```

Puis ouvrez `http://localhost:5173` dans votre navigateur.

---

## Comptes de test

Après installation, le seul compte prédéfini est l'admin.
Créez vos comptes acheteur et vendeur depuis l'interface (`/register`).

Les vendeurs doivent être validés par l'admin avant d'accéder à leur espace complet.

---

## Routes API disponibles

### Authentification
| Méthode | Route              | Description                      |
|---------|--------------------|----------------------------------|
| POST    | /api/auth/register | Inscription acheteur ou vendeur  |
| POST    | /api/auth/login    | Connexion                        |
| GET     | /api/auth/me       | Profil de l'utilisateur connecté |
| PUT     | /api/profil        | Modifier son profil              |

### Demandes
| Méthode | Route              | Description                      |
|---------|--------------------|----------------------------------|
| GET     | /api/demandes      | Liste des demandes               |
| GET     | /api/demandes/:id  | Détail + offres d'une demande    |
| POST    | /api/demandes      | Publier une demande (acheteur)   |
| PUT     | /api/demandes/:id  | Modifier une demande             |
| DELETE  | /api/demandes/:id  | Supprimer une demande            |

### Offres
| Méthode | Route                    | Description                   |
|---------|--------------------------|-------------------------------|
| POST    | /api/offres              | Soumettre une offre (vendeur) |
| PUT     | /api/offres/:id/accepter | Accepter une offre (acheteur) |
| GET     | /api/mes-offres          | Offres soumises par le vendeur|

### Produits
| Méthode | Route             | Description                   |
|---------|-------------------|-------------------------------|
| GET     | /api/produits     | Catalogue (filtrable)         |
| GET     | /api/mes-produits | Produits du vendeur connecté  |
| POST    | /api/produits     | Ajouter un produit            |
| PUT     | /api/produits/:id | Modifier un produit           |
| DELETE  | /api/produits/:id | Supprimer un produit          |

### Messages
| Méthode | Route                 | Description              |
|---------|-----------------------|--------------------------|
| GET     | /api/messages         | Liste des conversations  |
| GET     | /api/messages/:userId | Conversation avec un user|
| POST    | /api/messages         | Envoyer un message       |

### Avis
| Méthode | Route                        | Description               |
|---------|------------------------------|---------------------------|
| POST    | /api/avis                    | Laisser un avis           |
| GET     | /api/avis/vendeur/:vendeurId | Avis d'un vendeur         |

### IA
| Méthode | Route              | Description                        |
|---------|--------------------|------------------------------------|
| GET     | /api/ia/suggestions| Alternatives à un matériau         |
| POST    | /api/ia/estimation | Estimation des besoins d'un projet |

### Admin
| Méthode | Route                         | Description                    |
|---------|-------------------------------|--------------------------------|
| GET     | /api/admin/stats              | Statistiques globales          |
| GET     | /api/admin/users              | Liste des utilisateurs         |
| PUT     | /api/admin/users/:id          | Changer le statut d'un compte  |
| GET     | /api/admin/vendeurs-pending   | Vendeurs en attente validation |
| PUT     | /api/admin/vendeurs/:id/valider | Valider ou rejeter un vendeur|
| GET     | /api/admin/signalements       | Liste des signalements         |
| PUT     | /api/admin/signalements/:id   | Mettre à jour un signalement   |

---

## Extension IA vers OpenAI

Pour connecter l'API OpenAI plus tard, modifiez `backend/controllers/controllers.js`
dans la section `iaCtrl`. Remplacez la logique statique par :

```javascript
const { OpenAI } = require('openai');
const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

// Dans iaCtrl.suggestions :
const completion = await openai.chat.completions.create({
  model: 'gpt-4o-mini',
  messages: [{ role: 'user', content: `Donne des alternatives au matériau : ${materiau}` }]
});
```

Ajoutez `OPENAI_API_KEY=sk-...` dans votre `.env`.

---

## Build pour la production

```bash
# Backend
cd backend && NODE_ENV=production node server.js

# Frontend
cd frontend && npm run build
# Les fichiers sont générés dans frontend/dist/
# Servez-les avec Nginx ou via Express static
```
