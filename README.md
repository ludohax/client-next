# Ludo Room customer frontend

This independent Next.js App Router application ports the customer client from the Vite production baseline at `ac9febc` and its public-page prerender changes at `8978b4c`. It covers the 38 customer route patterns, including account, wallet, payments, support, tournament and game screens. It uses the existing customer API, Socket.IO services and game protocols.

Home, login, registration, support, responsible gaming, terms and six policy deep links ship readable HTML on the initial request. The six policy links open individual sections of the same document and share its canonical URL. A signed-in visitor gets the lobby after the browser restores the session. Account data and Phaser games load in the browser.

## Run locally

Use Node 22.19 or newer in the Node 22 series.

```sh
npm ci
cp .env.example .env.local
npm run dev
```

Open `http://localhost:3000`. The example uses the local customer API on port 5000, realtime on port 5300 and the running-games service on port 5500. Public HTML can be reviewed with these services stopped. For interactive integration testing, run the services against a test database. Configure the three game protocol settings with the values for the test game servers. Chat, push notifications and Razorpay each use their own settings in `.env.example`. Next.js embeds `NEXT_PUBLIC_*` settings in the browser build.

## Verify a production build

```sh
npm run typecheck
npm run build
npm start
```

With the server running, run the following in another terminal. Set `CHROME_PATH` to the full path of a local Chrome or Chromium executable. Both commands use `http://127.0.0.1:3000` by default. Set `TEST_ORIGIN` to use another local port.

```sh
npm run test:public
CHROME_PATH=/path/to/chrome npm run test:browser
```

The HTTP suite checks the initial HTML, titles, descriptions, canonicals and 404s. The browser suite uses intercepted customer API responses to exercise anonymous access, login and registration OTP contracts, wallet restoration, deposit creation and back/forward navigation on the payment screen.

## Verify game integration locally

Start the frontend with the fixture settings below, then run the game suite in another terminal. The test starts a local Socket.IO server on an available port. Each engine loads its assets, authenticates to the fixture, joins a room and returns to its lobby when the fixture reports a finished match.

```sh
npm run dev:game-fixtures
```

```sh
CHROME_PATH=/path/to/chrome npm run test:games
```

For staging acceptance, exercise a complete match and reconnect in each game, SMS delivery and session expiry, each enabled payment gateway's callbacks and reconciliation, withdrawals, KYC and missing-deposit document uploads. Use staging accounts, the gateway sandboxes and the matching API and realtime versions.

## Indexing and release

The default development build serves `noindex` and a disallow-all robots file. Production metadata uses `NEXT_PUBLIC_APP_ENV=PROD` and `NEXT_PUBLIC_SITE_ORIGIN`. The sitemap lists the canonical public pages.

For the staging Worker, set `NEXT_PUBLIC_APP_ENV=STAGING` and `NEXT_PUBLIC_SITE_ORIGIN` to its HTTPS origin in the Cloudflare build variables. Cloudflare's Worker name must match `name` in `wrangler.jsonc`. Keep the existing `npm run build` script for Next.js because OpenNext calls it internally.

| Workers Builds field | Command |
| --- | --- |
| Build command | `npx opennextjs-cloudflare build` |
| Deploy command | `npx opennextjs-cloudflare deploy` |
| Preview command for branches | `npx opennextjs-cloudflare populateCache local && npx wrangler preview` |
