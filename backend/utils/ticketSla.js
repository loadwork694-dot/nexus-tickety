const terminalStatuses = new Set(['resolved', 'closed']);
export function getSlaStatus(ticket, now = Date.now()) {
  const dueAt = ticket.slaDueAt || ticket.dueAt;
  if (!dueAt) return 'no_sla';

  const dueTime = new Date(dueAt).getTime();
  if (!Number.isFinite(dueTime)) return 'no_sla';

  if (terminalStatuses.has(String(ticket.status).toLowerCase())) {
    const finishedAt = ticket.resolvedAt || ticket.updatedAt;
    const finishedTime = new Date(finishedAt).getTime();
    return Number.isFinite(finishedTime) && finishedTime <= dueTime ? 'met' : 'breached';
  }

  if (ticket.slaBreached || now > dueTime) return 'breached';
  const createdTime = new Date(ticket.createdAt).getTime();
  const totalDuration = dueTime - createdTime;
  if (Number.isFinite(createdTime) && totalDuration > 0 && (dueTime - now) / totalDuration < 0.25) {
    return 'at_risk';
  }
  return 'on_track';
}

export function setTicketStatus(ticket, status, now = new Date()) {
  const previousStatus = String(ticket.status).toLowerCase();
  const nextStatus = String(status).toLowerCase();
  ticket.status = nextStatus;

  if (terminalStatuses.has(nextStatus)) {
    if (!terminalStatuses.has(previousStatus) || !ticket.resolvedAt) ticket.resolvedAt = now;
    ticket.closedAt = nextStatus === 'closed' ? (ticket.closedAt || now) : null;
  } else {
    ticket.resolvedAt = null;
    ticket.closedAt = null;
  }
  ticket.slaStatus = getSlaStatus({
    status: nextStatus,
    slaDueAt: ticket.slaDueAt,
    dueAt: ticket.dueAt,
    slaBreached: ticket.slaBreached,
    createdAt: ticket.createdAt,
    resolvedAt: ticket.resolvedAt,
    updatedAt: ticket.updatedAt
  }, now.getTime());
}

export function serializeTicket(ticket, now = Date.now()) {
  const result = typeof ticket.toObject === 'function' ? ticket.toObject() : { ...ticket };
  result.slaStatus = getSlaStatus(result, now);
  return result;
}

export function serializeTickets(tickets, now = Date.now()) {
  return tickets.map((ticket) => serializeTicket(ticket, now));
}

export const terminalTicketStatuses = Object.freeze([...terminalStatuses]);
