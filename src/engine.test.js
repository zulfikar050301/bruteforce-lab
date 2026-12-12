import test from 'node:test';
import assert from 'node:assert/strict';
import { CHARSETS, combinationAt, validateTarget, targetPosition } from './engine.js';

test('PIN enumeration preserves leading zeroes and carries across digits', () => {
  assert.equal(combinationAt(0, CHARSETS.pin, 3), '000');
  assert.equal(combinationAt(9, CHARSETS.pin, 3), '009');
  assert.equal(combinationAt(10, CHARSETS.pin, 3), '010');
  assert.equal(combinationAt(999, CHARSETS.pin, 3), '999');
  assert.equal(targetPosition('042', CHARSETS.pin), 43);
});
test('alphabet enumeration locates password target without skipping candidates', () => {
  assert.equal(combinationAt(26, CHARSETS.password, 3), 'aba');
  assert.equal(combinationAt(targetPosition('cat', CHARSETS.password) - 1, CHARSETS.password, 3), 'cat');
  const all = Array.from({ length: 1000 }, (_, i) => combinationAt(i, CHARSETS.pin, 3));
  assert.equal(new Set(all).size, 1000);
});
test('reject invalid and unbounded targets', () => {
  for (const target of ['', '1234567', 'a12', '<b>']) assert.ok(validateTarget(target, 'pin'));
  for (const target of ['CAT', 'a b', 'c4t']) assert.ok(validateTarget(target, 'password'));
  assert.equal(validateTarget('000000', 'pin'), '');
  assert.equal(validateTarget('cat', 'password'), '');
});
