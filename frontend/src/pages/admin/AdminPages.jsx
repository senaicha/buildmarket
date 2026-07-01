import { useState, useEffect } from 'react';
import api from '../../api/client';
import AppLayout from '../../components/layout/AppLayout';
import { StatCard, EmptyState, Spinner, StatusPill, Toast,
         IcUsers, IcShield, IcFlag, IcChart, IcList, IcCheck, IcX } from '../../components/common/UI';

// ── ADMIN DASHBOARD ───────────────────────────────────────
export function AdminDashboard() {
  const [stats, setStats]   = useState(null);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState('overview');

  useEffect(() => {
    api.get('/admin/stats').then(r => setStats(r.data)).finally(() => setLoading(false));
  }, []);

  if (loading) return <AppLayout><Spinner /></AppLayout>;

  const tabs = [['overview','Vue d\'ensemble'],['users','Utilisateurs'],['vendeurs','Validation'],['signalements','Signalements']];

  return (
    <AppLayout>
      <h1 className="text-[20px] font-bold tracking-tight mb-6">Administration</h1>

      <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-4 mb-6">
        <StatCard label="Utilisateurs actifs"   value={stats?.total_users ?? 0}          icon={IcUsers} />
        <StatCard label="Vendeurs en attente"   value={stats?.vendeurs_attente ?? 0}     icon={IcShield} />
        <StatCard label="Demandes totales"      value={stats?.total_demandes ?? 0}       icon={IcList} />
        <StatCard label="Offres totales"        value={stats?.total_offres ?? 0}         icon={IcChart} />
        <StatCard label="Vendeurs inscrits"     value={stats?.total_vendeurs ?? 0}       icon={IcUsers} />
        <StatCard label="Signalements ouverts"  value={stats?.signalements_ouverts ?? 0} icon={IcFlag} />
      </div>

      {/* Tab navigation */}
      <div className="flex gap-0 border-b border-gray-200 mb-5">
        {tabs.map(([k, l]) => (
          <button key={k} onClick={() => setTab(k)}
            className={`px-1 pb-2.5 mr-6 text-[13px] font-semibold transition-colors border-b-2
              ${tab === k ? 'text-ink border-ink' : 'text-gray-400 border-transparent hover:text-gray-600'}`}>
            {l}
          </button>
        ))}
      </div>

      {tab === 'overview'     && <AdminOverview stats={stats} />}
      {tab === 'users'        && <AdminUsers />}
      {tab === 'vendeurs'     && <AdminVendeurs />}
      {tab === 'signalements' && <AdminSignalements />}
    </AppLayout>
  );
}

