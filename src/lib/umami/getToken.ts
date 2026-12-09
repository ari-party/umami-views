import readJsonBody from './readJsonBody';

export interface TokenResponse {
  websiteId: string;
  token: string;
}

function parseTokenResponse(value: unknown): TokenResponse | null {
  if (
    typeof value === 'object' &&
    value !== null &&
    'websiteId' in value &&
    typeof value.websiteId === 'string' &&
    'token' in value &&
    typeof value.token === 'string'
  ) {
    return { websiteId: value.websiteId, token: value.token };
  }

  return null;
}

export default async function getToken(
  websiteAPI: string,
  shareId: string,
): Promise<TokenResponse | null> {
  const url = `${websiteAPI}api/share/${shareId}`;
  const response = await fetch(url, {
    signal: AbortSignal.timeout(10_000),
  });

  if (!response.ok) {
    await response.body?.cancel();
    return null;
  }

  const body = await readJsonBody(response);

  return parseTokenResponse(body);
}
