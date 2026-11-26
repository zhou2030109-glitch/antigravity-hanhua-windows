(() => {
  if (window.__agZh) return;
  window.__agZh = true;
  const DICT = __DICT__;
  const SKIP = 'textarea,input,[contenteditable],pre,code,.xterm,.monaco-editor,.markdown,[class*="markdown"],style,script,noscript';
  const ATTRS = ['placeholder', 'title', 'aria-label'];
  const tr = (s) => DICT[s];
  const RULES = [
    [/^Hey (.+), what should we build today\?$/, (m) => `嗨 ${m[1]}，今天想构建点什么？`],
    [/^Welcome back, (.+)\. Where should we pick up\?$/, (m) => `欢迎回来，${m[1]}。我们从哪里继续？`],
    [/^Good to see you, (.+)\. (.+)$/, (m) => `很高兴见到你，${m[1]}。${tr(m[2]) || m[2]}`],
    [/^(.+), current: (.+)$/, (m) => tr(m[1]) && `${tr(m[1])}，当前：${tr(m[2]) || m[2]}`],
    [/^Add shortcut for (.+)$/, (m) => `为“${tr(m[1]) || m[1]}”添加快捷键`],
    [/^Remove shortcut (.+) for (.+)$/, (m) => `移除“${tr(m[2]) || m[2]}”的快捷键 ${m[1]}`],
    [/^Shortcut (.+) for (.+)$/, (m) => `“${tr(m[2]) || m[2]}”的快捷键 ${m[1]}`],
    [/^(Mcp Tools|Skills|Rules|Hooks): ([\d,]+) tokens$/, (m) => `${tr(m[1])}：${m[2]} tokens`],
    [/^Show (\d+) breakdowns?$/, (m) => `显示 ${m[1]} 项明细`],
    [/^Send feedback as (.+)$/, (m) => `以 ${m[1]} 身份发送反馈`],
    [/^Your plan: (.+)$/, (m) => `你的套餐：${m[1]}`],
    [/^You have used (some|all) of your (.+?) limit, it will fully refresh in (.+)\.$/, (m) => {
      const u = (s) => s.replace(/(\d+) days?/g, '$1 天').replace(/(\d+) hours?/g, '$1 小时').replace(/(\d+) minutes?/g, '$1 分钟').replace(/, /g, ' ');
      const k = { weekly: '每周', daily: '每日', '5-hour': '5 小时' }[m[2]] || m[2];
      return `${m[1] === 'all' ? '你已用完全部' : '你已使用部分'}${k}额度，将在 ${u(m[3])} 后完全恢复。`;
    }],
    [/^Agent permissions preset: (.+)$/, (m) => `智能体权限预设：${tr(m[1]) || m[1]}`],
    [/^Thought for (.+)$/, (m) => `思考了 ${m[1]}`],
    [/^Worked for (.+)$/, (m) => `工作了 ${m[1]}`],
    [/^(\d+) files? changed$/, (m) => `${m[1]} 个文件已更改`],
    [/^(\d+) comments?$/, (m) => `${m[1]} 条评论`],
    [/^Couldn't connect to (.+)$/, (m) => `无法连接到 ${m[1]}`],
    [/^Connected to (.+)$/, (m) => `已连接到 ${m[1]}`],
    [/^Configure (.+)$/, (m) => `配置 ${m[1]}`],
    [/^Back to (.+)$/, (m) => `返回 ${m[1]}`],
    [/^Allow (.+)\?$/, (m) => `允许 ${m[1]}？`],
    [/^Agent finished: (.+)$/, (m) => `智能体已完成：${m[1]}`],
    [/^Available AI credits: (.+)$/, (m) => `可用 AI 额度：${m[1]}`],
  ];
  const translate = (raw) => {
    const t = raw.trim();
    if (!t || !/[A-Za-z]/.test(t)) return null;
    let v = tr(t);
    if (!v) {
      for (const [re, fn] of RULES) {
        const m = t.match(re);
        if (m && (v = fn(m))) break;
      }
    }
    return v ? raw.replace(t, v) : null;
  };
  const skip = (el) => !el || el.closest(SKIP);
  const doText = (n) => {
    if (skip(n.parentElement)) return;
    const v = translate(n.nodeValue);
    if (v && v !== n.nodeValue) n.nodeValue = v;
  };
  const doAttrs = (el) => {
    if (el.closest('.xterm,.monaco-editor')) return;
    for (const a of ATTRS) {
      const s = el.getAttribute(a);
      if (!s) continue;
      const v = translate(s);
      if (v && v !== s) el.setAttribute(a, v);
    }
  };
  const walk = (root) => {
    if (root.nodeType === 3) return doText(root);
    if (root.nodeType !== 1) return;
    if (root.matches(SKIP)) return doAttrs(root);
    doAttrs(root);
    root.querySelectorAll('[placeholder],[title],[aria-label]').forEach(doAttrs);
    const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    let n;
    while ((n = w.nextNode())) doText(n);
  };
  const start = () => {
    walk(document.body);
    new MutationObserver((ms) => {
      for (const m of ms) {
        if (m.type === 'childList') m.addedNodes.forEach(walk);
        else if (m.type === 'characterData') doText(m.target);
        else if (m.type === 'attributes') doAttrs(m.target);
      }
    }).observe(document.body, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ATTRS });
  };
  if (document.body) start();
  else document.addEventListener('DOMContentLoaded', start);
})();
