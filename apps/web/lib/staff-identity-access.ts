type Result<T> = { data: T | null; error: unknown };
type StaffUser = { id: string; factors?: ReadonlyArray<{ status: string }> };
type StaffAuth = {
  user: () => Promise<Result<{ user: StaffUser | null }>>;
  claims: () => Promise<Result<{ claims: unknown }>>;
  staff: () => Promise<Result<unknown>>;
  permission: () => Promise<Result<unknown>>;
};

export function staffBearer(header: string | null): string | undefined {
  return header && /^Bearer [^\s]{1,16377}$/.test(header) ? header.slice(7) : undefined;
}

function record(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

/** The claims adapter must use the provider's verified getClaims API, never a decoded unverified JWT. */
export async function authorizeStaffIdentityLookup(auth: StaffAuth): Promise<200 | 401 | 403> {
  const identity = await auth.user();
  const user = identity.data?.user;
  if (identity.error || !user?.id) return 401;
  const verified = await auth.claims();
  const claims = verified.data?.claims;
  if (verified.error || !record(claims) || claims.sub !== user.id || claims.aal !== 'aal2' ||
      !user.factors?.some(factor => factor.status === 'verified')) return 403;
  const [staff, permission] = await Promise.all([auth.staff(), auth.permission()]);
  if (staff.error || !Array.isArray(staff.data) || staff.data.length !== 1 ||
      !record(staff.data[0]) || staff.data[0].status !== 'active' ||
      permission.error || permission.data !== true) return 403;
  return 200;
}
