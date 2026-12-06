const test = require('node:test');
const assert = require('node:assert/strict');
const { credentials, applicationFields, isDateOnly, isHttpUrl } = require('../dist/utils/validation');
const { normalizeAiResponse } = require('../dist/services/aiService');
const { protect } = require('../dist/middleware/authMiddleware');
const jwt = require('jsonwebtoken');
test('credentials validate and normalize', () => {
  assert.throws(() => credentials(null));
  assert.throws(() => credentials({ email: 42, password: 'password' }));
  assert.throws(() => credentials({ email: 'a@example.com', password: '😀'.repeat(19) }, true));
  assert.deepEqual(credentials({ email: ' A@Example.com ', password: 'password' }, true), { email: 'a@example.com', password: 'password' });
});
test('application fields reject invalid types and dates, preserve ownership', () => {
  assert.equal(isDateOnly('2024-02-29'), true);
  assert.equal(isDateOnly('2026-02-29'), false);
  assert.equal(isHttpUrl('javascript:alert(1)'), false);
  for (const body of [{ status: null }, { requiredSkills: [{}] }, { company: ' ' }, { jdLink: 'data:text/html,test' }, { dateApplied: '2026-02-30' }, { isFavorite: 'false' }, { userId: 'ignored' }]) assert.throws(() => applicationFields(body));
  assert.deepEqual(applicationFields({ company: ' A ', role: 'Dev', userId: 'ignored', nextActionDate: '' }, true), { company: 'A', role: 'Dev', nextActionDate: null });
});
test('AI response normalizes malformed fields', () => {
  assert.throws(() => normalizeAiResponse(null));
  const result = normalizeAiResponse({ companyName: {}, requiredSkills: [' JS ', 1, null], resumeSuggestions: Array(9).fill('Example') });
  assert.equal(result.companyName, '');
  assert.deepEqual(result.requiredSkills, ['JS']);
  assert.equal(result.resumeSuggestions.length, 5);
});
test('JWT requires a valid user ID', () => {
  process.env.JWT_SECRET = 'test-secret-with-at-least-thirty-two-characters';
  const invoke = payload => {
    let status, proceeded = false;
    const req = { headers: { authorization: 'Bearer ' + jwt.sign(payload, process.env.JWT_SECRET) } };
    const res = { status(code) { status = code; return this; }, json() {} };
    protect(req, res, () => { proceeded = true; });
    return { status, proceeded };
  };
  assert.equal(invoke({}).status, 401);
  assert.equal(invoke({ userId: {} }).proceeded, false);
  assert.equal(invoke({ userId: '507f1f77bcf86cd799439011' }).proceeded, true);
});
