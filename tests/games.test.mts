import test from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { createCipheriv, randomBytes } from 'node:crypto';
import { Server } from 'socket.io';
import puppeteer from 'puppeteer-core';

const origin = new URL(process.env.TEST_ORIGIN || 'http://127.0.0.1:3000')
  .origin;
const key = 'local-fixture-key-32-characters!';
const modes = [
  { mode: 'classic-manual', lobby: '/web-manual' },
  { mode: '1token-automatch', lobby: '/1-token' },
  { mode: 'snl-automatch', lobby: '/snl' },
  { mode: 'tournament-automatch', lobby: '/ludo-tournament' },
];
function finishedBoard() {
  const iv = randomBytes(16);
  const cipher = createCipheriv('aes-256-cbc', Buffer.from(key), iv);
  const content = Buffer.concat([
    cipher.update(JSON.stringify({ oData: { eState: 'finished' } })),
    cipher.final(),
  ]);
  return { iv: iv.toString('hex'), content: content.toString('base64') };
}

test(
  'all four game entry points join their room, load assets and leave a finished match',
  { timeout: 180000 },
  async () => {
    assert.ok(['localhost', '127.0.0.1'].includes(new URL(origin).hostname));
    assert.ok(
      process.env.CHROME_PATH,
      'Set CHROME_PATH to the Chrome or Chromium executable',
    );
    const http = createServer();
    const io = new Server(http, { cors: { origin } });
    const joined: string[] = [];
    io.on('connection', (socket) => {
      socket.on('reqJoinBoard', ({ iBoardId }, ack) => {
        if (
          !modes.some(({ mode }) => mode === iBoardId) ||
          socket.handshake.query.authorization !== 'test-token'
        )
          return;
        if (
          iBoardId !== 'snl-automatch' &&
          iBoardId !== socket.handshake.query.iGameId
        )
          return;
        joined.push(iBoardId);
        ack(null, finishedBoard());
      });
    });
    await new Promise<void>((resolve) => http.listen(0, '127.0.0.1', resolve));
    const address = http.address();
    assert.ok(address && typeof address === 'object');
    const gameOrigin = 'http://127.0.0.1:' + address.port;
    let browser;
    try {
      browser = await puppeteer.launch({
        executablePath: process.env.CHROME_PATH,
        headless: true,
        args: [
          '--no-sandbox',
          '--disable-dev-shm-usage',
          '--autoplay-policy=no-user-gesture-required',
          '--enable-unsafe-swiftshader',
        ],
      });
      for (const { mode, lobby } of modes) {
        const context = await browser.createBrowserContext();
        try {
          const page = await context.newPage();
          const errors: string[] = [];
          const missing: string[] = [];
          const messages: string[] = [];
          page.on('console', (message) => {
            if (message.type() !== 'debug') messages.push(message.text());
          });
          page.on('pageerror', (e) => errors.push(e.message));
          page.on('response', (r) => {
            if (r.url().includes('/media/') && r.status() >= 400)
              missing.push(r.url());
          });
          await page.setRequestInterception(true);
          page.on('request', (r) => {
            const url = new URL(r.url());
            if (
              url.origin === origin ||
              url.origin === gameOrigin ||
              ['data:', 'blob:'].includes(url.protocol)
            )
              void r.continue();
            else if (['127.0.0.1', 'localhost'].includes(url.hostname))
              void r.respond({
                status: r.method() === 'OPTIONS' ? 204 : 200,
                contentType: 'application/json',
                headers: {
                  'Access-Control-Allow-Origin': origin,
                  'Access-Control-Allow-Methods': 'GET,OPTIONS',
                  'Access-Control-Allow-Headers':
                    r.headers()['access-control-request-headers'] || '*',
                },
                body:
                  r.method() === 'OPTIONS'
                    ? ''
                    : JSON.stringify({ success: true, data: [] }),
              });
            else void r.abort();
          });
          await page.goto(origin + '/support');
          const params = new URLSearchParams({
            sGameId: mode,
            sUserToken: 'test-token',
            sRoot: gameOrigin,
          });
          await page.evaluate(
            (state) => {
              localStorage.setItem('location', JSON.stringify({ state }));
              localStorage.setItem('loggedIn', 'true');
              localStorage.setItem('id', 'test-user');
              localStorage.setItem('key', 'test-key');
            },
            {
              gameMode: 'webludo/' + mode,
              gameUrl: gameOrigin + '/?' + params,
            },
          );
          await page.goto(origin + '/web-ludo');
          await page
            .waitForFunction(
              (path) => location.pathname === path,
              { timeout: 35000 },
              lobby,
            )
            .catch((e) => {
              throw new Error(
                mode +
                  ' at ' +
                  page.url() +
                  ' joined=' +
                  joined.includes(mode) +
                  ' ' +
                  errors.join(' ') +
                  ' ' +
                  missing.join(' ') +
                  ' ' +
                  messages.slice(-14).join(' '),
                { cause: e },
              );
            });
          assert.ok(
            joined.includes(mode),
            mode + ' did not join the fixture server',
          );
          assert.deepEqual(missing, [], mode);
          assert.deepEqual(errors, [], mode);
        } finally {
          await context.close();
        }
      }
    } finally {
      await browser?.close();
      await io.close();
    }
  },
);
