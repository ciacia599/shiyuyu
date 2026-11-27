/* ============ 私语 · 第四十二批 P2 扩展 (亲密/回忆/MCP工具/对话模式) ============ */
const Features13 = (() => {

  const esc = (s) => UI.escapeHtml(String(s ?? ''));
  const pick = (a) => a[Math.floor(Math.random() * a.length)];
  const fmtT = (t) => { const m = new Date(t); return `${m.getMonth() + 1}-${m.getDate()} ${String(m.getHours()).padStart(2, '0')}:${String(m.getMinutes()).padStart(2, '0')}`; };
  const dayKey = () => { const n = new Date(); return `${n.getFullYear()}-${n.getMonth() + 1}-${n.getDate()}`; };
  const hashStr = (s) => { let h = 0; for (let i = 0; i < String(s).length; i++) h = (h * 31 + String(s).charCodeAt(i)) >>> 0; return h; };
  const IMG = (p, size) => `https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=${encodeURIComponent(p)}&image_size=${size || 'square'}`;

  /* ==================== 数据 ==================== */
  function ed() {
    const d = Core.State.data;
    if (!d.intimate) d.intimate = { acts: {}, home: { placed: [] }, heartBest: 0, qa: {} };
    if (!d.memories) d.memories = { capsules: [], album: [], manual: [] };
    if (!d.mcpTools) d.mcpTools = { enabled: { weather: true, calc: true, translate: true, search: true, fortune: true } };
    if (!d.mcpTools.enabled) d.mcpTools.enabled = { weather: true, calc: true, translate: true, search: true, fortune: true };
    return d;
  }

  /* ==================== 承载（与 features12 相同 mount 模式） ==================== */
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

  /* ==================== T20 对话模式（线上/线下 + 酒馆皮肤） ==================== */
  const NARR_TA = ['他抬起头', '他放下手机', '他轻笑一声', '他顿了顿', '他看过来', '他揉了揉你的头发', '他凑近了些', '他挑了挑眉'];
  function narratize(text) { return `*${pick(NARR_TA)}，轻声开口。「${text}」*`; }

  function openChatMode() {
    const sid = Core.State.currentChatId;
    if (!sid || !Core.State.data.sessions[sid]) { Core.Toast.show('先打开一个会话再切换模式', 'error'); return; }
    const s = Core.State.data.sessions[sid];
    s.mode = s.mode || 'online';
    const { overlay, close } = UI.modal({
      title: '🎭 对话模式',
      body: `
        <div class="f2-chip-row" id="cm-mode">
          <button type="button" class="f2-chip selectable ${s.mode === 'online' ? 'selected' : ''}" data-mode="online">💬 线上 · 只说话</button>
          <button type="button" class="f2-chip selectable ${s.mode === 'offline' ? 'selected' : ''}" data-mode="offline">📖 线下 · 小说叙述</button>
        </div>
        <p style="font-size:12px;color:var(--c-text-faint);margin:8px 0 14px">线下模式下聊天会变成小说式叙述：TA 的回复带动作描写，气泡变成旁白段落样式，随时可以切回来。</p>
        <label style="display:flex;align-items:center;gap:10px;padding:10px 12px;border:1px dashed var(--c-border);border-radius:12px;font-size:13px;cursor:pointer">
          <input type="checkbox" id="cm-tavern" ${s.tavern ? 'checked' : ''} style="width:16px;height:16px">
          <span>🍺 <b>酒馆模式皮肤</b>（顶部角色卡横幅 + 旁白样式，常与线下叙述一起用）</span>
        </label>`,
      footer: `<button class="btn-ghost" data-close>取消</button><button class="btn-primary" id="cm-save"><i class="fas fa-check"></i> 应用</button>`
    });
    overlay.querySelector('[data-close]').addEventListener('click', close);
    let mode = s.mode;
    overlay.querySelectorAll('#cm-mode [data-mode]').forEach(b => b.addEventListener('click', () => {
      mode = b.dataset.mode;
      overlay.querySelectorAll('#cm-mode [data-mode]').forEach(x => x.classList.toggle('selected', x === b));
    }));
    overlay.querySelector('#cm-save').addEventListener('click', () => {
      s.mode = mode;
      s.tavern = overlay.querySelector('#cm-tavern').checked;
      Core.State.save();
      const cw = document.getElementById('chat-window');
      if (cw) cw.classList.toggle('tavern-mode', !!s.tavern);
      UI.renderMessages(sid);
      Core.Toast.show(mode === 'offline' ? '已切换到线下叙述模式 📖' : '已切换到线上聊天模式 💬', 'success');
      close();
    });
  }

  /* ==================== T17-1 亲密互动 ==================== */
  const INT_ACTS = [
    { id: 'hug', name: '抱抱', icon: 'fa-people-hugging', r: ['他愣了一下，随即伸手回抱住你，下巴抵在你发顶：「今天辛苦了。」', '他张开手臂把你整个揽进怀里，闷闷地笑：「不许再乱跑了。」', '他抱得很紧，声音从头顶传来：「再抱十秒……好吧，十分钟。」'] },
    { id: 'pat', name: '摸摸头', icon: 'fa-hand', r: ['他偏头躲了一下，又自己凑回来：「……只许摸这一下。」', '头发被揉乱了他也不恼，眼睛弯起来：「手感很好？」', '他任由你摸，耳朵尖悄悄红了。'] },
    { id: 'kiss', name: '亲亲', icon: 'fa-kiss', r: ['他在你脸颊上落下一个很轻的吻，然后若无其事地继续做事，耳朵红了。', '他低头吻上来，很轻很快，像偷来的。', '他捧着你的脸认真亲了一下：「这个存了很久了。」'] },
    { id: 'hand', name: '牵牵手', icon: 'fa-hand-holding-heart', r: ['他的手指顺势扣进你的指缝，握得很稳：「走吧。」', '他手心有点热，攥着你晃了晃：「去哪都行，牵着就行。」', '他低头看着交握的手，小声说：「比想象中合适。」'] },
    { id: 'cheek', name: '捏脸', icon: 'fa-face-smile', r: ['他任你捏，鼓着腮帮子含糊道：「够了够了，脸要变形了。」', '他捉住你的手按在脸上：「随便捏，捏完给我揉揉。」', '他一脸无奈又纵容：「对脸下手，你是第一个。」'] },
    { id: 'lean', name: '靠肩膀', icon: 'fa-user-group', r: ['他肩膀僵了一秒，随即放平让你靠得更稳：「困了就睡会儿。」', '他把头轻轻抵在你发顶，声音低低的：「这样正好。」', '他一动不敢动，连呼吸都放轻了。'] },
    { id: 'hair', name: '揉头发', icon: 'fa-hand-sparkles', r: ['他揉得你头发乱糟糟，看着自己的成果满意地笑：「乖。」', '他手下留情地拨了拨：「再揉你就要炸毛了。」', '他揉了一下，又没忍住揉了第二下。'] },
    { id: 'nose', name: '刮鼻子', icon: 'fa-hand-pointer', r: ['他指尖在你鼻尖一点：「小骗子，又在想什么坏主意。」', '他刮了下你的鼻子，笑意藏不住：「就这点出息。」', '他点到一半改成轻轻捏了捏。'] },
    { id: 'backhug', name: '背后环抱', icon: 'fa-hand-holding', r: ['他从背后环住你，下巴搁在你肩上：「别动，让我抱一会儿。」', '他整个挂在你背上耍赖：「驮我。」', '他收拢手臂，声音贴着你的耳朵响起来：「抓到你了。」'] },
    { id: 'forehead', name: '额头贴贴', icon: 'fa-face-grin-hearts', r: ['他额头抵着你的，鼻尖碰着鼻尖，谁都没先退开。', '他闭着眼贴了一会儿，低声说：「体温刚刚好。」', '他抵着你的额头笑：「再近一点就要撞上了。」'] }
  ];
  function renderActs(stage) {
    const d = ed();
    stage.innerHTML = `
      <div id="f13-actstage" style="display:none;padding:12px 14px;border-radius:14px;background:linear-gradient(135deg,rgba(255,182,193,.16),rgba(255,228,225,.24));border:1px solid var(--c-border);margin-bottom:10px;line-height:1.8;font-size:14px"></div>
      <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:8px">
        ${INT_ACTS.map(a => `<button type="button" class="f13-actbtn" data-act="${a.id}"><i class="fas ${a.icon}"></i><em>${a.name}</em><span>${d.intimate.acts[a.id] || 0} 次</span></button>`).join('')}
      </div>
      <p style="font-size:12px;color:var(--c-text-faint);margin-top:10px">点一个动作，TA 会当场给出反应～ 记录会一直累计。</p>`;
    const box = stage.querySelector('#f13-actstage');
    stage.querySelectorAll('[data-act]').forEach(b => b.addEventListener('click', () => {
      const a = INT_ACTS.find(x => x.id === b.dataset.act);
      if (!a) return;
      d.intimate.acts[a.id] = (d.intimate.acts[a.id] || 0) + 1;
      Core.State.save();
      b.querySelector('span').textContent = d.intimate.acts[a.id] + ' 次';
      box.style.display = 'block';
      box.innerHTML = `<div style="font-size:12px;color:var(--c-text-faint);margin-bottom:4px"><i class="fas ${a.icon}"></i> 你选择了「${a.name}」 · 第 ${d.intimate.acts[a.id]} 次</div>${esc(pick(a.r))}`;
    }));
  }

  /* ==================== T17-2 同居小屋 ==================== */
  const ROOMS = [
    { id: 'living', name: '客厅', base: '🛋️ 📺 🪴', items: ['地毯', '落地灯', '游戏机', '书架', '单人沙发'] },
    { id: 'bed', name: '卧室', base: '🛏️ 🌙 🧸', items: ['香薰灯', '四件套', '遮光帘', '床头柜', '懒人沙发'] },
    { id: 'kitchen', name: '厨房', base: '🍳 🍲 🧂', items: ['咖啡机', '烤箱', '冰箱贴', '餐具架', '小吧台'] },
    { id: 'bath', name: '浴室', base: '🛁 🚿 🪞', items: ['浴缸架', '香氛', '小黄鸭', '防滑垫', '毛巾架'] },
    { id: 'balcony', name: '阳台', base: '🪴 ☀️ 🌿', items: ['藤椅', '小茶几', '花架', '秋千', '串灯'] },
    { id: 'study', name: '书房', base: '💻 📚 🖋️', items: ['台灯', '双人书桌', '黑胶唱机', '懒人毯', '小白板'] }
  ];
  function taRoomNow(h) {
    if (h >= 23 || h < 7) return 'bed';
    if (h < 9) return 'kitchen';
    if (h < 12) return 'study';
    if (h < 14) return 'kitchen';
    if (h < 18) return 'living';
    if (h < 20) return 'kitchen';
    return 'living';
  }
  function renderHome(stage) {
    const d = ed();
    let room = d.intimate.home.room || 'living';
    const render = () => {
      const R = ROOMS.find(r => r.id === room) || ROOMS[0];
      const h = new Date().getHours();
      const taR = taRoomNow(h);
      const taName = (ROOMS.find(r => r.id === taR) || {}).name || '';
      const placed = (d.intimate.home.placed || []).filter(p => p.startsWith(room + ':')).map(p => p.split(':')[1]);
      stage.innerHTML = `
        <div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:10px">
          ${ROOMS.map(r => `<button type="button" class="f2-chip selectable ${r.id === room ? 'selected' : ''}" data-room="${r.id}">${r.name}</button>`).join('')}
        </div>
        <div style="border-radius:16px;border:1px solid var(--c-border);padding:18px 14px;background:linear-gradient(160deg,rgba(255,255,255,.5),rgba(240,235,228,.35));text-align:center">
          <div style="font-size:34px;letter-spacing:8px">${R.base}</div>
          <div style="font-size:15px;font-weight:600;margin:8px 0 4px">${R.name}</div>
          <div style="font-size:13px;color:var(--c-text-soft)">${placed.length ? placed.join(' · ') : '还是空空的，放点东西进来吧'}</div>
          <div style="margin-top:10px;padding:8px 12px;border-radius:10px;background:rgba(255,182,193,.18);font-size:13px;display:inline-block">
            ${taR === room ? '💗 TA 就在这个房间，正和你待在一起' : `🏠 TA 此刻在「${taName}」${h < 23 && h >= 7 ? '' : '，已经睡下了'}`}
          </div>
        </div>
        <label class="f2-label" style="margin-top:12px">布置这个房间（点按放置 / 收起）</label>
        <div class="f2-chip-row">
          ${R.items.map(it => `<button type="button" class="f2-chip selectable ${placed.includes(it) ? 'selected' : ''}" data-item="${esc(it)}">${esc(it)}</button>`).join('')}
        </div>`;
      stage.querySelectorAll('[data-room]').forEach(b => b.addEventListener('click', () => { room = b.dataset.room; d.intimate.home.room = room; Core.State.save(); render(); }));
      stage.querySelectorAll('[data-item]').forEach(b => b.addEventListener('click', () => {
        const tag = room + ':' + b.dataset.item;
        const arr = d.intimate.home.placed = d.intimate.home.placed || [];
        const i = arr.indexOf(tag);
        if (i >= 0) arr.splice(i, 1); else arr.push(tag);
        Core.State.save(); render();
      }));
    };
    render();
  }

  /* ==================== T17-3 心跳共振 ==================== */
  function renderHeart(stage) {
    const d = ed();
    stage.innerHTML = `
      <div style="text-align:center;padding:14px 0 8px">
        <div style="display:flex;align-items:center;justify-content:center;gap:24px">
          <div><div class="f13-heart" style="font-size:46px">💗</div><div style="font-size:12px;color:var(--c-text-faint);margin-top:6px">我</div></div>
          <div style="font-size:15px;color:var(--c-accent-deep);min-width:52px" id="f13-syncpct">0%</div>
          <div><div class="f13-heart" style="font-size:46px">❤️</div><div style="font-size:12px;color:var(--c-text-faint);margin-top:6px">TA</div></div>
        </div>
        <p id="f13-heartmsg" style="font-size:13px;color:var(--c-text-soft);margin:14px 0 4px">按住下面的按钮，让两颗心跳慢慢同步……</p>
        <p style="font-size:12px;color:var(--c-text-faint)">历史最高同步率：<b id="f13-best">${d.intimate.heartBest || 0}%</b></p>
        <button type="button" class="btn-primary" id="f13-hold" style="margin-top:12px;padding:12px 40px;border-radius:999px;user-select:none;-webkit-user-select:none;touch-action:none"><i class="fas fa-hand-holding-heart"></i> 按住共鸣</button>
      </div>`;
    let sync = 0, upTimer = null, downTimer = null, hit100 = false;
    const pct = stage.querySelector('#f13-syncpct'), msg = stage.querySelector('#f13-heartmsg'), best = stage.querySelector('#f13-best');
    const hearts = stage.querySelectorAll('.f13-heart');
    const upd = () => { pct.textContent = Math.round(sync) + '%'; };
    const saveBest = () => {
      if ((d.intimate.heartBest || 0) < Math.round(sync)) {
        d.intimate.heartBest = Math.round(sync); Core.State.save();
        best.textContent = d.intimate.heartBest + '%';
      }
    };
    const start = (e) => {
      e.preventDefault();
      clearInterval(downTimer); clearInterval(upTimer);
      hearts.forEach(h => h.classList.add('sync'));
      upTimer = setInterval(() => {
        sync = Math.min(100, sync + 2); upd();
        if (sync >= 30 && sync < 60) msg.textContent = '节奏在靠近……保持住';
        else if (sync >= 60 && sync < 80) msg.textContent = '两颗心的节奏越来越近了……';
        else if (sync >= 80 && sync < 100) msg.textContent = '快了，就是现在，别松手！';
        if (sync >= 100 && !hit100) {
          hit100 = true;
          msg.textContent = '💗 心跳完全共振了！你们此刻心意相通';
          Core.Toast.show('心跳共振 100%！心意相通 +1', 'success');
        }
        saveBest();
      }, 90);
    };
    const stop = () => {
      clearInterval(upTimer);
      hearts.forEach(h => h.classList.remove('sync'));
      saveBest();
      downTimer = setInterval(() => {
        sync = Math.max(0, sync - 3); upd();
        if (sync <= 0) { clearInterval(downTimer); msg.textContent = '按住下面的按钮，让两颗心跳慢慢同步……'; }
      }, 90);
    };
    const btn = stage.querySelector('#f13-hold');
    btn.addEventListener('mousedown', start);
    btn.addEventListener('touchstart', start, { passive: false });
    ['mouseup', 'mouseleave', 'touchend', 'touchcancel'].forEach(ev => btn.addEventListener(ev, stop));
  }

  /* ==================== T17-4 每日小默契 ==================== */
  const TACIT_QS = [
    { q: '周末最理想的度过方式是？', o: ['宅家看剧', '出门逛街', '短途旅行', '睡到自然醒'] },
    { q: '奶茶你 pick 哪个甜度？', o: ['全糖', '七分糖', '五分糖', '不加点糖'] },
    { q: '下雨天的第一反应是？', o: ['好想睡觉', '听雨发呆', '想去踩水坑', '出行好麻烦'] },
    { q: '最喜欢的颜色是？', o: ['蓝色系', '粉色系', '白色系', '黑色系'] },
    { q: '如果有三天假期，你会？', o: ['回家看家人', '约朋友聚', '一个人待着', '疯狂补觉'] },
    { q: '深夜饿了你会？', o: ['忍住睡觉', '煮泡面', '点外卖', '翻零食柜'] },
    { q: 'TA 生气了你会先做什么？', o: ['先哄再说', '认真讲道理', '买 TA 爱吃的', '给 TA 空间'] }
  ];
  function renderTacit(stage) {
    const d = ed();
    const key = dayKey();
    const cur = TACIT_QS[hashStr('tacit' + key) % TACIT_QS.length];
    const peerIdx = hashStr('tacit-peer' + key) % cur.o.length;
    const done = d.intimate.qa[key];
    if (!done) {
      stage.innerHTML = `
        <div style="padding:14px;border-radius:14px;border:1px solid var(--c-border);background:rgba(255,255,255,.4)">
          <div style="font-size:12px;color:var(--c-text-faint);margin-bottom:6px">今日默契题 · ${key}</div>
          <div style="font-size:16px;font-weight:600;margin-bottom:12px">${esc(cur.q)}</div>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">
            ${cur.o.map((o, i) => `<button type="button" class="btn-ghost" data-tacit="${i}" style="padding:10px">${esc(o)}</button>`).join('')}
          </div>
          <p style="font-size:12px;color:var(--c-text-faint);margin:10px 0 0">选完立刻揭晓 TA 的答案，看看你们是否心有灵犀。</p>
        </div>`;
      stage.querySelectorAll('[data-tacit]').forEach(b => b.addEventListener('click', () => {
        d.intimate.qa[key] = { i: Number(b.dataset.tacit), p: peerIdx, t: Date.now() };
        Core.State.save();
        renderTacit(stage);
      }));
      return;
    }
    let streak = 0;
    const dn = new Date();
    for (let k = 0; k < 366; k++) {
      const kk = `${dn.getFullYear()}-${dn.getMonth() + 1}-${dn.getDate()}`;
      if (d.intimate.qa[kk]) streak++; else break;
      dn.setDate(dn.getDate() - 1);
    }
    const score = done.i === done.p ? 100 : 55 + hashStr('sc' + key) % 30;
    stage.innerHTML = `
      <div style="padding:14px;border-radius:14px;border:1px solid var(--c-border);background:linear-gradient(150deg,rgba(255,182,193,.14),rgba(255,255,255,.4))">
        <div style="font-size:12px;color:var(--c-text-faint)">今日默契题 · 已作答</div>
        <div style="font-size:15px;font-weight:600;margin:4px 0 10px">${esc(cur.q)}</div>
        <div style="display:flex;gap:8px;flex-wrap:wrap">
          <span style="padding:6px 12px;border-radius:999px;background:rgba(143,163,196,.18);font-size:13px">我：${esc(cur.o[done.i])}</span>
          <span style="padding:6px 12px;border-radius:999px;background:rgba(255,182,193,.22);font-size:13px">TA：${esc(cur.o[done.p])}</span>
        </div>
        <div style="text-align:center;margin:14px 0 6px">
          <div style="font-size:34px;font-weight:700;color:${score >= 100 ? 'var(--c-red,#e89b9b)' : 'var(--c-accent-deep)'}">${score}%</div>
          <div style="font-size:13px;color:var(--c-text-soft)">${score >= 100 ? '💕 心有灵犀！答案完全一致' : score >= 75 ? '默契不错，很有共同语言～' : '磨合期嘛，明天继续'}</div>
        </div>
        <div style="text-align:center;font-size:12px;color:var(--c-text-faint)">🔥 默契连击 <b>${streak}</b> 天</div>
      </div>`;
  }

  /* ==================== T17 亲密主入口 ==================== */
  function openIntimate() {
    let tab = 'act';
    mount({
      title: '💗 亲密', icon: 'fa-heart',
      render: (overlay, api) => {
        overlay.innerHTML = `
          <div class="f10-tabbar" style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:10px">
            ${[['act', '亲密互动'], ['home', '同居小屋'], ['heart', '心跳共振'], ['tacit', '每日小默契']].map(([k, n]) => `<button type="button" class="f2-chip selectable ${tab === k ? 'selected' : ''}" data-itab="${k}">${n}</button>`).join('')}
          </div>
          <div id="f13-istage"></div>`;
        overlay.querySelectorAll('[data-itab]').forEach(b => b.addEventListener('click', () => { tab = b.dataset.itab; api.rerender(); }));
        const stage = overlay.querySelector('#f13-istage');
        if (tab === 'act') renderActs(stage);
        else if (tab === 'home') renderHome(stage);
        else if (tab === 'heart') renderHeart(stage);
        else renderTacit(stage);
      }
    });
  }

  /* ==================== T18-1 时间胶囊 ==================== */
  function capDue(c) { try { return new Date(c.date + 'T23:59:59').getTime(); } catch (e) { return c.t + 86400000; } }
  function renderCaps(stage) {
    const d = ed();
    const list = [...(d.memories.capsules || [])].sort((a, b) => capDue(a) - capDue(b));
    stage.innerHTML = `
      <div class="f13-panel">
        <input type="text" id="cap-title" class="f2-input" placeholder="胶囊标题（写给未来的谁）">
        <textarea id="cap-body" class="f2-input" rows="3" placeholder="想对未来说的话……" style="margin-top:6px"></textarea>
        <div style="display:flex;gap:8px;margin-top:6px;align-items:center">
          <input type="date" id="cap-date" class="f2-input" style="flex:1" value="${new Date(Date.now() + 30 * 86400000).toISOString().slice(0, 10)}">
          <button type="button" class="btn-primary" id="cap-add" style="flex-shrink:0"><i class="fas fa-lock"></i> 封存</button>
        </div>
      </div>
      <div style="margin-top:10px;display:flex;flex-direction:column;gap:8px" id="cap-list">
        ${list.length ? list.map(c => {
          const due = capDue(c);
          const days = Math.ceil((due - Date.now()) / 86400000);
          return `<div style="padding:12px 14px;border-radius:14px;border:1px solid var(--c-border);background:rgba(255,255,255,.45)">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:8px">
              <b style="font-size:14px">🔒 ${esc(c.title)}</b>
              <span style="font-size:12px;color:var(--c-text-faint)">开启日 ${esc(c.date)}</span>
            </div>
            ${c.opened
              ? `<div style="margin-top:8px;padding:10px;border-radius:10px;background:rgba(143,163,196,.14);font-size:14px;line-height:1.7">${esc(c.body)}</div><div style="font-size:11px;color:var(--c-text-faint);margin-top:6px">已于 ${fmtT(c.openedAt)} 开启</div>`
              : days <= 0
                ? `<button type="button" class="btn-primary" data-capopen="${c.id}" style="margin-top:8px;padding:7px 18px;font-size:13px"><i class="fas fa-unlock"></i> 到期了，拆开看看</button>`
                : `<div style="margin-top:8px;font-size:12px;color:var(--c-text-faint)">⏳ 还有 <b>${days}</b> 天可以开启 · 距离越近越期待</div>`}
          </div>`;
        }).join('') : '<p style="text-align:center;color:var(--c-text-faint);font-size:13px;padding:14px 0">还没有时间胶囊，写一封给未来吧</p>'}
      </div>`;
    stage.querySelector('#cap-add').addEventListener('click', () => {
      const title = stage.querySelector('#cap-title').value.trim();
      const body = stage.querySelector('#cap-body').value.trim();
      const date = stage.querySelector('#cap-date').value;
      if (!title || !body || !date) { Core.Toast.show('标题、内容和开启日期都要填哦', 'error'); return; }
      d.memories.capsules.unshift({ id: Core.uid(), title, body, date, t: Date.now(), opened: false });
      Core.State.save();
      Core.Toast.show('胶囊已封存 🔒 到期才能拆开', 'success');
      renderCaps(stage);
    });
    stage.querySelectorAll('[data-capopen]').forEach(b => b.addEventListener('click', () => {
      const c = d.memories.capsules.find(x => x.id === b.dataset.capopen);
      if (!c) return;
      c.opened = true; c.openedAt = Date.now();
      Core.State.save();
      Core.Toast.show('胶囊开启了 🎉', 'success');
      renderCaps(stage);
    }));
  }

  /* ==================== T18-2 回忆册 ==================== */
  function buildTimeline() {
    const d = Core.State.data;
    const items = [];
    const all = [];
    Object.values(d.messages || {}).forEach(arr => (arr || []).forEach(m => all.push(m)));
    all.sort((a, b) => a.time - b.time);
    if (all.length) {
      items.push({ t: all[0].time, icon: 'fa-comment-dots', title: '第一次聊天', desc: '「' + String(all[0].text || (all[0].type === 'image' ? '[图片]' : '……')).slice(0, 24) + '」' });
      [100, 500, 1000, 5000].forEach(n => {
        if (all.length >= n && all[n - 1]) items.push({ t: all[n - 1].time, icon: 'fa-fire', title: `聊天突破 ${n} 句`, desc: '话越来越多，越来越熟' });
      });
    }
    (d.travels || []).forEach(t => items.push({ t: t.t || Date.now(), icon: 'fa-plane-departure', title: `旅行 · ${t.dest || '未知目的地'}`, desc: [t.way, t.spots].filter(Boolean).join(' · ') || '一场说走就走的旅行' }));
    (d.anniversaries || []).forEach(a => items.push({
      t: a.date ? new Date(a.date + 'T00:00:00').getTime() : (a.t || Date.now()),
      icon: 'fa-calendar-heart', title: `纪念日 · ${a.title || a.name || ''}`, desc: a.type === 'countup' ? '累计日' : (a.annual ? '每年循环' : '单次')
    }));
    ((d.memories || {}).manual || []).forEach(m => items.push({ t: m.date ? new Date(m.date + 'T00:00:00').getTime() : (m.t || Date.now()), icon: 'fa-star', title: m.title, desc: m.desc || '' }));
    return items.filter(x => x.t > 0).sort((a, b) => a.t - b.t);
  }
  function renderMile(stage) {
    const d = ed();
    const items = buildTimeline();
    stage.innerHTML = `
      <div class="f13-panel">
        <div style="display:flex;gap:8px">
          <input type="text" id="mil-title" class="f2-input" placeholder="里程碑名称，如：第一次一起看海" style="flex:1">
          <input type="date" id="mil-date" class="f2-input" style="flex-shrink:0;width:150px" value="${new Date().toISOString().slice(0, 10)}">
          <button type="button" class="btn-primary" id="mil-add" style="flex-shrink:0"><i class="fas fa-plus"></i></button>
        </div>
      </div>
      <div style="margin-top:12px;position:relative;padding-left:22px">
        <div style="position:absolute;left:7px;top:4px;bottom:4px;width:2px;background:linear-gradient(var(--c-accent),rgba(143,163,196,.1));border-radius:2px"></div>
        ${items.length ? items.map(it => `
          <div style="position:relative;padding:0 0 14px 8px">
            <div style="position:absolute;left:-21px;top:3px;width:14px;height:14px;border-radius:50%;background:var(--c-accent-deep);border:3px solid var(--c-bg-1,#fff);box-shadow:0 0 0 1px var(--c-border)"></div>
            <div style="font-size:11px;color:var(--c-text-faint)"><i class="fas ${it.icon}"></i> ${fmtT(it.t)}</div>
            <div style="font-size:14px;font-weight:600">${esc(it.title)}</div>
            ${it.desc ? `<div style="font-size:12px;color:var(--c-text-soft)">${esc(it.desc)}</div>` : ''}
          </div>`).join('') : '<p style="text-align:center;color:var(--c-text-faint);font-size:13px;padding:14px 0">聊天、旅行、纪念日会自动汇入这里，也可以手动添加</p>'}
      </div>`;
    stage.querySelector('#mil-add').addEventListener('click', () => {
      const title = stage.querySelector('#mil-title').value.trim();
      const date = stage.querySelector('#mil-date').value;
      if (!title || !date) { Core.Toast.show('名称和日期都要填哦', 'error'); return; }
      d.memories.manual.unshift({ id: Core.uid(), title, date, desc: '手动记录' });
      Core.State.save();
      Core.Toast.show('里程碑已添加 ⭐', 'success');
      renderMile(stage);
    });
  }

  /* ==================== T18-3 拍立得相册 ==================== */
  const POLAR_THEMES = ['黄昏的天台，晚风温柔', '海边的日出，浪花打湿了脚', '便利店的深夜灯光', '雨后小巷的水洼倒影', '窗台上打盹的猫', '深夜亮着的路灯', '早餐店冒起的白雾', '夏天冰汽水的气泡'];
  function renderPol(stage) {
    const d = ed();
    stage.innerHTML = `
      <div class="f13-panel">
        <div class="f2-chip-row" id="pol-theme">
          ${POLAR_THEMES.map(t => `<button type="button" class="f2-chip selectable" data-theme-txt="${esc(t)}">${esc(t)}</button>`).join('')}
        </div>
        <div style="display:flex;gap:8px;margin-top:8px">
          <input type="text" id="pol-prompt" class="f2-input" placeholder="自定义画面（或点上面选）" style="flex:1">
          <input type="text" id="pol-text" class="f2-input" placeholder="手写一句话" style="flex:1">
          <button type="button" class="btn-primary" id="pol-add" style="flex-shrink:0"><i class="fas fa-camera"></i> 拍一张</button>
        </div>
      </div>
      <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:12px;margin-top:12px" id="pol-grid">
        ${(d.memories.album || []).map(p => {
      const rot = (hashStr(p.id) % 7) - 3;
      return `<div style="background:#fff;padding:7px 7px 26px;box-shadow:0 4px 14px rgba(0,0,0,.18);transform:rotate(${rot}deg);position:relative;border-radius:2px">
            <img src="${p.img}" alt="" style="width:100%;aspect-ratio:1;object-fit:cover;display:block;background:#e8e8e8" data-polview="${p.id}">
            <div style="position:absolute;left:0;right:0;bottom:4px;text-align:center;font-family:'Noto Sans SC',cursive;font-size:12px;color:#444">${esc(p.text || '')}</div>
            <button type="button" class="f8-tk-del" data-poldel="${p.id}" title="撕掉" style="position:absolute;top:-8px;right:-8px"><i class="fas fa-times"></i></button>
          </div>`;
    }).join('') || ''}
      </div>
      ${(d.memories.album || []).length ? '' : '<p style="text-align:center;color:var(--c-text-faint);font-size:13px;padding:14px 0">相册还是空的，去拍第一张拍立得吧 📷</p>'}`;
    let curPrompt = '';
    stage.querySelectorAll('[data-theme-txt]').forEach(b => b.addEventListener('click', () => {
      stage.querySelectorAll('[data-theme-txt]').forEach(x => x.classList.toggle('selected', x === b));
      curPrompt = b.dataset.themeTxt;
      stage.querySelector('#pol-prompt').value = curPrompt;
    }));
    stage.querySelector('#pol-add').addEventListener('click', () => {
      const prompt = stage.querySelector('#pol-prompt').value.trim() || pick(POLAR_THEMES);
      const text = stage.querySelector('#pol-text').value.trim();
      d.memories.album.unshift({ id: Core.uid(), img: IMG(prompt + ', polaroid photo, warm film tone, soft light'), text: text || prompt, t: Date.now() });
      Core.State.save();
      Core.Toast.show('拍立得已贴上墙 📷', 'success');
      renderPol(stage);
    });
    stage.querySelectorAll('[data-polview]').forEach(im => im.addEventListener('click', () => {
      const p = (d.memories.album || []).find(x => x.id === im.dataset.polview);
      if (!p) return;
      if (typeof Features7 !== 'undefined' && Features7.openImage) Features7.openImage(p.img);
    }));
    stage.querySelectorAll('[data-poldel]').forEach(b => b.addEventListener('click', () => {
      d.memories.album = (d.memories.album || []).filter(x => x.id !== b.dataset.poldel);
      Core.State.save(); renderPol(stage);
    }));
  }

  /* ==================== T18-4 天气穿搭 ==================== */
  const F13_OUTFIT = {
    tops: ['白色T恤', '黑色卫衣', '牛仔外套', '针织开衫', '衬衫', '羽绒服', '西装外套', '吊带'],
    bottoms: ['牛仔裤', '休闲裤', '半身裙', '运动裤', '短裤', '百褶裙'],
    shoes: ['小白鞋', '帆布鞋', '马丁靴', '运动鞋', '凉鞋', '皮鞋']
  };
  function outfitFor(w) {
    const n = String((w && w.name) || '');
    const t = Number((w && w.temp) ?? 20);
    if (/雪/.test(n) || t <= 0) return { o: ['羽绒服', '加绒牛仔裤', '马丁靴'], tip: '天寒地冻，保暖第一，围巾手套安排上' };
    if (/雨|雷/.test(n)) return { o: ['针织开衫', '牛仔裤', '帆布鞋'], tip: '有雨，别忘带伞，鞋子选不怕水的' };
    if (/阴|云|雾/.test(n)) return { o: ['卫衣', '休闲裤', '运动鞋'], tip: '天色偏阴，薄外套备用比较稳' };
    if (/晴/.test(n) && t >= 26) return { o: ['吊带 + 白色T恤叠穿', '短裤', '凉鞋'], tip: '大晴天又热，防晒和遮阳帽很重要' };
    if (t >= 20) return { o: ['衬衫', '半身裙 / 休闲裤', '小白鞋'], tip: '温度刚好，怎么穿都舒服' };
    return { o: ['牛仔外套', '长裤', '帆布鞋'], tip: '微凉天气，外套随手带一件' };
  }
  function renderFit(stage) {
    const d = Core.State.data;
    const w = d.peerWeather;
    const hasW = !!(w && w.name);
    const eff = hasW ? w : { name: pick(['晴', '多云', '小雨']), temp: pick([18, 22, 26]), mock: true };
    const fit = outfitFor(eff);
    stage.innerHTML = `
      <div style="padding:14px;border-radius:14px;border:1px solid var(--c-border);background:linear-gradient(150deg,rgba(143,163,196,.16),rgba(255,255,255,.4))">
        <div style="font-size:13px;color:var(--c-text-faint);margin-bottom:6px"><i class="fas fa-cloud-sun"></i> 今天 ${esc(eff.city || 'TA 那边')} 的天气</div>
        <div style="font-size:20px;font-weight:700">${hasW ? `${w.icon || ''} ${esc(w.name)} ${esc(String(w.temp))}°` : `${eff.name} ${eff.temp}°（暂无实时数据，随机演示）`}</div>
        ${!hasW ? '<button type="button" class="btn-ghost" id="fit-fetch" style="margin-top:8px;padding:6px 14px;font-size:12px"><i class="fas fa-rotate"></i> 尝试获取 TA 的天气</button>' : ''}
      </div>
      <div style="margin-top:12px;padding:14px;border-radius:14px;border:1px dashed var(--c-border)">
        <div style="font-size:13px;font-weight:600;margin-bottom:8px">👗 今日推荐穿搭</div>
        <div style="display:flex;gap:8px;flex-wrap:wrap">
          ${fit.o.map(x => `<span style="padding:7px 14px;border-radius:999px;background:var(--c-bubble-me);font-size:13px">${esc(x)}</span>`).join('')}
        </div>
        <div style="font-size:12px;color:var(--c-text-soft);margin-top:10px">💡 ${esc(fit.tip)}</div>
        <div style="display:flex;gap:8px;margin-top:10px">
          <button type="button" class="btn-ghost" id="fit-reroll" style="flex:1;font-size:13px"><i class="fas fa-shuffle"></i> 换一套风格</button>
        </div>
      </div>`;
    const rr = stage.querySelector('#fit-reroll');
    rr.addEventListener('click', () => {
      fit.o = [pick(F13_OUTFIT.tops), pick(F13_OUTFIT.bottoms), pick(F13_OUTFIT.shoes)];
      rr.closest('div[style*="border:1px dashed"]').querySelectorAll('span').forEach((s, i) => { if (i < fit.o.length) s.textContent = fit.o[i]; });
      Core.Toast.show('换好了一套 ✨', 'success');
    });
    const ff = stage.querySelector('#fit-fetch');
    if (ff) ff.addEventListener('click', () => {
      if (typeof Features4 !== 'undefined' && Features4.refreshPeerWeather) {
        Core.Toast.show('正在获取 TA 的天气…');
        try { Features4.refreshPeerWeather(); } catch (e) { }
        setTimeout(() => renderFit(stage), 1500);
      } else Core.Toast.show('天气服务暂不可用', 'error');
    });
  }

  /* ==================== T18 回忆主入口 ==================== */
  function openMemories() {
    let tab = 'caps';
    mount({
      title: '🖼️ 回忆', icon: 'fa-box-archive',
      render: (overlay, api) => {
        overlay.innerHTML = `
          <div class="f10-tabbar" style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:10px">
            ${[['caps', '时间胶囊'], ['mile', '回忆册'], ['pol', '拍立得相册'], ['fit', '天气穿搭']].map(([k, n]) => `<button type="button" class="f2-chip selectable ${tab === k ? 'selected' : ''}" data-mtab="${k}">${n}</button>`).join('')}
          </div>
          <div id="f13-mstage"></div>`;
        overlay.querySelectorAll('[data-mtab]').forEach(b => b.addEventListener('click', () => { tab = b.dataset.mtab; api.rerender(); }));
        const stage = overlay.querySelector('#f13-mstage');
        if (tab === 'caps') renderCaps(stage);
        else if (tab === 'mile') renderMile(stage);
        else if (tab === 'pol') renderPol(stage);
        else renderFit(stage);
      }
    });
  }

  /* ==================== T21 MCP 工具面板 ==================== */
  const MCP_TOOLS = [
    {
      id: 'weather', name: '天气查询', icon: 'fa-cloud-sun', desc: '查询指定城市天气（模拟）', arg: '城市名，如：上海',
      run(a) {
        const W = [['晴 ☀️', '26°', '紫外线较强，注意防晒'], ['多云 ⛅', '21°', '适合出门走走'], ['小雨 🌧️', '17°', '记得带伞'], ['雷阵雨 ⛈️', '19°', '尽量别出门'], ['雪 ❄️', '-3°', '路面湿滑，穿防滑鞋']];
        const r = W[hashStr(a || 'x') % W.length];
        return [`城市：${a || '本地'}`, `天气：${r[0]} ${r[1]}`, `提示：${r[2]}`];
      }
    },
    {
      id: 'calc', name: '计算器', icon: 'fa-calculator', desc: '四则运算表达式求值', arg: '表达式，如：(3+4)*12',
      run(a) {
        const m = String(a || '').replace(/[^0-9+\-*/().%\s]/g, '');
        if (!m.trim()) return ['错误：请输入算式'];
        try {
          const v = Function('"use strict";return (' + m + ')')();
          return [`表达式：${m}`, `结果：${(typeof v === 'number' && isFinite(v)) ? Math.round(v * 1e8) / 1e8 : '无效'}`];
        } catch (e) { return ['错误：表达式无法计算']; }
      }
    },
    {
      id: 'translate', name: '翻译', icon: 'fa-language', desc: '中英互译（内置词库模拟）', arg: '要翻译的词句',
      run(a) {
        const DICT = { '你好': 'hello', '我爱你': 'I love you', '晚安': 'good night', '谢谢': 'thank you', '想你': 'miss you', '宝贝': 'baby', '喜欢': 'like', '再见': 'goodbye', '加油': 'come on', '开心': 'happy' };
        const s = String(a || '').trim();
        if (DICT[s]) return [`原文：${s}`, `译文：${DICT[s]}`];
        const back = Object.entries(DICT).find(([, v]) => v.toLowerCase() === s.toLowerCase());
        if (back) return [`原文：${s}`, `译文：${back[0]}`];
        return [`原文：${s}`, `译文：${s}（词库暂未收录，mock 结果）`];
      }
    },
    {
      id: 'search', name: '搜索', icon: 'fa-magnifying-glass', desc: '联网搜索（模拟结果）', arg: '关键词',
      run(a) {
        const k = String(a || '私语').trim();
        return [`🔍 「${k}」的搜索结果（模拟）`, `1. ${k} 是什么？一篇讲透的入门指南`, `2. 关于 ${k} 的十个冷知识`, `3. ${k} · 最新资讯与讨论`, '（本地模拟结果，仅供演示）'];
      }
    },
    {
      id: 'fortune', name: '今日抽签', icon: 'fa-hat-wizard', desc: '抽一支今日运势签', arg: '（可不填）',
      run() {
        const L = [['大吉 ✨', '宜：表白、早睡', '忌：熬夜'], ['中吉 🌤️', '宜：出门走走', '忌：纠结'], ['小吉 🍀', '宜：吃顿好的', '忌：想太多'], ['吉 🙂', '宜：完成一件小事', '忌：拖延'], ['末吉 🌙', '宜：早点休息', '忌：做重大决定']];
        const r = pick(L);
        return [`签文：${r[0]}`, r[1], r[2]];
      }
    }
  ];
  function openMcpTools() {
    const d = ed();
    let runTool = null;
    mount({
      title: '🔌 MCP 工具', icon: 'fa-plug',
      render: (overlay, api) => {
        const en = d.mcpTools.enabled;
        overlay.innerHTML = `
          <p style="font-size:12px;color:var(--c-text-faint);margin-bottom:10px">本地模拟的 MCP 工具面板：可停用/启用，调用结果可以卡片形式发进当前聊天。</p>
          <div style="display:flex;flex-direction:column;gap:8px" id="f13-mcplist">
            ${MCP_TOOLS.map(t => `
              <div style="display:flex;align-items:center;gap:10px;padding:10px 12px;border-radius:14px;border:1px solid var(--c-border);background:rgba(255,255,255,.4)">
                <div style="width:38px;height:38px;border-radius:12px;background:var(--c-bubble-me);display:flex;align-items:center;justify-content:center;flex-shrink:0"><i class="fas ${t.icon}" style="color:var(--c-accent-deep)"></i></div>
                <div style="flex:1;min-width:0">
                  <div style="font-size:14px;font-weight:600">${t.name}</div>
                  <div style="font-size:12px;color:var(--c-text-faint)">${t.desc}</div>
                </div>
                <button type="button" class="f2-chip selectable ${en[t.id] !== false ? 'selected' : ''}" data-mcp-en="${t.id}" style="flex-shrink:0">${en[t.id] !== false ? '已启用' : '已停用'}</button>
                <button type="button" class="btn-ghost" data-mcp-run="${t.id}" style="flex-shrink:0;padding:6px 12px;font-size:12px">调用</button>
              </div>`).join('')}
          </div>
          <div id="f13-mcprun" style="margin-top:12px"></div>`;
        overlay.querySelectorAll('[data-mcp-en]').forEach(b => b.addEventListener('click', () => {
          const id = b.dataset.mcpEn;
          en[id] = en[id] === false ? true : false;
          Core.State.save();
          api.rerender();
        }));
        overlay.querySelectorAll('[data-mcp-run]').forEach(b => b.addEventListener('click', () => {
          const t = MCP_TOOLS.find(x => x.id === b.dataset.mcpRun);
          if (!t) return;
          if (en[t.id] === false) { Core.Toast.show('该工具已停用，先启用再调用', 'error'); return; }
          runTool = t.id;
          const box = overlay.querySelector('#f13-mcprun');
          box.innerHTML = `
            <div style="padding:12px;border-radius:14px;border:1px dashed var(--c-border)">
              <div style="font-size:13px;font-weight:600;margin-bottom:8px"><i class="fas ${t.icon}"></i> 调用 · ${t.name}</div>
              <div style="display:flex;gap:8px">
                <input type="text" id="f13-mcparg" class="f2-input" placeholder="${esc(t.arg || '无需参数')}" style="flex:1">
                <button type="button" class="btn-primary" id="f13-mcpgo" style="flex-shrink:0"><i class="fas fa-play"></i> 运行</button>
              </div>
              <div id="f13-mcpout" style="margin-top:10px"></div>
            </div>`;
          const doRun = () => {
            const arg = box.querySelector('#f13-mcparg').value.trim();
            const out = box.querySelector('#f13-mcpout');
            const res = t.run(arg);
            out.innerHTML = `
              <div class="msg-card" style="max-width:100%">
                <i class="fas ${t.icon} msg-card-icon"></i>
                <div class="msg-card-title">🔧 MCP · ${t.name}</div>
                ${res.map(l => `<div class="msg-card-line">${esc(l)}</div>`).join('')}
              </div>
              <div style="display:flex;gap:8px;margin-top:8px">
                <button type="button" class="btn-ghost" id="f13-mcpsend" style="flex:1;font-size:13px"><i class="fas fa-paper-plane"></i> 发送到当前聊天</button>
                <button type="button" class="btn-ghost" id="f13-mcprerun" style="flex:1;font-size:13px"><i class="fas fa-rotate"></i> 再运行一次</button>
              </div>`;
            out.querySelector('#f13-mcpsend').addEventListener('click', () => {
              if (!Core.State.currentChatId || !Core.State.data.sessions[Core.State.currentChatId]) { Core.Toast.show('先打开一个会话再发送', 'error'); return; }
              Messaging.sendMessage({
                type: 'card', cardIcon: t.icon, cardTitle: `🔧 MCP · ${t.name}`, lines: res,
                detail: { kind: 'mcp', title: t.name, body: res.join('\n'), t: Date.now() }
              });
              Core.Toast.show('结果卡片已发送 ✅', 'success');
            });
            out.querySelector('#f13-mcprerun').addEventListener('click', doRun);
          };
          box.querySelector('#f13-mcpgo').addEventListener('click', doRun);
          box.querySelector('#f13-mcparg').addEventListener('keydown', (e) => { if (e.key === 'Enter') doRun(); });
        }));
      }
    });
  }

  /* ==================== 初始化 ==================== */
  function init() {
    const mb = document.getElementById('btn-chat-mode');
    if (mb) mb.addEventListener('click', openChatMode);
    // 聊天「+」面板里的 MCP 按钮（app.js 的通用 pmbtn 绑定找不到原按钮时会忽略，这里单独接管）
    document.querySelectorAll('#f8-pm-toolpanel [data-pmbtn="mcp"]').forEach(b => {
      b.addEventListener('click', () => { openMcpTools(); });
    });
  }

  return { init, openIntimate, openMemories, openMcpTools, openChatMode, narratize };
})();
