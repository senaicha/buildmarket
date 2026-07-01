import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../../api/client';
import { useAuth } from '../../context/AuthContext';
import AppLayout from '../../components/layout/AppLayout';
import { StatCard, EmptyState, Spinner, StatusPill, Modal, Toast,
         IcBox, IcList, IcChart, IcMsg, IcPlus, IcEdit, IcTrash,
         IcCheck, IcX, IcChevR, IcAlert, IcPackage } from '../../components/common/UI';

// ── SELLER DASHBOARD ──────────────────────────────────────
export function SellerDashboard() {
  const { user, vendeur } = useAuth();
  const [stats, setStats]     = useState(null);
  const [demandes, setDemandes] = useState([]);
  const [loading, setLoading]   = useState(true);

  useEffect(() => {
    Promise.all([
      api.get('/vendeur/stats'),
      api.get('/demandes?statut=ouverte'),
    ]).then(([s, d]) => { setStats(s.data); setDemandes(d.data); })
      .finally(() => setLoading(false));
  }, []);

  if (vendeur && vendeur.statut_valid === 'en_attente') {
    return (
      <AppLayout>
        <div className="max-w-[500px] card card-pad text-center py-14">
          <div className="w-12 h-12 rounded-[12px] bg-gray-100 flex items-center justify-center mx-auto mb-4">
            <IcAlert size={22} className="text-gray-500" />
          </div>
          <div className="text-[16px] font-bold mb-2">Validation en cours</div>
          <p className="text-[13px] text-gray-500 leading-relaxed">
            Votre boutique est en cours de validation par l'administrateur.
            Vous recevrez un accès complet dès que votre compte sera approuvé.
          </p>
        </div>
      </AppLayout>
    );
  }

  return (
    <AppLayout>
      <div className="mb-6">
        <h1 className="text-[20px] font-bold tracking-tight">Tableau de bord vendeur</h1>
        <p className="text-[13px] text-gray-500 mt-0.5">{vendeur?.nom_boutique} · {user?.prenom} {user?.nom}</p>
      </div>

      {loading ? <Spinner /> : (
        <>
          <div className="grid sm:grid-cols-2 md:grid-cols-4 gap-4 mb-6">
            <StatCard label="Produits" value={stats?.nb_produits ?? 0} icon={IcBox} />
            <StatCard label="Offres soumises" value={stats?.nb_offres ?? 0} icon={IcList} />
            <StatCard label="Offres acceptées" value={stats?.nb_acceptees ?? 0} icon={IcCheck} />
            <StatCard label="Note moyenne" value={`${stats?.note_moyenne ?? '0.0'} ★`} icon={IcChart} />
          </div>

          <div className="grid md:grid-cols-3 gap-5">
            <div className="md:col-span-2 card">
              <div className="px-5 py-4 border-b border-gray-200 flex justify-between items-center">
                <div className="text-[14.5px] font-bold">Demandes récentes</div>
                <Link to="/seller/demandes" className="btn btn-ghost btn-sm">Tout voir <IcChevR size={14} /></Link>
              </div>
              {demandes.length === 0 ? (
                <EmptyState icon={IcList} title="Aucune demande ouverte" text="Les acheteurs publient de nouvelles demandes régulièrement." />
              ) : (
                <table className="w-full">
                  <thead><tr>
                    <th className="tbl-head">Matériau</th>
                    <th className="tbl-head">Budget</th>
                    <th className="tbl-head">Localisation</th>
                    <th className="tbl-head"></th>
                  </tr></thead>
                  <tbody>
                    {demandes.slice(0, 5).map(d => (
                      <tr key={d.id} className="tbl-row">
                        <td className="tbl-cell font-semibold">{d.materiau}</td>
                        <td className="tbl-cell">{d.budget ? `${Number(d.budget).toLocaleString()} FCFA` : '—'}</td>
                        <td className="tbl-cell text-gray-500">{d.localisation || '—'}</td>
                        <td className="tbl-cell">
                          <Link to="/seller/demandes" className="btn btn-secondary btn-sm">Répondre</Link>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>

            <div className="flex flex-col gap-4">
              <div className="card card-pad">
                <div className="text-[13px] font-bold mb-4">Actions rapides</div>
                <div className="flex flex-col gap-2">
                  <Link to="/seller/produits" className="btn btn-secondary btn-block btn-sm"><IcBox size={14} /> Gérer le catalogue</Link>
                  <Link to="/seller/demandes" className="btn btn-primary btn-block btn-sm"><IcList size={14} /> Consulter les demandes</Link>
                </div>
              </div>
              <div className="card card-pad">
                <div className="text-[13px] font-bold mb-1">Votre boutique</div>
                <div className="text-[12.5px] text-gray-500 mb-3">{vendeur?.description || 'Aucune description.'}</div>
                <StatusPill status={vendeur?.statut_valid} />
              </div>
            </div>
          </div>
        </>
      )}
    </AppLayout>
  );
}

// ── PRODUITS (catalogue) ──────────────────────────────────
export function Produits() {
  const [produits, setProduits] = useState([]);
  const [loading, setLoading]   = useState(true);
  const [modal, setModal]       = useState(false);
  const [editing, setEditing]   = useState(null);
  const [form, setForm] = useState({ nom:'', categorie:'', description:'', quantite:'', unite:'unité', prix:'' });
  const [busy, setBusy] = useState(false);
  const [toast, setToast] = useState('');
  const cats = ['Ciment','Fer à béton','Bois','Carrelage','Peinture','Sanitaire','Brique','Sable & gravier','Autre'];

  const load = () => api.get('/mes-produits').then(r => setProduits(r.data)).finally(() => setLoading(false));
  useEffect(() => { load(); }, []);

  const openNew = () => {
    setEditing(null);
    setForm({ nom:'', categorie:'', description:'', quantite:'', unite:'unité', prix:'' });
    setModal(true);
  };
  const openEdit = p => {
    setEditing(p);
    setForm({ nom:p.nom, categorie:p.categorie, description:p.description||'', quantite:p.quantite, unite:p.unite, prix:p.prix });
    setModal(true);
  };
  const save = async () => {
    if (!form.nom || !form.categorie || !form.prix) return;
    setBusy(true);
    try {
      if (editing) await api.put(`/produits/${editing.id}`, form);
      else         await api.post('/produits', form);
      setModal(false); setToast(editing ? 'Produit modifié.' : 'Produit ajouté.'); load();
    } catch(e) { setToast(e.response?.data?.message || 'Erreur.'); }
    finally { setBusy(false); }
  };
  const remove = async id => {
    if (!confirm('Supprimer ce produit ?')) return;
    await api.delete(`/produits/${id}`);
    setToast('Produit supprimé.'); load();
  };
  const toggleDispo = async (p) => {
    await api.put(`/produits/${p.id}`, { disponible: !p.disponible });
    load();
  };

  const set = f => e => setForm(p => ({ ...p, [f]: e.target.value }));

  return (
    <AppLayout>
      <Toast msg={toast} onClose={() => setToast('')} />
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-[20px] font-bold tracking-tight">Catalogue</h1>
        <button className="btn btn-primary btn-sm" onClick={openNew}><IcPlus size={15} /> Ajouter un produit</button>
      </div>

      <div className="card">
        {loading ? <Spinner /> : produits.length === 0 ? (
          <EmptyState icon={IcBox} title="Aucun produit" text="Ajoutez vos premiers produits à votre catalogue."
            action={<button className="btn btn-primary btn-sm" onClick={openNew}><IcPlus size={14} /> Ajouter</button>} />
        ) : (
          <table className="w-full">
            <thead><tr>
              <th className="tbl-head">Produit</th>
              <th className="tbl-head">Catégorie</th>
              <th className="tbl-head">Prix</th>
              <th className="tbl-head">Stock</th>
              <th className="tbl-head">Dispo.</th>
              <th className="tbl-head"></th>
            </tr></thead>
            <tbody>
              {produits.map(p => (
                <tr key={p.id} className="tbl-row">
                  <td className="tbl-cell">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-[8px] bg-gray-100 flex items-center justify-center flex-shrink-0">
                        <IcPackage size={14} className="text-gray-500" />
                      </div>
                      <span className="font-semibold">{p.nom}</span>
                    </div>
                  </td>
                  <td className="tbl-cell text-gray-500">{p.categorie}</td>
                  <td className="tbl-cell font-semibold">{Number(p.prix).toLocaleString()} FCFA<span className="text-gray-400 font-normal text-[11.5px]">/{p.unite}</span></td>
                  <td className="tbl-cell">{p.quantite} {p.unite}</td>
                  <td className="tbl-cell">
                    <button onClick={() => toggleDispo(p)}
                      className={`w-10 h-5 rounded-full transition-colors relative ${p.disponible ? 'bg-ink' : 'bg-gray-300'}`}>
                      <span className={`absolute top-0.5 w-4 h-4 bg-white rounded-full shadow transition-all ${p.disponible ? 'left-5' : 'left-0.5'}`} />
                    </button>
                  </td>
                  <td className="tbl-cell">
                    <div className="flex gap-1.5">
                      <button className="btn btn-ghost btn-sm p-1.5" onClick={() => openEdit(p)}><IcEdit size={14} /></button>
                      <button className="btn btn-ghost btn-sm p-1.5 text-red-400 hover:text-red-600" onClick={() => remove(p.id)}><IcTrash size={14} /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      <Modal open={modal} onClose={() => setModal(false)} title={editing ? 'Modifier le produit' : 'Nouveau produit'}>
        <div className="field"><label>Nom du produit *</label><input className="input" value={form.nom} onChange={set('nom')} placeholder="Ex : Ciment CEM II 32,5" /></div>
        <div className="field"><label>Catégorie *</label>
          <select className="select-input" value={form.categorie} onChange={set('categorie')}>
            <option value="">Sélectionner...</option>
            {cats.map(c => <option key={c}>{c}</option>)}
          </select>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div className="field"><label>Quantité</label><input className="input" type="number" min="0" value={form.quantite} onChange={set('quantite')} /></div>
          <div className="field"><label>Unité</label>
            <select className="select-input" value={form.unite} onChange={set('unite')}>
              {['unité','sac','m²','m³','tonne','litre','barre'].map(u => <option key={u}>{u}</option>)}
            </select>
          </div>
        </div>
        <div className="field"><label>Prix (FCFA) *</label><input className="input" type="number" min="0" value={form.prix} onChange={set('prix')} /></div>
        <div className="field"><label>Description</label>
          <textarea className="textarea-input" rows={2} value={form.description} onChange={set('description')} placeholder="Caractéristiques du produit..." />
        </div>
        <div className="flex gap-3">
          <button className="btn btn-secondary" onClick={() => setModal(false)}>Annuler</button>
          <button className="btn btn-primary flex-1" onClick={save} disabled={busy}>{busy ? 'Enregistrement...' : 'Enregistrer'}</button>
        </div>
      </Modal>
    </AppLayout>
  );
}

// ── DEMANDES VENDEUR ──────────────────────────────────────
export function SellerDemandes() {
  const { vendeur } = useAuth();
  const [demandes, setDemandes] = useState([]);
  const [loading, setLoading]   = useState(true);
  const [selected, setSel]      = useState(null);
  const [offre, setOffre]       = useState({ montant:'', delai_jours:'', commentaire:'' });
  const [busy, setBusy]         = useState(false);
  const [toast, setToast]       = useState('');

  useEffect(() => {
    api.get('/demandes?statut=ouverte').then(r => setDemandes(r.data)).finally(() => setLoading(false));
  }, []);

  const submitOffre = async (demandeId) => {
    if (!offre.montant) return;
    setBusy(true);
    try {
      await api.post('/offres', { demande_id: demandeId, ...offre });
      setToast('Offre soumise avec succès !'); setSel(null);
      setOffre({ montant:'', delai_jours:'', commentaire:'' });
    } catch(e) { setToast(e.response?.data?.message || 'Erreur.'); }
    finally { setBusy(false); }
  };

  return (
    <AppLayout>
      <Toast msg={toast} onClose={() => setToast('')} />
      <h1 className="text-[20px] font-bold tracking-tight mb-6">Demandes reçues</h1>
      {vendeur && vendeur.statut_valid !== 'valide' && (
        <div className="mb-4 p-4 rounded-xl bg-yellow-50 border border-yellow-200 text-yellow-800 text-[13px]">
          ⚠️ Votre boutique n'est pas encore validée par l'administrateur. Vous pouvez consulter les demandes mais vous ne pourrez pas soumettre d'offre tant que votre compte n'est pas approuvé.
        </div>
      )}

      {loading ? <Spinner /> : demandes.length === 0 ? (
        <EmptyState icon={IcList} title="Aucune demande ouverte" text="Revenez plus tard, les acheteurs publient régulièrement de nouvelles demandes." />
      ) : (
        <div className="flex flex-col gap-3">
          {demandes.map(d => (
            <div key={d.id} className="card card-pad">
              <div className="flex flex-col md:flex-row md:items-start gap-4 justify-between">
                <div className="flex-1">
                  <div className="font-bold text-[14.5px] mb-1">{d.materiau}</div>
                  <div className="flex flex-wrap gap-3 text-[12.5px] text-gray-500 mb-2">
                    {d.quantite && <span>{d.quantite} {d.unite}</span>}
                    {d.budget && <span>Budget : {Number(d.budget).toLocaleString()} FCFA</span>}
                    {d.localisation && <span>📍 {d.localisation}</span>}
                    <span>{new Date(d.date_creation).toLocaleDateString('fr-FR')}</span>
                  </div>
                  {d.description && <div className="text-[13px] text-gray-600">{d.description}</div>}
                </div>
                <div className="flex gap-2 flex-shrink-0">
                  <button className="btn btn-primary btn-sm" onClick={() => setSel(selected?.id === d.id ? null : d)}>
                    {selected?.id === d.id ? 'Fermer' : 'Répondre'}
                  </button>
                </div>
              </div>

              {selected?.id === d.id && (
                <div className="mt-4 pt-4 border-t border-gray-200">
                  <div className="text-[13.5px] font-semibold mb-3">Votre offre</div>
                  <div className="grid md:grid-cols-3 gap-3">
                    <div className="field">
                      <label>Montant (FCFA) *</label>
                      <input className="input" type="number" min="0" value={offre.montant}
                        onChange={e => setOffre(p => ({ ...p, montant: e.target.value }))} placeholder="420 000" />
                    </div>
                    <div className="field">
                      <label>Délai (jours)</label>
                      <input className="input" type="number" min="1" value={offre.delai_jours}
                        onChange={e => setOffre(p => ({ ...p, delai_jours: e.target.value }))} placeholder="3" />
                    </div>
                    <div className="field">
                      <label>Commentaire</label>
                      <input className="input" value={offre.commentaire}
                        onChange={e => setOffre(p => ({ ...p, commentaire: e.target.value }))} placeholder="Prix livraison incluse..." />
                    </div>
                  </div>
                  <div className="flex gap-2 mt-1">
                    <button className="btn btn-secondary btn-sm" onClick={() => setSel(null)}>Annuler</button>
                    <button className="btn btn-primary btn-sm" onClick={() => submitOffre(d.id)} disabled={busy || !offre.montant}>
                      {busy ? 'Envoi...' : 'Soumettre l\'offre'}
                    </button>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </AppLayout>
  );
}

// ── STATISTIQUES VENDEUR ──────────────────────────────────
export function SellerStats() {
  const [stats, setStats]   = useState(null);
  const [offres, setOffres] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([api.get('/vendeur/stats'), api.get('/mes-offres')])
      .then(([s, o]) => { setStats(s.data); setOffres(o.data); })
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <AppLayout><Spinner /></AppLayout>;

  return (
    <AppLayout>
      <h1 className="text-[20px] font-bold tracking-tight mb-6">Statistiques</h1>

      <div className="grid sm:grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        <StatCard label="Produits catalogue"  value={stats?.nb_produits ?? 0}   icon={IcBox} />
        <StatCard label="Offres soumises"      value={stats?.nb_offres ?? 0}     icon={IcList} />
        <StatCard label="Offres acceptées"     value={stats?.nb_acceptees ?? 0}  icon={IcCheck} />
        <StatCard label="Note moyenne"         value={`${stats?.note_moyenne ?? '0.0'} ★`} icon={IcChart} />
      </div>

      <div className="card">
        <div className="px-5 py-4 border-b border-gray-200 font-bold text-[14.5px]">Historique de mes offres</div>
        {offres.length === 0 ? (
          <EmptyState icon={IcList} title="Aucune offre" text="Vous n'avez pas encore répondu à des demandes." />
        ) : (
          <table className="w-full">
            <thead><tr>
              <th className="tbl-head">Matériau demandé</th>
              <th className="tbl-head">Montant proposé</th>
              <th className="tbl-head">Statut offre</th>
              <th className="tbl-head">Statut demande</th>
              <th className="tbl-head">Date</th>
            </tr></thead>
            <tbody>
              {offres.map(o => (
                <tr key={o.id} className="tbl-row">
                  <td className="tbl-cell font-semibold">{o.materiau}</td>
                  <td className="tbl-cell">{Number(o.montant).toLocaleString()} FCFA</td>
                  <td className="tbl-cell"><StatusPill status={o.statut} /></td>
                  <td className="tbl-cell"><StatusPill status={o.statut_demande} /></td>
                  <td className="tbl-cell text-gray-400 text-[12px]">{new Date(o.date_creation).toLocaleDateString('fr-FR')}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </AppLayout>
  );
}
