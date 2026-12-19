import { LogOut, Menu } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext.jsx';
import { Link } from 'react-router-dom';
import { getErrorMessage } from '../api/client.js';

export default function Navbar({ onMenu }) {
  const { user, logout } = useAuth();
  const handleLogout = async () => {
    try {
      await logout();
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  };
  return (
    <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-slate-200 bg-white/95 px-4 backdrop-blur md:px-8">
      <button onClick={onMenu} aria-label="Open navigation" className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 md:hidden"><Menu size={20} /></button>
      <Link to="/" className="font-bold text-ink md:hidden">Nexus Tickety</Link>
      <div className="ml-auto flex items-center gap-3">
        <div className="hidden text-right sm:block"><p className="text-sm font-semibold text-ink">{user?.name}</p><p className="text-xs capitalize text-muted">{user?.role}</p></div>
        <div className="grid h-9 w-9 place-items-center rounded-full bg-brand-100 text-sm font-bold text-brand-700">{user?.name?.slice(0, 1).toUpperCase()}</div>
        <button onClick={handleLogout} className="flex items-center gap-2 rounded-lg px-2.5 py-2 text-sm text-slate-500 hover:bg-slate-100 hover:text-ink" title="Sign out"><LogOut size={17} /><span className="hidden sm:inline">Sign out</span></button>
      </div>
    </header>
  );
}
