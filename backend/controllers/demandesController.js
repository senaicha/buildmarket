const db = require('../config/db');
const { validationResult } = require('express-validator');

// GET /api/demandes — liste (acheteur: les siennes | vendeur/admin: toutes ouvertes)
exports.list = async (req, res) => {
  try {
    let rows;
    if (req.user.role === 'acheteur') {
      [rows] = await db.query(
        `SELECT d.*, u.nom, u.prenom 
         FROM demandes d JOIN utilisateurs u ON d.acheteur_id = u.id
         WHERE d.acheteur_id = ? ORDER BY d.date_creation DESC`,
        [req.user.id]
      );
    } else {
      const statut = req.query.statut || 'ouverte';
      [rows] = await db.query(
        `SELECT d.*, u.nom, u.prenom
         FROM demandes d JOIN utilisateurs u ON d.acheteur_id = u.id
         WHERE d.statut = ? ORDER BY d.date_creation DESC`,
        [statut]
      );
    }
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Erreur serveur.' });
  }
};

// GET /api/demandes/:id
exports.getOne = async (req, res) => {
  try {
    const [[demande]] = await db.query(
      `SELECT d.*, u.nom, u.prenom, u.email, u.telephone
       FROM demandes d JOIN utilisateurs u ON d.acheteur_id = u.id
       WHERE d.id = ?`,
      [req.params.id]
    );
    if (!demande) return res.status(404).json({ message: 'Demande introuvable.' });

    const [offres] = await db.query(
      `SELECT o.*, v.nom_boutique, v.utilisateur_id,
              u.nom AS vendeur_nom, u.prenom AS vendeur_prenom,
              COALESCE(AVG(a.note), 0) AS note_moyenne, COUNT(a.id) AS nb_avis
       FROM offres o
       JOIN vendeurs v ON o.vendeur_id = v.id
       JOIN utilisateurs u ON v.utilisateur_id = u.id
       LEFT JOIN avis a ON a.vendeur_id = o.vendeur_id
       WHERE o.demande_id = ?
       GROUP BY o.id`,
      [req.params.id]
    );
    res.json({ demande, offres });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Erreur serveur.' });
  }
};

// POST /api/demandes
exports.create = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(422).json({ errors: errors.array() });

  const { materiau, categorie, quantite, unite, budget, description, localisation } = req.body;
  try {
    const [result] = await db.query(
      `INSERT INTO demandes (acheteur_id, materiau, categorie, quantite, unite, budget, description, localisation)
       VALUES (?,?,?,?,?,?,?,?)`,
      [req.user.id, materiau, categorie || null, quantite || null, unite || 'unité', budget || null, description || null, localisation || null]
    );
    const [[created]] = await db.query('SELECT * FROM demandes WHERE id = ?', [result.insertId]);
    res.status(201).json(created);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Erreur serveur.' });
  }
};

// PUT /api/demandes/:id
exports.update = async (req, res) => {
  try {
    const [[demande]] = await db.query('SELECT * FROM demandes WHERE id = ?', [req.params.id]);
    if (!demande) return res.status(404).json({ message: 'Demande introuvable.' });
    if (demande.acheteur_id !== req.user.id && req.user.role !== 'admin')
      return res.status(403).json({ message: 'Non autorisé.' });

    const fields = ['materiau','categorie','quantite','unite','budget','description','localisation','statut'];
    const updates = [];
    const values = [];
    fields.forEach(f => { if (req.body[f] !== undefined) { updates.push(`${f}=?`); values.push(req.body[f]); } });
    if (!updates.length) return res.status(422).json({ message: 'Aucun champ à mettre à jour.' });

    values.push(req.params.id);
    await db.query(`UPDATE demandes SET ${updates.join(',')} WHERE id=?`, values);
    const [[updated]] = await db.query('SELECT * FROM demandes WHERE id = ?', [req.params.id]);
    res.json(updated);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Erreur serveur.' });
  }
};

// DELETE /api/demandes/:id
exports.remove = async (req, res) => {
  try {
    const [[demande]] = await db.query('SELECT * FROM demandes WHERE id = ?', [req.params.id]);
    if (!demande) return res.status(404).json({ message: 'Demande introuvable.' });
    if (demande.acheteur_id !== req.user.id && req.user.role !== 'admin')
      return res.status(403).json({ message: 'Non autorisé.' });
    await db.query('DELETE FROM demandes WHERE id = ?', [req.params.id]);
    res.json({ message: 'Demande supprimée.' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Erreur serveur.' });
  }
};
