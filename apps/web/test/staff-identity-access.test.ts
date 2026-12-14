import test from 'node:test';
import assert from 'node:assert/strict';
import { authorizeStaffIdentityLookup, staffBearer } from '../lib/staff-identity-access.ts';

function fixture(overrides: { user?: unknown; claims?: unknown; staff?: unknown; permission?: unknown; errorAt?: string } = {}) {
  const calls: string[] = [];
  const result = (name: string, value: unknown) => {
    calls.push(name);
    return { data: overrides.errorAt === name ? null : value, error: overrides.errorAt === name ? new Error('unavailable') : null };
  };
  const user = Object.hasOwn(overrides, 'user') ? overrides.user : { id: 'staff-1', factors: [{ status: 'verified' }] };
  const claims = Object.hasOwn(overrides, 'claims') ? overrides.claims : { sub: 'staff-1', aal: 'aal2' };
  const staff = Object.hasOwn(overrides, 'staff') ? overrides.staff : [{ status: 'active' }];
  const permission = Object.hasOwn(overrides, 'permission') ? overrides.permission : true;
  return { calls, auth: {
    user: async () => result('user', { user }) as Awaited<ReturnType<Parameters<typeof authorizeStaffIdentityLookup>[0]['user']>>,
    claims: async () => result('claims', { claims }) as Awaited<ReturnType<Parameters<typeof authorizeStaffIdentityLookup>[0]['claims']>>,
    staff: async () => result('staff', staff),
    permission: async () => result('permission', permission),
  }};
}

test('staff bearer rejects missing, empty, whitespace and oversized tokens', () => {
  for (const header of [null, '', 'Bearer ', 'Basic abc', 'Bearer x y', 'Bearer x\n', 'Bearer ' + 'x'.repeat(16378)]) assert.equal(staffBearer(header), undefined);
  assert.equal(staffBearer('Bearer valid-token'), 'valid-token');
});

test('unauthenticated or unavailable user lookup stops before claims and permissions', async () => {
  for (const options of [{ user: null }, { errorAt: 'user' }]) {
    const f = fixture(options);
    assert.equal(await authorizeStaffIdentityLookup(f.auth), 401);
    assert.deepEqual(f.calls, ['user']);
  }
});

test('missing, unverified, mismatched and lower assurance claims deny access before staff lookup', async () => {
  for (const options of [{ claims: null }, { claims: {} }, { claims: { sub: 'staff-1', aal: 'aal1' } }, { claims: { sub: 'other', aal: 'aal2' } }, { errorAt: 'claims' }, { user: { id: 'staff-1', factors: [] } }, { user: { id: 'staff-1', factors: [{ status: 'unverified' }] } }]) {
    const f = fixture(options);
    assert.equal(await authorizeStaffIdentityLookup(f.auth), 403);
    assert.deepEqual(f.calls, ['user', 'claims']);
  }
});

test('inactive staff, unexpected status, missing permissions and RPC failures deny access', async () => {
  for (const options of [{ staff: [] }, { staff: [{ status: 'suspended' }] }, { staff: [{ status: 'active' }, { status: 'active' }] }, { permission: false }, { permission: 'true' }, { errorAt: 'staff' }, { errorAt: 'permission' }]) {
    const f = fixture(options);
    assert.equal(await authorizeStaffIdentityLookup(f.auth), 403);
  }
});

test('only verified AAL2 staff with active status and explicit permission pass', async () => {
  const f = fixture();
  assert.equal(await authorizeStaffIdentityLookup(f.auth), 200);
  assert.deepEqual(f.calls, ['user', 'claims', 'staff', 'permission']);
});
