import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import app from '../src/app.js';

describe('Express backend foundation & health routes', () => {
  it('GET /api/v1/health returns 200 and standardized healthy payload', async () => {
    const server = http.createServer(app);
    await new Promise((resolve) => server.listen(0, resolve));
    const { port } = server.address();

    try {
      const response = await fetch(`http://127.0.0.1:${port}/api/v1/health`);
      const body = await response.json();

      assert.equal(response.status, 200);
      assert.equal(body.success, true);
      assert.equal(body.data.service, 'Zenin Pharmaceuticals API');
      assert.equal(body.data.status, 'healthy');
    } finally {
      await new Promise((resolve) => server.close(resolve));
    }
  });

  it('GET /api/v1/unknown-route returns 404 JSON error', async () => {
    const server = http.createServer(app);
    await new Promise((resolve) => server.listen(0, resolve));
    const { port } = server.address();

    try {
      const response = await fetch(`http://127.0.0.1:${port}/api/v1/unknown-route`);
      const body = await response.json();

      assert.equal(response.status, 404);
      assert.equal(body.success, false);
      assert.match(body.message, /Route not found/i);
    } finally {
      await new Promise((resolve) => server.close(resolve));
    }
  });
});
