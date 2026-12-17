const { describe, it, beforeEach, afterEach } = require('node:test');
const assert = require('node:assert/strict');
const { startServer } = require('./support/helpers');

describe('/todos', () => {
  let api;
  beforeEach(async () => { api = await startServer(); });
  afterEach(async () => { await api.close(); });

  it('GET /todos returns all todos', async () => {
    const res = await api.request('GET', '/todos');
    assert.equal(res.status, 200);
    assert.deepEqual(Object.keys(res.json), ['todo1', 'todo2', 'todo3']);
    assert.deepEqual(res.json.todo1, { task: 'build an API' });
  });

  it('POST /todos creates a todo and returns its id', async () => {
    const res = await api.request('POST', '/todos', { task: 'write tests' });
    assert.equal(res.status, 200);
    assert.equal(res.text, 'todo4');

    const list = await api.request('GET', '/todos');
    assert.deepEqual(list.json.todo4, { task: 'write tests' });
  });

  it('GET /todos/:todoId returns a single todo', async () => {
    const res = await api.request('GET', '/todos/todo1');
    assert.equal(res.status, 200);
    assert.deepEqual(res.json, { task: 'build an API' });
  });

  it('GET /todos/:todoId returns 404 for an unknown todo', async () => {
    const res = await api.request('GET', '/todos/nope');
    assert.equal(res.status, 404);
  });

  for (const method of ['PUT', 'PATCH']) {
    it(`${method} /todos/:todoId updates a todo`, async () => {
      const res = await api.request(method, '/todos/todo2', { task: 'updated' });
      assert.equal(res.status, 201);
      assert.deepEqual(res.json, { task: 'updated' });

      const list = await api.request('GET', '/todos');
      assert.equal(list.json.todo2.task, 'updated');
    });

    it(`${method} /todos/:todoId returns 404 for an unknown todo`, async () => {
      const res = await api.request(method, '/todos/nope', { task: 'x' });
      assert.equal(res.status, 404);
    });
  }

  it('DELETE /todos/:todoId removes a todo', async () => {
    const res = await api.request('DELETE', '/todos/todo3');
    assert.equal(res.status, 204);

    const list = await api.request('GET', '/todos');
    assert.equal(list.json.todo3, undefined);
  });

  it('DELETE /todos/:todoId returns 404 for an unknown todo', async () => {
    const res = await api.request('DELETE', '/todos/nope');
    assert.equal(res.status, 404);
  });
});
