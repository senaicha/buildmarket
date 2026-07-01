const bcrypt  = require('bcryptjs');
const jwt     = require('jsonwebtoken');
const db      = require('../config/db');
const { validationResult } = require('express-validator');

const signToken = (user) =>
  jwt.sign(
    { id: user.id, email: user.email, role: user.role, nom: user.nom, prenom: user.prenom },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
  );

// POST /api/auth/register
exports.register = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(422).json({ errors: errors.array() });

  const { nom, prenom, email, mot_de_passe, role = 'acheteur', telephone, localisation, nom_boutique, description } = req.body;

  const conn = await db.getConnection();
  try {
    await conn.beginTransaction();

    const [existing] = await conn.query('SELECT id FROM utilisateurs WHERE email = ?', [email]);
    if (existing.length) {
      await conn.rollback();
      return res.status(409).json({ message: 'Cet email est déjà utilisé.' });
    }

    const hash = await bcrypt.hash(mot_de_passe, 12);
    const [result] = await conn.query(
      'INSERT INTO utilisateurs (nom, prenom, email, mot_de_passe, role, telephone, localisation) VALUES (?,?,?,?,?,?,?)',
      [nom, prenom, email, hash, role, telephone || null, localisation || null]
    );
    const userId = result.insertId;

    if (role === 'vendeur') {
      if (!nom_boutique) {
        await conn.rollback();
        return res.status(422).json({ message: 'Le nom de boutique est requis pour les vendeurs.' });
      }
      await conn.query(
        'INSERT INTO vendeurs (utilisateur_id, nom_boutique, description) VALUES (?,?,?)',
        [userId, nom_boutique, description || null]
      );
    }

    await conn.commit();

    const [[user]] = await conn.query(
      'SELECT id, nom, prenom, email, role, telephone, localisation FROM utilisateurs WHERE id = ?',
      [userId]
    );
    res.status(201).json({ message: 'Compte créé avec succès.', token: signToken(user), user });
  } catch (err) {
    await conn.rollback();
    console.error(err);
    res.status(500).json({ message: 'Erreur serveur.' });
  } finally {
    conn.release();
  }
};

// POST /api/auth/login
exports.login = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(422).json({ errors: errors.array() });

  const { email, mot_de_passe } = req.body;
  try {
    const [[user]] = await db.query(
      'SELECT id, nom, prenom, email, mot_de_passe, role, statut FROM utilisateurs WHERE email = ?',
      [email]
    );
    if (!user) return res.status(401).json({ message: 'Email ou mot de passe incorrect.' });
    if (user.statut !== 'actif') return res.status(403).json({ message: 'Compte suspendu ou inactif.' });

    const match = await bcrypt.compare(mot_de_passe, user.mot_de_passe);
    if (!match) return res.status(401).json({ message: 'Email ou mot de passe incorrect.' });

    const { mot_de_passe: _, statut: __, ...safeUser } = user;
    res.json({ token: signToken(safeUser), user: safeUser });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Erreur serveur.' });
  }
};

// GET /api/auth/me
exports.me = async (req, res) => {
  try {
    const [[user]] = await db.query(
      'SELECT id, nom, prenom, email, role, telephone, localisation, date_creation FROM utilisateurs WHERE id = ?',
      [req.user.id]
    );
    if (!user) return res.status(404).json({ message: 'Utilisateur introuvable.' });

    let vendeurInfo = null;
    if (user.role === 'vendeur') {
      const [[v]] = await db.query('SELECT * FROM vendeurs WHERE utilisateur_id = ?', [user.id]);
      vendeurInfo = v || null;
    }
    res.json({ user, vendeur: vendeurInfo });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Erreur serveur.' });
  }
};
