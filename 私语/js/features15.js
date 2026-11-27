/* ============ 私语 · 第十五批扩展（健康联动 / 换昵称头像提议 / 吃饭提醒 / 提问库 / 留言 / 占卜双向互动） ============ */
const Features15 = (() => {

  const esc = (s) => UI.escapeHtml(String(s ?? ''));
  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];

  function currentPrivate() {
    const sid = Core.State.currentChatId;
    if (!sid) return null;
    const s = Core.State.data.sessions[sid];
    if (!s || s.type !== 'private') return null;
    return { sid, peer: s.members.find(x => x !== Core.State.user.username) || null };
  }
  function anyPrivateSession() {
    const me = Core.State.user.username;
    const cur = currentPrivate();
    if (cur && cur.peer) return cur;
    const sid = Object.keys(Core.State.data.sessions || {}).find(id => {
      const s = Core.State.data.sessions[id];
      return s && s.type === 'private' && s.members.includes(me);
    });
    return sid ? { sid, peer: Core.State.data.sessions[sid].members.find(x => x !== me) } : null;
  }
  function peerName(peer) {
    return (Core.State.data.contacts || []).find(c => c.username === peer)?.nickname
      || Core.Auth.getUser(peer)?.nickname || peer;
  }
  /* TA 发消息进会话（仿 features4 主动消息模式） */
  function taSay(sid, peer, payload) {
    Core.State.addMessage(sid, {
      id: Core.uid(), from: peer, to: Core.State.user.username,
      time: Core.now(), status: 'delivered', ...payload
    });
    if (Core.State.currentChatId === sid) UI.renderMessages(sid);
    UI.renderSessions(document.getElementById('session-search').value);
  }
  /* 更新 TA 的昵称/头像（联系人 + users 表 + 私聊会话） */
  function applyPeerProfile(peer, patch) {
    const d = Core.State.data;
    const c = (d.contacts || []).find(x => x.username === peer);
    if (c) Object.assign(c, patch);
    const users = Core.Auth.allUsers();
    if (users[peer]) { Object.assign(users[peer], patch); Core.store.set(Core.KEYS.USERS, users); }
    Object.values(d.sessions || {}).forEach(s => {
      if (s.type === 'private' && s.members.includes(peer)) {
        if (patch.nickname) s.name = patch.nickname;
        if (patch.avatar) s.avatar = patch.avatar;
      }
    });
    Core.State.save();
    UI.refresh();
  }

  /* ==================== 换昵称（向 TA 提议） ==================== */
  const NICK_PRESETS = ['小月亮', '星星眼', '软糖', '可乐不加冰', '晚风', '小太阳', '糯米团子', '橘子海'];
  function openNickname() {
    const ctx = currentPrivate();
    if (!ctx || !ctx.peer) { Core.Toast.show('请先打开一个私聊会话', 'error'); return; }
    const { sid, peer } = ctx;
    const { overlay, close } = UI.modal({
      title: '✍️ 给 TA 换个昵称',
      body: `
        <label class="f2-label">当前昵称：${esc(peerName(peer))}</label>
        <input type="text" id="nn-text" maxlength="12" placeholder="输入新昵称，例如：小月亮" style="width:100%">
        <label class="f2-label" style="margin-top:10px">灵感参考</label>
        <div class="f2-chip-row">${NICK_PRESETS.map(n => `<button class="f2-chip selectable" data-nn="${esc(n)}">${esc(n)}</button>`).join('')}</div>`,
      footer: `<button class="btn-ghost" data-close>取消</button><button class="btn-primary" id="nn-send"><i class="fas fa-paper-plane"></i> 发送提议</button>`,
      size: 'modal-lg'
    });
    overlay.querySelector('[data-close]').addEventListener('click', close);
    overlay.querySelectorAll('[data-nn]').forEach(b => b.addEventListener('click', () => {
      overlay.querySelector('#nn-text').value = b.dataset.nn;
      overlay.querySelectorAll('[data-nn]').forEach(x => x.classList.toggle('selected', x === b));
    }));
    overlay.querySelector('#nn-send').addEventListener('click', () => {
      const name = overlay.querySelector('#nn-text').value.trim();
      if (!name) { Core.Toast.show('先写个昵称吧', 'error'); return; }
      Messaging.sendMessage({ type: 'card', cardIcon: 'fa-signature', cardTitle: '💌 我想给你换个昵称', lines: [`新昵称：「${name}」`, '等你答复哦～'], detail: { kind: 'proposal', title: '换昵称提议', body: name, t: Core.now() } });
      close();
      setTimeout(() => {
        if (Math.random() < 0.8) {
          applyPeerProfile(peer, { nickname: name });
          taSay(sid, peer, { type: 'text', text: `好呀，以后你就叫我「${name}」吧～` });
        } else {
          taSay(sid, peer, { type: 'text', text: '唔……这个我再想想，先不换啦～' });
        }
      }, 1500 + Math.random() * 2500);
    });
  }

  /* ==================== 换头像（向 TA 提议） ==================== */
  function openAvatar() {
    const ctx = currentPrivate();
    if (!ctx || !ctx.peer) { Core.Toast.show('请先打开一个私聊会话', 'error'); return; }
    const { sid, peer } = ctx;
    const pool = [...UI.AVATARS].sort(() => Math.random() - 0.5).slice(0, 3);
    let picked = pool[0];
    const { overlay, close } = UI.modal({
      title: '🖼️ 给 TA 换个头像',
      body: `
        <label class="f2-label">挑一张发给 TA（TA 同意后自动换上）</label>
        <div style="display:flex;gap:12px;justify-content:center;padding:8px 0">
          ${pool.map((u, i) => `<img src="${u}" data-av="${i}" class="f15-av-opt ${i === 0 ? 'selected' : ''}" style="width:64px;height:64px;border-radius:50%;cursor:pointer;border:3px solid ${i === 0 ? 'var(--c-primary,#8fa3c4)' : 'transparent'};background:#fff" alt="">`).join('')}
        </div>`,
      footer: `<button class="btn-ghost" data-close>取消</button><button class="btn-primary" id="av-send"><i class="fas fa-paper-plane"></i> 发送提议</button>`,
      size: 'modal-lg'
    });
    overlay.querySelector('[data-close]').addEventListener('click', close);
    overlay.querySelectorAll('[data-av]').forEach(img => img.addEventListener('click', () => {
      picked = pool[Number(img.dataset.av)];
      overlay.querySelectorAll('[data-av]').forEach(x => { x.classList.toggle('selected', x === img); x.style.borderColor = x === img ? 'var(--c-primary,#8fa3c4)' : 'transparent'; });
    }));
    overlay.querySelector('#av-send').addEventListener('click', () => {
      Messaging.sendMessage({ type: 'card', cardIcon: 'fa-image-portrait', cardTitle: '💌 我想给你换个头像', lines: ['我挑了一张冒险家头像给你，看看喜欢吗？', '等你答复哦～'], detail: { kind: 'proposal', title: '换头像提议', body: picked, t: Core.now() } });
      close();
      setTimeout(() => {
        if (Math.random() < 0.8) {
          applyPeerProfile(peer, { avatar: picked });
          taSay(sid, peer, { type: 'text', text: '好看！我换上啦，果然很适合我 ✨' });
        } else {
          taSay(sid, peer, { type: 'text', text: '这张好像不太像我耶，下次再换吧～' });
        }
      }, 1500 + Math.random() * 2500);
    });
  }

  /* ==================== 吃饭提醒 ==================== */
  const MEAL_ACK = [
    '知道啦知道啦，这就去吃饭！🍚',
    '好嘛，听你的，马上放下手机去吃饭～',
    '嘿嘿，被你惦记着吃饭的感觉真好 🥰',
    '收到！你也要记得按时吃饭哦～',
    '这就去！等我吃饱了回来找你～'
  ];
  function openMealRemind() {
    const ctx = currentPrivate();
    if (!ctx || !ctx.peer) { Core.Toast.show('请先打开一个私聊会话', 'error'); return; }
    const { sid, peer } = ctx;
    let meal = '午餐';
    const { overlay, close } = UI.modal({
      title: '🍚 吃饭提醒',
      body: `
        <label class="f2-label">提醒哪一餐</label>
        <div class="f2-chip-row" id="mr-chips">
          ${['早餐', '午餐', '晚餐', '夜宵'].map(m => `<button class="f2-chip selectable ${m === meal ? 'selected' : ''}" data-meal="${m}">${m}</button>`).join('')}
        </div>
        <label class="f2-label">附带一句叮嘱（可留空）</label>
        <textarea id="mr-text" class="f2-textarea" rows="2" maxlength="80" placeholder="例如：别总点外卖，今天吃点热乎的"></textarea>`,
      footer: `<button class="btn-ghost" data-close>取消</button><button class="btn-primary" id="mr-send"><i class="fas fa-bell"></i> 发送提醒</button>`,
      size: 'modal-lg'
    });
    overlay.querySelector('[data-close]').addEventListener('click', close);
    overlay.querySelector('#mr-chips').addEventListener('click', (e) => {
      const t = e.target.closest('[data-meal]');
      if (!t) return;
      meal = t.dataset.meal;
      overlay.querySelectorAll('[data-meal]').forEach(x => x.classList.toggle('selected', x === t));
    });
    overlay.querySelector('#mr-send').addEventListener('click', () => {
      const note = overlay.querySelector('#mr-text').value.trim();
      Messaging.sendMessage({
        type: 'card', cardIcon: 'fa-bowl-food', cardTitle: `🍚 ${meal}提醒`,
        lines: [`到点啦，记得吃${meal}！`, ...(note ? [note] : [])],
        detail: { kind: 'meal', title: `${meal}提醒`, body: note || `记得吃${meal}`, t: Core.now() }
      });
      close();
      setTimeout(() => taSay(sid, peer, { type: 'text', text: pick(MEAL_ACK) }), 1000 + Math.random() * 1500);
    });
  }

  /* ==================== 陪伴模式 ==================== */
  const ACC_LINES = ['我在呢，忙你的吧～', '陪你待一会儿，不打扰你', '累了就跟我说一声哦', '我一直都在', '要不要喝口水休息一下？', '今天也辛苦啦', '悄悄陪你一会儿 🫂', '有事随时叫我，我在这儿', '一起加油呀', '想你啦，继续忙吧～'];
  function stopAccompany() {
    if (window.__f15AccTimer) { clearTimeout(window.__f15AccTimer); window.__f15AccTimer = null; }
  }
  function scheduleAccompany(sid) {
    stopAccompany();
    window.__f15AccTimer = setTimeout(() => {
      const s = Core.State.data.sessions[sid];
      // 已关闭 / 会话被删 / 切走聊天时自动停止
      if (!s || !s.accompany || Core.State.currentChatId !== sid) { stopAccompany(); return; }
      const peer = s.members.find(x => x !== Core.State.user.username);
      if (peer) taSay(sid, peer, { type: 'text', text: pick(ACC_LINES) });
      scheduleAccompany(sid);
    }, 90000 + Math.random() * 90000); // 每 90~180 秒一句
  }
  function openAccompany() {
    const ctx = currentPrivate();
    if (!ctx || !ctx.peer) { Core.Toast.show('请先打开一个私聊会话', 'error'); return; }
    const { sid } = ctx;
    const s = Core.State.data.sessions[sid];
    const { overlay, close } = UI.modal({
      title: '🫂 陪伴模式',
      body: `
        <p style="font-size:13px;color:var(--c-text-soft);line-height:1.8">开启后，TA 会每隔 1.5~3 分钟发来一句轻轻的陪伴话——不打扰你，只是让你知道 TA 一直在。切换聊天或关闭开关即停止。</p>
        <div class="f2-chip-row" id="acc-toggle">
          <button class="f2-chip selectable ${s.accompany ? 'selected' : ''}" data-acc="on">🟢 开启陪伴</button>
          <button class="f2-chip selectable ${!s.accompany ? 'selected' : ''}" data-acc="off">⚪ 关闭</button>
        </div>
        <button class="btn-ghost" id="acc-pomo" style="width:100%;margin-top:12px"><i class="fas fa-stopwatch"></i> 🍅 打开番茄钟陪伴</button>`,
      footer: `<button class="btn-ghost" data-close>关闭</button>`,
      size: 'modal-lg'
    });
    overlay.querySelector('[data-close]').addEventListener('click', close);
    overlay.querySelector('#acc-toggle').addEventListener('click', (e) => {
      const t = e.target.closest('[data-acc]');
      if (!t) return;
      s.accompany = t.dataset.acc === 'on';
      Core.State.save();
      overlay.querySelectorAll('[data-acc]').forEach(x => x.classList.toggle('selected', x === t));
      if (s.accompany) { scheduleAccompany(sid); Core.Toast.show('陪伴模式已开启，TA 会时不时冒泡陪你', 'success'); }
      else { stopAccompany(); Core.Toast.show('陪伴模式已关闭', 'success'); }
    });
    overlay.querySelector('#acc-pomo').addEventListener('click', () => {
      if (typeof Features8 !== 'undefined' && Features8.openPomodoro) { close(); Features8.openPomodoro(); }
      else Core.Toast.show('番茄钟加载中…', 'error');
    });
  }

  /* ==================== 换昵称 / 换头像（请 TA 帮我挑） ==================== */
  function openChgProfile(kind) {
    const isNick = kind === 'nickname';
    const { overlay, close } = UI.modal({
      title: isNick ? '✍️ 换昵称' : '🖼️ 换头像',
      body: `
        ${isNick ? `<label class="f2-label">我现在的昵称：<b>${esc(Core.State.user.nickname || Core.State.user.username)}</b></label>` : `<label class="f2-label">想让 TA 帮你挑一张新头像</label>`}
        <p style="font-size:13px;color:var(--c-text-soft);line-height:1.8;margin:6px 0 12px">TA 会从你的${isNick ? '昵称库' : '头像库'}里挑一个发给你，你同意后才生效。</p>
        <button class="btn-primary" id="cp-ask" style="width:100%;margin-bottom:8px"><i class="fas fa-dice"></i> 请 TA 帮我挑${isNick ? '昵称' : '头像'}</button>
        <button class="btn-ghost" id="cp-manage" style="width:100%"><i class="fas fa-pen"></i> 管理我的${isNick ? '昵称库' : '头像库'}</button>`,
      footer: `<button class="btn-ghost" data-close>关闭</button>`,
      size: 'modal-lg'
    });
    overlay.querySelector('[data-close]').addEventListener('click', close);
    overlay.querySelector('#cp-ask').addEventListener('click', () => {
      const ctx = currentPrivate();
      if (!ctx || !ctx.peer) { Core.Toast.show('请先打开一个私聊会话', 'error'); return; }
      const ok = (typeof Features7 !== 'undefined' && Features7.sendProfileProposal)
        ? Features7.sendProfileProposal(ctx.sid, ctx.peer, kind) : false;
      if (!ok) { Core.Toast.show(`${isNick ? '昵称库' : '头像库'}是空的，先去管理里加几个吧`, 'error'); return; }
      if (Core.State.currentChatId === ctx.sid) UI.renderMessages(ctx.sid);
      UI.renderSessions(document.getElementById('session-search').value);
      Core.Toast.show('已让 TA 帮你挑啦，等 TA 的提议卡～', 'success');
      close();
    });
    overlay.querySelector('#cp-manage').addEventListener('click', () => {
      close();
      if (typeof Features7 !== 'undefined' && Features7.openAvatarHub) Features7.openAvatarHub();
    });
  }

  /* ==================== 提问库（TA 主动问我的问题从这里挑） ==================== */
  function openAskBank() {
    const d = Core.State.data;
    d.peerQuestions = Array.isArray(d.peerQuestions) ? d.peerQuestions : [];
    const { overlay, close } = UI.modal({
      title: '🙋 提问库',
      body: `
        <p style="font-size:12px;color:var(--c-text-faint);margin-bottom:10px">TA 主动向你提问时，会从这个库里挑问题；库空时 TA 会用内置问题。</p>
        <div style="display:flex;gap:8px;margin-bottom:10px">
          <input type="text" id="ab-text" maxlength="60" placeholder="输入一个问题，例如：今天想我了吗？" style="flex:1">
          <button class="btn-primary" id="ab-add"><i class="fas fa-plus"></i> 添加</button>
        </div>
        <div class="f2-list" id="ab-list"></div>`,
      footer: `<button class="btn-ghost" data-close>关闭</button><button class="btn-primary" id="ab-now"><i class="fas fa-hand"></i> 立即让 TA 问我一个</button>`,
      size: 'modal-lg'
    });
    overlay.querySelector('[data-close]').addEventListener('click', close);
    function render() {
      overlay.querySelector('#ab-list').innerHTML = d.peerQuestions.length ? d.peerQuestions.map(q => `
        <div class="f2-item">
          <span class="f2-item-mood">❓</span>
          <div class="f2-item-main"><div class="f2-item-text">${esc(q.text)}</div></div>
          <button class="icon-btn f2-del" data-abdel="${q.id}" title="删除"><i class="fas fa-trash-can"></i></button>
        </div>`).join('') : '<p style="color:var(--c-text-faint);text-align:center;font-size:12px">提问库为空，加几个问题吧～</p>';
      overlay.querySelectorAll('[data-abdel]').forEach(b => b.addEventListener('click', () => {
        d.peerQuestions = d.peerQuestions.filter(x => x.id !== b.dataset.abdel);
        Core.State.save(); render();
      }));
    }
    overlay.querySelector('#ab-add').addEventListener('click', () => {
      const input = overlay.querySelector('#ab-text');
      const text = input.value.trim();
      if (!text) { Core.Toast.show('先写个问题', 'error'); return; }
      if (d.peerQuestions.some(x => x.text === text)) { Core.Toast.show('这个问题已存在', 'error'); return; }
      d.peerQuestions.push({ id: Core.uid(), text });
      Core.State.save(); input.value = ''; render();
    });
    overlay.querySelector('#ab-now').addEventListener('click', () => {
      const pool = d.peerQuestions.map(q => q.text).filter(Boolean);
      if (!pool.length) { Core.Toast.show('提问库为空，先添加几个问题吧', 'error'); return; }
      const ctx = currentPrivate();
      if (!ctx || !ctx.peer) { Core.Toast.show('请先打开一个私聊会话', 'error'); return; }
      taSay(ctx.sid, ctx.peer, { type: 'text', text: pick(pool), ask: 1 });
      Core.Toast.show('TA 向你提了个问题～', 'success');
      close();
    });
    render();
  }

  /* ==================== 提问库 ==================== */
  const QBANK = {
    know: {
      name: '了解TA',
      qs: ['你小时候最难忘的一件事是什么？', '如果可以穿越，你想去哪个年代？', '你最想学会的一项技能是什么？', '你理想中的周末是什么样子的？', '你最喜欢的一首歌是哪首？为什么？', '你最怕的东西是什么？', '你最近有什么小目标吗？', '你觉得我们之间最像的地方是什么？'],
      ans: ['哈哈这个问题我得想想……其实我觉得是「夏天傍晚在院子里乘凉」那种时刻。', '唔，保密～不过可以悄悄告诉你：和你有关。', '我想想哦……应该是那种平平淡淡但有人在身边的日子吧。', '这个问题我回答过好多遍，但今天的答案是：现在这样和你聊天就挺好。', '秘密！等见面的时候我再告诉你～', '其实也没那么复杂，就是想被在乎的人惦记着。', '你猜？猜对了我就告诉你～', '我觉得是都不爱将就吧，所以才遇见了彼此。']
    },
    tacit: {
      name: '默契考验',
      qs: ['我们现在同时说一种水果，你想到了什么？', '我猜你现在想吃火锅，对不对？', '如果明天一起出门，你第一反应是去哪？', '你觉得我现在在干嘛？猜错了要接受惩罚哦', '用一个词形容我，你会用哪个？', '我们第一次聊天的场景你还记得吗？', '你猜我今天心情几分（满分10分）？', '如果给我点一杯奶茶，你会点什么口味？'],
      ans: ['西瓜！……我们想到一块儿了吗？', '哈哈被你看穿了，确实有点想吃🍲', '第一反应当然是去找你呀，笨蛋。', '我猜……你在想我？猜对了没～', '一个词哪够呀，「可爱」先凑合用吧。', '记得记得，那天你说话可紧张了哈哈。', '我猜 8 分！剩下 2 分留给我来补～', '三分糖去冰加珍珠，我是不是很懂你？']
    },
    night: {
      name: '深夜话题',
      qs: ['你有没有一个藏在心里很久的秘密？', '如果生命只剩最后一天，你会怎么过？', '你相信命中注定吗？', '深夜最容易想起的人是谁？', '你有什么一直没说出口的遗憾吗？', '如果可以重来，你想改变什么？', '你害怕孤独吗？', '此刻你最想对我说的一句话是什么？'],
      ans: ['有啊……但现在最想说的是：还好遇见了你。', '最后一天的话，就想安安静静待在你身边。', '以前不信，遇见你之后有点信了。', '嘘……是你呀，别告诉别人。', '遗憾有，但认识你这件事从来不遗憾。', '不想重来，因为怕重来就遇不到你了。', '怕过，但现在不太怕了。', '夜深了，早点睡，梦里见～']
    }
  };
  function openQbank() {
    let cat = 'know';
    const { overlay, close } = UI.modal({
      title: '❓ 提问库',
      body: `
        <div class="f2-chip-row" id="qb-cats">
          ${Object.keys(QBANK).map(k => `<button class="f2-chip selectable ${k === cat ? 'selected' : ''}" data-qcat="${k}">${QBANK[k].name}</button>`).join('')}
        </div>
        <p style="font-size:12px;color:var(--c-text-faint);margin:4px 0 8px">点一个问题发到聊天，TA 会亲自回答你～</p>
        <div class="f2-list" id="qb-list"></div>`,
      footer: `<button class="btn-ghost" data-close>关闭</button>`,
      size: 'modal-lg'
    });
    overlay.querySelector('[data-close]').addEventListener('click', close);
    function renderList() {
      overlay.querySelector('#qb-list').innerHTML = QBANK[cat].qs.map((q, i) => `
        <div class="f2-item">
          <span class="f2-item-mood">💬</span>
          <div class="f2-item-main"><div class="f2-item-text">${esc(q)}</div></div>
          <button class="icon-btn" data-qsend="${i}" title="发到聊天"><i class="fas fa-paper-plane"></i></button>
        </div>`).join('');
      overlay.querySelectorAll('[data-qsend]').forEach(b => b.addEventListener('click', () => {
        const ctx = currentPrivate();
        if (!ctx || !ctx.peer) { Core.Toast.show('请先打开一个私聊会话', 'error'); return; }
        const q = QBANK[cat].qs[Number(b.dataset.qsend)];
        Messaging.sendMessage({ type: 'text', text: q });
        Core.Toast.show('已发送，等 TA 回答～', 'success');
        setTimeout(() => taSay(ctx.sid, ctx.peer, { type: 'text', text: pick(QBANK[cat].ans) }), 1500 + Math.random() * 2500);
      }));
    }
    overlay.querySelector('#qb-cats').addEventListener('click', (e) => {
      const t = e.target.closest('[data-qcat]');
      if (!t) return;
      cat = t.dataset.qcat;
      overlay.querySelectorAll('[data-qcat]').forEach(x => x.classList.toggle('selected', x === t));
      renderList();
    });
    renderList();
  }

  /* ==================== 留言 ==================== */
  const LEAVE_ACK = [
    '收到你的留言啦，我会慢慢看的～',
    '看到你的留言了，心里暖暖的。',
    '留言已查收，想我了就随时来找我呀。',
    '嗯！我把这句话存起来了。'
  ];
  function openLeavemsg() {
    const ctx = currentPrivate();
    if (!ctx || !ctx.peer) { Core.Toast.show('请先打开一个私聊会话', 'error'); return; }
    const { sid, peer } = ctx;
    const d = Core.State.data;
    d.leaveMsgs = Array.isArray(d.leaveMsgs) ? d.leaveMsgs : [];
    const { overlay, close } = UI.modal({
      title: '💌 留言',
      body: `
        <label class="f2-label">给 ${esc(peerName(peer))} 留句话</label>
        <textarea id="lm-text" class="f2-textarea" rows="4" maxlength="300" placeholder="例如：今晚我可能睡得晚，别等我啦～"></textarea>
        <button class="btn-primary" id="lm-send" style="width:100%;margin-top:8px"><i class="fas fa-paper-plane"></i> 投递留言</button>
        <div class="f2-divider"></div>
        <label class="f2-label">📥 留言箱</label>
        <div class="f2-list" id="lm-list"></div>`,
      footer: `<button class="btn-ghost" data-close>关闭</button>`,
      size: 'modal-lg'
    });
    overlay.querySelector('[data-close]').addEventListener('click', close);
    function renderList() {
      const list = d.leaveMsgs
        .filter(m => (m.from === peer && m.to === Core.State.user.username) || (m.from === Core.State.user.username && m.to === peer))
        .sort((a, b) => b.time - a.time);
      overlay.querySelector('#lm-list').innerHTML = list.length ? list.map(m => {
        const mine = m.from === Core.State.user.username;
        return `
        <div class="f2-item">
          <span class="f2-item-mood">${mine ? '✍️' : '💌'}</span>
          <div class="f2-item-main">
            <div class="f2-item-text">${esc(m.text)}</div>
            <div class="f2-item-sub">${mine ? '我留给 TA' : 'TA 留给我'} · ${UI.fmtTime(m.time)}${m.replied ? ' · 已回复' : ''}</div>
          </div>
        </div>`;
      }).join('') : '<p style="color:var(--c-text-faint);text-align:center;font-size:12px">还没有留言，写一条吧～</p>';
    }
    overlay.querySelector('#lm-send').addEventListener('click', () => {
      const text = overlay.querySelector('#lm-text').value.trim();
      if (!text) { Core.Toast.show('写点什么再投递吧', 'error'); return; }
      const rec = { id: Core.uid(), text, from: Core.State.user.username, to: peer, time: Core.now(), replied: false };
      d.leaveMsgs.unshift(rec);
      Core.State.save();
      Messaging.sendMessage({ type: 'card', cardIcon: 'fa-envelope-open-text', cardTitle: '💌 留言卡', lines: [text], detail: { kind: 'leavemsg', title: '留言卡', body: text, t: rec.time } });
      overlay.querySelector('#lm-text').value = '';
      renderList();
      // TA 稍后回复
      setTimeout(() => {
        rec.replied = true;
        Core.State.save();
        taSay(sid, peer, { type: 'text', text: pick(LEAVE_ACK) });
        if (document.contains(overlay)) renderList();
      }, 6000 + Math.random() * 12000);
    });
    renderList();
  }

  /* ==================== 占卜双向互动 ==================== */
  const FORTUNE_GOOD_ACK = [
    '哇，这签文看着就很顺！看来最近好事将近呀 ✨',
    '这个结果是吉兆诶，我替你开心！好好把握～',
    '看来最近运势不错，做什么都会顺顺利利的！',
    '这卦看着就让人安心，放心大胆去做吧～'
  ];
  const FORTUNE_BAD_ACK = [
    '唔……这个结果在提醒我们要谨慎一点，别太冲动哦',
    '没关系啦，占卜只是提个醒，小心驶得万年船～',
    '看到这个结果我有点小担心，最近做什么都多留个心眼',
    '运势这东西会变的，我们一起扛，慢慢来 💪'
  ];
  /* 用户分享占卜结果后，TA 针对结果评论 */
  function discussFortune(sid, text) {
    const s = Core.State.data.sessions[sid];
    if (!s || s.type !== 'private') return;
    const peer = s.members.find(x => x !== Core.State.user.username);
    if (!peer) return;
    const good = /大吉|上上|吉|顺|喜|旺|安/.test(text) && !/凶|逆位|谨慎|注意|险/.test(text);
    setTimeout(() => {
      taSay(sid, peer, { type: 'text', text: pick(good ? FORTUNE_GOOD_ACK : FORTUNE_BAD_ACK) });
    }, 1800 + Math.random() * 2200);
  }

  /* TA 主动占卜并分享卡片（由 features4 的 peerFortune 主动频率触发） */
  const F15_TAROT = ['愚者', '魔术师', '女祭司', '女皇', '皇帝', '教皇', '恋人', '战车', '力量', '隐士', '命运之轮', '正义', '倒吊人', '节制', '星星', '月亮', '太阳', '审判', '世界'];
  const F15_STICKS = [
    ['上上签', '风斜雨急处，落红满径，守得云开见月明'],
    ['上吉', '月到中秋分外明，人到相逢便是缘'],
    ['中吉', '山重水复疑无路，柳暗花明又一村'],
    ['小吉', '一叶落知天下秋，眼前小事藏着大运'],
    ['上吉', '云散月明谁点缀，天容海色本澄清'],
    ['中吉', '春风得意马蹄疾，一日看尽长安花'],
    ['谨慎签', '行船莫急，稳扎稳打方能到岸']
  ];
  const F15_READINGS = {
    up: ['能量正往上走，顺势而为会有好消息', '最近人缘和运气都不错，适合主动一点', '心里惦记的那件事，答案其实是「可以」', '稳住节奏，你想要的正在靠近'],
    down: ['提示最近宜慢不宜快，别急着做决定', '有些事需要换个角度看，退一步海阔天空', '先照顾好自己，其他的慢慢来', '小小的阻滞是暂时的，熬过去就顺了']
  };
  function peerFortune(sid) {
    const s = Core.State.data.sessions[sid];
    if (!s || s.type !== 'private') return false;
    const peer = s.members.find(x => x !== Core.State.user.username);
    if (!peer) return false;
    let fortKind, fortCards, fortReading;
    if (Math.random() < 0.5) {
      fortKind = '塔罗占卜';
      const n = 1 + Math.floor(Math.random() * 3); // 1~3 张牌
      const cards = [...F15_TAROT].sort(() => Math.random() - 0.5).slice(0, n);
      const rev = cards.map(() => Math.random() < 0.3);
      fortCards = cards.map((c, i) => `${c}（${rev[i] ? '逆位' : '正位'}）`);
      fortReading = pick(rev.some(Boolean) ? F15_READINGS.down : F15_READINGS.up);
    } else {
      fortKind = '灵签';
      const [level, poem] = pick(F15_STICKS);
      fortCards = [`${level}｜「${poem}」`];
      fortReading = pick(/谨慎/.test(level) ? F15_READINGS.down : F15_READINGS.up);
    }
    taSay(sid, peer, {
      type: 'fortune', fortKind, fortCards, fortReading, question: '',
      cardIcon: 'fa-wand-magic-sparkles', cardTitle: '🔮 TA 分享了一个占卜'
    });
    return true;
  }

  /* 点「聊聊这个占卜」：TA 围绕卡片里的牌面/签文回复，并可能反问 */
  const FORTUNE_CHAT_TPL = [
    (c, k) => `我觉得「${c}」说得挺准的，最近确实有点这种感觉……`,
    (c) => `看到「${c}」我突然想到我们之前聊过的那件事了`,
    (c, k) => `这个${k}结果我很喜欢，借吉言啦～`,
    (c) => `唔……「${c}」是在提醒我要慢一点吗？`,
    (c) => `你说这个占卜准不准呀？我挺好奇你的想法`,
    (c, k, r) => `解读里那句「${r}」还挺戳我的`
  ];
  const FORTUNE_ASK = ['你最近有什么想占的问题吗？', '要不要我也帮你抽一张？', '你信这些吗？我反正宁可信其有～', '换你来给我占卜一次呗 🔮'];
  function fortuneChat(sid, mid) {
    const m = Core.State.getMessages(sid).find(x => x.id === mid);
    if (!m || m.type !== 'fortune') return;
    const s = Core.State.data.sessions[sid];
    if (!s || s.type !== 'private') return;
    const peer = s.members.find(x => x !== Core.State.user.username);
    if (!peer) return;
    const card = (m.fortCards || [])[0] || '这张牌';
    const reading = (m.fortReading || '').slice(0, 24);
    setTimeout(() => {
      taSay(sid, peer, { type: 'text', text: pick(FORTUNE_CHAT_TPL)(card, m.fortKind || '占卜', reading) });
      if (Math.random() < 0.5) {
        setTimeout(() => taSay(sid, peer, { type: 'text', text: pick(FORTUNE_ASK) }), 1200 + Math.random() * 1200);
      }
    }, 1000 + Math.random() * 1000);
  }

  /* ==================== 初始化 ==================== */
  function init() {
    const bind = (id, fn) => document.getElementById(id)?.addEventListener('click', fn);
    bind('btn-nickname', openNickname);
    bind('btn-avatar', openAvatar);
    bind('btn-mealremind', openMealRemind);
    bind('btn-qbank', openQbank);
    bind('btn-leavemsg', openLeavemsg);
    bind('btn-accompany', openAccompany);
    bind('btn-chgnick', () => openChgProfile('nickname'));
    bind('btn-chgavatar', () => openChgProfile('avatar'));
    bind('btn-askbank', openAskBank);
    // 留言便签（btn-note 原有按钮此前未接线，这里补上）
    bind('btn-note', () => { if (typeof Features8 !== 'undefined' && Features8.openNotes) Features8.openNotes(); });
    // 当前聊天开着陪伴模式时恢复定时器
    const cur = currentPrivate();
    if (cur && Core.State.data.sessions[cur.sid]?.accompany) scheduleAccompany(cur.sid);
  }

  return { init, openNickname, openAvatar, openMealRemind, openQbank, openLeavemsg, openAccompany, openChgProfile, openAskBank, peerFortune, fortuneChat, discussFortune };
})();
