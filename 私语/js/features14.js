/* ============ 私语 · 第四十四批 聊天玩法 App + 文件导入 ============ */
const Features14 = (() => {

  const esc = (s) => UI.escapeHtml(String(s ?? ''));
  const pick = (a) => a[Math.floor(Math.random() * a.length)];
  const fmtT = (t) => { const m = new Date(t); return `${m.getMonth() + 1}-${m.getDate()} ${String(m.getHours()).padStart(2, '0')}:${String(m.getMinutes()).padStart(2, '0')}`; };

  function ed() {
    const d = Core.State.data;
    d.doubts = d.doubts || [];
    return d;
  }

  /* ==================== 承载：手机内全屏页优先，modal 兜底 ==================== */
  function mount(view) {
    if (typeof Features8 !== 'undefined' && Features8.pushPhoneView && Features8.pushPhoneView(view)) return view.api;
    const { overlay, close } = UI.modal({
      title: view.title,
      body: '<div class="f10-appbody"></div>',
      footer: '<button class="btn-ghost" data-close>关闭</button>',
      size: 'modal-lg'
    });
    const body = overlay.querySelector('.f10-appbody');
    const api = {
      rerender: () => view.render(body, api),
      back: () => { try { if (typeof view.onClose === 'function') view.onClose(); } catch (e) { } close(); },
      setTitle: () => { }, setActions: () => { }
    };
    overlay.querySelector('[data-close]').addEventListener('click', api.back);
    view.render(body, api);
    return api;
  }

  /* ==================== 通用文件读取（供各功能导入复用） ==================== */
  function pickTextFile(accept, cb) {
    const inp = document.createElement('input');
    inp.type = 'file';
    inp.accept = accept || '.json,.txt,.csv';
    inp.onchange = () => {
      const f = inp.files && inp.files[0];
      if (!f) return;
      const r = new FileReader();
      r.onload = () => {
        try { cb(String(r.result || ''), f.name); }
        catch (e) { Core.Toast.show('导入失败：' + (e && e.message ? e.message : '格式不正确'), 'error'); }
      };
      r.readAsText(f);
    };
    inp.click();
  }

  // 文本 → 数组：以 [ / { 开头按 JSON 解析（数组或单对象），否则按行拆分
  function textToRows(text) {
    const t = String(text || '').trim();
    if (!t) return [];
    if (t.startsWith('[') || t.startsWith('{')) {
      const j = JSON.parse(t);
      return Array.isArray(j) ? j : [j];
    }
    return t.split(/\r?\n/).map(x => x.trim()).filter(Boolean);
  }

  /* ==================== 英语词库导入 ==================== */
  function importEnglish(done) {
    pickTextFile('.json,.txt,.csv', (text) => {
      const d = ed();
      if (!d.english) d.english = { custom: [], mastered: [], quizBest: 0 };
      const rows = textToRows(text);
      let added = 0;
      rows.forEach(r => {
        let word = '', mean = '', lang = 'en';
        if (typeof r === 'string') {
          const parts = r.split(/\t|,|，|\||：|:/).map(x => x.trim()).filter(Boolean);
          word = parts[0] || ''; mean = parts.slice(1).join(' ');
        } else if (r && typeof r === 'object') {
          word = String(r.word || r.en || r.term || r.name || '').trim();
          mean = String(r.mean || r.cn || r.zh || r.definition || r.trans || '').trim();
          lang = String(r.lang || 'en');
        }
        if (!word) return;
        if (!mean) mean = word;
        if (d.english.custom.some(x => String(x.word).toLowerCase() === word.toLowerCase())) return;
        d.english.custom.push({ id: Core.uid(), lang, word, mean });
        added++;
      });
      Core.State.save();
      Core.Toast.show(added ? `已导入 ${added} 个词条 📖` : '没有识别到有效词条（格式：word,释义）', added ? 'success' : 'error');
      if (typeof done === 'function') done();
    });
  }

  /* ==================== 世界书角色导入 ==================== */
  function importWorldBook(done) {
    pickTextFile('.json,.txt', (text) => {
      const d = ed();
      if (!d.worldBook) d.worldBook = { characters: [], activeCharId: null };
      let rows = textToRows(text);
      // 兼容 SillyTavern 世界书：{ entries: { "0": { key:[], content, comment } } }
      if (rows.length === 1 && rows[0] && typeof rows[0] === 'object' && rows[0].entries && typeof rows[0].entries === 'object') {
        rows = Object.values(rows[0].entries);
      }
      let added = 0;
      rows.forEach(r => {
        if (!r || typeof r !== 'object') return;
        const keyStr = Array.isArray(r.key) ? r.key.join('、') : String(r.key || '');
        const name = String(r.name || r.comment || (Array.isArray(r.key) ? r.key[0] : r.key) || '').trim() || '未命名角色';
        const content = String(r.content || r.desc || r.description || '');
        const ch = {
          id: Core.uid(),
          name,
          gender: String(r.gender || ''),
          personality: String(r.personality || ''),
          world: String(r.world || ''),
          worldview: String(r.worldview || content || ''),
          lifeStory: String(r.lifeStory || r.lifestory || ''),
          experiences: String(r.experiences || r.experience || (content ? content : '')),
          relationships: String(r.relationships || keyStr || ''),
          enabled: r.enabled !== false
        };
        if (!ch.personality && content) ch.personality = content.slice(0, 120);
        if (d.worldBook.characters.some(x => x.name === ch.name)) return;
        d.worldBook.characters.push(ch);
        added++;
      });
      Core.State.save();
      Core.Toast.show(added ? `已导入 ${added} 个角色 📖` : '没有识别到有效角色', added ? 'success' : 'error');
      if (typeof done === 'function') done();
    });
  }

  /* ==================== OC 角色卡导入 ==================== */
  function importOC(done) {
    pickTextFile('.json,.txt', (text) => {
      const d = ed();
      d.ocs = d.ocs || [];
      const rows = textToRows(text);
      let added = 0;
      rows.forEach(r => {
        if (typeof r === 'string') {
          const name = r.trim();
          if (!name) return;
          d.ocs.push({ id: Core.uid(), name, avatar: UI.AVATARS[0], age: '', gender: '', personality: '', bg: '', likes: '', relation: '', notes: '' });
          added++;
          return;
        }
        if (!r || typeof r !== 'object') return;
        const name = String(r.name || r.title || '').trim();
        if (!name) return;
        d.ocs.push({
          id: Core.uid(),
          name,
          avatar: String(r.avatar || UI.AVATARS[0]),
          age: String(r.age || ''),
          gender: String(r.gender || ''),
          personality: String(r.personality || ''),
          bg: String(r.bg || r.desc || r.description || r.background || ''),
          likes: String(r.likes || ''),
          relation: String(r.relation || r.relationship || ''),
          notes: String(r.notes || '')
        });
        added++;
      });
      Core.State.save();
      Core.Toast.show(added ? `已导入 ${added} 张角色卡 🎭` : '没有识别到有效角色卡', added ? 'success' : 'error');
      if (typeof done === 'function') done();
    });
  }

  /* ==================== 聊天玩法 App ==================== */
  const TILES = [
    { k: 'watch', icon: 'fa-film', name: '一起观影', desc: '看同一部片子，TA 陪你聊剧情', color: 'linear-gradient(135deg,#ff6482,#bf5af2)' },
    { k: 'listen', icon: 'fa-music', name: '一起听歌', desc: '共享歌单，同步听歌聊感受', color: 'linear-gradient(135deg,#34c759,#64d2ff)' },
    { k: 'read', icon: 'fa-book-open', name: '一起读书', desc: '共读一篇文/一本书，交换想法', color: 'linear-gradient(135deg,#ff9f0a,#ffd60a)' },
    { k: 'game', icon: 'fa-gamepad', name: '小游戏', desc: '井字棋 / 贪吃蛇 / 你画我猜', color: 'linear-gradient(135deg,#5e5ce6,#0a84ff)' },
    { k: 'ask', icon: 'fa-question-circle', name: '提问投票', desc: '直接向 TA 提问或发起投票', color: 'linear-gradient(135deg,#30d158,#128c46)' },
    { k: 'doubt', icon: 'fa-circle-question', name: '疑惑解答', desc: '替你分析 TA 的心思与回应', color: 'linear-gradient(135deg,#ac8e68,#7d5a3c)' }
  ];

  function launchTile(k) {
    if (k === 'game') {
      if (typeof Features6 !== 'undefined' && Features6.openGames) return Features6.openGames();
      Core.Toast.show('小游戏加载中…', 'error'); return;
    }
    if (k === 'doubt') return openDoubt();
    if (k === 'ask' && !Core.State.currentChatId) { Core.Toast.show('先打开一个会话再提问', 'error'); return; }
    const btn = document.getElementById('btn-' + k);
    if (btn) btn.click();
    else Core.Toast.show('功能入口未找到', 'error');
  }

  function openChatFun() {
    const view = {
      title: '聊天玩法',
      icon: 'fa-dice',
      render: (body) => {
        const d = ed();
        body.innerHTML = `
          <p style="font-size:12px;color:var(--c-text-faint);margin:0 0 12px">和 TA 一起做的事，都在这里。点开即用，结果可以直接发到聊天。</p>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px">
            ${TILES.map(t => `
              <button type="button" class="f14-tile" data-tile="${t.k}">
                <span class="f14-tile-ic" style="background:${t.color}"><i class="fas ${t.icon}"></i></span>
                <b>${t.name}</b>
                <em>${t.desc}</em>
              </button>`).join('')}
          </div>
          <div class="f2-divider" style="margin:16px 0 10px"></div>
          <div style="font-size:12px;color:var(--c-text-faint)">最近解答的疑惑（${d.doubts.length}）</div>
          <div id="f14-doubt-list" style="margin-top:8px"></div>`;
        const list = body.querySelector('#f14-doubt-list');
        list.innerHTML = d.doubts.length
          ? d.doubts.slice(0, 3).map(x => `<div class="f2-item"><div class="f2-item-main"><div class="f2-item-text">${esc(x.q)}</div><div class="f2-item-sub">${esc(String(x.a).slice(0, 40))}… · ${fmtT(x.t)}</div></div></div>`).join('')
          : '<div style="font-size:12px;color:var(--c-text-faint)">还没有记录</div>';
        body.querySelectorAll('[data-tile]').forEach(b => b.addEventListener('click', () => launchTile(b.dataset.tile)));
      }
    };
    return mount(view);
  }

  /* ==================== 疑惑解答 ==================== */
  const DOUBT_TOPICS = ['TA 为什么不回我', '我们算是什么关系', '要不要先开口', 'TA 是不是在敷衍', '怎么让 TA 多说点', '该不该继续等'];
  const DOUBT_RULES = [
    { re: /不回|没回|已读|不理|冷/, ans: [
      '他可能只是被事情绊住了手。真正在意的人不会因为一条消息晚回就变心，先去做点自己的事，等他自己冒出来。',
      '不回不等于不在乎，有时候是不知道该怎么接。你可以隔几个小时抛一个轻松的话题，别把情绪压在问号里。',
      '如果连续几次都这样，就直接问一句「最近是不是很累」。把猜测换成关心，比反复看已读更有效。'
    ] },
    { re: /关系|算什么|喜欢|爱|暧昧/, ans: [
      '你们之间那些不用说出口的默契，本身就是答案的一部分。别急着定义，先看他愿不愿意把时间留给你。',
      '关系不是靠一句话确认的，是靠一次次「他记得」堆起来的。回想最近三件他主动做的事，答案就在里面。',
      '想确认就直接说清楚，但别用质问的语气。你可以说「我有点在意我们现在的位置」，然后停在那里等他说。'
    ] },
    { re: /先开口|主动|联系|找 TA|找他|找她/, ans: [
      '先开口不丢人，丢人的是在心里演了一百遍，现实里一句都没说。挑个轻松的理由，比如分享一件小事。',
      '如果怕尴尬，就用「刚看到一个东西想到你」开场。这句话既表达了在意，又不会给对方压力。',
      '你可以主动，但别每次都你主动。这次你先，下次留一点空间，看他会走多远。'
    ] },
    { re: /敷衍|冷淡|不耐烦|变了/, ans: [
      '先分辨是「忙」还是「远」。忙的人事后会补一句解释，远的人连解释都省了。',
      '冷淡有时候是他自己的情绪，不一定关于你。给一次机会，也给自己一个观察期：一周，看他的行动。',
      '别用更冷淡去回敬冷淡，那只会让两个人一起硬着。你可以软一点问：「你最近好像有心事？」'
    ] },
    { re: /多说|话少|闷|不聊|话题/, ans: [
      '他不爱说话，不代表不想说。问开放式的问题，比如「今天有什么让你开心的小事」，比「在吗」有用得多。',
      '把话题换成他擅长的领域，你会发现他其实话很多，只是需要一把钥匙。',
      '有时候少说一点反而更好。安静地待在一起，也是一种相处，不必每分钟都填满。'
    ] },
    { re: /等|坚持|放弃|继续/, ans: [
      '值得等的人，会让你在等的过程中仍然安心。如果等待让你越来越焦虑，那就不是等，是耗。',
      '给自己一个期限，比如一个月。到那天再回来看，你是更靠近了，还是更累了，答案会自己浮上来。',
      '等待不必是原地不动。你可以继续过好自己的生活，让他回来时看到一个更好的你。'
    ] }
  ];
  function doubtAnswer(q) {
    const rule = DOUBT_RULES.find(r => r.re.test(q));
    if (rule) return pick(rule.ans);
    return pick([
      '先说清楚你真正在意的是什么：「他没做这件事」还是「他没在意我」？通常后者才是关键。',
      '把猜测写下来，再写三个能证实或推翻它的证据。你会发现大部分焦虑站不住脚。',
      '不确定的时候，问题往往不在对方，而在你还没允许自己放松。先去睡一觉，明天再想。'
    ]);
  }

  function openDoubt() {
    const view = {
      title: '疑惑解答',
      icon: 'fa-circle-question',
      render: (body, api) => {
        const d = ed();
        body.innerHTML = `
          <p style="font-size:12px;color:var(--c-text-faint);margin:0 0 10px">写下你在关系里的困惑，会得到一个站在 TA 视角的回应。</p>
          <div style="display:flex;flex-wrap:wrap;gap:6px;margin-bottom:10px">
            ${DOUBT_TOPICS.map(t => `<button type="button" class="f2-chip selectable" data-dtopic="${esc(t)}">${esc(t)}</button>`).join('')}
          </div>
          <textarea class="f2-textarea" id="f14-q" rows="3" placeholder="例如：他今天很久才回我，是不是不想聊了？"></textarea>
          <button class="btn-primary" id="f14-solve" style="width:100%;margin-top:10px"><i class="fas fa-lightbulb"></i> 求解</button>
          <div id="f14-ans" style="margin-top:12px"></div>`;
        const qEl = body.querySelector('#f14-q');
        body.querySelectorAll('[data-dtopic]').forEach(b => b.addEventListener('click', () => { qEl.value = b.dataset.dtopic; }));
        body.querySelector('#f14-solve').addEventListener('click', () => {
          const q = qEl.value.trim();
          if (!q) { Core.Toast.show('先写一句你的困惑', 'error'); return; }
          const a = doubtAnswer(q);
          d.doubts.unshift({ id: Core.uid(), q, a, t: Core.now() });
          d.doubts = d.doubts.slice(0, 50);
          Core.State.save();
          const box = body.querySelector('#f14-ans');
          box.innerHTML = `
            <div class="f14-ans"><div class="f14-ans-q">${esc(q)}</div><div class="f14-ans-a">${esc(a)}</div></div>
            <div style="display:flex;gap:8px;margin-top:10px">
              <button class="btn-ghost" id="f14-again" style="flex:1"><i class="fas fa-rotate"></i> 换个说法</button>
              <button class="btn-ghost" id="f14-send" style="flex:1" ${Core.State.currentChatId ? '' : 'disabled'}><i class="fas fa-paper-plane"></i> 发到聊天</button>
            </div>`;
          box.querySelector('#f14-again').addEventListener('click', () => {
            const a2 = doubtAnswer(q);
            box.querySelector('.f14-ans-a').textContent = a2;
          });
          const send = box.querySelector('#f14-send');
          if (send) send.addEventListener('click', () => {
            Messaging.sendMessage({ type: 'text', text: `我有点困惑：${q}\n\n我想到的是——${a}` });
            Core.Toast.show('已发到聊天', 'success');
          });
        });
      }
    };
    return mount(view);
  }

  /* ==================== 初始化 ==================== */
  function init() {
    const hb = document.getElementById('btn-chatfun');
    if (hb && !hb.dataset.bound) {
      hb.dataset.bound = '1';
      hb.addEventListener('click', () => openChatFun());
    }
  }

  return { init, openChatFun, openDoubt, importEnglish, importWorldBook, importOC, pickTextFile, textToRows };
})();
