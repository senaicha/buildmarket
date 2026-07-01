import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { Logo, Avatar, IcBell, IcChevD, IcLogout,
         IcHome, IcPlus, IcList, IcSpark, IcBox, IcChart, IcMsg,
         IcUsers, IcShield, IcFlag } from '../common/UI';

const NAV_BUYER = [
  { to: '/buyer',           label: 'Tableau de bord', Icon: IcHome },
  { to: '/buyer/demandes/new', label: 'Nouvelle demande', Icon: IcPlus },
  { to: '/buyer/demandes',  label: 'Mes demandes',     Icon: IcList },
  { to: '/buyer/messages',  label: 'Messages',          Icon: IcMsg },
  { to: '/buyer/ia',        label: 'Assistant IA',      Icon: IcSpark },
];
const NAV_SELLER = [
  { to: '/seller',          label: 'Tableau de bord',  Icon: IcHome },
  { to: '/seller/produits', label: 'Catalogue',         Icon: IcBox },
  { to: '/seller/demandes', label: 'Demandes reçues',   Icon: IcList },
  { to: '/seller/messages', label: 'Messages',          Icon: IcMsg },
  { to: '/seller/stats',    label: 'Statistiques',      Icon: IcChart },
];
const NAV_ADMIN = [
  { to: '/admin',            label: 'Vue d\'ensemble',   Icon: IcHome },
  { to: '/admin/users',      label: 'Utilisateurs',      Icon: IcUsers },
  { to: '/admin/vendeurs',   label: 'Validation',        Icon: IcShield },
  { to: '/admin/signalements', label: 'Signalements',    Icon: IcFlag },
];

export default function AppLayout({ children }) {
  const { user, logout } = useAuth();
  const nav = user?.role === 'vendeur' ? NAV_SELLER : user?.role === 'admin' ? NAV_ADMIN : NAV_BUYER;
  const initials = user ? `${user.prenom?.[0]}${user.nom?.[0]}` : '??';

  return (
    <div className="flex min-h-screen bg-gray-50">
      {/* Sidebar */}
      <aside className="sidebar">
        <div className="px-[18px] py-5">
          <Logo />
        </div>
        <div className="px-3 flex flex-col gap-0.5 flex-1">
          <div className="eyebrow px-3 py-2.5">Menu</div>
          {nav.map(({ to, label, Icon }) => (
            <NavLink key={to} to={to} end={to === '/buyer' || to === '/seller' || to === '/admin'}
              className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
              <Icon size={17} />
              {label}
            </NavLink>
          ))}
        </div>
        <div className="p-3 border-t border-gray-200">
          <button className="nav-item w-full" onClick={logout}>
            <IcLogout size={17} /> Déconnexion
          </button>
        </div>
      </aside>

      {/* Main */}
      <div className="main-area">
        <header className="topbar">
          <div>
            <div className="text-[16.5px] font-bold tracking-tight">
              {user?.role === 'admin' ? 'Administration' : user?.role === 'vendeur' ? 'Espace vendeur' : 'Espace acheteur'}
            </div>
          </div>
          <div className="flex items-center gap-3.5">
            <button className="btn btn-ghost p-2 rounded-full" aria-label="Notifications">
              <IcBell size={18} />
            </button>
            <div className="flex items-center gap-2.5 pl-3 border-l border-gray-200">
              <Avatar initials={initials} />
              <div className="text-[13px] font-semibold hidden md:block">{user?.prenom} {user?.nom}</div>
            </div>
          </div>
        </header>
        <main className="page-content">{children}</main>
      </div>
    </div>
  );
}
