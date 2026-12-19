import { useEffect, useState } from 'react';
import { Search, SlidersHorizontal } from 'lucide-react';
import toast from 'react-hot-toast';
import api, { getErrorMessage } from '../api/client.js';
import PageHeader from '../components/PageHeader.jsx';
import TicketTable from '../components/TicketTable.jsx';

export default function AgentInbox() {
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({ status: '', priority: '', breached: '', search: '' });
  useEffect(() => {
    setLoading(true);
    api.get('/tickets', { params: { ...filters, limit: 100 } })
      .then(({ data }) => setTickets(data.tickets))
      .catch((error) => toast.error(getErrorMessage(error)))
      .finally(() => setLoading(false));
  }, [filters]);
  const update = (key, value) => setFilters((current) => ({ ...current, [key]: value }));
  return (
    <>
      <PageHeader eyebrow="SUPPORT OPERATIONS" title="Ticket inbox" description="Triage your assigned and team requests, and keep service levels on track." />
      <div className="mb-5 rounded-2xl border border-slate-200 bg-white p-4 shadow-card">
        <div className="mb-3 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-400"><SlidersHorizontal size={14} /> Filter tickets</div>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <label className="relative"><Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" /><input value={filters.search} onChange={(event) => update('search', event.target.value)} className="form-input !py-2 !pl-9" placeholder="Search tickets" /></label>
          <select value={filters.status} onChange={(event) => update('status', event.target.value)} className="form-input !py-2"><option value="">All statuses</option><option value="open">Open</option><option value="in_progress">In progress</option><option value="pending">Pending</option><option value="resolved">Resolved</option><option value="closed">Closed</option></select>
          <select value={filters.priority} onChange={(event) => update('priority', event.target.value)} className="form-input !py-2"><option value="">All priorities</option><option value="urgent">Urgent</option><option value="high">High</option><option value="medium">Medium</option><option value="low">Low</option></select>
          <select value={filters.breached} onChange={(event) => update('breached', event.target.value)} className="form-input !py-2"><option value="">All SLA states</option><option value="true">Breached</option><option value="false">On track</option></select>
        </div>
      </div>
      {loading ? <div className="rounded-2xl bg-white p-12 text-center text-sm text-muted">Loading ticket queue…</div> : <TicketTable tickets={tickets} showCustomer empty="Nothing matches these filters." />}
    </>
  );
}
