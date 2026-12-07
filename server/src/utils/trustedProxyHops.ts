// Never trust client-supplied forwarding headers unless the operator explicitly
// configures the number of trusted proxy hops for this deployment.
export function trustedProxyHops(raw: string | undefined): number {
  if (raw === undefined || raw === '') return 0;
  if (!/^[0-9]+$/.test(raw)) throw new Error('TRUST_PROXY_HOPS must be a nonnegative integer');
  const value = Number(raw);
  if (!Number.isSafeInteger(value) || value > 10) throw new Error('TRUST_PROXY_HOPS must be between 0 and 10');
  return value;
}