function AdminOverview({ stats }) {
  return (
    <div className="grid md:grid-cols-2 gap-5">
      <div className="card card-pad">
        <div className="text-[14px] font-bold mb-4">Répartition des comptes</div>
        {[['Acheteurs', stats?.total_users - stats?.total_vendeurs, 100],
          ['Vendeurs',  stats?.total_vendeurs,                       Math.round((stats?.total_vendeurs / Math.max(stats?.total_users,1)) * 100)],
        ].map(([label, val, pct]) => (
          <div key={label} className="mb-3.5">
            <div className="flex justify-between text-[12.5px] mb-1.5">
              <span className="font-semibold">{label}</span>
              <span className="text-gray-400">{val ?? 0} ({pct}%)</span>
            </div>
            <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
              <div className="h-full bg-ink rounded-full" style={{ width: `${pct}%` }} />
            </div>
          </div>
        ))}
      </div>
      <div className="card card-pad">
        <div className="text-[14px] font-bold mb-4">Activité de la plateforme</div>
        {[['Total utilisateurs', stats?.total_users],
          ['Total vendeurs',     stats?.total_vendeurs],
          ['Total demandes',     stats?.total_demandes],
          ['Total offres',       stats?.total_offres],
          ['Signalements ouverts', stats?.signalements_ouverts],
        ].map(([label, val]) => (
          <div key={label} className="flex justify-between py-2.5 border-b border-gray-100 last:border-0 text-[13px]">
            <span className="text-gray-500">{label}</span>
            <span className="font-bold">{val ?? 0}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function AdminUsers() {
  const [users, setUsers]   = useState([]);
  const [loading, setLoading] = useState(true);
  const [toast, setToast]   = useState('');

  const load = () => api.get('/admin/users').then(r => setUsers(r.data)).finally(() => setLoading(false));
  useEffect(() => { load(); }, []);

  const updateStatut = async (id, statut) => {
    await api.put(`/admin/users/${id}`, { statut });
    setToast('Utilisateur mis à jour.'); load();
  };

  if (loading) return <Spinner />;

  return (
    <>
      <Toast msg={toast} onClose={() => setToast('')} />
      <div className="card">
        <table className="w-full">
          <thead><tr>
            <th className="tbl-head">Nom</th>
            <th className="tbl-head">Email</th>
            <th className="tbl-head">Rôle</th>
            <th className="tbl-head">Statut</th>
            <th className="tbl-head">Inscrit le</th>
            <th className="tbl-head">Actions</th>
          </tr></thead>
          <tbody>
            {users.map(u => (
              <tr key={u.id} className="tbl-row">
                <td className="tbl-cell font-semibold">{u.prenom} {u.nom}</td>
                <td className="tbl-cell text-gray-500">{u.email}</td>
                <td className="tbl-cell">
                  <span className="pill pill-light capitalize">{u.role}</span>
                </td>
                <td className="tbl-cell"><StatusPill status={u.statut} /></td>
                <td className="tbl-cell text-[12px] text-gray-400">{new Date(u.date_creation).toLocaleDateString('fr-FR')}</td>
                <td className="tbl-cell">
                  {u.role !== 'admin' && (
                    <div className="flex gap-1.5">
                      {u.statut !== 'actif' && (
                        <button className="btn btn-secondary btn-sm text-[11.5px] px-2.5 py-1" onClick={() => updateStatut(u.id, 'actif')}>
                          Activer
                        </button>
                      )}
                      {u.statut !== 'suspendu' && (
                        <button className="btn btn-danger btn-sm text-[11.5px] px-2.5 py-1" onClick={() => updateStatut(u.id, 'suspendu')}>
                          Suspendre
                        </button>
                      )}
                    </div>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}

function AdminVendeurs() {
  const [vendeurs, setVendeurs] = useState([]);
  const [loading, setLoading]   = useState(true);
  const [toast, setToast]       = useState('');

  const load = () => api.get('/admin/vendeurs-pending').then(r => setVendeurs(r.data)).finally(() => setLoading(false));
  useEffect(() => { load(); }, []);

  const valider = async (id, statut_valid) => {
    await api.put(`/admin/vendeurs/${id}/valider`, { statut_valid });
    setToast(statut_valid === 'valide' ? 'Vendeur validé !' : 'Vendeur rejeté.');
    load();
  };

  if (loading) return <Spinner />;

  return (
    <>
      <Toast msg={toast} onClose={() => setToast('')} />
      {vendeurs.length === 0 ? (
        <EmptyState icon={IcShield} title="Aucun vendeur en attente" text="Tous les vendeurs ont été traités." />
      ) : (
        <div className="flex flex-col gap-3">
          {vendeurs.map(v => (
            <div key={v.id} className="card card-pad flex flex-col md:flex-row md:items-center gap-4 justify-between">
              <div>
                <div className="font-bold text-[14.5px]">{v.nom_boutique}</div>
                <div className="text-[13px] text-gray-500 mt-0.5">{v.prenom} {v.nom} · {v.email}</div>
                {v.description && <div className="text-[12.5px] text-gray-500 mt-1.5">{v.description}</div>}
              </div>
              <div className="flex gap-2 flex-shrink-0">
                <button className="btn btn-secondary btn-sm" onClick={() => valider(v.id, 'rejete')}>
                  <IcX size={13} /> Rejeter
                </button>
                <button className="btn btn-primary btn-sm" onClick={() => valider(v.id, 'valide')}>
                  <IcCheck size={13} /> Valider
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </>
  );
}

function AdminSignalements() {
  const [items, setItems]   = useState([]);
  const [loading, setLoading] = useState(true);
  const [toast, setToast]   = useState('');

  const load = () => api.get('/admin/signalements').then(r => setItems(r.data)).finally(() => setLoading(false));
  useEffect(() => { load(); }, []);

  const update = async (id, statut) => {
    await api.put(`/admin/signalements/${id}`, { statut });
    setToast('Signalement mis à jour.'); load();
  };

  if (loading) return <Spinner />;

  return (
    <>
      <Toast msg={toast} onClose={() => setToast('')} />
      {items.length === 0 ? (
        <EmptyState icon={IcFlag} title="Aucun signalement" text="Aucun signalement ouvert pour le moment." />
      ) : (
        <div className="card">
          <table className="w-full">
            <thead><tr>
              <th className="tbl-head">Signalé par</th>
              <th className="tbl-head">Cible</th>
              <th className="tbl-head">Description</th>
              <th className="tbl-head">Statut</th>
              <th className="tbl-head">Date</th>
              <th className="tbl-head">Actions</th>
            </tr></thead>
            <tbody>
              {items.map(s => (
                <tr key={s.id} className="tbl-row">
                  <td className="tbl-cell font-semibold">{s.prenom} {s.nom}</td>
                  <td className="tbl-cell text-gray-500">{s.cible_type} #{s.cible_id}</td>
                  <td className="tbl-cell text-[12.5px] max-w-[200px] truncate">{s.description}</td>
                  <td className="tbl-cell"><StatusPill status={s.statut} /></td>
                  <td className="tbl-cell text-[12px] text-gray-400">{new Date(s.date_creation).toLocaleDateString('fr-FR')}</td>
                  <td className="tbl-cell">
                    <div className="flex gap-1.5">
                      {s.statut === 'ouvert' && (
                        <button className="btn btn-secondary btn-sm text-[11.5px] px-2.5 py-1" onClick={() => update(s.id, 'en_traitement')}>
                          Traiter
                        </button>
                      )}
                      {s.statut !== 'resolu' && (
                        <button className="btn btn-primary btn-sm text-[11.5px] px-2.5 py-1" onClick={() => update(s.id, 'resolu')}>
                          Résolu
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
