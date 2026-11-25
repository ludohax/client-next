import type { GameConnection } from '@/lib/models';

export function parseGameConnection(
  raw: string | undefined,
): GameConnection | null {
  if (!raw) return null;
  try {
    const url = new URL(raw);
    if (!['http:', 'https:'].includes(url.protocol)) return null;
    const sGameId = url.searchParams.get('sGameId');
    const sUserToken = url.searchParams.get('sUserToken');
    const sRootUrl = url.searchParams.get('sRoot');
    if (
      !sGameId ||
      !sUserToken ||
      !sRootUrl ||
      !['http:', 'https:', 'ws:', 'wss:'].includes(new URL(sRootUrl).protocol)
    )
      return null;
    return { sGameId, sUserToken, sRootUrl };
  } catch {
    return null;
  }
}
