import { useCallback, useEffect, useMemo, useState } from 'react';
import { BookOpen, Plus, Search, X } from 'lucide-react';
import DOMPurify from 'dompurify';
import toast from 'react-hot-toast';
import api, { getErrorMessage } from '../api/client.js';
import { useAuth } from '../context/AuthContext.jsx';
import PageHeader from '../components/PageHeader.jsx';
import RichTextEditor from '../components/RichTextEditor.jsx';

export default function KnowledgeBase() {
  const { user } = useAuth();
  const [articles, setArticles] = useState([]);
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState(null);
  const [creating, setCreating] = useState(false);
  const [form, setForm] = useState({ title: '', category: 'General', content: '', isPublished: false });
  const [busy, setBusy] = useState(false);
  const staff = ['agent', 'manager'].includes(user.role);
  const load = useCallback(() => api.get('/knowledge-base', { params: { search } }).then(({ data }) => setArticles(data.articles)).catch((error) => toast.error(getErrorMessage(error))), [search]);
  useEffect(() => { load(); }, [load]);
  const slug = useMemo(() => form.title.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''), [form.title]);
  const save = async (event) => {
    event.preventDefault();
    setBusy(true);
    try {
      await api.post('/knowledge-base', { ...form, slug });
      toast.success('Article published to your knowledge base');
      setCreating(false);
      setForm({ title: '', category: 'General', content: '', isPublished: false });
      await load();
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setBusy(false);
    }
  };
  return (
    <>
      <PageHeader eyebrow="SELF-SERVICE" title="Knowledge base" description="Helpful guides and answers, all in one place." action={staff && <button className="primary-button" onClick={() => setCreating(true)}><Plus size={16} /> New article</button>} />
      <label className="relative mb-6 block max-w-xl"><Search size={17} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" /><input value={search} onChange={(event) => setSearch(event.target.value)} className="form-input !py-3 !pl-10" placeholder="Search guides, topics, and answers" /></label>
      {creating && <form onSubmit={save} className="mb-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-card sm:p-7">
        <div className="mb-5 flex items-center justify-between"><h2 className="font-bold text-ink">Create an article</h2><button type="button" onClick={() => setCreating(false)} className="rounded-lg p-2 text-slate-400 hover:bg-slate-100"><X size={18} /></button></div>
        <div className="mb-4 grid gap-4 sm:grid-cols-2">
          <label className="text-sm font-semibold text-slate-700">Title<input required value={form.title} onChange={(event) => setForm({ ...form, title: event.target.value })} className="form-input" /></label>
          <label className="text-sm font-semibold text-slate-700">Category<input required value={form.category} onChange={(event) => setForm({ ...form, category: event.target.value })} className="form-input" /></label>
        </div>
        <label className="mb-2 block text-sm font-semibold text-slate-700">Article content</label>
        <RichTextEditor value={form.content} onChange={(content) => setForm({ ...form, content })} placeholder="Write an informative guide…" />
        <label className="mt-4 flex items-center gap-2 text-sm text-slate-600"><input type="checkbox" checked={form.isPublished} onChange={(event) => setForm({ ...form, isPublished: event.target.checked })} /> Publish for customers</label>
        <button disabled={busy} className="primary-button mt-5">{busy ? 'Saving…' : 'Save article'}</button>
      </form>}
      {selected && <div className="mb-6 rounded-2xl border border-brand-100 bg-white p-6 shadow-card"><button onClick={() => setSelected(null)} className="mb-4 text-sm font-semibold text-brand-600">← All articles</button><p className="text-xs font-bold uppercase tracking-wider text-brand-600">{selected.category}</p><h2 className="mt-2 text-2xl font-bold text-ink">{selected.title}</h2><div className="prose prose-sm mt-5 max-w-none" dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(selected.content) }} /></div>}
      <div className="grid gap-4 md:grid-cols-2">
        {articles.filter((item) => item._id !== selected?._id).map((article) => <button key={article._id} onClick={() => setSelected(article)} className="group rounded-2xl border border-slate-200 bg-white p-5 text-left shadow-card transition hover:-translate-y-0.5 hover:border-brand-200">
          <span className="mb-4 grid h-10 w-10 place-items-center rounded-xl bg-brand-50 text-brand-600"><BookOpen size={19} /></span><p className="text-xs font-semibold uppercase tracking-wide text-brand-600">{article.category}</p><h3 className="mt-1 font-bold text-ink group-hover:text-brand-600">{article.title}</h3><div className="prose prose-sm mt-2 line-clamp-2 max-w-none text-muted" dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(article.content) }} /><p className="mt-4 text-xs text-muted">Updated {new Date(article.updatedAt).toLocaleDateString()}</p>
        </button>)}
      </div>
      {articles.length === 0 && <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center text-sm text-muted">No articles found. Try a different search.</div>}
    </>
  );
}
