import test from 'node:test';
import assert from 'node:assert/strict';
import { templateParser } from '../utils/templateParser.js';
import { sanitizeRichText } from '../utils/sanitize.js';
import { canAccessTicket } from '../utils/ticketAccess.js';
import { staffPriorityUpdateRequested } from '../utils/ticketUpdatePolicy.js';
import { getSlaStatus, setTicketStatus } from '../utils/ticketSla.js';

test('templateParser replaces known variables and removes unknown values', () => {
  assert.equal(
    templateParser('Hello {{ customerName }}, ticket {{ticketId}} {{missing}}', { customerName: '<Ada>', ticketId: 'NXT-1001' }),
    'Hello &lt;Ada&gt;, ticket NXT-1001 '
  );
});

test('sanitizeRichText keeps safe formatting but removes script content and unsafe links', () => {
  const result = sanitizeRichText('<p>Safe <strong>text</strong></p><script>alert(1)</script><a href="javascript:alert(1)">bad</a>');
  assert.match(result, /<strong>text<\/strong>/);
  assert.doesNotMatch(result, /script|javascript:/i);
});

test('ticket access scopes customers and agents to their own ticket or department', () => {
  const customerId = 'customer-1';
  const assignedId = 'agent-1';
  const ticket = { customerId, assignedAgentId: assignedId, department: 'billing' };
  assert.equal(canAccessTicket({ role: 'customer', _id: customerId }, ticket), true);
  assert.equal(canAccessTicket({ role: 'customer', _id: 'customer-2' }, ticket), false);
  assert.equal(canAccessTicket({ role: 'agent', _id: 'agent-2', department: 'BILLING' }, ticket), true);
  assert.equal(canAccessTicket({ role: 'manager', _id: 'manager-1' }, ticket), true);
});

test('only customers can set priority during creation, not in staff ticket updates', () => {
  assert.equal(staffPriorityUpdateRequested({ role: 'manager' }, { priority: 'urgent' }), true);
  assert.equal(staffPriorityUpdateRequested({ role: 'agent' }, { priority: 'high' }), true);
  assert.equal(staffPriorityUpdateRequested({ role: 'manager' }, { status: 'pending' }), false);
  assert.equal(staffPriorityUpdateRequested({ role: 'customer' }, { priority: 'urgent' }), false);
});

test('terminal ticket SLA status is based on resolution time, not the current time', () => {
  const dueAt = new Date('2026-01-02T00:00:00.000Z');
  const now = new Date('2026-12-01T00:00:00.000Z').getTime();
  assert.equal(getSlaStatus({
    status: 'resolved',
    slaDueAt: dueAt,
    resolvedAt: new Date('2026-01-01T23:59:00.000Z'),
    updatedAt: new Date('2026-02-01T00:00:00.000Z')
  }, now), 'met');
  assert.equal(getSlaStatus({
    status: 'closed',
    slaDueAt: dueAt,
    resolvedAt: new Date('2026-01-02T00:00:01.000Z')
  }, now), 'breached');
});

test('terminal SLA status falls back to updatedAt when resolvedAt is missing', () => {
  const dueAt = new Date('2026-01-02T00:00:00.000Z');
  assert.equal(getSlaStatus({ status: 'closed', slaDueAt: dueAt, updatedAt: new Date('2026-01-01T00:00:00.000Z') }), 'met');
  assert.equal(getSlaStatus({ status: 'resolved', slaDueAt: dueAt, updatedAt: new Date('2026-01-03T00:00:00.000Z') }), 'breached');
});

test('status transitions record terminal timestamps and clear them on reopen', () => {
  const closedAt = new Date('2026-01-01T12:00:00.000Z');
  const ticket = {
    status: 'open',
    createdAt: new Date('2026-01-01T10:00:00.000Z'),
    slaDueAt: new Date('2026-01-01T13:00:00.000Z'),
    resolvedAt: null,
    closedAt: null,
    slaBreached: false
  };
  setTicketStatus(ticket, 'closed', closedAt);
  assert.equal(ticket.resolvedAt, closedAt);
  assert.equal(ticket.closedAt, closedAt);
  assert.equal(ticket.slaStatus, 'met');
  setTicketStatus(ticket, 'open', new Date('2026-01-02T12:00:00.000Z'));
  assert.equal(ticket.resolvedAt, null);
  assert.equal(ticket.closedAt, null);
  assert.equal(ticket.slaStatus, 'breached');
});
