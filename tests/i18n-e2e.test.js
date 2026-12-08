const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');
const http = require('node:http');
const { spawn } = require('node:child_process');

const rootDir = path.resolve(__dirname, '..');

function makeRequest(port, method, urlPath, body = null, headers = {}) {
  return new Promise((resolve, reject) => {
    const reqHeaders = { ...headers };
    let payload = null;
    if (body && typeof body === 'object' && !(body instanceof Buffer)) {
      payload = JSON.stringify(body);
      reqHeaders['Content-Type'] = 'application/json';
      reqHeaders['Content-Length'] = Buffer.byteLength(payload);
    }
    const req = http.request({
      hostname: '127.0.0.1',
      port,
      path: urlPath,
      method,
      headers: reqHeaders
    }, (res) => {
      const chunks = [];
      res.on('data', (c) => chunks.push(c));
      res.on('end', () => {
        const raw = Buffer.concat(chunks).toString('utf8');
        let json = null;
        try { json = JSON.parse(raw); } catch (e) {}
        resolve({ status: res.statusCode, headers: res.headers, text: raw, json });
      });
    });
    req.on('error', reject);
    if (payload) req.write(payload);
    req.end();
  });
}

async function waitForServer(port, timeoutMs = 10000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    try {
      const res = await makeRequest(port, 'GET', '/api/health');
      if (res.status === 200) return;
    } catch (e) {}
    await new Promise((r) => setTimeout(r, 200));
  }
  throw new Error('Server did not become ready in time');
}

