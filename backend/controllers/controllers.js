// ============================================================
// offresController.js
// ============================================================
const db = require('../config/db');

exports.create = async (req, res) => {
  const { demande_id, montant, delai_jours, commentaire } = req.body;
  if (!demande_id || !montant) return res.status(422).json({ message: 'demande_id et montant requis.' });
  try {
    const [[vendeur]] = await db.query('SELECT id FROM vendeurs WHERE utilisateur_id = ? AND statut_valid = "valide"', [req.user.id]);
    if (!vendeur) return res.status(403).json({ message: 'Votre boutique n\'est pas encore validée.' });
    const [[demande]] = await db.query('SELECT id FROM demandes WHERE id = ? AND statut = "ouverte"', [demande_id]);
    if (!demande) return res.status(404).json({ message: 'Demande introuvable ou déjà clôturée.' });
    const [r] = await db.query(
      'INSERT INTO offres (demande_id, vendeur_id, montant, delai_jours, commentaire) VALUES (?,?,?,?,?)',
      [demande_id, vendeur.id, montant, delai_jours || null, commentaire || null]
    );
    const [[created]] = await db.query(
      `SELECT o.*, v.nom_boutique FROM offres o JOIN vendeurs v ON o.vendeur_id=v.id WHERE o.id=?`, [r.insertId]
    );
    res.status(201).json(created);
  } catch (err) { console.error(err); res.status(500).json({ message: 'Erreur serveur.' }); }
};

exports.accept = async (req, res) => {
  try {
    const [[offre]] = await db.query('SELECT o.*, d.acheteur_id FROM offres o JOIN demandes d ON o.demande_id=d.id WHERE o.id=?', [req.params.id]);
    if (!offre) return res.status(404).json({ message: 'Offre introuvable.' });
    if (offre.acheteur_id !== req.user.id) return res.status(403).json({ message: 'Non autorisé.' });
    await db.query('UPDATE offres SET statut="acceptee" WHERE id=?', [req.params.id]);
    await db.query('UPDATE demandes SET statut="en_cours" WHERE id=?', [offre.demande_id]);
    res.json({ message: 'Offre acceptée.' });
  } catch (err) { console.error(err); res.status(500).json({ message: 'Erreur serveur.' }); }
};

exports.mesOffres = async (req, res) => {
  try {
    const [[vendeur]] = await db.query('SELECT id FROM vendeurs WHERE utilisateur_id=?', [req.user.id]);
    if (!vendeur) return res.status(404).json({ message: 'Profil vendeur introuvable.' });
    const [rows] = await db.query(
      `SELECT o.*, d.materiau, d.budget, d.statut AS statut_demande
       FROM offres o JOIN demandes d ON o.demande_id=d.id
       WHERE o.vendeur_id=? ORDER BY o.date_creation DESC`,
      [vendeur.id]
    );
    res.json(rows);
  } catch (err) { console.error(err); res.status(500).json({ message: 'Erreur serveur.' }); }
};


