# 🚀 Comment lancer BuildMarket

## ❌ CE QUI NE FONCTIONNE PAS
`http://localhost/BuildMarket_fullstack/buildmarket.php` → **N'existe pas.**

Ce projet n'est **PAS du PHP**. C'est une application **React + Node.js**.
Il ne se lance PAS via XAMPP/Apache comme un fichier `.php`.

---

## ✅ CE QU'IL FAUT FAIRE

### Prérequis
- [Node.js 18+](https://nodejs.org) installé
- MySQL 8.0+ ou XAMPP (pour MySQL uniquement, pas Apache)

---

### Étape 1 — Base de données MySQL

Ouvrez phpMyAdmin ou le terminal MySQL et exécutez :

```sql
-- Dans phpMyAdmin : onglet SQL → coller le contenu de backend/config/schema.sql
-- Ou en ligne de commande :
mysql -u root -p < backend/config/schema.sql
```

Cela crée la base `buildmarket` avec toutes les tables et un compte admin.

**Compte admin :**
- Email : `admin@buildmarket.sn`
- Mot de passe : `Admin1234!`

---

### Étape 2 — Configurer le backend

Dans le dossier `backend/`, copiez `.env.example` vers `.env` :

```bash
cd backend
copy .env.example .env      # Windows
# ou : cp .env.example .env  # Mac/Linux
```

Éditez `.env` et renseignez votre mot de passe MySQL :

```
PORT=5000
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=VOTRE_MOT_DE_PASSE_MYSQL
DB_NAME=buildmarket
JWT_SECRET=buildmarket_jwt_secret_change_this
JWT_EXPIRES_IN=7d
NODE_ENV=development
FRONTEND_URL=http://localhost:5173
```

---

### Étape 3 — Lancer le backend

```bash
cd backend
npm install
npm run dev
```

→ Le serveur API démarre sur **http://localhost:5000**

---

### Étape 4 — Lancer le frontend

Ouvrez un **nouveau terminal** :

```bash
cd frontend
npm install
npm run dev
```

→ L'application s'ouvre sur **http://localhost:5173**

---

## 📌 Résumé (après la première installation)

| Terminal | Commande | Résultat |
|----------|----------|----------|
| Terminal 1 | `cd backend && npm run dev` | API sur :5000 |
| Terminal 2 | `cd frontend && npm run dev` | App sur :5173 |

**Ouvrir dans le navigateur : http://localhost:5173**

---

## 🔧 XAMPP — Utiliser uniquement MySQL

Si tu utilises XAMPP :
1. Démarre **MySQL uniquement** (pas Apache)
2. Va sur phpMyAdmin : http://localhost/phpmyadmin
3. Importe le fichier `backend/config/schema.sql`
4. Puis lance backend et frontend comme expliqué ci-dessus

