import { Link } from 'react-router-dom';
import { ArrowUpRight, Circle } from 'lucide-react';
import SlaBadge from './SlaBadge.jsx';

const priorityClass = {
  urgent: 'text-rose-700 bg-rose-50',
  high: 'text-orange-700 bg-orange-50',
  medium: 'text-blue-700 bg-blue-50',
  low: 'text-slate-600 bg-slate-100'
};

const statusClass = {
  open: 'text-blue-700 bg-blue-50',
  in_progress: 'text-violet-700 bg-violet-50',
  pending: 'text-amber-700 bg-amber-50',
  resolved: 'text-emerald-700 bg-emerald-50',
  closed: 'text-slate-600 bg-slate-100'
};

export function StatusPill({ status }) {
  return <span className={`rounded-full px-2.5 py-1 text-[11px] font-semibold capitalize ${statusClass[status] || statusClass.open}`}>{status?.replace('_', ' ')}</span>;
}

export default function TicketTable({ tickets, showCustomer = false, empty = 'No tickets found.' }) {
  if (!tickets.length) return <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center text-sm text-muted">{empty}</div>;
  return (
    <>
      <div className="space-y-3 md:hidden">
        {tickets.map((ticket) => <Link key={ticket._id} to={`/tickets/${ticket._id}`} className="block rounded-2xl border border-slate-200 bg-white p-4 shadow-card">
          <div className="flex items-start justify-between gap-3"><p className="font-semibold text-ink">{ticket.subject}</p><ArrowUpRight size={17} className="shrink-0 text-slate-400" /></div>
          <p className="mt-1 text-xs text-muted">{ticket.ticketId} · {new Date(ticket.createdAt).toLocaleDateString()}</p>
          {showCustomer && <p className="mt-2 text-xs text-slate-600">{ticket.customerId?.name}</p>}
          <div className="mt-3 flex flex-wrap items-center gap-2"><StatusPill status={ticket.status} /><span className={`rounded-full px-2.5 py-1 text-[11px] font-semibold capitalize ${priorityClass[ticket.priority]}`}>{ticket.priority}</span><SlaBadge ticket={ticket} /></div>
        </Link>)}
      </div>
      <div className="hidden overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-card md:block">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wide text-slate-500"><tr><th className="px-5 py-4">Ticket</th>{showCustomer && <th className="px-5 py-4">Customer</th>}<th className="px-5 py-4">Status</th><th className="px-5 py-4">Priority</th><th className="px-5 py-4">SLA</th><th className="px-5 py-4">Updated</th><th /></tr></thead>
          <tbody className="divide-y divide-slate-100">
            {tickets.map((ticket) => <tr key={ticket._id} className="transition hover:bg-slate-50/80">
              <td className="px-5 py-4"><Link to={`/tickets/${ticket._id}`} className="font-semibold text-ink hover:text-brand-600">{ticket.subject}</Link><p className="mt-1 text-xs text-muted">{ticket.ticketId} · {ticket.category}</p></td>
              {showCustomer && <td className="px-5 py-4 text-slate-600">{ticket.customerId?.name || '—'}</td>}
              <td className="px-5 py-4"><StatusPill status={ticket.status} /></td>
              <td className="px-5 py-4"><span className={`rounded-full px-2.5 py-1 text-[11px] font-semibold capitalize ${priorityClass[ticket.priority]}`}><Circle className="mr-1 inline" size={7} fill="currentColor" />{ticket.priority}</span></td>
              <td className="px-5 py-4"><SlaBadge ticket={ticket} /></td>
              <td className="px-5 py-4 text-xs text-muted">{new Date(ticket.updatedAt).toLocaleDateString()}</td>
              <td className="px-4 py-4"><Link aria-label={`Open ${ticket.ticketId}`} to={`/tickets/${ticket._id}`}><ArrowUpRight size={17} className="text-slate-400" /></Link></td>
            </tr>)}
          </tbody>
        </table>
      </div>
    </>
  );
}
