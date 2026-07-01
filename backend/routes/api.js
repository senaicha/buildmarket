const router = require('express').Router();
const { body } = require('express-validator');
const { auth, requireRole } = require('../middleware/auth');
const authCtrl = require('../controllers/authController');
const demandesCtrl = require('../controllers/demandesController');
const { offresCtrl, produitsCtrl, messagesCtrl, avisCtrl, adminCtrl, iaCtrl } = require('../controllers/controllers');

// ── AUTH ──────────────────────────────────────────────────
router.post('/auth/register', [
  body('nom').trim().notEmpty().withMessage('Nom requis.'),
  body('prenom').trim().notEmpty().withMessage('Prénom requis.'),
  body('email').isEmail().withMessage('Email invalide.'),
  body('mot_de_passe').isLength({ min: 8 }).withMessage('Mot de passe min 8 caractères.'),
  body('role').optional().isIn(['acheteur','vendeur']).withMessage('Rôle invalide.'),
], authCtrl.register);

router.post('/auth/login', [
  body('email').isEmail().withMessage('Email invalide.'),
  body('mot_de_passe').notEmpty().withMessage('Mot de passe requis.'),
], authCtrl.login);

router.get('/auth/me', auth, authCtrl.me);

// ── PROFIL ────────────────────────────────────────────────
router.put('/profil', auth, async (req, res) => {
  const { nom, prenom, telephone, localisation } = req.body;
  const db = require('../config/db');
  try {
    await db.query('UPDATE utilisateurs SET nom=COALESCE(?,nom), prenom=COALESCE(?,prenom), telephone=COALESCE(?,telephone), localisation=COALESCE(?,localisation) WHERE id=?',
      [nom, prenom, telephone, localisation, req.user.id]);
    if (req.user.role === 'vendeur') {
      const { nom_boutique, description } = req.body;
      if (nom_boutique || description !== undefined) {
        await db.query('UPDATE vendeurs SET nom_boutique=COALESCE(?,nom_boutique), description=COALESCE(?,description) WHERE utilisateur_id=?',
          [nom_boutique, description, req.user.id]);
      }
    }
    res.json({ message: 'Profil mis à jour.' });
  } catch(err){ console.error(err); res.status(500).json({ message: 'Erreur serveur.' }); }
});

// ── DEMANDES ──────────────────────────────────────────────
router.get('/demandes', auth, demandesCtrl.list);
router.get('/demandes/:id', auth, demandesCtrl.getOne);
router.post('/demandes', auth, requireRole('acheteur'), [
  body('materiau').trim().notEmpty().withMessage('Matériau requis.'),
], demandesCtrl.create);
router.put('/demandes/:id', auth, demandesCtrl.update);
router.delete('/demandes/:id', auth, demandesCtrl.remove);

// ── OFFRES ────────────────────────────────────────────────
router.post('/offres', auth, requireRole('vendeur'), offresCtrl.create);
router.put('/offres/:id/accepter', auth, requireRole('acheteur'), offresCtrl.accept);
router.get('/mes-offres', auth, requireRole('vendeur'), offresCtrl.mesOffres);

// ── PRODUITS ──────────────────────────────────────────────
router.get('/produits', auth, produitsCtrl.list);
router.get('/mes-produits', auth, requireRole('vendeur'), produitsCtrl.mesProduits);
router.post('/produits', auth, requireRole('vendeur'), produitsCtrl.create);
router.put('/produits/:id', auth, requireRole('vendeur','admin'), produitsCtrl.update);
router.delete('/produits/:id', auth, requireRole('vendeur','admin'), produitsCtrl.remove);

// ── MESSAGES ──────────────────────────────────────────────
router.get('/messages', auth, messagesCtrl.list);
router.get('/messages/:userId', auth, messagesCtrl.conversation);
router.post('/messages', auth, messagesCtrl.send);

// ── AVIS ──────────────────────────────────────────────────
router.post('/avis', auth, requireRole('acheteur'), avisCtrl.create);
router.get('/avis/vendeur/:vendeurId', auth, avisCtrl.forVendeur);

// ── SIGNALEMENTS ──────────────────────────────────────────
router.post('/signalements', auth, async (req, res) => {
  const { cible_type, cible_id, description } = req.body;
  if (!cible_type || !cible_id || !description) return res.status(422).json({ message: 'Champs requis manquants.' });
  const db = require('../config/db');
  try {
    await db.query('INSERT INTO signalements (utilisateur_id, cible_type, cible_id, description) VALUES (?,?,?,?)',
      [req.user.id, cible_type, cible_id, description]);
    res.status(201).json({ message: 'Signalement enregistré.' });
  } catch(err){ res.status(500).json({ message: 'Erreur serveur.' }); }
});

// ── STATS VENDEUR ─────────────────────────────────────────
router.get('/vendeur/stats', auth, requireRole('vendeur'), async (req, res) => {
  const db = require('../config/db');
  try {
    const [[v]] = await db.query('SELECT id FROM vendeurs WHERE utilisateur_id=?', [req.user.id]);
    if (!v) return res.status(404).json({ message: 'Profil vendeur introuvable.' });
    const [[{ nb_produits }]] = await db.query('SELECT COUNT(*) AS nb_produits FROM produits WHERE vendeur_id=?', [v.id]);
    const [[{ nb_offres }]] = await db.query('SELECT COUNT(*) AS nb_offres FROM offres WHERE vendeur_id=?', [v.id]);
    const [[{ nb_acceptees }]] = await db.query('SELECT COUNT(*) AS nb_acceptees FROM offres WHERE vendeur_id=? AND statut="acceptee"', [v.id]);
    const [[{ note_moy }]] = await db.query('SELECT COALESCE(AVG(note),0) AS note_moy FROM avis WHERE vendeur_id=?', [v.id]);
    res.json({ nb_produits, nb_offres, nb_acceptees, note_moyenne: parseFloat(note_moy).toFixed(1) });
  } catch(err){ res.status(500).json({ message: 'Erreur serveur.' }); }
});

// ── ADMIN ─────────────────────────────────────────────────
router.get('/admin/stats', auth, requireRole('admin'), adminCtrl.stats);
router.get('/admin/users', auth, requireRole('admin'), adminCtrl.users);
router.put('/admin/users/:id', auth, requireRole('admin'), adminCtrl.updateUser);
router.get('/admin/vendeurs-pending', auth, requireRole('admin'), adminCtrl.vendeursPending);
router.put('/admin/vendeurs/:id/valider', auth, requireRole('admin'), adminCtrl.validerVendeur);
router.get('/admin/signalements', auth, requireRole('admin'), adminCtrl.signalements);
router.put('/admin/signalements/:id', auth, requireRole('admin'), adminCtrl.updateSignalement);

// ── IA ────────────────────────────────────────────────────
router.get('/ia/suggestions', auth, iaCtrl.suggestions);
router.post('/ia/estimation', auth, iaCtrl.estimation);

module.exports = router;