// ============================================================
// produitsController.js
// ============================================================
const produitsCtrl = {
  list: async (req, res) => {
    try {
      const { categorie, vendeur_id } = req.query;
      let sql = `SELECT p.*, v.nom_boutique FROM produits p JOIN vendeurs v ON p.vendeur_id=v.id WHERE 1=1`;
      const params = [];
      if (categorie) { sql += ' AND p.categorie=?'; params.push(categorie); }
      if (vendeur_id) { sql += ' AND p.vendeur_id=?'; params.push(vendeur_id); }
      sql += ' ORDER BY p.date_creation DESC';
      const [rows] = await db.query(sql, params);
      res.json(rows);
    } catch (err) { console.error(err); res.status(500).json({ message: 'Erreur serveur.' }); }
  },
  mesProduits: async (req, res) => {
    try {
      const [[vendeur]] = await db.query('SELECT id FROM vendeurs WHERE utilisateur_id=?', [req.user.id]);
      if (!vendeur) return res.status(404).json({ message: 'Profil vendeur introuvable.' });
      const [rows] = await db.query('SELECT * FROM produits WHERE vendeur_id=? ORDER BY date_creation DESC', [vendeur.id]);
      res.json(rows);
    } catch (err) { console.error(err); res.status(500).json({ message: 'Erreur serveur.' }); }
  },
  create: async (req, res) => {
    const { nom, categorie, description, quantite, unite, prix } = req.body;
    if (!nom || !categorie || !prix) return res.status(422).json({ message: 'nom, catégorie et prix sont requis.' });
    try {
      const [[vendeur]] = await db.query('SELECT id FROM vendeurs WHERE utilisateur_id=?', [req.user.id]);
      if (!vendeur) return res.status(403).json({ message: 'Profil vendeur introuvable.' });
      const [r] = await db.query(
        'INSERT INTO produits (vendeur_id,nom,categorie,description,quantite,unite,prix) VALUES (?,?,?,?,?,?,?)',
        [vendeur.id, nom, categorie, description||null, quantite||0, unite||'unité', prix]
      );
      const [[created]] = await db.query('SELECT * FROM produits WHERE id=?', [r.insertId]);
      res.status(201).json(created);
    } catch (err) { console.error(err); res.status(500).json({ message: 'Erreur serveur.' }); }
  },
  update: async (req, res) => {
    try {
      const [[vendeur]] = await db.query('SELECT id FROM vendeurs WHERE utilisateur_id=?', [req.user.id]);
      const [[p]] = await db.query('SELECT * FROM produits WHERE id=?', [req.params.id]);
      if (!p) return res.status(404).json({ message: 'Produit introuvable.' });
      if (p.vendeur_id !== vendeur?.id && req.user.role !== 'admin') return res.status(403).json({ message: 'Non autorisé.' });
      const fields = ['nom','categorie','description','quantite','unite','prix','disponible'];
      const updates = []; const values = [];
      fields.forEach(f => { if (req.body[f] !== undefined) { updates.push(`${f}=?`); values.push(req.body[f]); } });
      if (!updates.length) return res.status(422).json({ message: 'Aucun champ à modifier.' });
      values.push(req.params.id);
      await db.query(`UPDATE produits SET ${updates.join(',')} WHERE id=?`, values);
      const [[updated]] = await db.query('SELECT * FROM produits WHERE id=?', [req.params.id]);
      res.json(updated);
    } catch (err) { console.error(err); res.status(500).json({ message: 'Erreur serveur.' }); }
  },
  remove: async (req, res) => {
    try {
      const [[vendeur]] = await db.query('SELECT id FROM vendeurs WHERE utilisateur_id=?', [req.user.id]);
      const [[p]] = await db.query('SELECT * FROM produits WHERE id=?', [req.params.id]);
      if (!p) return res.status(404).json({ message: 'Produit introuvable.' });
      if (p.vendeur_id !== vendeur?.id && req.user.role !== 'admin') return res.status(403).json({ message: 'Non autorisé.' });
      await db.query('DELETE FROM produits WHERE id=?', [req.params.id]);
      res.json({ message: 'Produit supprimé.' });
    } catch (err) { console.error(err); res.status(500).json({ message: 'Erreur serveur.' }); }
  },
};

// ============================================================
// messagesController.js
// ============================================================
const messagesCtrl = {
  list: async (req, res) => {
    try {
      const [rows] = await db.query(
        `SELECT m.*, u.nom AS exp_nom, u.prenom AS exp_prenom
         FROM messages m JOIN utilisateurs u ON m.expediteur_id=u.id
         WHERE m.expediteur_id=? OR m.destinataire_id=?
         ORDER BY m.date_envoi DESC`,
        [req.user.id, req.user.id]
      );
      res.json(rows);
    } catch (err) { console.error(err); res.status(500).json({ message: 'Erreur serveur.' }); }
  },
  conversation: async (req, res) => {
    try {
      const otherId = req.params.userId;
      const [rows] = await db.query(
        `SELECT m.*, u.nom AS exp_nom, u.prenom AS exp_prenom
         FROM messages m JOIN utilisateurs u ON m.expediteur_id=u.id
         WHERE (m.expediteur_id=? AND m.destinataire_id=?)
            OR (m.expediteur_id=? AND m.destinataire_id=?)
         ORDER BY m.date_envoi ASC`,
        [req.user.id, otherId, otherId, req.user.id]
      );
      await db.query('UPDATE messages SET lu=TRUE WHERE destinataire_id=? AND expediteur_id=?', [req.user.id, otherId]);
      res.json(rows);
    } catch (err) { console.error(err); res.status(500).json({ message: 'Erreur serveur.' }); }
  },
  send: async (req, res) => {
    const { destinataire_id, contenu } = req.body;
    if (!destinataire_id || !contenu?.trim()) return res.status(422).json({ message: 'destinataire_id et contenu requis.' });
    try {
      const [r] = await db.query(
        'INSERT INTO messages (expediteur_id, destinataire_id, contenu) VALUES (?,?,?)',
        [req.user.id, destinataire_id, contenu.trim()]
      );
      const [[msg]] = await db.query('SELECT * FROM messages WHERE id=?', [r.insertId]);
      res.status(201).json(msg);
    } catch (err) { console.error(err); res.status(500).json({ message: 'Erreur serveur.' }); }
  },
};

