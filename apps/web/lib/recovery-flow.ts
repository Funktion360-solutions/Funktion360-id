export type RecoveryFactor = { id: string; status: string; factor_type: string; friendly_name?: string | null };
export type RecoveryChoice = 'primary' | 'backup';
export type RecoveryResult = 'expired' | 'mfa' | 'retry' | 'password_reset' | 'password_reset_sessions_unconfirmed';
type RecoveryUser = { id: string; factors?: RecoveryFactor[] };
export type RecoveryAdapter = {
  verify: (token: string) => Promise<string | undefined>;
  user: () => Promise<RecoveryUser | undefined>;
  challenge: (factorId: string, code: string) => Promise<boolean>;
  assurance: () => Promise<string | undefined>;
  update: (password: string) => Promise<boolean>;
  signOut: (scope: 'local' | 'global') => Promise<boolean>;
};

export function recoveryChoice(value: unknown): RecoveryChoice | undefined {
  if (value === null || value === 'primary') return 'primary';
  return value === 'backup' ? 'backup' : undefined;
}

export function selectRecoveryFactor(factors: RecoveryFactor[], choice: RecoveryChoice): RecoveryFactor | undefined {
  const verified = factors.filter(f => f.status === 'verified' && f.factor_type === 'totp');
  if (choice === 'backup') {
    const backup = verified.filter(f => f.friendly_name === 'Funktion360 ID backup');
    return backup.length === 1 ? backup[0] : undefined;
  }
  const primary = verified.find(f => f.friendly_name === 'Funktion360 ID');
  return primary || verified.find(f => f.friendly_name !== 'Funktion360 ID backup') ||
    (verified.length === 1 ? verified[0] : undefined);
}

/** Adapter is request-local and must never persist the recovery session to browser cookies. */
export async function recoverAccount(auth: RecoveryAdapter, input: { token: string; password: string; code: string; choice: RecoveryChoice }): Promise<RecoveryResult> {
  let globalRevoked = false;
  let passwordChanged = false;
  try {
    const subject = await auth.verify(input.token);
    if (!subject) return 'expired';
    const user = await auth.user();
    if (!user || user.id !== subject) return 'expired';
    const factors = (user.factors || []).filter(f => f.status === 'verified');
    if (factors.length) {
      const factor = selectRecoveryFactor(factors, input.choice);
      if (!factor || !/^[0-9]{6}$/.test(input.code)) return 'mfa';
      if (!await auth.challenge(factor.id, input.code)) return 'mfa';
      if (await auth.assurance() !== 'aal2') return 'mfa';
      const confirmed = await auth.user();
      if (confirmed?.id !== subject || !confirmed.factors?.some(f => f.id === factor.id && f.status === 'verified' && f.factor_type === 'totp')) return 'mfa';
    }
    if (!await auth.update(input.password)) return 'retry';
    passwordChanged = true;
    globalRevoked = await auth.signOut('global');
    return globalRevoked ? 'password_reset' : 'password_reset_sessions_unconfirmed';
  } catch {
    return passwordChanged ? 'password_reset_sessions_unconfirmed' : 'retry';
  } finally {
    if (!globalRevoked) {
      try { await auth.signOut('local'); } catch { /* No recovery credentials are persisted or logged. */ }
    }
  }
}
