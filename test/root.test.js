const { describe, it, beforeEach, afterEach } = require('node:test');
const assert = require('node:assert/strict');
const { startServer } = require('./support/helpers');

describe('/', () => {
  let api;
  beforeEach(async () => { api = await startServer(); });
  afterEach(async () => { await api.close(); });

  it('GET / serves the ZingGrid UI', async () => {
    const res = await api.request('GET', '/');
    assert.equal(res.status, 200);
    assert.match(res.text, /zing-grid/i);
  });
});
