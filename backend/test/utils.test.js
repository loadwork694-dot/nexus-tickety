import test from 'node:test';
import assert from 'node:assert/strict';
import { templateParser } from '../utils/templateParser.js';
import { sanitizeRichText } from '../utils/sanitize.js';
import { canAccessTicket } from '../utils/ticketAccess.js';
import { staffPriorityUpdateRequested } from '../utils/ticketUpdatePolicy.js';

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
