const { describe, it, beforeEach, afterEach } = require('node:test');
const assert = require('node:assert/strict');
const { startServer } = require('./support/helpers');

describe('/heroes', () => {
  let api;
  beforeEach(async () => { api = await startServer(); });
  afterEach(async () => { await api.close(); });

  it('GET /heroes returns all heroes', async () => {
    const res = await api.request('GET', '/heroes');
    assert.equal(res.status, 200);
    assert.deepEqual(res.json.map((h) => h.name), ['Batman', 'Wonder Woman', 'Damntrecky']);
  });

  it('POST /heroes creates a hero with a unique id', async () => {
    const res = await api.request('POST', '/heroes', { name: 'Flash', age: 28 });
    assert.equal(res.status, 201);
    assert.equal(res.json.name, 'Flash');

    const list = await api.request('GET', '/heroes');
    assert.equal(list.json.length, 4);
    const ids = list.json.map((h) => h.id);
    assert.equal(new Set(ids).size, ids.length, `ids should be unique, got ${ids}`);
  });

  it('GET /heroes/:id returns each seeded hero', async () => {
    for (const [id, name] of [[1, 'Batman'], [2, 'Wonder Woman'], [3, 'Damntrecky']]) {
      const res = await api.request('GET', `/heroes/${id}`);
      assert.equal(res.status, 200, `hero ${id}`);
      assert.equal(res.json.name, name);
    }
  });

  it('GET /heroes/:id returns 404 for an unknown hero', async () => {
    const res = await api.request('GET', '/heroes/999');
    assert.equal(res.status, 404);
  });

  for (const method of ['PUT', 'PATCH']) {
    it(`${method} /heroes/:id updates fields but never the id`, async () => {
      const res = await api.request(method, '/heroes/2', { age: 26, id: 99 });
      assert.equal(res.status, 201);
      assert.equal(res.json.age, 26);
      assert.equal(res.json.id, 2);

      const check = await api.request('GET', '/heroes/2');
      assert.equal(check.json.age, 26);
    });

    it(`${method} /heroes/:id can update the first hero`, async () => {
      const res = await api.request(method, '/heroes/1', { age: 56 });
      assert.equal(res.status, 201);
      assert.equal(res.json.age, 56);
    });

    it(`${method} /heroes/:id returns 404 for an unknown hero`, async () => {
      const res = await api.request(method, '/heroes/999', { age: 1 });
      assert.equal(res.status, 404);
    });
  }

  it('DELETE /heroes/:id removes a hero', async () => {
    const res = await api.request('DELETE', '/heroes/2');
    assert.equal(res.status, 204);

    const get = await api.request('GET', '/heroes/2');
    assert.equal(get.status, 404);
    const list = await api.request('GET', '/heroes');
    assert.equal(list.json.filter(Boolean).length, 2);
  });

  it('DELETE /heroes/:id returns 404 for an unknown hero', async () => {
    const res = await api.request('DELETE', '/heroes/999');
    assert.equal(res.status, 404);
  });

  it('other heroes remain reachable after a delete', async () => {
    await api.request('DELETE', '/heroes/2');
    const res = await api.request('GET', '/heroes/3');
    assert.equal(res.status, 200);
    assert.equal(res.json.name, 'Damntrecky');
  });
});
