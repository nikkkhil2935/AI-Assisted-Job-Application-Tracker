const test = require('node:test');
const assert = require('node:assert/strict');
const { authRateLimit } = require('../dist/middleware/authRateLimit');

function call(middleware, ip) {
  const result = { status: 200, next: false, headers: {} };
  const req = { ip, socket: {} };
  const res = { setHeader(key, value) { result.headers[key] = value; }, status(code) { result.status = code; return this; }, json() { return this; } };
  middleware(req, res, () => { result.next = true; });
  return result;
}
test('limits repeated attempts by IP and resets after window', () => {
  let time = 100;
  const limiter = authRateLimit(2, 1000, 10, () => time);
  assert.equal(call(limiter, 'one').next, true);
  assert.equal(call(limiter, 'one').next, true);
  const blocked = call(limiter, 'one');
  assert.equal(blocked.status, 429);
  assert.equal(blocked.headers['Retry-After'], '1');
  assert.equal(call(limiter, 'two').next, true);
  time += 1000;
  assert.equal(call(limiter, 'one').next, true);
});
test('bounds memory without evicting active rate limits', () => {
  let time = 0;
  const limiter = authRateLimit(1, 1000, 1, () => time);
  assert.equal(call(limiter, 'one').next, true);
  assert.equal(call(limiter, 'two').status, 429);
  assert.equal(call(limiter, 'one').status, 429);
  time += 1000;
  assert.equal(call(limiter, 'two').next, true);
});
