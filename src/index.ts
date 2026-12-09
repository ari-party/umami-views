import 'dotenv/config';

import cors from 'cors';
import express from 'express';
import { parseHTML } from 'linkedom';
import { optimize } from 'svgo';

import getToken from './lib/umami/getToken';
import getViews from './lib/umami/getViews';
import getWebsite from './lib/umami/getWebsite';
import XYChart from './packages/xy-chart';
import getBaseURL from './utils/getBaseURL';
import getShareToken from './utils/getShareToken';
import replaceSVGContentFilterWithCamelcase from './utils/replaceSVGContentFilterWithCamelcase';

const SVG_NAMESPACE = 'http://www.w3.org/2000/svg';
const PORT = process.env.PORT || 8080;
const HOSTNAME = process.env.HOSTNAME || '0.0.0.0';

function parseShareURL(value: unknown): string | null {
  if (typeof value !== 'string' || !URL.canParse(value)) return null;

  const url = new URL(value);
  const isHttp = url.protocol === 'http:' || url.protocol === 'https:';
  const hasCredentials = url.username !== '' || url.password !== '';

  return isHttp && !hasCredentials ? value : null;
}

const app = express();

app.use(cors());

app.get('/svg', async (request, response) => {
  try {
    const { shareURL: shareURLQuery, theme, transparent } = request.query;

    if (!shareURLQuery) return response.status(400).send('Missing shareURL');

    const shareURL = parseShareURL(shareURLQuery);
    if (!shareURL) return response.status(400).send('Invalid shareURL');

    const shareId = getShareToken(shareURL);
    if (!shareId) return response.status(400).send('Invalid shareId');

    const websiteAPI = getBaseURL(shareURL);

    const tokenResponse = await getToken(websiteAPI, shareId);
    if (!tokenResponse)
      return response.status(400).send('Failed to get share token');

    const { token, websiteId } = tokenResponse;

    const website = await getWebsite(websiteAPI, websiteId, token);
    if (!website)
      return response.status(500).send('Failed to get website information');

    const views = await getViews(websiteAPI, websiteId, token);
    if (!views) return response.status(500).send('Failed to get views');

    const { document } = parseHTML(`<!DOCTYPE html><body></body>`);
    const svg = document.createElementNS(SVG_NAMESPACE, 'svg');

    const width = 1_000;
    const isLightTheme = String(theme).toLowerCase() === 'light';

    document.body.append(svg);
    svg.setAttribute('width', String(width));
    svg.setAttribute('xmlns', SVG_NAMESPACE);

    XYChart(
      svg,
      {
        title: 'Website Views',
        xLabel: 'Date',
        yLabel: 'Views',
        data: {
          datasets: [
            {
              label: website.domain,
              logo: '',
              data: views,
            },
          ],
        },
        showDots: false,
        theme: isLightTheme ? 'light' : 'dark',
        transparent: !!transparent,
      },
      {
        chartWidth: width,
      },
    );

    const svgContent = replaceSVGContentFilterWithCamelcase(svg.outerHTML);
    const optimized = optimize(svgContent, { multipass: true }).data;
    const expires = new Date(Date.now() + 3_600 * 1_000).toUTCString();

    response
      .setHeader('content-type', 'image/svg+xml;charset=utf-8')
      .setHeader('cache-control', 'max-age=3600, stale-while-revalidate=21600')
      .setHeader('expires', expires)
      .send(optimized);
  } catch (error) {
    console.warn(error);

    if (!response.headersSent) response.status(500).send('Server error');
  }
});

app.get('/healthcheck', (request, response) => response.send('OK'));

const server = app.listen(Number(PORT), HOSTNAME, () =>
  console.log(`Listening on ${HOSTNAME}:${PORT}`),
);

let isShuttingDown = false;

function shutdown(): void {
  if (isShuttingDown) process.exit(0);

  isShuttingDown = true;
  server.close(() => process.exit(0));
}

process.on('SIGTERM', shutdown);
process.on('SIGINT', shutdown);
