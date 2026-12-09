export default function getBaseURL(input: string): string {
  const url = new URL(input);
  const segments = url.pathname.split('/').filter(Boolean);
  const shareIndex = segments.indexOf('share');
  const baseSegments = shareIndex === -1 ? [] : segments.slice(0, shareIndex);
  const basePath = baseSegments.map((segment) => `${segment}/`).join('');

  url.pathname = `/${basePath}`;
  url.search = '';
  url.hash = '';

  return url.toString();
}
