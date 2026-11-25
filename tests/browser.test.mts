import test from 'node:test';
import assert from 'node:assert/strict';
import puppeteer, { type Page } from 'puppeteer-core';

const origin = new URL(process.env.TEST_ORIGIN || 'http://127.0.0.1:3000')
  .origin;
const executablePath = process.env.CHROME_PATH;
const customer = {
  _id: 'fixture-user',
  username: 'Local player',
  phone: '9000000000',
  otpConfirmed: true,
  isVerified: true,
  wallet: 160,
  wallet2: 40,
  avatar: 'avatar-m-1',
  levelDetails: {
    level: 1,
    privileges: {
      games: { maxAmountPerGame: 100 },
      withdraw: { perTransactionLimit: 2000 },
      deposit: { maxPerTransaction: 2000 },
    },
  },
};
const site = {
  playPage: true,
  registerPage: true,
  buyChips: true,
  sellChips: true,
  support: true,
};
type Call = {
  path: string;
  body: Record<string, unknown>;
  headers: Record<string, string>;
};

async function intercept(page: Page, calls: Call[]) {
  await page.setRequestInterception(true);
  page.on('request', (request) => {
    const url = new URL(request.url());
    if (url.origin === origin || ['data:', 'blob:'].includes(url.protocol)) {
      void request.continue();
      return;
    }
    if (!['localhost', '127.0.0.1'].includes(url.hostname)) {
      void request.abort();
      return;
    }
    const headers = {
      'access-control-allow-origin': origin,
      'access-control-allow-methods': 'GET, PATCH, POST, OPTIONS',
      'access-control-allow-headers':
        request.headers()['access-control-request-headers'] || '*',
    };
    if (request.method() === 'OPTIONS') {
      void request.respond({ status: 204, headers });
      return;
    }
    const path = url.pathname.replace(/^\/api/, '');
    let reply: unknown = { success: true, data: [] };
    if (path.startsWith('/auth/')) {
      calls.push({
        path,
        body: JSON.parse(request.postData() || '{}'),
        headers: request.headers(),
      });
      reply =
        path === '/auth/register' || path === '/auth/login'
          ? { id: customer._id, key: 'local-test-key' }
          : { success: true };
    } else if (path === '/user/buy-pg/create') {
      calls.push({
        path,
        body: JSON.parse(request.postData() || '{}'),
        headers: request.headers(),
      });
      reply = {
        success: true,
        orderId: 'local-order',
        whichPG: 'pay10',
        data: { upi: 'upi://pay?fixture=1' },
      };
    } else if (path === '/site/status') reply = site;
    else if (path === '/user/me') reply = customer;
    else if (path === '/site/currently-playing') reply = { data: { count: 1 } };
    void request.respond({
      status: 200,
      headers,
      contentType: 'application/json',
      body: JSON.stringify(reply),
    });
  });
}
test(
  'anonymous access, phone authentication, session restoration and wallet',
  { timeout: 120000 },
  async () => {
    assert.ok(
      executablePath,
      'Set CHROME_PATH to the Chrome or Chromium executable',
    );
    assert.ok(
      ['localhost', '127.0.0.1'].includes(new URL(origin).hostname),
      'These fixtures run against a local server',
    );
    const browser = await puppeteer.launch({
      executablePath,
      headless: true,
      args: ['--no-sandbox', '--disable-dev-shm-usage'],
    });
    try {
      for (const route of ['/login', '/register']) {
        const context = await browser.createBrowserContext();
        const page = await context.newPage();
        const errors: string[] = [];
        const calls: Call[] = [];
        page.on('pageerror', (error) => errors.push(error.message));
        await intercept(page, calls);
        await page.goto(origin + '/wallet');
        await page.waitForFunction(() => location.pathname === '/');
        await page.goto(origin + route);
        await page.waitForSelector('#phone');
        const loadedPoppinsWeights = await page.evaluate(async () => {
          await document.fonts.ready;
          return Array.from(document.fonts)
            .filter((face) => face.family === 'Poppins' && face.status === 'loaded')
            .map((face) => face.weight);
        });
        assert.ok(loadedPoppinsWeights.includes('400'), route + ' body font');
        assert.ok(loadedPoppinsWeights.includes('700'), route + ' button font');
        await page.type('#phone', customer.phone);
        await page.waitForFunction(() =>
          Array.from(document.querySelectorAll('button')).some(
            (el) =>
              !el.disabled &&
              /^(next|get otp|register)$/i.test(el.innerText.trim()),
          ),
        );
        await page.evaluate(() =>
          Array.from(document.querySelectorAll('button'))
            .find((el) =>
              /^(next|get otp|register)$/i.test(el.innerText.trim()),
            )!
            .click(),
        );
        const otp = await page.waitForSelector(
          'input[autocomplete="one-time-code"]',
        );
        assert.ok(otp);
        await otp.type('123456');
        await page.waitForFunction(() =>
          Array.from(document.querySelectorAll('button')).some(
            (el) =>
              !el.disabled &&
              /^(done|verify|submit|login)$/i.test(el.innerText.trim()),
          ),
        );
        await page.evaluate(() =>
          Array.from(document.querySelectorAll('button'))
            .find((el) =>
              /^(done|verify|submit|login)$/i.test(el.innerText.trim()),
            )!
            .click(),
        );
        await page.waitForFunction(
          () =>
            location.pathname === '/' &&
            localStorage.getItem('loggedIn') === 'true',
        );
        if (route === '/login') {
          assert.deepEqual(
            calls.map((c) => c.path),
            ['/auth/otp', '/auth/login'],
          );
          assert.equal(calls[0].body.isLogin, true);
          assert.equal(calls[1].body.otp, '123456');
          assert.ok(calls[1].body.browserId);
        } else {
          assert.deepEqual(
            calls.map((c) => c.path),
            ['/auth/register', '/auth/confirmotp'],
          );
          assert.equal(calls[1].body.otpCode, '123456');
          assert.equal(calls[1].headers.id, customer._id);
          assert.equal(calls[1].headers.key, 'local-test-key');
        }
        await page.goto(origin + '/wallet');
        await page.waitForFunction(() =>
          document.body.innerText.includes('Total Balance'),
        );
        assert.equal(new URL(page.url()).pathname, '/wallet');
        if (route === '/login') {
          await page.goto(origin + '/buy');
          const amount = await page.waitForSelector(
            'input[placeholder="Enter Amount"]',
          );
          assert.ok(amount);
          await amount.click({ clickCount: 3 });
          await page.keyboard.press('Backspace');
          await amount.type('200');
          await page.click('button[type="submit"]:not([disabled])');
          await page.waitForFunction(
            () =>
              location.pathname === '/buy/payment' &&
              history.state?.customerState?.orderId === 'local-order',
          );
          assert.equal(
            await page.evaluate(() => history.state.customerState.amount),
            200,
          );
          const order = calls.find((c) => c.path === '/user/buy-pg/create');
          assert.equal(order?.body.amount, 200);
          assert.equal(order?.headers.id, customer._id);
          await page.goBack();
          await page.waitForFunction(() => location.pathname === '/buy');
          await page.goForward();
          await page.waitForFunction(
            () =>
              location.pathname === '/buy/payment' &&
              history.state?.customerState?.orderId === 'local-order',
          );
        }
        assert.deepEqual(errors, []);
        await context.close();
      }
    } finally {
      await browser.close();
    }
  },
);
