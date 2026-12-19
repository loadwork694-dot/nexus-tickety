import { useEffect, useState } from 'react';

function formatRemaining(milliseconds) {
  const totalMinutes = Math.ceil(Math.max(0, milliseconds) / 60000);
  if (totalMinutes < 60) return `${totalMinutes}m left`;
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  if (hours < 24) return `${hours}h ${minutes}m left`;
  return `${Math.floor(hours / 24)}d ${hours % 24}h left`;
}

export default function SlaBadge({ ticket }) {
  const [, setNow] = useState(Date.now());
  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 30000);
    return () => window.clearInterval(timer);
  }, []);
  const dueAt = ticket.slaDueAt || ticket.dueAt;
  if (!dueAt) return <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-500">No SLA</span>;
  const due = new Date(dueAt).getTime();
  if (!Number.isFinite(due)) return <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-500">No SLA</span>;
  const terminal = ['resolved', 'closed'].includes(String(ticket.status).toLowerCase());
  if (terminal) {
    const finishedAt = ticket.resolvedAt || ticket.updatedAt;
    const finishedTime = new Date(finishedAt).getTime();
    const calculatedStatus = Number.isFinite(finishedTime) && finishedTime <= due ? 'met' : 'breached';
    const met = ['met', 'breached'].includes(ticket.slaStatus)
      ? ticket.slaStatus === 'met'
      : calculatedStatus === 'met';
    return (
      <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${met ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-700'}`}>
        {met ? 'Met' : 'Breached'}
      </span>
    );
  }
  const created = new Date(ticket.createdAt).getTime();
  const remaining = due - Date.now();
  const total = Math.max(1, due - created);
  const percentRemaining = remaining / total;
  const breached = ticket.slaBreached || remaining <= 0;
  const atRisk = percentRemaining < 0.25;
  const color = breached
    ? 'bg-rose-50 text-rose-700'
    : atRisk
      ? 'bg-amber-50 text-amber-700'
      : 'bg-emerald-50 text-emerald-700';
  return (
    <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${color}`}>
      {breached ? 'Breached' : atRisk ? `At risk · ${formatRemaining(remaining)}` : formatRemaining(remaining)}
    </span>
  );
}
