import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Logo, IcUsers, IcBox, Toast } from '../components/common/UI';

// ── LOGIN ─────────────────────────────────────────────────
export function Login() {
  const [form, setForm] = useState({ email: '', mot_de_passe: '' });
  const [err, setErr]   = useState('');
  const [busy, setBusy] = useState(false);
  const { login }       = useAuth();
  const navigate        = useNavigate();

  const handle = async e => {
    e.preventDefault();
    setBusy(true); setErr('');
    try {
      const user = await login(form.email, form.mot_de_passe);
      navigate(user.role === 'admin' ? '/admin' : user.role === 'vendeur' ? '/seller' : '/buyer');
    } catch (e) {
      setErr(e.response?.data?.message || 'Identifiants incorrects.');
    } finally { setBusy(false); }
  };

  return (
    <div className="min-h-screen flex">
      <div className="hidden md:flex flex-col justify-between flex-[0_0_42%] bg-ink text-white p-12">
        <Link to="/"><Logo size={22} /></Link>
        <div>
          <blockquote className="text-[24px] font-semibold leading-snug tracking-tight mb-5 max-w-sm">
            "Nous avons trouvé notre fournisseur de ciment en moins d'une journée."
          </blockquote>
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-full bg-white/20 flex items-center justify-center text-[12px] font-bold">FD</div>
            <div>
              <div className="text-[13px] font-semibold">Fatou Diallo</div>
              <div className="text-[11.5px] text-gray-400">Promotrice immobilière, Dakar</div>
            </div>
          </div>
        </div>
        <div className="text-[11.5px] text-gray-500">© 2025 BuildMarket</div>
      </div>

      <div className="flex-1 flex items-center justify-center p-7">
        <div className="w-full max-w-[380px]">
          <div className="md:hidden mb-8"><Logo /></div>
          <h1 className="text-[24px] font-extrabold tracking-tight mb-1.5">Content de vous revoir</h1>
          <p className="text-[13px] text-gray-500 mb-7">Connectez-vous pour accéder à votre espace.</p>

          {err && <div className="mb-5 p-3 rounded-[8px] bg-red-50 border border-red-200 text-[13px] text-red-700">{err}</div>}

          <form onSubmit={handle}>
            <div className="field">
              <label>Adresse email</label>
              <input className="input" type="email" placeholder="vous@exemple.com" required
                value={form.email} onChange={e => setForm(p => ({ ...p, email: e.target.value }))} />
            </div>
            <div className="field">
              <label>Mot de passe</label>
              <input className="input" type="password" placeholder="••••••••" required
                value={form.mot_de_passe} onChange={e => setForm(p => ({ ...p, mot_de_passe: e.target.value }))} />
            </div>
            <button className="btn btn-primary btn-block btn-lg mt-2" disabled={busy}>
              {busy ? 'Connexion...' : 'Se connecter'}
            </button>
          </form>
          <p className="text-[12.5px] text-gray-500 text-center mt-5">
            Pas encore de compte ? <Link to="/register" className="font-bold text-ink">S'inscrire</Link>
          </p>
        </div>
      </div>
    </div>
  );
}

// ── REGISTER ──────────────────────────────────────────────
export function Register() {
  const [role, setRole] = useState('acheteur');
  const [form, setForm] = useState({ nom:'', prenom:'', email:'', mot_de_passe:'', telephone:'', nom_boutique:'', description:'' });
  const [err, setErr]   = useState('');
  const [busy, setBusy] = useState(false);
  const { register }    = useAuth();
  const navigate        = useNavigate();

  const set = f => e => setForm(p => ({ ...p, [f]: e.target.value }));

  const handle = async e => {
    e.preventDefault();
    if (form.mot_de_passe.length < 8) { setErr('Le mot de passe doit contenir au moins 8 caractères.'); return; }
    setBusy(true); setErr('');
    try {
      const user = await register({ ...form, role });
      navigate(role === 'vendeur' ? '/seller' : '/buyer');
    } catch (e) {
      setErr(e.response?.data?.message || 'Une erreur est survenue.');
    } finally { setBusy(false); }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-7 bg-gray-50">
      <div className="w-full max-w-[420px]">
        <div className="mb-8"><Link to="/"><Logo /></Link></div>
        <h1 className="text-[24px] font-extrabold tracking-tight mb-1.5">Créer un compte</h1>
        <p className="text-[13px] text-gray-500 mb-6">Rejoignez BuildMarket en tant que :</p>

        <div className="grid grid-cols-2 gap-2.5 mb-6">
          {[['acheteur','Acheteur','Je cherche des matériaux', IcUsers],
            ['vendeur','Vendeur','Je vends des matériaux', IcBox]].map(([val, label, desc, Icon]) => (
            <div key={val} onClick={() => setRole(val)}
              className={`cursor-pointer p-4 rounded-[10px] border-[1.5px] transition-all
                ${role === val ? 'border-ink bg-gray-50' : 'border-gray-200 bg-white'}`}>
              <Icon size={17} className="mb-2" />
              <div className="text-[13px] font-bold">{label}</div>
              <div className="text-[11px] text-gray-500">{desc}</div>
            </div>
          ))}
        </div>

        {err && <div className="mb-4 p-3 rounded-[8px] bg-red-50 border border-red-200 text-[13px] text-red-700">{err}</div>}

        <form onSubmit={handle}>
          <div className="grid grid-cols-2 gap-3">
            <div className="field"><label>Prénom</label><input className="input" placeholder="Amadou" required value={form.prenom} onChange={set('prenom')} /></div>
            <div className="field"><label>Nom</label><input className="input" placeholder="Diop" required value={form.nom} onChange={set('nom')} /></div>
          </div>
          <div className="field"><label>Email</label><input className="input" type="email" required value={form.email} onChange={set('email')} placeholder="vous@exemple.com" /></div>
          <div className="field"><label>Téléphone</label><input className="input" placeholder="77 123 45 67" value={form.telephone} onChange={set('telephone')} /></div>
          <div className="field"><label>Mot de passe</label><input className="input" type="password" required placeholder="8 caractères minimum" value={form.mot_de_passe} onChange={set('mot_de_passe')} /></div>
          {role === 'vendeur' && (
            <>
              <div className="field"><label>Nom de la boutique</label><input className="input" required value={form.nom_boutique} onChange={set('nom_boutique')} placeholder="Ma Quincaillerie" /></div>
              <div className="field"><label>Description (optionnel)</label><textarea className="textarea-input" rows={2} value={form.description} onChange={set('description')} placeholder="Décrivez votre activité..." /></div>
            </>
          )}
          <button className="btn btn-primary btn-block btn-lg mt-2" disabled={busy}>
            {busy ? 'Création...' : 'Créer mon compte'}
          </button>
        </form>
        <p className="text-[12.5px] text-gray-500 text-center mt-5">
          Déjà inscrit ? <Link to="/login" className="font-bold text-ink">Se connecter</Link>
        </p>
      </div>
    </div>
  );
}
