import { useState, useEffect, useRef } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import api from '../../api/client';
import { useAuth } from '../../context/AuthContext';
import AppLayout from '../../components/layout/AppLayout';
import { StatCard, EmptyState, Spinner, StatusPill, Modal, Toast,
         IcList, IcMsg, IcSpark, IcChart, IcPlus, IcArrow, IcSend,
         IcBot, IcStar, IcChevR, IcCheck, IcX } from '../../components/common/UI';

// ── BUYER DASHBOARD ───────────────────────────────────────
export function BuyerDashboard() {
  const { user } = useAuth();
  const [demandes, setDemandes] = useState([]);
  const [loading, setLoading]   = useState(true);

  useEffect(() => {
    api.get('/demandes').then(r => setDemandes(r.data)).finally(() => setLoading(false));
  }, []);

  const actives  = demandes.filter(d => d.statut === 'ouverte').length;
  const enCours  = demandes.filter(d => d.statut === 'en_cours').length;

  return (
    <AppLayout>
      <div className="mb-6">
        <h1 className="text-[20px] font-bold tracking-tight">Tableau de bord</h1>
        <p className="text-[13px] text-gray-500 mt-0.5">Bienvenue, {user?.prenom}</p>
      </div>

      <div className="grid sm:grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        <StatCard label="Demandes actives"  value={actives}           icon={IcList} />
        <StatCard label="En cours"          value={enCours}           icon={IcChart} />
        <StatCard label="Total demandes"    value={demandes.length}   icon={IcSpark} />
        <StatCard label="Messages"          value="—"                 icon={IcMsg} />
      </div>

      <div className="grid md:grid-cols-3 gap-5">
        <div className="md:col-span-2 card">
          <div className="px-5 py-4 border-b border-gray-200 flex justify-between items-center">
            <div className="text-[14.5px] font-bold">Mes demandes récentes</div>
            <Link to="/buyer/demandes" className="btn btn-ghost btn-sm">Tout voir <IcChevR size={14} /></Link>
          </div>
          {loading ? <Spinner /> : demandes.length === 0 ? (
            <EmptyState icon={IcList} title="Aucune demande" text="Publiez votre premier besoin en matériaux."
              action={<Link to="/buyer/demandes/new" className="btn btn-primary btn-sm">Nouvelle demande</Link>} />
          ) : (
            <table className="w-full">
              <thead>
                <tr><th className="tbl-head">Matériau</th><th className="tbl-head">Budget</th><th className="tbl-head">Statut</th></tr>
              </thead>
              <tbody>
                {demandes.slice(0, 5).map(d => (
                  <tr key={d.id} className="tbl-row">
                    <td className="tbl-cell"><Link to={`/buyer/demandes/${d.id}`} className="font-semibold hover:underline">{d.materiau}</Link></td>
                    <td className="tbl-cell">{d.budget ? `${Number(d.budget).toLocaleString()} FCFA` : '—'}</td>
                    <td className="tbl-cell"><StatusPill status={d.statut} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        <div className="flex flex-col gap-4">
          <div className="card card-pad bg-ink text-white">
            <div className="flex items-center gap-2.5 mb-3">
              <div className="w-7 h-7 rounded-[8px] bg-white/15 flex items-center justify-center"><IcSpark size={13} /></div>
              <div className="text-[13px] font-bold">Assistant IA</div>
            </div>
            <p className="text-[12.5px] text-gray-300 leading-relaxed mb-4">Obtenez une estimation de vos besoins en matériaux selon votre projet.</p>
            <Link to="/buyer/ia" className="btn btn-block btn-sm bg-white text-ink hover:bg-gray-100">Ouvrir l'assistant</Link>
          </div>
          <Link to="/buyer/demandes/new" className="btn btn-primary btn-block"><IcPlus size={15} /> Nouvelle demande</Link>
        </div>
      </div>
    </AppLayout>
  );
}

// ── DEMANDES LIST ─────────────────────────────────────────
export function DemandesList() {
  const [demandes, setDemandes] = useState([]);
  const [loading, setLoading]   = useState(true);

  useEffect(() => {
    api.get('/demandes').then(r => setDemandes(r.data)).finally(() => setLoading(false));
  }, []);

  return (
    <AppLayout>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-[20px] font-bold tracking-tight">Mes demandes</h1>
        <Link to="/buyer/demandes/new" className="btn btn-primary btn-sm"><IcPlus size={15} /> Nouvelle demande</Link>
      </div>
      <div className="card">
        {loading ? <Spinner /> : demandes.length === 0 ? (
          <EmptyState icon={IcList} title="Aucune demande" text="Publiez votre premier besoin."
            action={<Link to="/buyer/demandes/new" className="btn btn-primary btn-sm">Publier</Link>} />
        ) : (
          <table className="w-full">
            <thead><tr>
              <th className="tbl-head">Matériau</th><th className="tbl-head">Quantité</th>
              <th className="tbl-head">Budget</th><th className="tbl-head">Statut</th><th className="tbl-head">Date</th><th className="tbl-head"></th>
            </tr></thead>
            <tbody>
              {demandes.map(d => (
                <tr key={d.id} className="tbl-row">
                  <td className="tbl-cell font-semibold">{d.materiau}</td>
                  <td className="tbl-cell">{d.quantite ? `${d.quantite} ${d.unite}` : '—'}</td>
                  <td className="tbl-cell">{d.budget ? `${Number(d.budget).toLocaleString()} FCFA` : '—'}</td>
                  <td className="tbl-cell"><StatusPill status={d.statut} /></td>
                  <td className="tbl-cell text-gray-400 text-[12px]">{new Date(d.date_creation).toLocaleDateString('fr-FR')}</td>
                  <td className="tbl-cell"><Link to={`/buyer/demandes/${d.id}`} className="btn btn-secondary btn-sm">Voir</Link></td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </AppLayout>
  );
}

// ── DEMANDE DETAIL + OFFRES ───────────────────────────────
export function DemandeDetail() {
  const { id } = useParams();
  const [data, setData]       = useState(null);
  const [loading, setLoading] = useState(true);
  const [avisModal, setAvisModal] = useState(null);
  const [note, setNote]       = useState(5);
  const [avisTexte, setAvisTexte] = useState('');
  const [toast, setToast]     = useState('');

  const load = () => api.get(`/demandes/${id}`).then(r => setData(r.data)).finally(() => setLoading(false));
  useEffect(() => { load(); }, [id]);

  const accepter = async (offreId) => {
    await api.put(`/offres/${offreId}/accepter`);
    setToast('Offre acceptée !'); load();
  };
  const submitAvis = async () => {
    await api.post('/avis', { vendeur_id: avisModal, note, commentaire: avisTexte });
    setAvisModal(null); setToast('Avis enregistré !');
  };

  if (loading) return <AppLayout><Spinner /></AppLayout>;
  if (!data) return <AppLayout><div className="text-gray-500">Demande introuvable.</div></AppLayout>;
  const { demande, offres } = data;

  return (
    <AppLayout>
      <Toast msg={toast} onClose={() => setToast('')} />
      <div className="mb-5 flex justify-between items-start">
        <div>
          <h1 className="text-[20px] font-bold tracking-tight">{demande.materiau}</h1>
          <div className="flex items-center gap-3 mt-1.5">
            <StatusPill status={demande.statut} />
            {demande.budget && <span className="text-[13px] text-gray-500">Budget : {Number(demande.budget).toLocaleString()} FCFA</span>}
          </div>
        </div>
        <Link to="/buyer/demandes" className="btn btn-secondary btn-sm">← Retour</Link>
      </div>

      {demande.description && (
        <div className="card card-pad mb-5 text-[13.5px] text-gray-600">{demande.description}</div>
      )}

      <h2 className="text-[16px] font-bold mb-4">{offres.length} offre{offres.length !== 1 ? 's' : ''} reçue{offres.length !== 1 ? 's' : ''}</h2>

      {offres.length === 0 ? (
        <EmptyState icon={IcMsg} title="Aucune offre" text="Les vendeurs peuvent encore répondre à votre demande." />
      ) : (
        <div className="flex flex-col gap-3">
          {offres.map(o => (
            <div key={o.id} className="card card-pad flex flex-col md:flex-row md:items-center gap-4 justify-between">
              <div>
                <div className="font-bold text-[14px]">{o.nom_boutique}</div>
                <div className="text-[12px] text-gray-500 mt-0.5">
                  {o.vendeur_prenom} {o.vendeur_nom} · ★ {Number(o.note_moyenne).toFixed(1)} ({o.nb_avis} avis)
                  {o.delai_jours && ` · Livraison ${o.delai_jours}j`}
                </div>
                {o.commentaire && <div className="text-[13px] text-gray-600 mt-2">{o.commentaire}</div>}
              </div>
              <div className="flex flex-col items-end gap-2">
                <div className="text-[18px] font-extrabold">{Number(o.montant).toLocaleString()} FCFA</div>
                <StatusPill status={o.statut} />
                <div className="flex gap-2">
                  {o.statut === 'en_attente' && demande.statut === 'ouverte' && (
                    <button className="btn btn-primary btn-sm" onClick={() => accepter(o.id)}><IcCheck size={13} /> Accepter</button>
                  )}
                  <button className="btn btn-secondary btn-sm" onClick={() => setAvisModal(o.vendeur_id)}><IcStar size={13} /> Évaluer</button>
                  <Link to={`/buyer/messages?to=${o.utilisateur_id || ''}`} className="btn btn-secondary btn-sm"><IcMsg size={13} /> Contacter</Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal open={!!avisModal} onClose={() => setAvisModal(null)} title="Évaluer ce vendeur">
        <div className="field"><label>Note (1 à 5)</label>
          <div className="flex gap-2">{[1,2,3,4,5].map(n => (
            <button key={n} onClick={() => setNote(n)}
              className={`w-10 h-10 rounded-[8px] border text-[13px] font-bold transition-all ${n <= note ? 'bg-ink text-white border-ink' : 'border-gray-300'}`}>{n}</button>
          ))}</div>
        </div>
        <div className="field"><label>Commentaire (optionnel)</label>
          <textarea className="textarea-input" rows={3} value={avisTexte} onChange={e => setAvisTexte(e.target.value)} placeholder="Votre retour d'expérience..." />
        </div>
        <button className="btn btn-primary btn-block" onClick={submitAvis}>Envoyer l'avis</button>
      </Modal>
    </AppLayout>
  );
}

// ── NEW DEMANDE ───────────────────────────────────────────
export function NewDemande() {
  const [form, setForm] = useState({ materiau:'', categorie:'', quantite:'', unite:'unité', budget:'', description:'', localisation:'' });
  const [busy, setBusy] = useState(false);
  const [err, setErr]   = useState('');
  const navigate        = useNavigate();
  const set = f => e => setForm(p => ({ ...p, [f]: e.target.value }));
  const cats = ['Ciment','Fer à béton','Bois','Carrelage','Peinture','Sanitaire','Brique','Sable & gravier','Autre'];

  const submit = async e => {
    e.preventDefault(); setBusy(true); setErr('');
    try {
      await api.post('/demandes', form);
      navigate('/buyer/demandes');
    } catch(e) { setErr(e.response?.data?.message || 'Erreur lors de la publication.'); } finally { setBusy(false); }
  };

  return (
    <AppLayout>
      <div className="max-w-[600px]">
        <h1 className="text-[20px] font-bold tracking-tight mb-6">Publier une demande</h1>
        {err && <div className="mb-4 p-3 rounded-[8px] bg-red-50 border border-red-200 text-[13px] text-red-700">{err}</div>}
        <form onSubmit={submit} className="card card-pad">
          <div className="field"><label>Matériau recherché *</label>
            <input className="input" required value={form.materiau} onChange={set('materiau')} placeholder="Ex : Ciment CEM II 32,5" />
          </div>
          <div className="field"><label>Catégorie</label>
            <select className="select-input" value={form.categorie} onChange={set('categorie')}>
              <option value="">Sélectionner...</option>
              {cats.map(c => <option key={c}>{c}</option>)}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="field"><label>Quantité</label><input className="input" type="number" min="0" value={form.quantite} onChange={set('quantite')} placeholder="80" /></div>
            <div className="field"><label>Unité</label>
              <select className="select-input" value={form.unite} onChange={set('unite')}>
                {['unité','sac','m²','m³','tonne','litre','barre','palette'].map(u => <option key={u}>{u}</option>)}
              </select>
            </div>
          </div>
          <div className="field"><label>Budget maximum (FCFA)</label>
            <input className="input" type="number" min="0" value={form.budget} onChange={set('budget')} placeholder="450 000" />
          </div>
          <div className="field"><label>Localisation du chantier</label>
            <input className="input" value={form.localisation} onChange={set('localisation')} placeholder="Quartier, ville" />
          </div>
          <div className="field"><label>Description du projet</label>
            <textarea className="textarea-input" rows={3} value={form.description} onChange={set('description')} placeholder="Décrivez votre projet, vos exigences particulières..." />
          </div>
          <div className="flex gap-3 mt-2">
            <Link to="/buyer/demandes" className="btn btn-secondary">Annuler</Link>
            <button className="btn btn-primary flex-1" disabled={busy}>{busy ? 'Publication...' : 'Publier la demande'}</button>
          </div>
        </form>
      </div>
    </AppLayout>
  );
}

// ── MESSAGES ──────────────────────────────────────────────
export function Messages() {
  const { user } = useAuth();
  const [searchParams] = useSearchParams();
  const [convs, setConvs]   = useState([]);
  const [selected, setSel]  = useState(null);
  const [msgs, setMsgs]     = useState([]);
  const [text, setText]     = useState('');
  const endRef = useRef(null);
  const toId = searchParams.get('to');

  useEffect(() => {
    api.get('/messages').then(r => {
      const seen = new Set();
      const list = r.data.filter(m => {
        const key = m.expediteur_id === user.id ? m.destinataire_id : m.expediteur_id;
        if (seen.has(key)) return false; seen.add(key); return true;
      });
      setConvs(list);
      // Auto-select if ?to= param provided
      if (toId) {
        const found = list.find(m => {
          const key = m.expediteur_id === user.id ? m.destinataire_id : m.expediteur_id;
          return String(key) === toId;
        });
        if (found) {
          const otherId = found.expediteur_id === user.id ? found.destinataire_id : found.expediteur_id;
          setSel({ otherId, name: `${found.exp_prenom || ''} ${found.exp_nom || ''}`.trim() || 'Vendeur' });
        } else {
          // New conversation with this user
          setSel({ otherId: parseInt(toId), name: 'Nouveau contact' });
        }
      }
    });
  }, [toId]);

  useEffect(() => {
    if (!selected) return;
    api.get(`/messages/${selected.otherId}`).then(r => setMsgs(r.data));
  }, [selected]);

  useEffect(() => { endRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [msgs]);

  const send = async () => {
    if (!text.trim() || !selected) return;
    await api.post('/messages', { destinataire_id: selected.otherId, contenu: text.trim() });
    setText('');
    api.get(`/messages/${selected.otherId}`).then(r => setMsgs(r.data));
  };

  return (
    <AppLayout>
      <h1 className="text-[20px] font-bold tracking-tight mb-5">Messages</h1>
      <div className="card flex h-[600px] overflow-hidden">
        {/* Sidebar conversations */}
        <div className="w-[260px] border-r border-gray-200 overflow-y-auto flex-shrink-0">
          {convs.length === 0 && !toId ? (
            <div className="text-[13px] text-gray-400 p-5 text-center">Aucune conversation</div>
          ) : (
            <>
              {convs.map(m => {
                const otherId = m.expediteur_id === user.id ? m.destinataire_id : m.expediteur_id;
                const name    = m.expediteur_id === user.id ? '—' : `${m.exp_prenom} ${m.exp_nom}`;
                return (
                  <div key={m.id} onClick={() => setSel({ otherId, name })}
                    className={`p-4 cursor-pointer border-b border-gray-100 hover:bg-gray-50 transition-colors
                      ${selected?.otherId === otherId ? 'bg-gray-100' : ''}`}>
                    <div className="text-[13px] font-semibold">{name}</div>
                    <div className="text-[11.5px] text-gray-400 truncate mt-0.5">{m.contenu}</div>
                  </div>
                );
              })}
            </>
          )}
        </div>

        {/* Conversation panel */}
        <div className="flex-1 flex flex-col min-w-0">
          {!selected ? (
            <div className="flex-1 flex items-center justify-center text-[13px] text-gray-400">
              Sélectionnez une conversation
            </div>
          ) : (
            <>
              <div className="px-5 py-3.5 border-b border-gray-200 font-semibold text-[13.5px]">
                {selected.name}
              </div>
              <div className="flex-1 overflow-y-auto p-5 flex flex-col gap-3">
                {msgs.length === 0 && (
                  <div className="text-center text-[13px] text-gray-400 py-10">
                    Aucun message encore. Commencez la conversation.
                  </div>
                )}
                {msgs.map(m => (
                  <div key={m.id} className={`flex ${m.expediteur_id === user.id ? 'justify-end' : 'justify-start'}`}>
                    <div className={`max-w-[70%] px-4 py-2.5 rounded-[12px] text-[13.5px] leading-relaxed
                      ${m.expediteur_id === user.id
                        ? 'bg-ink text-white rounded-br-[4px]'
                        : 'bg-gray-100 text-ink rounded-bl-[4px]'}`}>
                      {m.contenu}
                      <div className={`text-[10.5px] mt-1 ${m.expediteur_id === user.id ? 'text-gray-400' : 'text-gray-400'}`}>
                        {new Date(m.date_envoi).toLocaleTimeString('fr-FR', { hour:'2-digit', minute:'2-digit' })}
                      </div>
                    </div>
                  </div>
                ))}
                <div ref={endRef} />
              </div>
              <div className="p-4 border-t border-gray-200 flex gap-2">
                <input className="input flex-1" placeholder="Votre message..."
                  value={text} onChange={e => setText(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && !e.shiftKey && send()} />
                <button className="btn btn-primary px-3.5" onClick={send} disabled={!text.trim()}>
                  <IcSend size={15} />
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </AppLayout>
  );
}

// ── ASSISTANT IA ──────────────────────────────────────────
export function IAAssistant() {
  const [messages, setMessages] = useState([
    { from:'bot', text:'Bonjour ! Décrivez votre projet de construction et j\'estimerai les matériaux nécessaires. Vous pouvez aussi me demander des alternatives à un matériau.' }
  ]);
  const [input, setInput] = useState('');
  const [busy, setBusy]   = useState(false);
  const endRef = useRef(null);
  useEffect(() => { endRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [messages]);

  const send = async () => {
    if (!input.trim() || busy) return;
    const userMsg = input.trim(); setInput('');
    setMessages(p => [...p, { from:'user', text: userMsg }]);
    setBusy(true);
    try {
      let response;
      if (userMsg.toLowerCase().includes('alternative') || userMsg.toLowerCase().includes('similaire')) {
        const mat = userMsg.replace(/(alternative|similaire|à|a|pour|de|le|la|les|du|des)/gi, '').trim();
        const r = await api.get(`/ia/suggestions?materiau=${encodeURIComponent(mat)}`);
        response = `${r.data.message}\n\nAlternatives : ${r.data.alternatives.join(', ') || 'aucune connue'}.${r.data.produits_disponibles.length ? `\n\n${r.data.produits_disponibles.length} produit(s) disponible(s) sur la plateforme.` : ''}`;
      } else {
        const r = await api.post('/ia/estimation', { type_projet: userMsg, surface: userMsg.match(/\d+/)?.[0] });
        if (r.data.estimation) {
          const lines = Object.entries(r.data.estimation).map(([k,v]) => `• ${k} : ${v}`).join('\n');
          response = `${r.data.message}\n\nEstimation indicative :\n${lines}\n\n⚠️ ${r.data.note}`;
        } else {
          response = r.data.message + '\n\nEssayez de préciser : "maison de 80m2", "mur de 10m2", etc.';
        }
      }
      setMessages(p => [...p, { from:'bot', text: response }]);
    } catch { setMessages(p => [...p, { from:'bot', text:'Une erreur est survenue. Réessayez.' }]); }
    finally { setBusy(false); }
  };

  return (
    <AppLayout>
      <div className="max-w-[700px]">
        <div className="mb-5">
          <h1 className="text-[20px] font-bold tracking-tight">Assistant IA</h1>
          <p className="text-[13px] text-gray-500 mt-0.5">Aide à la planification — pas un devis officiel</p>
        </div>
        <div className="card flex flex-col" style={{ height: 520 }}>
          <div className="flex-1 overflow-y-auto p-5 flex flex-col gap-4">
            {messages.map((m, i) => (
              <div key={i} className={`flex gap-2.5 ${m.from === 'user' ? 'justify-end' : 'justify-start'}`}>
                {m.from === 'bot' && (
                  <div className="w-7 h-7 rounded-[8px] bg-ink text-white flex items-center justify-center flex-shrink-0 mt-0.5">
                    <IcBot size={13} />
                  </div>
                )}
                <div className={`max-w-[80%] px-4 py-3 rounded-[14px] text-[13.5px] leading-relaxed whitespace-pre-wrap
                  ${m.from === 'user' ? 'bg-ink text-white rounded-br-[4px]' : 'bg-white border border-gray-200 text-ink rounded-bl-[4px]'}`}>
                  {m.text}
                </div>
              </div>
            ))}
            {busy && (
              <div className="flex gap-2.5 justify-start">
                <div className="w-7 h-7 rounded-[8px] bg-ink text-white flex items-center justify-center"><IcBot size={13} /></div>
                <div className="bg-white border border-gray-200 rounded-[14px] rounded-bl-[4px] px-4 py-3 text-[13.5px] text-gray-400">En cours...</div>
              </div>
            )}
            <div ref={endRef} />
          </div>
          <div className="flex gap-2.5 p-4 border-t border-gray-200 flex-wrap">
            {['Maison 80m2','Alternatives au ciment','Mur 10m2'].map(s => (
              <button key={s} className="pill pill-outline cursor-pointer hover:border-ink transition-colors" onClick={() => { setInput(s); }}>{s}</button>
            ))}
          </div>
          <div className="flex gap-2.5 p-4 border-t border-gray-200">
            <input className="input flex-1" placeholder="Décrivez votre projet ou posez une question..."
              value={input} onChange={e => setInput(e.target.value)} onKeyDown={e => e.key === 'Enter' && send()} />
            <button className="btn btn-primary px-3.5" onClick={send} disabled={busy}><IcSend size={15} /></button>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