async function run() {
  console.log('======================================================');
  console.log('  NAGARDRISTI AI BILINGUAL E2E & HTTP TEST SUITE');
  console.log('======================================================');

  // 1. Key parity check across EN & KN dictionaries in i18n.js
  const i18nSource = fs.readFileSync(path.join(rootDir, 'public/js/i18n.js'), 'utf8');
  const indexHtml = fs.readFileSync(path.join(rootDir, 'public/index.html'), 'utf8');

  // Extract all data-i18n* keys from public/index.html
  const htmlKeys = new Set();
  const keyAttrRegex = /data-i18n(?:-[a-z-]+)?="([^"]+)"/g;
  let match;
  while ((match = keyAttrRegex.exec(indexHtml)) !== null) {
    htmlKeys.add(match[1]);
  }
  assert(htmlKeys.size >= 100, `Expected 100+ tagged i18n keys in index.html, found ${htmlKeys.size}`);

  // Verify every HTML key exists in both EN and KN dictionaries
  const storage = {};
  global.localStorage = {
    getItem: (k) => (Object.prototype.hasOwnProperty.call(storage, k) ? storage[k] : null),
    setItem: (k, v) => { storage[k] = String(v); }
  };

  // Minimal DOM mock tracking attribute elements
  const elementsById = new Map();
  const keyElements = [];
  for (const k of htmlKeys) {
    const attrs = { 'data-i18n': k };
    const el = {
      attrs,
      textContent: '',
      value: '',
      classList: { toggle: () => {}, add: () => {}, remove: () => {} },
      getAttribute: (a) => attrs[a] ?? null,
      setAttribute: (a, v) => { attrs[a] = String(v); },
      hasAttribute: (a) => Object.prototype.hasOwnProperty.call(attrs, a)
    };
    keyElements.push(el);
  }
  ['lang-btn-en', 'lang-btn-kn', 'lang-switcher'].forEach((id) => {
    const attrs = {};
    elementsById.set(id, {
      id,
      classList: { toggle: () => {}, add: () => {}, remove: () => {} },
      setAttribute: (a, v) => { attrs[a] = String(v); },
      getAttribute: (a) => attrs[a] ?? null
    });
  });

  global.document = {
    documentElement: { lang: 'en' },
    title: '',
    querySelector: () => ({ setAttribute: () => {} }),
    querySelectorAll: (selector) => {
      if (selector === '[data-i18n]') return keyElements;
      return [];
    },
    getElementById: (id) => elementsById.get(id) || null
  };

  require(path.join(rootDir, 'public/js/i18n.js'));
  const { I18n } = global;

  I18n.init();
  for (const key of htmlKeys) {
    const enVal = I18n.t(key);
    assert(enVal && enVal !== key, `Missing EN translation for key: ${key}`);
  }

  // Test persistence & Kannada translation for every HTML key
  I18n.setLanguage('kn', { silent: true });
  assert.strictEqual(storage.nagardristi_lang, 'kn');
  for (const key of htmlKeys) {
    const knVal = I18n.t(key);
    assert(knVal && knVal !== key, `Missing KN translation for key: ${key}`);
    assert(/[\u0C80-\u0CFF]|NagarDristi AI|Sahaaya|BBMP|CMR|INR|PDF|GPS|AI/.test(knVal),
      `Expected Kannada script in KN value for "${key}", got: "${knVal}"`);
  }

  // Verify reload restores saved Kannada language
  I18n.currentLang = 'en';
  I18n.init();
  assert.strictEqual(I18n.getLanguage(), 'kn', 'Reload must restore saved Kannada preference from localStorage');
  I18n.setLanguage('en', { silent: true });
  console.log(`  ✔ Verified ${htmlKeys.size} HTML i18n keys in both English & Kannada + persistence`);

  // 2. Start live Express server on ephemeral port 4571
  const PORT = 4571;
  const serverProc = spawn('node', ['--experimental-sqlite', 'server.js'], {
    cwd: rootDir,
    env: { ...process.env, PORT: String(PORT) },
    stdio: ['ignore', 'pipe', 'pipe']
  });

  try {
    await waitForServer(PORT);
    console.log(`  ✔ Live server ready on port ${PORT}`);

    // Verify front page & static assets
    const homeRes = await makeRequest(PORT, 'GET', '/');
    assert.strictEqual(homeRes.status, 200);
    assert(homeRes.text.includes('assets/flag-india.svg'));
    assert(homeRes.text.includes('assets/flag-karnataka.svg'));
    assert(homeRes.text.includes('js/i18n.js'));

    const indiaFlagRes = await makeRequest(PORT, 'GET', '/assets/flag-india.svg');
    assert.strictEqual(indiaFlagRes.status, 200);
    assert(indiaFlagRes.headers['content-type'].includes('svg'));
    assert(indiaFlagRes.text.includes('#FF9933') && indiaFlagRes.text.includes('#138808'));

    const kaFlagRes = await makeRequest(PORT, 'GET', '/assets/flag-karnataka.svg');
    assert.strictEqual(kaFlagRes.status, 200);
    assert(kaFlagRes.headers['content-type'].includes('svg'));
    assert(kaFlagRes.text.includes('#FFD500') && kaFlagRes.text.includes('#DE1B24'));

    const i18nJsRes = await makeRequest(PORT, 'GET', '/js/i18n.js');
    assert.strictEqual(i18nJsRes.status, 200);

    // Verify AI detection endpoint remains accurate and unaffected
    const aiRes = await makeRequest(PORT, 'POST', '/api/ai/analyze-image', { samplePath: '/assets/sample-pothole.jpg' });
    assert.strictEqual(aiRes.status, 200);
    assert.strictEqual(aiRes.json.success, true);
    assert.strictEqual(aiRes.json.data.issueType, 'Pothole');

    // Verify hotspots & assets endpoints
    const hotRes = await makeRequest(PORT, 'GET', '/api/hotspots/analysis');
    assert.strictEqual(hotRes.status, 200);
    assert(Array.isArray(hotRes.json.data));

    const assetsRes = await makeRequest(PORT, 'GET', '/api/assets');
    assert.strictEqual(assetsRes.status, 200);
    assert(Array.isArray(assetsRes.json.data));

    // Verify Coordinator login & admin summary
    const loginRes = await makeRequest(PORT, 'POST', '/api/auth/login', {
      email: 'pratikr.ise25@cmrit.ac.in',
      password: 'NagarDristi@2026'
    });
    assert.strictEqual(loginRes.status, 200);
    assert.strictEqual(loginRes.json.user.role, 'admin');

    const adminSum = await makeRequest(PORT, 'GET', '/api/admin/summary', null, {
      'x-user-role': 'admin',
      'x-user-id': '1'
    });
    assert.strictEqual(adminSum.status, 200);
    assert.strictEqual(adminSum.json.success, true);

    console.log('  ✔ Verified live HTTP routes, SVG flags, AI detection, auth, hotspots, and coordinator APIs');
  } finally {
    serverProc.kill();
  }

  console.log('ALL BILINGUAL E2E CHECKS PASSED! ✅');
}

run().catch((err) => {
  console.error('Bilingual E2E test failed:', err);
  process.exit(1);
});
