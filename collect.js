const fs = require('fs');
const path = require('path');

const PORT_FILE = path.join(process.env.APPDATA, 'Antigravity', 'DevToolsActivePort');
const OUT = path.join(__dirname, 'untranslated.txt');

const COLLECT = `(() => {
  const SKIP = 'textarea,input,[contenteditable],pre,code,kbd,.xterm,.monaco-editor,.markdown,[class*="markdown"],style,script';
  const keep = (t) => t && /[A-Za-z]{2}/.test(t) && !/[\\u4e00-\\u9fff]/.test(t) && !/^(Ctrl|Alt|Shift)\\b/.test(t);
  const out = new Set();
  const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  let n;
  while ((n = w.nextNode())) {
    const p = n.parentElement;
    if (!p || p.closest(SKIP)) continue;
    const t = n.nodeValue.trim();
    if (keep(t)) out.add(t);
  }
  document.querySelectorAll('[placeholder],[title],[aria-label]').forEach((e) => {
    for (const a of ['placeholder', 'title', 'aria-label']) {
      const t = e.getAttribute(a);
      if (keep(t)) out.add(t);
    }
  });
  return [...out];
})()`;

(async () => {
  const port = fs.readFileSync(PORT_FILE, 'utf8').split('\n')[0].trim();
  const list = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json();
  const pages = list.filter((t) => t.type === 'page' && t.url.startsWith('https://127.0.0.1'));
  const found = new Set(fs.existsSync(OUT) ? fs.readFileSync(OUT, 'utf8').split('\n').filter(Boolean) : []);
  for (const t of pages) {
    const ws = new WebSocket(t.webSocketDebuggerUrl);
    await new Promise((r) => (ws.onopen = r));
    const res = await new Promise((r) => {
      ws.onmessage = (e) => r(JSON.parse(e.data));
      ws.send(JSON.stringify({ id: 1, method: 'Runtime.evaluate', params: { expression: COLLECT, returnByValue: true } }));
    });
    ws.close();
    res.result.result.value.forEach((s) => found.add(s));
  }
  fs.writeFileSync(OUT, [...found].sort().join('\n') + '\n');
  console.log(`${found.size} 条未翻译文案 → ${OUT}`);
})();
