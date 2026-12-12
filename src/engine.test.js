import test from 'node:test';
import assert from 'node:assert/strict';
import { CHARSETS, CHARACTER_GROUPS, buildAlphabet, combinationAt, validateTarget, targetPosition } from './engine.js';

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

test('combined character groups are unique and have a stable enumeration order', () => {
  const all = buildAlphabet(['symbols', 'uppercase', 'lowercase', 'numbers', 'numbers']);
  assert.equal(all.length, 94);
  assert.equal(new Set(all).size, 94);
  assert.equal(all.slice(0, 10), CHARSETS.pin);
  assert.equal(all.slice(10, 36), CHARSETS.password);
  assert.equal(all.slice(36, 62), CHARACTER_GROUPS.uppercase.characters);
  assert.equal(CHARACTER_GROUPS.symbols.characters.length, 32);
  for (const target of ['aA0', '<&>', "'\"!", '~~~~~~']) {
    const position = targetPosition(target, all);
    assert.ok(Number.isSafeInteger(position));
    assert.equal(combinationAt(position - 1, all, target.length), target);
  }
});

test('validation uses the chosen alphabet and exact length', () => {
  const mixed = buildAlphabet(['numbers', 'uppercase', 'symbols']);
  assert.equal(validateTarget('A0&', 'password', mixed, 3), '');
  assert.ok(validateTarget('a0&', 'password', mixed, 3));
  assert.ok(validateTarget('A0&', 'password', mixed, 4));
  assert.ok(validateTarget('AAA', 'password', '', 3));
  assert.ok(validateTarget('A', 'password', mixed, 0));
  assert.ok(validateTarget('A', 'password', mixed, 7));
  assert.equal(validateTarget('~~~~~~', 'password', buildAlphabet(['symbols']), 6), '');
  assert.equal(buildAlphabet([]), '');
});
