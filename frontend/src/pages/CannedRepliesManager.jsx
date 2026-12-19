import { useEffect, useState } from 'react';
import { Pencil, Plus, Trash2, X } from 'lucide-react';
import toast from 'react-hot-toast';
import api, { getErrorMessage } from '../api/client.js';
import PageHeader from '../components/PageHeader.jsx';
import RichTextEditor from '../components/RichTextEditor.jsx';

const blank = { title: '', shortcut: '/', body: '' };
export default function CannedRepliesManager() {
  const [replies, setReplies] = useState([]);
  const [form, setForm] = useState(blank);
  const [editing, setEditing] = useState(null);
  const [busy, setBusy] = useState(false);
  const load = () => api.get('/canned-replies').then(({ data }) => setReplies(data.replies)).catch((error) => toast.error(getErrorMessage(error)));
  useEffect(() => { load(); }, []);
  const submit = async (event) => {
    event.preventDefault();
    setBusy(true);
    try {
      if (editing) await api.patch(`/canned-replies/${editing}`, form);
      else await api.post('/canned-replies', form);
      toast.success(editing ? 'Saved reply updated' : 'Saved reply created');
      setEditing(null);
      setForm(blank);
      await load();
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setBusy(false);
    }
  };
  const edit = (reply) => {
    setEditing(reply._id);
    setForm({ title: reply.title, shortcut: reply.shortcut, body: reply.body });
  };
  const remove = async (reply) => {
    if (!window.confirm(`Delete "${reply.title}"?`)) return;
    try {
      await api.delete(`/canned-replies/${reply._id}`);
      toast.success('Saved reply deleted');
      await load();
    } catch (error) { toast.error(getErrorMessage(error)); }
  };
  return (
    <>
      <PageHeader eyebrow="TEAM TOOLKIT" title="Canned replies" description="Create consistent answers and personalize them with helpful placeholders." />
      <form onSubmit={submit} className="mb-7 rounded-2xl border border-slate-200 bg-white p-5 shadow-card sm:p-7">
        <div className="mb-5 flex items-center justify-between"><h2 className="font-bold text-ink">{editing ? 'Edit saved reply' : 'New saved reply'}</h2>{editing && <button type="button" onClick={() => { setEditing(null); setForm(blank); }} className="text-sm text-muted"><X size={17} /></button>}</div>
        <div className="mb-4 grid gap-4 sm:grid-cols-2">
          <label className="text-sm font-semibold text-slate-700">Title<input required value={form.title} onChange={(event) => setForm({ ...form, title: event.target.value })} className="form-input" placeholder="Shipping update" /></label>
          <label className="text-sm font-semibold text-slate-700">Shortcut<input required pattern="\/[a-z0-9-]+" value={form.shortcut} onChange={(event) => setForm({ ...form, shortcut: event.target.value })} className="form-input" placeholder="/shipping-delay" /></label>
        </div>
        <p className="mb-2 text-xs text-muted">Available variables: <code>{'{{customerName}}'}</code>, <code>{'{{ticketId}}'}</code>, <code>{'{{agentName}}'}</code></p>
        <RichTextEditor value={form.body} onChange={(body) => setForm({ ...form, body })} placeholder="Add a helpful response…" />
        <button disabled={busy} className="primary-button mt-5"><Plus size={16} />{busy ? 'Saving…' : editing ? 'Save changes' : 'Create reply'}</button>
      </form>
      <div className="space-y-3">
        {replies.map((reply) => <article key={reply._id} className="flex items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-card sm:p-5"><div><p className="font-semibold text-ink">{reply.title}</p><p className="mt-1 font-mono text-xs text-brand-600">{reply.shortcut}</p></div><div className="flex gap-2"><button onClick={() => edit(reply)} aria-label="Edit reply" className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"><Pencil size={16} /></button><button onClick={() => remove(reply)} aria-label="Delete reply" className="rounded-lg p-2 text-rose-500 hover:bg-rose-50"><Trash2 size={16} /></button></div></article>)}
        {replies.length === 0 && <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-muted">No saved replies yet.</div>}
      </div>
    </>
  );
}
