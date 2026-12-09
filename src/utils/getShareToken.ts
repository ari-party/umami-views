export default function getShareToken(shareURL: string): string | null {
  const url = new URL(shareURL);
  const segments = url.pathname.split('/').filter(Boolean);
  const shareIndex = segments.indexOf('share');

  return shareIndex === -1 ? null : (segments[shareIndex + 1] ?? null);
}
