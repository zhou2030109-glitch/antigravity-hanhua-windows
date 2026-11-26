const { spawn } = require('child_process');
const fs = require('fs');
const path = require('path');

const EXE = path.join(process.env.LOCALAPPDATA, 'Programs', 'antigravity', 'Antigravity.exe');
const PORT_FILE = path.join(process.env.APPDATA, 'Antigravity', 'DevToolsActivePort');
const ENGINE = fs.readFileSync(path.join(__dirname, 'engine.js'), 'utf8')
  .replace('__DICT__', () => fs.readFileSync(path.join(__dirname, 'zh.json'), 'utf8'));
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const readPort = () => {
  try { return fs.readFileSync(PORT_FILE, 'utf8').split('\n')[0].trim(); } catch { return null; }
};
const listTargets = async (port) => {
  const r = await fetch(`http://127.0.0.1:${port}/json/list`, { signal: AbortSignal.timeout(2000) });
  return r.json();
};

const attached = new Set();
const attach = (t) => {
  attached.add(t.id);
  const ws = new WebSocket(t.webSocketDebuggerUrl);
  ws.onopen = () => {
    ws.send(JSON.stringify({ id: 1, method: 'Page.enable' }));
    ws.send(JSON.stringify({ id: 2, method: 'Page.addScriptToEvaluateOnNewDocument', params: { source: ENGINE } }));
    ws.send(JSON.stringify({ id: 3, method: 'Runtime.evaluate', params: { expression: ENGINE } }));
  };
  ws.onclose = ws.onerror = () => attached.delete(t.id);
};

(async () => {
  let port = readPort();
  const alive = port && await listTargets(port).then(() => true, () => false);
  spawn(EXE, alive ? [] : ['--remote-debugging-port=0'], { detached: true, stdio: 'ignore' }).unref();
  if (!alive) {
    try { fs.unlinkSync(PORT_FILE); } catch {}
    port = null;
    for (let i = 0; i < 60 && !port; i++) { await sleep(1000); port = readPort(); }
    if (!port) process.exit(1);
  }
  let fails = 0;
  while (fails < 5) {
    try {
      const list = await listTargets(port);
      fails = 0;
      for (const t of list) {
        if (t.type === 'page' && t.url.startsWith('https://127.0.0.1') && !attached.has(t.id)) attach(t);
      }
    } catch { fails++; }
    await sleep(1500);
  }
  process.exit(0);
})();
