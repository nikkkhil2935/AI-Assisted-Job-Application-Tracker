import test from 'node:test';
import assert from 'node:assert/strict';
import { toCsvValue } from '../src/utils/csv.ts';
import { formatDate } from '../src/utils/formatDate.ts';
import { getDaysUntil, getDaysSince } from '../src/utils/applicationMetrics.ts';
test('CSV escapes quotes and neutralizes formulas', () => {
  assert.equal(toCsvValue('a"b'), '"a""b"');
  for (const value of ['=1+1', ' +SUM(1,2)', '-2+3', '@SUM(1)', '\ttext']) assert.ok(toCsvValue(value).startsWith('"\''));
  assert.equal(toCsvValue('Normal company'), '"Normal company"');
});
test('calendar date stays stable across time zones and invalid dates are rejected', () => {
  assert.equal(formatDate('2026-12-06T00:00:00.000Z'), 'Dec 6, 2026');
  assert.equal(getDaysUntil('2026-02-30'), null);
  const now = new Date();
  const yesterday = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 1);
  const day = [yesterday.getFullYear(), String(yesterday.getMonth()+1).padStart(2,'0'), String(yesterday.getDate()).padStart(2,'0')].join('-');
  assert.equal(getDaysSince(day + 'T00:00:00.000Z'), 1);
  assert.equal(getDaysUntil(day), -1);
});
