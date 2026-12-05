/** Products created within this window are merchandised as new arrivals. */
export const NEW_ARRIVAL_WINDOW_MS = 30 * 24 * 60 * 60 * 1000;

/**
 * Computed in the data layer (server-side) so React Server Components stay
 * pure: components receive the flag instead of calling `Date.now()`.
 */
export function isNewArrival(createdAt: string | null | undefined): boolean {
  if (!createdAt) return false;
  const timestamp = new Date(createdAt).getTime();
  return Number.isFinite(timestamp) && Date.now() - timestamp <= NEW_ARRIVAL_WINDOW_MS;
}
