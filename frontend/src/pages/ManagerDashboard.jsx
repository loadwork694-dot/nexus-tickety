import { useEffect, useState } from 'react';
import { AlertTriangle, ArrowRight, CheckCircle2, Clock3, Users } from 'lucide-react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import api, { getErrorMessage } from '../api/client.js';
import PageHeader from '../components/PageHeader.jsx';
import TicketTable from '../components/TicketTable.jsx';

export default function ManagerDashboard() {
  const [data, setData] = useState(null);
  useEffect(() => {
    api.get('/admin/dashboard').then((response) => setData(response.data)).catch((error) => toast.error(getErrorMessage(error)));
  }, []);
  const stats = data?.stats;
  return (
    <>
      <PageHeader eyebrow="MANAGER OVERVIEW" title="Good morning, manager" description="A clear view of your support operation, open workload, and service health." action={<Link to="/inbox" className="secondary-button">View inbox <ArrowRight size={16} /></Link>} />
      {stats ? <div className="mb-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat icon={<CheckCircle2 size={19} />} label="All tickets" value={stats.total} tone="brand" />
        <Stat icon={<AlertTriangle size={19} />} label="Active SLA breaches" value={stats.breached} tone="rose" />
        <Stat icon={<Users size={19} />} label="Active agents" value={stats.agents} tone="violet" />
        <Stat icon={<Clock3 size={19} />} label="Waiting for help" value={(stats.byStatus?.open || 0) + (stats.byStatus?.pending || 0)} tone="amber" />
      </div> : <div className="mb-8 rounded-2xl bg-white p-10 text-center text-sm text-muted">Loading support overview…</div>}
      <div className="mb-4 flex items-center justify-between"><h2 className="text-lg font-bold text-ink">Recently created</h2><Link to="/inbox" className="text-sm font-semibold text-brand-600">View all tickets</Link></div>
      {data ? <TicketTable tickets={data.recent} showCustomer empty="No tickets to show yet." /> : null}
    </>
  );
}

function Stat({ icon, label, value, tone }) {
  const styles = { brand: 'bg-brand-50 text-brand-600', rose: 'bg-rose-50 text-rose-600', violet: 'bg-violet-50 text-violet-600', amber: 'bg-amber-50 text-amber-600' };
  return <div className="stat-card"><span className={`stat-icon ${styles[tone]}`}>{icon}</span><div><p className="stat-label">{label}</p><p className="stat-value">{value}</p></div></div>;
}