// ============================================================
// avisController.js
// ============================================================
const avisCtrl = {
  create: async (req, res) => {
    const { vendeur_id, note, commentaire } = req.body;
    if (!vendeur_id || !note) return res.status(422).json({ message: 'vendeur_id et note requis.' });
    if (note < 1 || note > 5) return res.status(422).json({ message: 'La note doit être entre 1 et 5.' });
    try {
      await db.query(
        `INSERT INTO avis (acheteur_id, vendeur_id, note, commentaire) VALUES (?,?,?,?)
         ON DUPLICATE KEY UPDATE note=VALUES(note), commentaire=VALUES(commentaire)`,
        [req.user.id, vendeur_id, note, commentaire || null]
      );
      res.status(201).json({ message: 'Avis enregistré.' });
    } catch (err) { console.error(err); res.status(500).json({ message: 'Erreur serveur.' }); }
  },
  forVendeur: async (req, res) => {
    try {
      const [rows] = await db.query(
        `SELECT a.*, u.nom, u.prenom FROM avis a JOIN utilisateurs u ON a.acheteur_id=u.id
         WHERE a.vendeur_id=? ORDER BY a.date_creation DESC`,
        [req.params.vendeurId]
      );
      const [[avg]] = await db.query('SELECT AVG(note) AS moyenne, COUNT(*) AS total FROM avis WHERE vendeur_id=?', [req.params.vendeurId]);
      res.json({ avis: rows, moyenne: parseFloat(avg.moyenne || 0).toFixed(1), total: avg.total });
    } catch (err) { console.error(err); res.status(500).json({ message: 'Erreur serveur.' }); }
  },
};

// ============================================================
// adminController.js
// ============================================================
const adminCtrl = {
  stats: async (req, res) => {
    try {
      const [[{ total_users }]] = await db.query('SELECT COUNT(*) AS total_users FROM utilisateurs');
      const [[{ total_vendeurs }]] = await db.query('SELECT COUNT(*) AS total_vendeurs FROM vendeurs');
      const [[{ vendeurs_attente }]] = await db.query('SELECT COUNT(*) AS vendeurs_attente FROM vendeurs WHERE statut_valid="en_attente"');
      const [[{ total_demandes }]] = await db.query('SELECT COUNT(*) AS total_demandes FROM demandes');
      const [[{ total_offres }]] = await db.query('SELECT COUNT(*) AS total_offres FROM offres');
      const [[{ signalements_ouverts }]] = await db.query('SELECT COUNT(*) AS signalements_ouverts FROM signalements WHERE statut="ouvert"');
      res.json({ total_users, total_vendeurs, vendeurs_attente, total_demandes, total_offres, signalements_ouverts });
    } catch (err) { console.error(err); res.status(500).json({ message: 'Erreur serveur.' }); }
  },
  users: async (req, res) => {
    try {
      const [rows] = await db.query(
        'SELECT id,nom,prenom,email,role,statut,date_creation FROM utilisateurs ORDER BY date_creation DESC'
      );
      res.json(rows);
    } catch (err) { console.error(err); res.status(500).json({ message: 'Erreur serveur.' }); }
  },
  updateUser: async (req, res) => {
    const { statut } = req.body;
    if (!statut) return res.status(422).json({ message: 'statut requis.' });
    try {
      await db.query('UPDATE utilisateurs SET statut=? WHERE id=?', [statut, req.params.id]);
      res.json({ message: 'Utilisateur mis à jour.' });
    } catch (err) { console.error(err); res.status(500).json({ message: 'Erreur serveur.' }); }
  },
  vendeursPending: async (req, res) => {
    try {
      const [rows] = await db.query(
        `SELECT v.*, u.nom, u.prenom, u.email FROM vendeurs v JOIN utilisateurs u ON v.utilisateur_id=u.id
         WHERE v.statut_valid='en_attente' ORDER BY v.id DESC`
      );
      res.json(rows);
    } catch (err) { console.error(err); res.status(500).json({ message: 'Erreur serveur.' }); }
  },
  validerVendeur: async (req, res) => {
    const { statut_valid } = req.body;
    if (!['valide','rejete'].includes(statut_valid)) return res.status(422).json({ message: 'Statut invalide.' });
    try {
      await db.query('UPDATE vendeurs SET statut_valid=?, date_validation=NOW() WHERE id=?', [statut_valid, req.params.id]);
      res.json({ message: `Vendeur ${statut_valid}.` });
    } catch (err) { console.error(err); res.status(500).json({ message: 'Erreur serveur.' }); }
  },
  signalements: async (req, res) => {
    try {
      const [rows] = await db.query(
        `SELECT s.*, u.nom, u.prenom FROM signalements s JOIN utilisateurs u ON s.utilisateur_id=u.id
         ORDER BY s.date_creation DESC`
      );
      res.json(rows);
    } catch (err) { console.error(err); res.status(500).json({ message: 'Erreur serveur.' }); }
  },
  updateSignalement: async (req, res) => {
    const { statut } = req.body;
    try {
      await db.query('UPDATE signalements SET statut=? WHERE id=?', [statut, req.params.id]);
      res.json({ message: 'Signalement mis à jour.' });
    } catch (err) { console.error(err); res.status(500).json({ message: 'Erreur serveur.' }); }
  },
};

