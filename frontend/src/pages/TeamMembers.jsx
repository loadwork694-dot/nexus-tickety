import { useCallback, useEffect, useState } from 'react';
import { UserPlus, UserRoundCheck, UserRoundX } from 'lucide-react';
import toast from 'react-hot-toast';
import api, { getErrorMessage } from '../api/client.js';
import { useAuth } from '../context/AuthContext.jsx';
import PageHeader from '../components/PageHeader.jsx';

const initialForm = { name: '', email: '', password: '', role: 'agent', department: 'general' };
export default function TeamMembers() {
  const { user: currentUser } = useAuth();
  const [users, setUsers] = useState([]);
  const [form, setForm] = useState(initialForm);
  const [busy, setBusy] = useState(false);
  const load = useCallback(() => api.get('/admin/users').then(({ data }) => setUsers(data.users)).catch((error) => toast.error(getErrorMessage(error))), []);
  useEffect(() => { load(); }, [load]);
  const create = async (event) => {
    event.preventDefault();
    setBusy(true);
    try {
      await api.post('/admin/users', form);
      toast.success('Team member created');
      setForm(initialForm);
      await load();
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setBusy(false);
    }
  };
  const toggleActive = async (member) => {
    try {
      await api.patch(`/admin/users/${member._id}`, { isActive: !member.isActive });
      toast.success(member.isActive ? 'Account deactivated' : 'Account activated');
      await load();
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  };
  return (
    <>
      <PageHeader eyebrow="PEOPLE & PERMISSIONS" title="Team members" description="Create agent and manager accounts, and control access to the support workspace." />
      <form onSubmit={create} className="mb-7 rounded-2xl border border-slate-200 bg-white p-5 shadow-card sm:p-7">
        <h2 className="mb-5 font-bold text-ink">Add a team member</h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <label className="text-sm font-semibold text-slate-700">Full name<input required minLength="2" maxLength="100" value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} className="form-input" /></label>
          <label className="text-sm font-semibold text-slate-700">Work email<input required type="email" value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} className="form-input" /></label>
          <label className="text-sm font-semibold text-slate-700">Temporary password<input required type="password" minLength="12" value={form.password} onChange={(event) => setForm({ ...form, password: event.target.value })} className="form-input" placeholder="12+ characters" /></label>
          <label className="text-sm font-semibold text-slate-700">Role<select value={form.role} onChange={(event) => setForm({ ...form, role: event.target.value })} className="form-input"><option value="agent">Agent</option><option value="manager">Manager</option></select></label>
          <label className="text-sm font-semibold text-slate-700">Department<input maxLength="80" value={form.department} onChange={(event) => setForm({ ...form, department: event.target.value })} className="form-input" placeholder="general" /></label>
        </div>
        <button disabled={busy} className="primary-button mt-5"><UserPlus size={16} />{busy ? 'Creating…' : 'Create account'}</button>
      </form>
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-card">
        <div className="border-b border-slate-100 px-5 py-4"><h2 className="font-bold text-ink">Accounts</h2><p className="mt-1 text-xs text-muted">Showing the most recently created 200 accounts.</p></div>
        <div className="divide-y divide-slate-100">
          {users.map((member) => <div key={member._id} className="flex flex-wrap items-center justify-between gap-3 px-5 py-4">
            <div className="flex min-w-0 items-center gap-3"><span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-brand-50 font-bold text-brand-700">{member.name.slice(0, 1).toUpperCase()}</span><div className="min-w-0"><p className="truncate text-sm font-semibold text-ink">{member.name}{member._id === currentUser._id && <span className="ml-2 text-xs font-normal text-muted">(you)</span>}</p><p className="truncate text-xs text-muted">{member.email} · {member.department || 'No department'}</p></div></div>
            <div className="flex items-center gap-3"><span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold capitalize text-slate-600">{member.role}</span>{member.isActive ? <span className="text-xs font-medium text-emerald-700">Active</span> : <span className="text-xs font-medium text-rose-700">Inactive</span>}
              {member._id !== currentUser._id && <button onClick={() => toggleActive(member)} aria-label={member.isActive ? 'Deactivate account' : 'Activate account'} title={member.isActive ? 'Deactivate account' : 'Activate account'} className="rounded-lg p-2 text-slate-500 hover:bg-slate-100">{member.isActive ? <UserRoundX size={16} /> : <UserRoundCheck size={16} />}</button>}
            </div>
          </div>)}
          {users.length === 0 && <p className="p-8 text-center text-sm text-muted">No team accounts found.</p>}
        </div>
      </div>
    </>
  );
}
