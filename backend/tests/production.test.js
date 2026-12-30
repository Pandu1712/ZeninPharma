import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import http from 'node:http';
import { fileURLToPath } from 'node:url';
import app from '../src/app.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

describe('Phase 15: Production Serving, SPA Fallback & Security Hardening', () => {
  it('serves built client/dist SPA fallback for storefront routes without overriding /api 404s', async () => {
    const server = http.createServer(app);
    await new Promise((resolve) => server.listen(0, resolve));
    const base = `http://127.0.0.1:${server.address().port}`;

    try {
      // Unknown API route must return 404 JSON, never index.html
      const apiRes = await fetch(`${base}/api/v1/nonexistent-endpoint`);
      const apiBody = await apiRes.json();
      assert.equal(apiRes.status, 404);
      assert.equal(apiBody.success, false);

      // Security headers from Helmet must be present
      assert.equal(apiRes.headers.get('x-content-type-options'), 'nosniff');

      // Storefront route must serve built index.html
      const spaRes = await fetch(`${base}/products/zenin-sample`);
      const spaHtml = await spaRes.text();
      assert.equal(spaRes.status, 200);
      assert.match(spaHtml, /<div id="root"><\/div>/i);
    } finally {
      await new Promise((resolve) => server.close(resolve));
    }
  });

  it('ignores .env and node_modules in .gitignore', async () => {
    const gitignore = await fs.readFile(path.resolve(__dirname, '../../.gitignore'), 'utf8');
    assert.match(gitignore, /^node_modules\/$/m);
    assert.match(gitignore, /^\.env$/m);
  });
});
