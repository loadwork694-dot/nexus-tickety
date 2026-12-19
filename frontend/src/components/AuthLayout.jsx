import { Headphones, GitBranch, Inbox, Timer } from 'lucide-react';
import { Link } from 'react-router-dom';

const features = [
  { icon: Timer, title: 'SLA tracking', description: 'Stay ahead of every response target.' },
  { icon: GitBranch, title: 'Smart routing', description: 'Get each request to the right team.' },
  { icon: Inbox, title: 'Team inbox', description: 'Keep every conversation in sync.' }
];

export default function AuthLayout({ eyebrow, children }) {
  return (
    <main className="auth-page min-h-screen lg:grid lg:grid-cols-[minmax(0,1.55fr)_minmax(380px,1fr)]">
      <section className="flex items-center justify-center px-4 py-6 sm:px-8 sm:py-10 lg:px-10 xl:px-16">
        <div className="auth-card w-full max-w-[480px] rounded-[28px] border border-slate-200/80 bg-white px-6 py-7 shadow-[0_24px_80px_rgba(27,39,75,0.09)] sm:px-10 sm:py-9">
          <Link to="/login" className="mb-7 inline-flex items-center gap-3 rounded-lg focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand-100 sm:mb-8">
            <span className="grid h-11 w-11 place-items-center rounded-2xl bg-gradient-to-br from-brand-500 to-brand-700 text-white shadow-lg shadow-brand-600/20">
              <Headphones size={21} strokeWidth={2.2} />
            </span>
            <span className="text-[17px] font-bold tracking-tight text-ink">Nexus Tickety</span>
          </Link>
          <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-brand-600">{eyebrow}</p>
          {children}
        </div>
      </section>

      <aside className="auth-brand-panel relative hidden min-h-screen flex-col justify-between overflow-hidden px-10 py-10 text-white lg:flex xl:px-12">
        <div aria-hidden="true" className="auth-glow auth-glow-one" />
        <div aria-hidden="true" className="auth-glow auth-glow-two" />
        <div aria-hidden="true" className="auth-orb" />
        <div className="relative z-10 flex items-center gap-2 text-sm font-semibold tracking-wide text-indigo-100">
          <span className="grid h-8 w-8 place-items-center rounded-xl border border-white/15 bg-white/10"><Headphones size={16} /></span>
          SUPPORT THAT MOVES YOU FORWARD
        </div>
        <div className="relative z-10 my-10 max-w-xl">
          <p className="mb-4 text-xs font-bold uppercase tracking-[0.2em] text-indigo-200">{eyebrow}</p>
          <h2 className="text-4xl font-bold leading-[1.13] tracking-tight xl:text-[46px]">Support conversations, connected.</h2>
          <p className="mt-5 max-w-md text-[15px] leading-7 text-indigo-100/80">Bring every conversation together, stay ahead of service goals, and make every answer count.</p>
          <div className="mt-9 space-y-3">
            {features.map(({ icon: Icon, title, description }) => (
              <div key={title} className="flex items-center gap-3.5 rounded-2xl border border-white/10 bg-white/[0.07] px-4 py-3 backdrop-blur-sm">
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-indigo-300/15 text-indigo-100"><Icon size={17} /></span>
                <div><p className="text-sm font-semibold text-white">{title}</p><p className="mt-0.5 text-xs text-indigo-100/65">{description}</p></div>
              </div>
            ))}
          </div>
        </div>
        <p className="relative z-10 text-xs text-indigo-100/55">© {new Date().getFullYear()} Nexus Tickety</p>
      </aside>
    </main>
  );
}
