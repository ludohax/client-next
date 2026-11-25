import assert from 'node:assert/strict';
import test from 'node:test';

const origin = process.env.TEST_ORIGIN || 'http://127.0.0.1:3000';
const publicRoutes=['/','/login','/register','/support','/responsible-gaming','/terms',...['tc','refunds','privacy','aml','about','contact'].map(section=>'/terms/'+section)];
for(const path of publicRoutes){
  test('initial HTML for '+path,async()=>{
    const response=await fetch(new URL(path,origin));
    assert.equal(response.status,200);
    const html=await response.text();
    assert.match(html,/<h1[\s>]/i);
    assert.match(html,/<title>[^<]+<\/title>/i);
    assert.match(html,/<meta name="description" content="[^"]+"/);
    const canonical=html.match(/<link rel="canonical" href="([^"]+)"/)?.[1];
    assert.ok(canonical);
    assert.equal(new URL(canonical).pathname,path.startsWith('/terms/')?'/terms':path);
  });
}
test('unknown routes return HTTP 404', async()=>{
  for(const path of ['/unknown-customer-route','/terms/unknown-policy']){
    assert.equal((await fetch(new URL(path,origin))).status,404,path);
  }
});
