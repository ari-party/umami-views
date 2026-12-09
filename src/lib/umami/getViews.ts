import readJsonBody from './readJsonBody';

const TIME_ZONE = 'Europe/Amsterdam';
const WINDOW_DAYS = 30;

interface PageViewBucket {
  x: string;
  y: number;
}

interface DayWindow {
  dayKeys: string[];
  startAt: number;
}

export interface ViewPoint {
  x: Date;
  y: number;
}

function getDayKey(isoTimestamp: string): string {
  return isoTimestamp.slice(0, 10);
}

function isPageViewBucket(value: unknown): value is PageViewBucket {
  return (
    typeof value === 'object' &&
    value !== null &&
    'x' in value &&
    typeof value.x === 'string' &&
    'y' in value &&
    typeof value.y === 'number'
  );
}

function parsePageViewBuckets(value: unknown): PageViewBucket[] | null {
  if (typeof value !== 'object' || value === null) return null;
  if (!('pageviews' in value) || !Array.isArray(value.pageviews)) return null;

  const candidates: unknown[] = value.pageviews;

  if (!candidates.every(isPageViewBucket)) return null;

  return candidates;
}

function getDayWindow(now: Date): DayWindow {
  const dayKeyFormatter = new Intl.DateTimeFormat('en-CA', {
    timeZone: TIME_ZONE,
  });
  const todayKey = dayKeyFormatter.format(now);
  const [year, month, day] = todayKey.split('-').map(Number);

  const dayKeys = Array.from({ length: WINDOW_DAYS }, (_, index) => {
    const dayStart = new Date(Date.UTC(year, month - 1, day - index - 1));
    return getDayKey(dayStart.toISOString());
  });

  const startAt = Date.UTC(year, month - 1, day - WINDOW_DAYS - 1);

  return { dayKeys, startAt };
}

function buildViewPoints(
  dayKeys: string[],
  buckets: PageViewBucket[],
): ViewPoint[] {
  const viewsByDay = new Map<string, number>();

  for (const bucket of buckets) {
    viewsByDay.set(getDayKey(bucket.x), bucket.y);
  }

  return dayKeys.map((dayKey) => ({
    x: new Date(`${dayKey}T00:00:00Z`),
    y: viewsByDay.get(dayKey) ?? 0,
  }));
}

export default async function getViews(
  websiteAPI: string,
  websiteId: string,
  token: string,
): Promise<ViewPoint[] | null> {
  const now = new Date();
  const { dayKeys, startAt } = getDayWindow(now);

  const query = new URLSearchParams({
    startAt: String(startAt),
    endAt: String(now.getTime()),
    unit: 'day',
    timezone: TIME_ZONE,
  });
  const url = `${websiteAPI}api/websites/${websiteId}/pageviews?${query}`;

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
  const buckets = parsePageViewBuckets(body);

  if (!buckets) return null;

  return buildViewPoints(dayKeys, buckets);
}
