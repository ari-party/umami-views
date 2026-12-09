# umami-views

[![License](https://img.shields.io/github/license/ari-party/umami-views?style=for-the-badge)](./LICENSE.md)
![TypeScript](https://img.shields.io/badge/typescript-%23007ACC.svg?style=for-the-badge&logo=typescript&logoColor=white)
![Express.js](https://img.shields.io/badge/express.js-%23404d59.svg?style=for-the-badge&logo=express&logoColor=%2361DAFB)
![Airbnb](https://img.shields.io/badge/Airbnb-%23ff5a5f.svg?style=for-the-badge&logo=Airbnb&logoColor=white)
![ESLint](https://img.shields.io/badge/ESLint-4B3263?style=for-the-badge&logo=eslint&logoColor=white)
![Docker](https://img.shields.io/badge/docker-%230db7ed.svg?style=for-the-badge&logo=docker&logoColor=white)

graph with [umami](https://github.com/umami-software/umami) views data built on [star-history](https://github.com/star-history/star-history), the chart code and svg filter are adapted from it under the MIT license

<img style="max-height: 400px" src="https://umami-views.astrid.exposed/svg?shareURL=https://cloud.umami.is/analytics/eu/share/LGazGOecbDtaIwDr&theme=light" />

## usage

```bash
curl -G https://example.com/svg \
  -d 'shareURL=https://cloud.umami.is/analytics/eu/share/abcdefghijklmnop' \
  -d 'theme=light' \
  -d 'transparent=1'
```

- `shareURL` is the share url from umami, required
- `theme` is `light` or `dark`, defaults to `dark`
- `transparent` makes the background transparent with any value, leave it out for a solid background

responses are cached for an hour (`cache-control: max-age=3600, stale-while-revalidate=21600`), and a stale copy can be served for up to 6 more hours while it revalidates.

## installation

### docker

```bash
docker pull ghcr.io/ari-party/umami-views:latest
docker run -d --name umami-views -p 8080:8080 ghcr.io/ari-party/umami-views:latest
```

`-d` runs it in the background, `--name` gives the container a fixed name, and the left 8080 in `-p 8080:8080` is the port the server is available on, change it to any port you like.

### manual

```bash
# clone the repository
git clone https://github.com/ari-party/umami-views.git
cd umami-views

# install the dependencies with pnpm (install it with `npm i -g pnpm`)
pnpm install

# copy `.env.example` to `.env` and change the port if you want
cp .env.example .env

# start the server
pnpm start
```
