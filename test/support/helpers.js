// Starts a fresh copy of the app (with fresh in-memory data) on a random port.
const path = require('path');

const serverPath = path.join(__dirname, '..', '..', 'server.js');

async function startServer() {
  delete require.cache[require.resolve(serverPath)];
  const app = require(serverPath);
  const server = await new Promise((resolve) => {
    const s = app.listen(0, () => resolve(s));
  });
  const base = `http://localhost:${server.address().port}`;

  async function request(method, url, body) {
    const opts = { method, headers: {} };
    if (body !== undefined) {
      opts.headers['Content-Type'] = 'application/json';
      opts.body = JSON.stringify(body);
    }
    const res = await fetch(base + url, opts);
    const text = await res.text();
    let json;
    try { json = JSON.parse(text); } catch (e) { /* not JSON */ }
    return { status: res.status, text, json };
  }

  return { request, close: () => new Promise((r) => server.close(r)) };
}

module.exports = { startServer };
