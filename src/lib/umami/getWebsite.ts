import readJsonBody from './readJsonBody';

export interface Website {
  domain: string;
}

function parseWebsite(value: unknown): Website | null {
  if (
    typeof value !== 'object' ||
    value === null ||
    !('domain' in value) ||
    typeof value.domain !== 'string'
  ) {
    return null;
  }

  return { domain: value.domain };
}

export default async function getWebsite(
  websiteAPI: string,
  websiteId: string,
  token: string,
): Promise<Website | null> {
  const url = `${websiteAPI}api/websites/${websiteId}`;
  const response = await fetch(url, {
    headers: {
      'x-umami-share-token': token,
      'x-umami-share-context': '1',
    },
    signal: AbortSignal.timeout(10_000),
  });

  if (!response.ok) {
    await response.body?.cancel();
    return null;
  }

  const body = await readJsonBody(response);

  return parseWebsite(body);
}
