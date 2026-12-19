import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Plus, Search, TicketCheck } from 'lucide-react';
import toast from 'react-hot-toast';
import api, { getErrorMessage } from '../api/client.js';
import PageHeader from '../components/PageHeader.jsx';
import TicketTable from '../components/TicketTable.jsx';

export default function CustomerDashboard() {
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const loadTickets = () => api.get('/tickets', { params: { limit: 100 } })
    .then(({ data }) => setTickets(data.tickets))
    .catch((error) => toast.error(getErrorMessage(error)))
    .finally(() => setLoading(false));
  useEffect(() => { loadTickets(); }, []);
  const openCount = tickets.filter((ticket) => !['resolved', 'closed'].includes(ticket.status)).length;
  const visible = tickets.filter((ticket) => `${ticket.subject} ${ticket.ticketId}`.toLowerCase().includes(search.toLowerCase()));
  return (
    <>
      <PageHeader eyebrow="CUSTOMER PORTAL" title="Your support requests" description="Keep an eye on your requests and pick up where you left off." action={<Link to="/tickets/new" className="primary-button"><Plus size={17} /> New request</Link>} />
      <div className="mb-7 grid gap-4 sm:grid-cols-3">
        <div className="stat-card"><span className="stat-icon bg-brand-50 text-brand-600"><TicketCheck size={19} /></span><div><p className="stat-label">Total requests</p><p className="stat-value">{tickets.length}</p></div></div>
        <div className="stat-card"><span className="stat-icon bg-amber-50 text-amber-600"><span className="text-lg">◷</span></span><div><p className="stat-label">In progress</p><p className="stat-value">{openCount}</p></div></div>
        <div className="stat-card"><span className="stat-icon bg-emerald-50 text-emerald-600"><span className="text-lg">✓</span></span><div><p className="stat-label">Resolved</p><p className="stat-value">{tickets.filter((ticket) => ['resolved', 'closed'].includes(ticket.status)).length}</p></div></div>
      </div>
      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <h2 className="text-lg font-bold text-ink">Recent requests</h2>
        <label className="relative block sm:w-72"><Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" /><input value={search} onChange={(event) => setSearch(event.target.value)} className="form-input !py-2 !pl-9" placeholder="Search by subject or ID" /></label>
      </div>
      {loading ? <div className="rounded-2xl bg-white p-12 text-center text-sm text-muted">Loading your requests…</div> : <TicketTable tickets={visible} empty="No requests yet. Start a conversation with our support team." />}
      {!loading && tickets.length === 0 && <Link to="/tickets/new" className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-brand-600">Create your first request <ArrowRight size={16} /></Link>}
    </>
  );
}
