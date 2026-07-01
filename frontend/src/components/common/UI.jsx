// ── Icons ─────────────────────────────────────────────────
const Ic = ({ d, size = 18, sw = 1.8, ...p }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor"
    strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round" {...p}>{d}</svg>
);
export const IcHome     = p => <Ic {...p} d={<><path d="M3 11.5 12 4l9 7.5"/><path d="M5 10v9.5a1 1 0 0 0 1 1h3.5v-6h5v6H18a1 1 0 0 0 1-1V10"/></>}/>;
export const IcPlus     = p => <Ic {...p} d={<path d="M12 5v14M5 12h14"/>}/>;
export const IcList     = p => <Ic {...p} d={<><path d="M8 6h13M8 12h13M8 18h13"/><path d="M3 6h.01M3 12h.01M3 18h.01"/></>}/>;
export const IcBox      = p => <Ic {...p} d={<><path d="M21 8l-9-5-9 5 9 5 9-5Z"/><path d="M3 8v8l9 5 9-5V8"/><path d="M12 13v8"/></>}/>;
export const IcChart    = p => <Ic {...p} d={<><path d="M3 3v18h18"/><path d="M7 16l4-6 3 3 5-7"/></>}/>;
export const IcMsg      = p => <Ic {...p} d={<path d="M21 11.5a8.4 8.4 0 0 1-8.9 8.4 8.6 8.6 0 0 1-3.7-.8L3 20l1-5a8.3 8.3 0 0 1-1-4 8.4 8.4 0 0 1 8.9-8.4A8.5 8.5 0 0 1 21 11.5Z"/>}/>;
export const IcSpark    = p => <Ic {...p} d={<><path d="M12 3v4M12 17v4M3 12h4M17 12h4"/><path d="M12 8a4 4 0 0 0 4 4 4 4 0 0 0-4 4 4 4 0 0 0-4-4 4 4 0 0 0 4-4Z"/></>}/>;
export const IcUsers    = p => <Ic {...p} d={<><circle cx="9" cy="8" r="3.2"/><path d="M3.5 19c0-3 2.5-5 5.5-5s5.5 2 5.5 5"/><path d="M16 8.5a3 3 0 1 1 .5 6"/><path d="M21 19c0-2.5-1.7-4.3-4-4.8"/></>}/>;
export const IcShield   = p => <Ic {...p} d={<><path d="M12 3l8 3.5v5.3C20 16.8 16.8 20.4 12 21.5 7.2 20.4 4 16.8 4 11.8V6.5L12 3Z"/><path d="m9 12 2 2 4-4"/></>}/>;
export const IcFlag     = p => <Ic {...p} d={<><path d="M5 3v18"/><path d="M5 4h13l-2.5 4L18 12H5"/></>}/>;
export const IcSearch   = p => <Ic {...p} d={<><circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3"/></>}/>;
export const IcBell     = p => <Ic {...p} d={<><path d="M6 9a6 6 0 0 1 12 0c0 5 2 6 2 6H4s2-1 2-6Z"/><path d="M10 19a2 2 0 0 0 4 0"/></>}/>;
export const IcChevR    = p => <Ic {...p} d={<path d="m9 6 6 6-6 6"/>}/>;
export const IcChevD    = p => <Ic {...p} d={<path d="m6 9 6 6 6-6"/>}/>;
export const IcArrow    = p => <Ic {...p} d={<><path d="M5 12h14M13 6l6 6-6 6"/></>}/>;
export const IcCheck    = p => <Ic {...p} d={<path d="M20 6 9 17l-5-5"/>}/>;
export const IcStar     = p => <Ic {...p} d={<path d="m12 3 2.6 5.6 6.1.6-4.6 4.1 1.3 6-5.4-3.2L6.6 19.3l1.3-6-4.6-4.1 6.1-.6L12 3Z"/>}/>;
export const IcMapPin   = p => <Ic {...p} d={<><path d="M12 21s7-6.4 7-12a7 7 0 1 0-14 0c0 5.6 7 12 7 12Z"/><circle cx="12" cy="9" r="2.3"/></>}/>;
export const IcEdit     = p => <Ic {...p} d={<><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4 12.5-12.5Z"/></>}/>;
export const IcTrash    = p => <Ic {...p} d={<><path d="M4 7h16"/><path d="M10 11v6M14 11v6"/><path d="M6 7l1 13a1 1 0 0 0 1 1h8a1 1 0 0 0 1-1l1-13"/><path d="M9 7V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v3"/></>}/>;
export const IcLogout   = p => <Ic {...p} d={<><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="M16 17l5-5-5-5"/><path d="M21 12H9"/></>}/>;
export const IcX        = p => <Ic {...p} d={<path d="M18 6 6 18M6 6l12 12"/>}/>;
export const IcSend     = p => <Ic {...p} d={<><path d="m22 2-7 20-4-9-9-4 20-7Z"/><path d="M22 2 11 13"/></>}/>;
export const IcPackage  = p => <Ic {...p} d={<><path d="m16.5 9.4-9-5.2"/><path d="M21 16V8a2 2 0 0 0-1-1.7l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.7l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z"/><path d="M3.3 7 12 12l8.7-5M12 22V12"/></>}/>;
export const IcAlert    = p => <Ic {...p} d={<><path d="M10.3 3.9 1.8 18a1.7 1.7 0 0 0 1.5 2.6h17.4a1.7 1.7 0 0 0 1.5-2.6L13.7 3.9a1.7 1.7 0 0 0-3 0Z"/><path d="M12 9v4M12 17h.01"/></>}/>;
export const IcBot      = p => <Ic {...p} d={<><rect x="4" y="8" width="16" height="11" rx="2.5"/><path d="M12 4v4M9 13h.01M15 13h.01"/><path d="M2 14h2M20 14h2"/></>}/>;
export const IcTruck    = p => <Ic {...p} d={<><path d="M3 7h11v9H3z"/><path d="M14 11h4l3 3v2h-7z"/><circle cx="7" cy="18" r="1.6"/><circle cx="17.5" cy="18" r="1.6"/></>}/>;

// ── Logo ──────────────────────────────────────────────────
export function Logo({ size = 22 }) {
  return (
    <div className="flex items-center gap-2">
      <div className="flex items-center justify-center bg-ink rounded-[6px]" style={{ width: size, height: size }}>
        <svg width={size * 0.6} height={size * 0.6} viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M3 21V9l9-6 9 6v12"/><path d="M9 21v-7h6v7"/>
        </svg>
      </div>
      <span className="font-extrabold text-[16.5px] tracking-tight">BuildMarket</span>
    </div>
  );
}

// ── Avatar ────────────────────────────────────────────────
export function Avatar({ initials, dark = true, size = 34 }) {
  return (
    <div className={`flex items-center justify-center rounded-full text-[12px] font-bold flex-shrink-0 ${dark ? 'bg-ink text-white' : 'bg-gray-200 text-ink'}`}
      style={{ width: size, height: size }}>
      {initials}
    </div>
  );
}

// ── Stat card ─────────────────────────────────────────────
export function StatCard({ label, value, delta, icon: Icon, positive = true }) {
  return (
    <div className="card card-pad">
      <div className="flex justify-between items-start">
        <div className="eyebrow">{label}</div>
        <div className="w-[30px] h-[30px] rounded-[8px] bg-gray-100 flex items-center justify-center">
          <Icon size={15} className="text-gray-600" />
        </div>
      </div>
      <div className="text-[28px] font-extrabold mt-2.5 tracking-tight">{value}</div>
      {delta && (
        <div className="text-[12px] mt-1.5 flex items-center gap-1 font-semibold">
          <span className={positive ? 'text-ink' : 'text-gray-400'}>{positive ? '↑' : '↓'} {delta}</span>
          <span className="text-gray-400 font-normal">vs mois dernier</span>
        </div>
      )}
    </div>
  );
}

// ── Empty state ───────────────────────────────────────────
export function EmptyState({ icon: Icon, title, text, action }) {
  return (
    <div className="text-center py-14 px-6 text-gray-500">
      <div className="w-12 h-12 rounded-[12px] bg-gray-100 flex items-center justify-center mx-auto mb-4">
        <Icon size={22} />
      </div>
      <div className="text-[15px] font-bold text-ink mb-1.5">{title}</div>
      <div className="text-[13px] max-w-xs mx-auto mb-4 leading-relaxed">{text}</div>
      {action}
    </div>
  );
}

// ── Loading spinner ───────────────────────────────────────
export function Spinner() {
  return (
    <div className="flex justify-center items-center py-16">
      <div className="w-8 h-8 border-2 border-gray-200 border-t-ink rounded-full animate-spin" />
    </div>
  );
}

// ── Toast notification ────────────────────────────────────
export function Toast({ msg, type = 'success', onClose }) {
  if (!msg) return null;
  return (
    <div className={`fixed bottom-6 right-6 z-50 flex items-center gap-3 px-4 py-3 rounded-[10px] shadow-lg text-[13.5px] font-semibold text-white
      ${type === 'success' ? 'bg-ink' : 'bg-red-600'}`}>
      {type === 'success' ? <IcCheck size={16} /> : <IcAlert size={16} />}
      {msg}
      <button onClick={onClose} className="ml-2 opacity-60 hover:opacity-100"><IcX size={14} /></button>
    </div>
  );
}

// ── Pill ──────────────────────────────────────────────────
export function StatusPill({ status }) {
  const map = {
    ouverte:     { label: 'Ouverte',     cls: 'pill-dark' },
    en_cours:    { label: 'En cours',    cls: 'pill-light' },
    cloturee:    { label: 'Clôturée',    cls: 'pill-outline' },
    en_attente:  { label: 'En attente',  cls: 'pill-outline' },
    acceptee:    { label: 'Acceptée',    cls: 'pill-dark' },
    refusee:     { label: 'Refusée',     cls: 'pill-outline text-red-400' },
    valide:      { label: 'Validé',      cls: 'pill-dark' },
    rejete:      { label: 'Rejeté',      cls: 'pill-outline text-red-400' },
    actif:       { label: 'Actif',       cls: 'pill-dark' },
    suspendu:    { label: 'Suspendu',    cls: 'pill-outline text-red-400' },
  };
  const s = map[status] || { label: status, cls: 'pill-light' };
  return <span className={`pill ${s.cls}`}>{s.label}</span>;
}

// ── Modal ─────────────────────────────────────────────────
export function Modal({ open, onClose, title, children }) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
      <div className="bg-white rounded-[16px] shadow-lg w-full max-w-md max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200">
          <div className="text-[15px] font-bold">{title}</div>
          <button className="btn btn-ghost p-1.5" onClick={onClose}><IcX size={18} /></button>
        </div>
        <div className="p-6">{children}</div>
      </div>
    </div>
  );
}
