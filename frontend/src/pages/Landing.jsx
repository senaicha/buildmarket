import { Link } from 'react-router-dom';
import { Logo, IcArrow, IcList, IcSpark, IcShield, IcChart } from '../components/common/UI';

const features = [
  { Icon: IcList,   title: 'Publiez votre besoin',   text: 'Décrivez votre projet et les matériaux recherchés en quelques minutes.' },
  { Icon: IcChart,  title: 'Comparez les offres',     text: 'Recevez plusieurs propositions de vendeurs et comparez prix et délais.' },
  { Icon: IcSpark,  title: 'Assistance IA',           text: 'Obtenez une estimation préliminaire et des recommandations adaptées.' },
  { Icon: IcShield, title: 'Vendeurs vérifiés',       text: 'Chaque vendeur est validé par l\'administrateur avant activation.' },
];
const steps = [
  { n: '01', title: 'Créez votre compte',      text: 'Inscrivez-vous en tant qu\'acheteur ou vendeur en moins de 2 minutes.' },
  { n: '02', title: 'Publiez ou consultez',    text: 'Décrivez votre besoin ou parcourez les demandes disponibles.' },
  { n: '03', title: 'Échangez et concluez',    text: 'Comparez les offres, contactez le vendeur et finalisez.' },
];

export default function Landing() {
  return (
    <div className="min-h-screen bg-white">
      {/* Nav */}
      <header className="border-b border-gray-200 sticky top-0 bg-white/90 backdrop-blur-sm z-20">
        <div className="max-w-[1180px] mx-auto px-7 h-[68px] flex items-center justify-between">
          <Logo />
          <nav className="hidden md:flex gap-8 text-[13.5px] font-medium text-gray-600">
            <a href="#features">Fonctionnalités</a>
            <a href="#how">Comment ça marche</a>
          </nav>
          <div className="flex gap-2.5">
            <Link to="/login"    className="btn btn-ghost btn-sm">Connexion</Link>
            <Link to="/register" className="btn btn-primary btn-sm">Inscription</Link>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="max-w-[1180px] mx-auto px-7 py-24 grid md:grid-cols-2 gap-14 items-center">
        <div>
          <span className="pill pill-light mb-5 inline-flex">Disponible au Sénégal</span>
          <h1 className="text-[46px] leading-[1.08] font-extrabold tracking-tight mb-5">
            La mise en relation simple pour vos matériaux de construction.
          </h1>
          <p className="text-[16px] text-gray-600 leading-relaxed max-w-[480px] mb-8">
            Publiez votre besoin, recevez des offres de vendeurs vérifiés et comparez en toute transparence.
          </p>
          <div className="flex gap-3">
            <Link to="/register" className="btn btn-primary btn-lg">
              Commencer gratuitement <IcArrow size={16} />
            </Link>
            <Link to="/login" className="btn btn-secondary btn-lg">Se connecter</Link>
          </div>
        </div>
        <div className="card card-pad hidden md:block">
          <div className="flex justify-between items-center mb-3">
            <span className="text-[12.5px] font-bold">Demande #2481 — Ciment CEM II</span>
            <span className="pill pill-dark">3 offres</span>
          </div>
          {[{ n:'Quincaillerie Sahel', p:'420 000 FCFA', d:'2j', note:'4.8' },
            { n:'Grossiste Thiaroye', p:'395 000 FCFA', d:'4j', note:'4.5' }].map((o,i) => (
            <div key={i} className={`flex justify-between items-center py-3 ${i ? 'border-t border-gray-100' : ''}`}>
              <div>
                <div className="text-[13px] font-semibold">{o.n}</div>
                <div className="text-[11.5px] text-gray-500">Livraison {o.d} · ★ {o.note}</div>
              </div>
              <div className="text-[13.5px] font-bold">{o.p}</div>
            </div>
          ))}
          <div className="mt-3 p-3 bg-ink text-white rounded-[8px] text-[12.5px] flex gap-2">
            <IcSpark size={14} className="mt-0.5 flex-shrink-0" />
            <span className="text-gray-200">Recommandation : Quincaillerie Sahel offre le meilleur rapport coût-délai.</span>
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="border-t border-gray-200 bg-gray-50 py-20 px-7">
        <div className="max-w-[1180px] mx-auto">
          <div className="eyebrow mb-2.5">Fonctionnalités</div>
          <h2 className="text-[30px] font-extrabold tracking-tight mb-10">Tout ce qu'il faut pour acheter et vendre sereinement.</h2>
          <div className="grid sm:grid-cols-2 md:grid-cols-4 gap-4">
            {features.map(({ Icon, title, text }, i) => (
              <div key={i} className="card card-hover card-pad">
                <div className="w-9 h-9 rounded-[9px] bg-gray-100 flex items-center justify-center mb-4"><Icon size={17} /></div>
                <div className="text-[14.5px] font-bold mb-2">{title}</div>
                <div className="text-[12.5px] text-gray-500 leading-relaxed">{text}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How */}
      <section id="how" className="py-20 px-7 max-w-[1180px] mx-auto">
        <div className="eyebrow mb-2.5">Comment ça marche</div>
        <h2 className="text-[30px] font-extrabold tracking-tight mb-10">Trois étapes, simplement.</h2>
        <div className="grid md:grid-cols-3 gap-0">
          {steps.map((s, i) => (
            <div key={i} className={`pr-8 ${i ? 'pl-8 border-l border-gray-200' : ''}`}>
              <div className="font-mono text-[13px] text-gray-400 font-semibold mb-3">{s.n}</div>
              <div className="text-[16px] font-bold mb-2">{s.title}</div>
              <div className="text-[13px] text-gray-500 leading-relaxed">{s.text}</div>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="bg-ink py-20 px-7 text-center">
        <h2 className="text-white text-[28px] font-extrabold tracking-tight mb-4">Prêt à commencer ?</h2>
        <p className="text-gray-400 text-[14px] mb-8">Inscription gratuite pour les acheteurs et les vendeurs.</p>
        <Link to="/register" className="btn btn-lg bg-white text-ink hover:bg-gray-100">Créer un compte</Link>
      </section>

      <footer className="border-t border-gray-200 py-8 px-7 flex justify-between items-center text-[12px] text-gray-400">
        <Logo size={18} />
        <div>© 2025 BuildMarket — Sénégal</div>
      </footer>
    </div>
  );
}