// ============================================================
// iaController.js — module IA simple (extensible vers OpenAI)
// ============================================================
const MATERIAUX_EQUIV = {
  'ciment': ['mortier','béton prêt à l\'emploi','liant hydraulique'],
  'parpaing': ['brique pleine','brique creuse','bloc béton'],
  'carrelage': ['dalle PVC','parquet stratifié'],
  'peinture': ['enduit de façade','badigeon','lasure'],
  'fer à béton': ['treillis soudé','armature préfabriquée'],
};
const ESTIMATION_BASE = {
  'maison plain-pied 80m2': { ciment:80, 'fer à béton':200, parpaing:2000, sable:10, gravier:8 },
  'maison plain-pied 100m2': { ciment:100, 'fer à béton':250, parpaing:2500, sable:12, gravier:10 },
  'mur 10m2': { ciment:3, 'fer à béton':10, parpaing:80 },
};

const iaCtrl = {
  suggestions: async (req, res) => {
    const { materiau } = req.query;
    if (!materiau) return res.status(422).json({ message: 'materiau requis.' });
    const key = Object.keys(MATERIAUX_EQUIV).find(k => materiau.toLowerCase().includes(k));
    const alternatives = key ? MATERIAUX_EQUIV[key] : [];
    try {
      const [produits] = await db.query(
        `SELECT p.*, v.nom_boutique, COALESCE(AVG(a.note),0) AS note_vendeur
         FROM produits p JOIN vendeurs v ON p.vendeur_id=v.id
         LEFT JOIN avis a ON a.vendeur_id=p.vendeur_id
         WHERE LOWER(p.categorie) LIKE ? OR LOWER(p.nom) LIKE ?
         GROUP BY p.id ORDER BY p.prix ASC LIMIT 5`,
        [`%${materiau.toLowerCase()}%`, `%${materiau.toLowerCase()}%`]
      );
      res.json({ alternatives, produits_disponibles: produits, message: alternatives.length ? `Alternatives trouvées pour "${materiau}"` : `Aucune alternative connue pour "${materiau}".` });
    } catch (err) { console.error(err); res.status(500).json({ message: 'Erreur serveur.' }); }
  },
  estimation: async (req, res) => {
    const { type_projet, surface } = req.body;
    if (!type_projet) return res.status(422).json({ message: 'type_projet requis.' });
    const key = Object.keys(ESTIMATION_BASE).find(k => type_projet.toLowerCase().includes(k.split(' ').slice(-2)[0]));
    const base = key ? ESTIMATION_BASE[key] : null;
    const surfaceFactor = surface && base ? surface / parseInt(key.match(/\d+/)?.[0] || 80) : 1;
    const estimation = base
      ? Object.fromEntries(Object.entries(base).map(([k, v]) => [k, Math.ceil(v * surfaceFactor)]))
      : null;
    res.json({
      type_projet, surface: surface || null,
      estimation,
      message: estimation ? `Estimation pour ${type_projet}${surface ? ` (${surface}m²)` : ''}` : 'Projet non reconnu. Décrivez davantage votre besoin.',
      note: 'Cette estimation est indicative et ne remplace pas un devis professionnel.'
    });
  },
};

const offresCtrl = {
  create: exports.create,
  accept: exports.accept,
  mesOffres: exports.mesOffres,
};

module.exports = { offresCtrl, produitsCtrl, messagesCtrl, avisCtrl, adminCtrl, iaCtrl };
