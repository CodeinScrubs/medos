const assert = require('node:assert/strict');
const { createRequire } = require('node:module');
const { test } = require('node:test');

test('the router resolves the patched decoder through the CommonJS adapter', () => {
  const app = createRequire(require.resolve('../apps/mobile/package.json'));
  const router = createRequire(app.resolve('expo-router/package.json'));
  const query = createRequire(router.resolve('query-string'));
  const decode = query('decode-uri-component');
  assert.equal(typeof decode, 'function');
  assert.equal(decode, require('decode-uri-component-esm').default);

  const params = { ward: 'بخش الف', filter: 'Na+ & K+', path: 'a/b', percent: '50%' };
  const { parse, stringify } = router('query-string');
  assert.deepEqual({ ...parse(stringify(params)) }, params);
  assert.equal(parse('term=follow+up').term, 'follow up');
  assert.equal(parse('term=100%25').term, '100%');
});
