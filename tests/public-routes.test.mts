import assert from 'node:assert/strict';
import test from 'node:test';

const origin = process.env.TEST_ORIGIN || 'http://127.0.0.1:3000';
const content: Record<string, string> = {
  '/': 'Play Now',
  '/login': 'Sign-up or Sign-in',
  '/register': 'Referral Code',
  '/support': 'Join Telegram Community',
  '/responsible-gaming': 'Nature of the Game',
  '/terms': 'Cancellation &amp; Refund Policy',
};
const publicRoutes = [
  '/',
  '/login',
  '/register',
  '/support',
  '/responsible-gaming',
  '/terms',
  ...['tc', 'refunds', 'privacy', 'aml', 'about', 'contact'].map(
    (section) => '/terms/' + section,
  ),
];
for (const path of publicRoutes) {
  test('initial HTML for ' + path, async () => {
    const response = await fetch(new URL(path, origin));
    assert.equal(response.status, 200);
    const html = await response.text();
    assert.ok(
      html
        .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, '')
        .includes(content[path] || content['/terms']),
      path,
    );
    assert.match(html, /<h1[\s>]/i);
    assert.match(html, /<title>[^<]+<\/title>/i);
    assert.match(html, /<meta name="description" content="[^"]+"/);
    const canonical = html.match(/<link rel="canonical" href="([^"]+)"/)?.[1];
    assert.ok(canonical);
    assert.equal(
      new URL(canonical).pathname,
      path.startsWith('/terms/') ? '/terms' : path,
    );
  });
}
test('unknown routes return HTTP 404', async () => {
  for (const path of ['/unknown-customer-route', '/terms/unknown-policy']) {
    assert.equal((await fetch(new URL(path, origin))).status, 404, path);
  }
});

test('sitemap contains only the canonical public routes', async () => {
  const response = await fetch(new URL('/sitemap.xml', origin));
  assert.equal(response.status, 200);
  const xml = await response.text();
  const paths = Array.from(
    xml.matchAll(/<loc>([^<]+)<\/loc>/g),
    (match) => new URL(match[1]).pathname,
  ).sort();
  assert.deepEqual(paths, Object.keys(content).sort());
  const robots = await fetch(new URL('/robots.txt', origin));
  assert.equal(robots.status, 200);
  assert.match(await robots.text(), /^User-Agent: \*/im);
  const wallet = await fetch(new URL('/wallet', origin));
  assert.match(await wallet.text(), /<meta name="robots" content="noindex/);
});
