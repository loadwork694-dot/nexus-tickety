import { useCallback, useEffect, useState } from 'react';
import DOMPurify from 'dompurify';
import { ArrowLeft, Send, ShieldAlert } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import api, { getErrorMessage } from '../api/client.js';
import { useAuth } from '../context/AuthContext.jsx';
import CannedReplyPicker from '../components/CannedReplyPicker.jsx';
import PageHeader from '../components/PageHeader.jsx';
import RichTextEditor from '../components/RichTextEditor.jsx';
import SlaBadge from '../components/SlaBadge.jsx';
import { StatusPill } from '../components/TicketTable.jsx';

export default function TicketDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const isStaff = ['agent', 'manager'].includes(user.role);
  const [ticket, setTicket] = useState(null);
  const [messages, setMessages] = useState([]);
  const [reply, setReply] = useState('');
  const [internal, setInternal] = useState(false);
  const [busy, setBusy] = useState(false);
  const [agents, setAgents] = useState([]);
  const loadTicket = useCallback(async () => {
    const { data } = await api.get(`/tickets/${id}`);
    setTicket(data.ticket);
    setMessages(data.messages);
  }, [id]);
  useEffect(() => {
    loadTicket().catch((error) => toast.error(getErrorMessage(error)));
    if (user.role === 'manager') api.get('/admin/users', { params: { role: 'agent' } })
      .then(({ data }) => setAgents(data.users)).catch((error) => toast.error(getErrorMessage(error)));
  }, [loadTicket, user.role]);

  const sendReply = async (event) => {
    event.preventDefault();
    if (!reply.replace(/<[^>]*>/g, '').trim()) return toast.error('Write a reply before sending.');
    setBusy(true);
    try {
      await api.post(`/tickets/${id}/messages`, { body: reply, isInternalNote: internal });
      setReply('');
      await loadTicket();
      toast.success(internal ? 'Internal note added' : 'Reply sent');
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setBusy(false);
    }
  };

  const patchTicket = async (changes) => {
    try {
      const { data } = await api.patch(`/tickets/${id}`, changes);
      setTicket(data.ticket);
      toast.success('Ticket updated');
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  };

  if (!ticket) return <div className="rounded-2xl bg-white p-12 text-center text-sm text-muted">Loading ticket details…</div>;
  return (
    <>
      <Link to={isStaff ? '/inbox' : '/'} className="mb-5 inline-flex items-center gap-2 text-sm font-medium text-muted hover:text-ink"><ArrowLeft size={16} /> Back to {isStaff ? 'inbox' : 'requests'}</Link>
      <PageHeader eyebrow={ticket.ticketId} title={ticket.subject} description={`Created ${new Date(ticket.createdAt).toLocaleString()} · ${ticket.category}${ticket.department ? ` / ${ticket.department}` : ''}`} action={<SlaBadge ticket={ticket} />} />
      {ticket.slaStatus === 'breached' && <div className="mb-5 flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm text-rose-800"><ShieldAlert size={17} /> This ticket has breached its service target.</div>}
      <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_280px]">
        <div>
          <section className="mb-5 rounded-2xl border border-slate-200 bg-white p-5 shadow-card sm:p-7">
            <h2 className="mb-3 text-sm font-bold text-ink">Request description</h2>
            <div className="prose prose-sm max-w-none text-slate-700" dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(ticket.description) }} />
          </section>
          <section className="mb-5 space-y-4">
            <h2 className="text-sm font-bold text-ink">Conversation <span className="ml-1 font-normal text-muted">({messages.length})</span></h2>
            {messages.map((message) => <article key={message._id} className={`rounded-2xl border p-5 ${message.isInternalNote ? 'border-amber-200 bg-amber-50/70' : 'border-slate-200 bg-white'} shadow-card`}>
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2"><div><span className="text-sm font-semibold text-ink">{message.senderId?.name || 'Support'}</span><span className="ml-2 text-xs capitalize text-muted">{message.senderRole}</span>{message.isInternalNote && <span className="ml-2 rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-bold uppercase text-amber-800">Internal note</span>}</div><time className="text-xs text-muted">{new Date(message.createdAt).toLocaleString()}</time></div>
              <div className="prose prose-sm max-w-none text-slate-700" dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(message.body) }} />
            </article>)}
          </section>
          {ticket.status !== 'closed' && <form onSubmit={sendReply} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-card sm:p-6">
            <div className="mb-4 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
              <h2 className="text-sm font-bold text-ink">{internal ? 'Add an internal note' : 'Write a reply'}</h2>
              {isStaff && <div className="flex flex-wrap items-center gap-3"><CannedReplyPicker ticket={ticket} onSelect={setReply} /><label className="flex items-center gap-2 text-xs font-medium text-slate-600"><input type="checkbox" checked={internal} onChange={(event) => setInternal(event.target.checked)} /> Internal note</label></div>}
            </div>
            <RichTextEditor value={reply} onChange={setReply} placeholder={internal ? 'Only your support team can see this note…' : 'Write a reply…'} />
            <div className="mt-4 flex justify-end"><button disabled={busy} className="primary-button"><Send size={15} />{busy ? 'Sending…' : internal ? 'Add note' : 'Send reply'}</button></div>
          </form>}
        </div>
        <aside className="h-fit rounded-2xl border border-slate-200 bg-white p-5 shadow-card">
          <h2 className="mb-4 text-sm font-bold text-ink">Ticket details</h2>
          <dl className="space-y-4 text-sm">
            <div><dt className="text-xs text-muted">Status</dt><dd className="mt-1"><StatusPill status={ticket.status} /></dd></div>
            <div><dt className="text-xs text-muted">Priority</dt><dd className="mt-1 font-semibold capitalize text-ink">{ticket.priority}</dd></div>
            <div><dt className="text-xs text-muted">Customer</dt><dd className="mt-1 font-semibold text-ink">{ticket.customerId?.name}</dd><dd className="text-xs text-muted">{ticket.customerId?.email}</dd></div>
            <div><dt className="text-xs text-muted">Assigned to</dt><dd className="mt-1 font-semibold text-ink">{ticket.assignedAgentId?.name || 'Unassigned'}</dd></div>
            {ticket.firstRespondedAt && <div><dt className="text-xs text-muted">First response</dt><dd className="mt-1 text-ink">{new Date(ticket.firstRespondedAt).toLocaleString()}</dd></div>}
          </dl>
          <div className="mt-5 space-y-3 border-t border-slate-100 pt-5">
            {user.role === 'manager' && <label className="block text-xs font-semibold text-slate-600">Assign agent<select value={ticket.assignedAgentId?._id || ''} onChange={(event) => patchTicket({ assignedAgentId: event.target.value || null })} className="form-input !mt-1 !py-2"><option value="">Unassigned</option>{agents.map((agent) => <option key={agent._id} value={agent._id}>{agent.name}</option>)}</select></label>}
            {isStaff && <>
              <label className="block text-xs font-semibold text-slate-600">Status<select value={ticket.status} onChange={(event) => patchTicket({ status: event.target.value })} className="form-input !mt-1 !py-2"><option value="open">Open</option><option value="in_progress">In progress</option><option value="pending">Pending</option><option value="resolved">Resolved</option><option value="closed">Closed</option></select></label>
            </>}
            {user.role === 'customer' && ticket.status !== 'resolved' && <button onClick={() => patchTicket({ status: 'resolved' })} className="secondary-button w-full">Mark as resolved</button>}
            {user.role === 'customer' && ticket.status === 'resolved' && <button onClick={() => patchTicket({ status: 'open' })} className="secondary-button w-full">Reopen request</button>}
          </div>
        </aside>
      </div>
    </>
  );
}
