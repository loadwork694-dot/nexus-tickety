import test from 'node:test';
import assert from 'node:assert/strict';
import { authorizeRoles } from '../middleware/roleGuard.js';

function runGuard(role, allowedRoles) {
  let statusCode;
  let responseBody;
  let nextCalled = false;
  const req = role === undefined ? {} : { user: { role } };
  const res = {
    status(code) {
      statusCode = code;
      return this;
    },
    json(body) {
      responseBody = body;
      return this;
    }
  };

  authorizeRoles(...allowedRoles)(req, res, () => { nextCalled = true; });
  return { statusCode, responseBody, nextCalled };
}

test('canned reply roles allow manager and agent while denying customers', () => {
  const allowedRoles = ['agent', 'manager'];
  assert.equal(runGuard('manager', allowedRoles).nextCalled, true);
  assert.equal(runGuard('agent', allowedRoles).nextCalled, true);
  assert.equal(runGuard('customer', allowedRoles).statusCode, 403);
});

test('role guard compares normalized role names', () => {
  assert.equal(runGuard(' Manager ', ['manager']).nextCalled, true);
  assert.equal(runGuard(undefined, ['manager']).statusCode, 403);
});
