import { useState } from 'react';
import { ArrowLeft, Send } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import api, { getErrorMessage } from '../api/client.js';
import PageHeader from '../components/PageHeader.jsx';
import RichTextEditor from '../components/RichTextEditor.jsx';

export default function CreateTicket() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ subject: '', category: 'general', department: 'general', priority: 'medium' });
  const [description, setDescription] = useState('');
  const [busy, setBusy] = useState(false);
  const submit = async (event) => {
    event.preventDefault();
    if (!description.replace(/<[^>]*>/g, '').trim()) {
      toast.error('Please describe how we can help.');
      return;
    }
    setBusy(true);
    try {
      const { data } = await api.post('/tickets', { ...form, description });
      toast.success(`Request ${data.ticket.ticketId} created`);
      navigate(`/tickets/${data.ticket._id}`);
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setBusy(false);
    }
  };
  return (
    <>
      <Link to="/" className="mb-5 inline-flex items-center gap-2 text-sm font-medium text-muted hover:text-ink"><ArrowLeft size={16} /> Back to requests</Link>
      <PageHeader eyebrow="SUPPORT REQUEST" title="How can we help?" description="Share a few details and our team will get back to you." />
      <form onSubmit={submit} className="max-w-3xl rounded-2xl border border-slate-200 bg-white p-5 shadow-card sm:p-8">
        <label className="mb-5 block text-sm font-semibold text-slate-700">Subject<input required minLength="3" maxLength="200" value={form.subject} onChange={(event) => setForm({ ...form, subject: event.target.value })} className="form-input" placeholder="A short summary of your issue" /></label>
        <div className="mb-5 grid gap-4 sm:grid-cols-3">
          <label className="text-sm font-semibold text-slate-700">Category<select value={form.category} onChange={(event) => setForm({ ...form, category: event.target.value })} className="form-input"><option value="general">General</option><option value="billing">Billing</option><option value="technical">Technical</option><option value="account">Account</option><option value="shipping">Shipping</option></select></label>
          <label className="text-sm font-semibold text-slate-700">Department<select value={form.department} onChange={(event) => setForm({ ...form, department: event.target.value })} className="form-input"><option value="general">General</option><option value="billing">Billing</option><option value="technical">Technical</option><option value="account">Account</option><option value="shipping">Shipping</option></select></label>
          <label className="text-sm font-semibold text-slate-700">Priority<select value={form.priority} onChange={(event) => setForm({ ...form, priority: event.target.value })} className="form-input"><option value="low">Low</option><option value="medium">Medium</option><option value="high">High</option><option value="urgent">Urgent</option></select></label>
        </div>
        <label className="mb-2 block text-sm font-semibold text-slate-700">Description</label>
        <RichTextEditor value={description} onChange={setDescription} placeholder="Include details that will help us resolve this quickly…" />
        <div className="mt-6 flex justify-end"><button disabled={busy} className="primary-button"><Send size={16} />{busy ? 'Submitting…' : 'Submit request'}</button></div>
      </form>
    </>
  );
}
