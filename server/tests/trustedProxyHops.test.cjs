const test = require('node:test');
const assert = require('node:assert/strict');
const { trustedProxyHops } = require('../dist/utils/trustedProxyHops');
test('proxy trust is disabled unless explicitly configured', () => {
  assert.equal(trustedProxyHops(undefined), 0);
  assert.equal(trustedProxyHops(''), 0);
  assert.equal(trustedProxyHops('1'), 1);
  for (const value of ['true', '-1', '1.5', '2junk', '11', 'Infinity']) assert.throws(() => trustedProxyHops(value));
});
