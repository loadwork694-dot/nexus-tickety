import { useCallback, useEffect, useState } from 'react';
import { GitBranch, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';
import api, { getErrorMessage } from '../api/client.js';
import PageHeader from '../components/PageHeader.jsx';

const initialForm = { category: '', priority: '', department: '', agentId: '' };
export default function RoutingRules() {
  const [rules, setRules] = useState([]);
  const [agents, setAgents] = useState([]);
  const [form, setForm] = useState(initialForm);
  const [busy, setBusy] = useState(false);
  const load = useCallback(async () => {
    const [rulesResponse, usersResponse] = await Promise.all([
      api.get('/admin/routing-rules'),
      api.get('/admin/users', { params: { role: 'agent' } })
    ]);
    setRules(rulesResponse.data.rules);
    setAgents(usersResponse.data.users);
  }, []);
  useEffect(() => { load().catch((error) => toast.error(getErrorMessage(error))); }, [load]);
  const create = async (event) => {
    event.preventDefault();
    setBusy(true);
    try {
      await api.post('/admin/routing-rules', {
        category: form.category || null,
        priority: form.priority || null,
        department: form.department || null,
        agentId: form.agentId || null
      });
      toast.success('Routing rule created');
      setForm(initialForm);
      await load();
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setBusy(false);
    }
  };
  const setActive = async (rule) => {
    try {
      await api.patch(`/admin/routing-rules/${rule._id}`, { isActive: !rule.isActive });
      await load();
      toast.success(rule.isActive ? 'Rule paused' : 'Rule enabled');
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  };
  const remove = async (rule) => {
    if (!window.confirm('Delete this routing rule?')) return;
    try {
      await api.delete(`/admin/routing-rules/${rule._id}`);
      await load();
      toast.success('Routing rule deleted');
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  };
  return (
    <>
      <PageHeader eyebrow="AUTOMATION" title="Routing rules" description="Direct new requests to the right team member using ticket category, priority, or department." />
      <form onSubmit={create} className="mb-7 rounded-2xl border border-slate-200 bg-white p-5 shadow-card sm:p-7">
        <h2 className="mb-5 font-bold text-ink">Create a routing rule</h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <label className="text-sm font-semibold text-slate-700">Category<input value={form.category} onChange={(event) => setForm({ ...form, category: event.target.value })} className="form-input" placeholder="any category" /></label>
          <label className="text-sm font-semibold text-slate-700">Department<input value={form.department} onChange={(event) => setForm({ ...form, department: event.target.value })} className="form-input" placeholder="any department" /></label>
          <label className="text-sm font-semibold text-slate-700">Priority<select value={form.priority} onChange={(event) => setForm({ ...form, priority: event.target.value })} className="form-input"><option value="">Any priority</option><option value="urgent">Urgent</option><option value="high">High</option><option value="medium">Medium</option><option value="low">Low</option></select></label>
          <label className="text-sm font-semibold text-slate-700">Assign to<select value={form.agentId} onChange={(event) => setForm({ ...form, agentId: event.target.value })} className="form-input"><option value="">Unassigned queue</option>{agents.filter((agent) => agent.isActive).map((agent) => <option key={agent._id} value={agent._id}>{agent.name}</option>)}</select></label>
        </div>
        <button disabled={busy} className="primary-button mt-5"><GitBranch size={16} />{busy ? 'Creating…' : 'Add routing rule'}</button>
        <p className="mt-3 text-xs text-muted">Provide at least one match condition. Matching tickets with no assigned agent stay in the unassigned queue.</p>
      </form>
      <div className="space-y-3">
        {rules.map((rule) => <article key={rule._id} className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-card sm:p-5">
          <div className="min-w-0"><p className="font-semibold text-ink">{rule.category || 'Any category'} <span className="text-slate-300">·</span> {rule.department || 'Any department'} <span className="text-slate-300">·</span> {rule.priority || 'Any priority'}</p><p className="mt-1 text-xs text-muted">Assign to {rule.agentId?.name || 'Unassigned queue'}</p></div>
          <div className="flex items-center gap-3"><button onClick={() => setActive(rule)} className={`rounded-full px-3 py-1.5 text-xs font-semibold ${rule.isActive ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-500'}`}>{rule.isActive ? 'Active' : 'Paused'}</button><button onClick={() => remove(rule)} aria-label="Delete routing rule" className="rounded-lg p-2 text-rose-500 hover:bg-rose-50"><Trash2 size={16} /></button></div>
        </article>)}
        {rules.length === 0 && <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-muted">No routing rules yet.</div>}
      </div>
    </>
  );
}
