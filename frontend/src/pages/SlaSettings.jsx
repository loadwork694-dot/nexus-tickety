import { useEffect, useState } from 'react';
import { Clock3, Save } from 'lucide-react';
import toast from 'react-hot-toast';
import api, { getErrorMessage } from '../api/client.js';
import PageHeader from '../components/PageHeader.jsx';

const labels = { low: 'Low', medium: 'Medium', high: 'High', urgent: 'Urgent' };
export default function SlaSettings() {
  const [policies, setPolicies] = useState([]);
  const [busy, setBusy] = useState('');
  useEffect(() => {
    api.get('/admin/sla-policies').then(({ data }) => setPolicies(data.policies)).catch((error) => toast.error(getErrorMessage(error)));
  }, []);
  const updateMinutes = (priority, value) => setPolicies((current) => current.map((policy) => policy.priority === priority ? { ...policy, responseTimeMinutes: Number(value) } : policy));
  const save = async (policy) => {
    setBusy(policy.priority);
    try {
      const { data } = await api.put('/admin/sla-policies', { priority: policy.priority, responseTimeMinutes: policy.responseTimeMinutes });
      setPolicies((current) => current.map((item) => item.priority === policy.priority ? data.policy : item));
      toast.success(`${labels[policy.priority]} SLA updated`);
    } catch (error) { toast.error(getErrorMessage(error)); }
    finally { setBusy(''); }
  };
  return (
    <>
      <PageHeader eyebrow="SERVICE TARGETS" title="SLA policies" description="Set first-response targets by ticket priority. Breaches are monitored automatically every minute." />
      <div className="mb-5 flex items-start gap-3 rounded-2xl border border-brand-100 bg-brand-50 p-4 text-sm text-brand-800"><Clock3 size={18} className="mt-0.5 shrink-0" /><p>Response-time countdowns begin when a ticket is created. The SLA monitor records and escalates each breach once.</p></div>
      <div className="grid gap-4 lg:grid-cols-2">
        {policies.map((policy) => <div key={policy._id} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-card sm:p-6">
          <div className="mb-4 flex items-center justify-between"><div><p className="text-xs font-bold uppercase tracking-wider text-muted">Priority</p><h2 className="mt-1 text-lg font-bold text-ink">{labels[policy.priority]}</h2></div><span className="rounded-xl bg-brand-50 p-3 text-brand-600"><Clock3 size={19} /></span></div>
          <label className="block text-sm font-semibold text-slate-700">Response time (minutes)<input type="number" min="1" max="525600" value={policy.responseTimeMinutes} onChange={(event) => updateMinutes(policy.priority, event.target.value)} className="form-input" /></label>
          <p className="mt-2 text-xs text-muted">Approximately {Math.floor(policy.responseTimeMinutes / 60)} hours {policy.responseTimeMinutes % 60} minutes</p>
          <button onClick={() => save(policy)} disabled={busy === policy.priority} className="secondary-button mt-4"><Save size={15} />{busy === policy.priority ? 'Saving…' : 'Save target'}</button>
        </div>)}
      </div>
    </>
  );
}
