import { NavLink } from 'react-router-dom';
import { BookOpen, ClipboardList, GitBranch, LayoutDashboard, MessageSquarePlus, Settings2, Users } from 'lucide-react';

const itemClass = ({ isActive }) => `flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition ${isActive ? 'bg-brand-50 text-brand-700' : 'text-slate-600 hover:bg-slate-100 hover:text-ink'}`;

export default function Sidebar({ role, mobile = false }) {
  const isStaff = role === 'agent' || role === 'manager';
  const asideClass = mobile
    ? 'w-72 shrink-0 bg-white px-4 py-6'
    : 'hidden w-64 shrink-0 border-r border-slate-200 bg-white px-4 py-6 md:block';
  return (
    <aside className={asideClass}>
      <div className="mb-9 flex items-center gap-3 px-2">
        <div className="grid h-10 w-10 place-items-center rounded-xl bg-brand-600 text-lg font-black text-white">N</div>
        <div><p className="font-bold tracking-tight text-ink">Nexus Tickety</p><p className="text-xs capitalize text-muted">{role} workspace</p></div>
      </div>
      <p className="mb-2 px-3 text-[10px] font-bold uppercase tracking-[0.18em] text-slate-400">Workspace</p>
      <nav className="space-y-1">
        {role === 'manager' && <NavLink to="/manager" className={itemClass}><LayoutDashboard size={17} /> Overview</NavLink>}
        {role === 'manager' && <NavLink to="/users" className={itemClass}><Users size={17} /> Team members</NavLink>}
        {role === 'manager' && <NavLink to="/routing-rules" className={itemClass}><GitBranch size={17} /> Routing rules</NavLink>}
        {isStaff ? <NavLink to="/inbox" className={itemClass}><ClipboardList size={17} /> Ticket inbox</NavLink> : <NavLink to="/" end className={itemClass}><LayoutDashboard size={17} /> My requests</NavLink>}
        {!isStaff && <NavLink to="/tickets/new" className={itemClass}><MessageSquarePlus size={17} /> New request</NavLink>}
        <NavLink to="/knowledge-base" className={itemClass}><BookOpen size={17} /> Knowledge base</NavLink>
        {isStaff && <NavLink to="/canned-replies" className={itemClass}><MessageSquarePlus size={17} /> Canned replies</NavLink>}
        {role === 'manager' && <NavLink to="/sla-settings" className={itemClass}><Settings2 size={17} /> SLA policies</NavLink>}
      </nav>
      <div className="mt-10 rounded-2xl bg-surface p-4">
        <p className="text-sm font-semibold text-ink">Need a hand?</p>
        <p className="mt-1 text-xs leading-5 text-muted">Search our help center for quick answers and helpful guides.</p>
        <NavLink to="/knowledge-base" className="mt-3 inline-block text-xs font-semibold text-brand-600">Visit help center →</NavLink>
      </div>
    </aside>
  );
}
