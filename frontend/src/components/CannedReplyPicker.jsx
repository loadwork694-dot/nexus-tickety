import { useEffect, useState } from 'react';
import api from '../api/client.js';
import { getErrorMessage } from '../api/client.js';
import { templateParser } from '../utils/templateParser.js';
import toast from 'react-hot-toast';

export default function CannedReplyPicker({ onSelect, ticket }) {
  const [replies, setReplies] = useState([]);
  useEffect(() => {
    api.get('/canned-replies').then(({ data }) => setReplies(data.replies)).catch((error) => toast.error(getErrorMessage(error)));
  }, []);

  const pick = (id) => {
    const reply = replies.find((item) => item._id === id);
    if (!reply) return;
    onSelect(templateParser(reply.body, {
      customerName: ticket?.customerId?.name || '',
      ticketId: ticket?.ticketId || '',
      agentName: ticket?.assignedAgentId?.name || ''
    }));
  };

  if (!replies.length) return null;
  return (
    <label className="flex items-center gap-2 text-xs font-medium text-slate-500">
      Insert saved reply
      <select className="rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-sm text-ink" defaultValue="" onChange={(event) => pick(event.target.value)}>
        <option value="" disabled>Choose a reply…</option>
        {replies.map((reply) => <option key={reply._id} value={reply._id}>{reply.shortcut} · {reply.title}</option>)}
      </select>
    </label>
  );
}
