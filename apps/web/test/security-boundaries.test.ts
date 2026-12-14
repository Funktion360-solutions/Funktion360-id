import test from 'node:test';
import assert from 'node:assert/strict';
import { authorizationId, authPath, providerRedirect } from '../lib/authorization.ts';
import { needsMfa, mfaPath } from '../lib/mfa-policy.ts';
import { recoveryToken, newPassword } from '../lib/recovery.ts';

test('authorization identifier boundaries', () => {
  for (const n of [16, 128]) assert.equal(authorizationId('a'.repeat(n)), 'a'.repeat(n));
  for (const n of [0, 15, 129]) assert.equal(authorizationId('a'.repeat(n)), undefined);
  for (const v of [null, 123, {}, 'a'.repeat(16) + '/', 'a'.repeat(16) + ' ']) assert.equal(authorizationId(v), undefined);
});
test('continuation encodes notice without injecting parameters', () => {
  const path = new URL(authPath('login', 'a'.repeat(16), 'failed&next=x'), 'https://id.example');
  assert.equal(path.searchParams.get('notice'), 'failed&next=x');
  assert.equal(path.searchParams.has('next'), false);
  assert.equal(mfaPath('a'.repeat(16), 'failed&next=x'), '/mfa?authorization_id=' + 'a'.repeat(16));
});
test('provider redirects reject non-loopback HTTP and credentials', () => {
  for (const url of ['http://localhost.example.invalid/callback', 'http://127.0.0.1.example.invalid/', 'https://user@example.invalid/', 'https://example.invalid/#fragment']) assert.throws(() => providerRedirect(url));
  assert.equal(providerRedirect('http://127.0.0.1:3000/callback'), 'http://127.0.0.1:3000/callback');
});
test('mixed enrollment states require AAL2 when a verified factor exists', () => {
  const factors = [{ status: 'unverified' }, { status: 'verified' }];
  for (const level of ['aal1', null, undefined, 'unknown']) assert.equal(needsMfa(factors, level), true);
  assert.equal(needsMfa(factors, 'aal2'), false);
});
test('recovery token and password length boundaries', () => {
  for (const n of [32, 256]) assert.equal(recoveryToken('A'.repeat(n)), 'A'.repeat(n));
  for (const n of [31, 257]) assert.equal(recoveryToken('a'.repeat(n)), undefined);
  assert.equal(recoveryToken('g'.repeat(64)), undefined);
  for (const n of [12, 128]) assert.equal(newPassword('x'.repeat(n), 'x'.repeat(n)), 'x'.repeat(n));
  for (const n of [11, 129]) assert.equal(newPassword('x'.repeat(n), 'x'.repeat(n)), undefined);
  assert.equal(newPassword('x'.repeat(12), null), undefined);
});
