/* ============ 私语 · 第五批扩展 (字卡 / 表情包 / 颜文字 / 视频通话 / 格言) ============ */
const Features5 = (() => {

  /* ---- 数据惰性初始化 ---- */
  const BUILTIN_QUOTES = [
    { text: '长风破浪会有时，直挂云帆济沧海。', author: '李白' },
    { text: '路漫漫其修远兮，吾将上下而求索。', author: '屈原' },
    { text: '千里之行，始于足下。', author: '老子' },
    { text: '不积跬步，无以至千里。', author: '荀子' },
    { text: '业精于勤，荒于嬉；行成于思，毁于随。', author: '韩愈' },
    { text: '天生我材必有用，千金散尽还复来。', author: '李白' },
    { text: '会当凌绝顶，一览众山小。', author: '杜甫' },
    { text: '宝剑锋从磨砺出，梅花香自苦寒来。', author: '警世贤文' },
    { text: '世上无难事，只怕有心人。', author: '谚语' },
    { text: '生活不是等待风暴过去，而是学会在雨中翩翩起舞。', author: '佚名' },
    { text: '你若盛开，蝴蝶自来；你若精彩，天自安排。', author: '佚名' },
    { text: '把平凡的日子过成诗，就是最好的生活。', author: '佚名' }
  ];

  function ensureData() {
    const d = Core.State.data;
    d.wordCards = d.wordCards || [];
    d.stickers = d.stickers || [];
    if (!Array.isArray(d.quotes)) {
      d.quotes = BUILTIN_QUOTES.map(q => ({ id: Core.uid(), ...q }));
    }
    return d;
  }

  const esc = (s) => UI.escapeHtml(String(s ?? ''));

  function requireChat() {
    if (!Core.State.currentChatId) { Core.Toast.show('请先打开一个会话', 'error'); return false; }
    return true;
  }
  function sendCard(icon, title, lines) {
    if (!requireChat()) return;
    Messaging.sendMessage({ type: 'card', cardIcon: icon, cardTitle: title, lines });
    Core.Toast.show('已发送到聊天', 'success');
  }

  /* 当前会话对方用户名（私聊） */
  function currentPeer() {
    const sid = Core.State.currentChatId;
    if (!sid) return null;
    const s = Core.State.data.sessions[sid];
    if (!s || s.type !== 'private') return null;
    return s.members.find(x => x !== Core.State.user.username) || null;
  }
  function peerDisplayName(username) {
    const c = (Core.State.data.contacts || []).find(x => x.username === username);
    return c?.nickname || Core.Auth.getUser(username)?.nickname || username;
  }
  /* 可勾选的人物列表（联系人 + 其他用户去重合并） */
  function peerOptions() {
    const contacts = Core.State.data.contacts || [];
    const users = Object.values(Core.Auth.allUsers()).filter(u => u.username !== Core.State.user.username);
    const merged = [...contacts];
    users.forEach(u => { if (!merged.find(c => c.username === u.username)) merged.push(u); });
    return merged;
  }

  /* ==================== 表情面板（表情 / 表情包 / 颜文字） ==================== */
  const EMOJIS = [
    '😀','😃','😄','😁','😆','😅','🤣','😂','🙂','🙃','😉','😊','😇','🥰','😍','🤩',
    '😘','😗','😚','😙','😋','😛','😜','🤪','😝','🤑','🤗','🤭','🤔','😐','😑','😶',
    '😏','😒','🙄','😬','😌','😔','😪','🤤','😴','😷','🤒','🤕','😮','😯','😲','😳',
    '🥺','😦','😧','😨','😰','😥','😢','😭','😱','😖','😣','😞','😓','😩','😫','😤',
    '😡','😠','🤬','🤡','👻','👽','🤖','💋','💌','💘','💝','💖','💗','💓','💞','💕',
    '💟','💔','❤️','🧡','💛','💚','💙','💜','🖤','🤍','💯','💢','💥','💫','💦','💨',
    '💣','💬','💭','💤','👋','🤚','✋','👌','🤌','✌️','🤞','🤟','🤘','🤙','👈','👉',
    '👆','👇','☝️','👍','👎','✊','👊','🤛','🤜','👏','🙌','👐','🤲','🤝','🙏','✍️',
    '💪','🦵','🦶','👂','👃','🧠','👀','👅','👄','🐶','🐱','🐭','🐹','🐰','🦊','🐻',
    '🐼','🐨','🐯','🦁','🐮','🐷','🐸','🐵','🐔','🐧','🐦','🦆','🦅','🦉','🐺','🐴',
    '🦄','🐝','🐛','🦋','🐌','🐞','🐜','🐢','🐍','🦎','🐙','🦐','🦀','🐟','🐬','🐳',
    '🐋','🦈','🐊','🐆','🦓','🦍','🐘','🦏','🐪','🦒','🦘','🐄','🐎','🐖','🐑','🦙',
    '🐐','🦌','🐕','🐩','🐈','🐓','🦃','🦚','🦜','🦢','🕊️','🐇','🦝','🦨','🦦','🐁',
    '🐀','🐿️','🦔','🐾','🌸','🌺','🌻','🌹','🌷','🌼','🍀','🌿','🍁','🍂','🌵','🌴',
    '🌳','🌲','🍎','🍊','🍋','🍌','🍉','🍇','🍓','🍒','🍑','🥝','🍍','🥥','🥑','🍅',
    '🥕','🌽','🥔','🍞','🧀','🥚','🍳','🍔','🍟','🍕','🌭','🥪','🌮','🍜','🍲','🍛',
    '🍣','🍱','🥟','🍦','🍰','🎂','🍫','🍬','🍭','🍿','☕','🍵','🍺','🍷','🥂','🍹'
  ];
  const KAOMOJIS = [
    '(´▽`)','(◕‿◕)','(｡♥‿♥｡)','(づ｡◕‿‿◕｡)づ','ヾ(＾▽＾)','(¬‿¬)','(•‿•)','ヽ(・∀・)ﾉ',
    '(✿◠‿◠)','(｡･ω･｡)','(=^･ω･^=)','(´；ω；`)','(╥﹏╥)','(T_T)','(ToT)','(；д；)',
    '(ノД`)','(￣▽￣)','(￣ω￣)','(￣﹃￣)','(´・ω・`)','(｡•́︿•̀｡)','(｡•̀ᴗ-)✧','ヾ(≧▽≦*)o',
    '(≧▽≦)','o(*￣▽￣*)ブ','(*^▽^*)','(＾▽＾)','(￣▽￣)ノ','└(＾＾)┐','♪(´▽｀)','(＾ω＾)',
    '(´∀`)','(・・?)','(￣ー￣)','(・-・)','(・Ω・)','(=ﾟωﾟ)=','⊂((・⊥・))⊃','(๑•̀ㅂ•́)و✧',
    '(๑´ㅂ`๑)','(๑•̀ω•́)ノ','(っ˘ω˘ς)','( ˘ω˘ )','(˘▽˘)~','(◍•ᴗ•◍)','(๑¯◡¯๑)','( ˙∇˙ )',
    '…φ(○○*)','(￣ε￣)','(っ˘ڡ˘ς)','( ˘ ³˘)♥','(๑˘ ˘๑)','( ˊᵕˋ )','☆⌒(≧▽°)','(￣ρ￣)'
  ];
  const stickerUrl = (p) => `https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=${encodeURIComponent(p)}&image_size=square`;
  const BUILTIN_STICKERS = [
    { id: 'sb-happy', name: '开心', url: stickerUrl('cute chibi anime sticker happy smiling face, kawaii pastel style, sticker art, clean background') },
    { id: 'sb-cry',   name: '哭泣', url: stickerUrl('cute chibi anime sticker crying face with tears, kawaii pastel style, sticker art, clean background') },
    { id: 'sb-angry', name: '生气', url: stickerUrl('cute chibi anime sticker angry pouting face, kawaii pastel style, sticker art, clean background') },
    { id: 'sb-love',  name: '比心', url: stickerUrl('cute chibi anime sticker making finger heart gesture, kawaii pastel style, sticker art, clean background') },
    { id: 'sb-pat',   name: '摸头', url: stickerUrl('cute chibi anime sticker gentle head pat comfort, kawaii pastel style, sticker art, clean background') },
    { id: 'sb-eat',   name: '干饭', url: stickerUrl('cute chibi anime sticker happily eating rice bowl, kawaii pastel style, sticker art, clean background') },
    { id: 'sb-sleep', name: '睡觉', url: stickerUrl('cute chibi anime sticker sleeping peacefully with zzz, kawaii pastel style, sticker art, clean background') },
    { id: 'sb-shy',   name: '害羞', url: stickerUrl('cute chibi anime sticker shy blushing face, kawaii pastel style, sticker art, clean background') }
  ];

  function initPanel() {
    const btn = document.getElementById('btn-emoji');
    if (!btn) return;
    const panel = document.createElement('div');
    panel.className = 'emoji-panel emoji-panel-v5';
    panel.innerHTML = `
      <div class="ep-tabs">
        <button class="ep-tab active" data-ept="emoji">😊 表情</button>
        <button class="ep-tab" data-ept="sticker">🖼️ 表情包</button>
        <button class="ep-tab" data-ept="km">颜文字</button>
      </div>
      <div class="ep-body" id="ep-body"></div>`;
    document.querySelector('.input-area').appendChild(panel);
    let tab = 'emoji';
    const body = panel.querySelector('#ep-body');

    function render() {
      if (tab === 'emoji') {
        body.innerHTML = `<div class="ep-grid">${EMOJIS.map(e => `<span class="emoji-item">${e}</span>`).join('')}</div>`;
      } else if (tab === 'sticker') {
        const d = ensureData();
        body.innerHTML = `<div class="ep-grid stk">
          ${BUILTIN_STICKERS.map(s => `<div class="stk-item" data-stk="${s.id}" title="${s.name}"><img src="${s.url}" alt="${s.name}"></div>`).join('')}
          ${d.stickers.map(s => `<div class="stk-item" data-stk="${s.id}" title="${esc(s.name || '')}"><img src="${s.url}" alt="">
            <button class="stk-del" data-stkdel="${s.id}" title="删除"><i class="fas fa-xmark"></i></button></div>`).join('')}
          <button class="stk-item stk-add" id="stk-add" title="上传表情包"><i class="fas fa-plus"></i></button>
        </div>`;
        body.querySelectorAll('.stk-item img').forEach(im => im.addEventListener('error', () => {
          const box = im.closest('.stk-item');
          if (box) { box.classList.add('stk-fallback'); im.remove(); box.insertAdjacentHTML('beforeend', '<span class="stk-fb-emoji">🖼️</span>'); }
        }));
      } else {
        body.innerHTML = `<div class="ep-grid km">${KAOMOJIS.map(k => `<span class="emoji-item km-item">${k}</span>`).join('')}</div>`;
      }
    }

    panel.querySelector('.ep-tabs').addEventListener('click', (e) => {
      const t = e.target.closest('[data-ept]');
      if (!t) return;
      tab = t.dataset.ept;
      panel.querySelectorAll('.ep-tab').forEach(x => x.classList.toggle('active', x === t));
      render();
    });

    body.addEventListener('click', (e) => {
      const del = e.target.closest('[data-stkdel]');
      if (del) {
        const d = ensureData();
        d.stickers = d.stickers.filter(s => s.id !== del.dataset.stkdel);
        Core.State.save();
        render();
        Core.Toast.show('已删除表情包', 'success');
        return;
      }
      if (e.target.closest('#stk-add')) { uploadSticker(render); return; }
      const stk = e.target.closest('[data-stk]');
      if (stk) {
        const all = [...BUILTIN_STICKERS, ...ensureData().stickers];
        const s = all.find(x => x.id === stk.dataset.stk);
        if (s && requireChat()) {
          Messaging.sendMessage({ type: 'image', url: s.url });
          Core.Toast.show('表情包已发送', 'success');
        }
        return;
      }
      const item = e.target.closest('.emoji-item');
      if (item) {
        const input = document.getElementById('message-input');
        input.value += item.textContent;
        input.dispatchEvent(new Event('input'));
        input.focus();
      }
    });

    btn.addEventListener('click', () => panel.classList.toggle('show'));
    document.addEventListener('click', (e) => {
      if (!e.target.closest('.emoji-panel') && !e.target.closest('#btn-emoji')) {
        panel.classList.remove('show');
      }
    });
    render();
  }

  function uploadSticker(after) {
    ensureData();
    if (Core.State.data.stickers.length >= 50) { Core.Toast.show('表情包最多 50 张', 'error'); return; }
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/*';
    input.onchange = () => {
      const file = input.files[0];
      if (!file) return;
      if (file.size > 2 * 1024 * 1024) { Core.Toast.show('图片不能超过 2MB', 'error'); return; }
      const reader = new FileReader();
      reader.onload = () => {
        const d = ensureData();
        d.stickers.push({ id: Core.uid(), name: file.name.replace(/\.[^.]+$/, ''), url: reader.result });
        Core.State.save();
        Core.Toast.show('已添加到表情包', 'success');
        if (after) after();
      };
      reader.readAsDataURL(file);
    };
    input.click();
  }

  /* ==================== 字卡 ==================== */
  const CARD_KINDS = [
    { k: 'reply',  icon: '💬', name: '回复卡', hint: 'TA 平时回复你时从这里选词' },
    { k: 'diary',  icon: '📔', name: '日记卡', hint: 'TA 主动写日记分享给你时从这里选词' },
    { k: 'note',   icon: '📝', name: '留言卡', hint: 'TA 给你留言时从这里选词' },
    { k: 'letter', icon: '📨', name: '写信卡', hint: 'TA 给你写信时从这里选词' },
    { k: 'pinyin', icon: '🔤', name: '拼音卡', hint: 'TA 根据拼音组成的新词自动保存在这里' },
    { k: 'stroke', icon: '✍️', name: '笔画卡', hint: '按 TA 名字笔画组词生成的新词保存在这里' }
  ];
  const cardKind = (c) => (c && c.kind) || 'reply';

  function openCards() {
    const d = ensureData();
    const { overlay, close } = UI.modal({
      title: '🗂️ 字卡',
      body: `
        <div style="display:flex;gap:8px;margin-bottom:10px">
          <button class="btn-primary" id="wc-add" style="flex:1"><i class="fas fa-plus"></i> 单条添加</button>
          <button class="btn-primary" id="wc-batch" style="flex:1"><i class="fas fa-layer-group"></i> 批量添加</button>
          <button class="btn-ghost" id="wc-stroke" style="flex:1"><i class="fas fa-pen-nib"></i> 用TA名字笔画组词</button>
        </div>
        <div class="f2-chip-row" id="wc-scope-chips">
          <button class="f2-chip selectable selected" data-wcscope="all">全部</button>
          <button class="f2-chip selectable" data-wcscope="pub">通用</button>
          <button class="f2-chip selectable" data-wcscope="peer">专属</button>
        </div>
        <div class="f2-chip-row" id="wc-kind-chips"></div>
        <div class="f2-chip-row" id="wc-cat-chips"></div>
        <div class="f2-list" id="wc-list"></div>`,
      footer: `<button class="btn-ghost" data-close>关闭</button>`,
      size: 'modal-xl'
    });
    overlay.querySelector('[data-close]').addEventListener('click', close);
    let kind = 'all', scope = 'all', cat = '';

    const cats = () => [...new Set(d.wordCards.filter(c => kind === 'all' || cardKind(c) === kind).map(c => c.cat).filter(Boolean))];

    function render() {
      const kindRow = overlay.querySelector('#wc-kind-chips');
      const countOf = (k) => k === 'all' ? d.wordCards.length : d.wordCards.filter(c => cardKind(c) === k).length;
      kindRow.innerHTML = [
        `<button class="f2-chip selectable ${kind === 'all' ? 'selected' : ''}" data-wckind="all">全部 ${countOf('all')}</button>`,
        ...CARD_KINDS.map(kd => `<button class="f2-chip selectable ${kind === kd.k ? 'selected' : ''}" data-wckind="${kd.k}">${kd.icon} ${kd.name} ${countOf(kd.k)}</button>`)
      ].join('');
      kindRow.querySelectorAll('[data-wckind]').forEach(b => b.addEventListener('click', () => {
        kind = b.dataset.wckind; cat = ''; render();
      }));

      const catRow = overlay.querySelector('#wc-cat-chips');
      catRow.innerHTML = [
        `<button class="f2-chip selectable ${cat === '' ? 'selected' : ''}" data-wccat="">全部分类</button>`,
        ...cats().map(c => `<button class="f2-chip selectable ${cat === c ? 'selected' : ''}" data-wccat="${esc(c)}">${esc(c)}</button>`),
        ...(d.wordCards.some(c => (kind === 'all' || cardKind(c) === kind) && !c.cat) ? [`<button class="f2-chip selectable ${cat === '__none' ? 'selected' : ''}" data-wccat="__none">未分类</button>`] : [])
      ].join('');

      const list = overlay.querySelector('#wc-list');
      const items = d.wordCards.filter(c =>
        (kind === 'all' || cardKind(c) === kind) &&
        (scope === 'all' || c.scope === scope) &&
        (cat === '' || (cat === '__none' ? !c.cat : c.cat === cat)));
      const kindMeta = Object.fromEntries(CARD_KINDS.map(kd => [kd.k, kd]));
      list.innerHTML = items.length ? items.map(c => {
        const peerNames = (c.peers || []).map(peerDisplayName).join('、');
        const kd = kindMeta[cardKind(c)] || kindMeta.reply;
        return `
        <div class="f2-item">
          <span class="f2-item-mood">${kd.icon}</span>
          <div class="f2-item-main">
            <div class="f2-item-text">${esc(c.text)}</div>
            <div class="f2-item-sub">
              <span class="wc-badge">${kd.icon} ${kd.name}</span>
              <span class="wc-badge ${c.cat ? '' : 'wc-badge-dim'}">${c.cat ? esc(c.cat) : '未分类'}</span>
              ${c.scope === 'peer'
                ? `<span class="wc-badge">仅 ${esc(peerNames || '未选择人物')} 可用</span>`
                : '<span class="wc-badge wc-badge-dim">通用</span>'}
            </div>
          </div>
          <button class="icon-btn" data-wcsend="${c.id}" title="发送到聊天"><i class="fas fa-paper-plane"></i></button>
          <button class="icon-btn" data-wcedit="${c.id}" title="编辑"><i class="fas fa-pen"></i></button>
          <button class="icon-btn f2-del" data-wcdel="${c.id}" title="删除"><i class="fas fa-trash-can"></i></button>
        </div>`;
      }).join('') : '<p style="color:var(--c-text-faint);text-align:center">这里还没有字卡，点击上方按钮添加吧</p>';

      list.querySelectorAll('[data-wcsend]').forEach(b => b.addEventListener('click', () => sendWordCard(d.wordCards.find(x => x.id === b.dataset.wcsend))));
      list.querySelectorAll('[data-wcedit]').forEach(b => b.addEventListener('click', () => editCard(b.dataset.wcedit, render)));
      list.querySelectorAll('[data-wcdel]').forEach(b => b.addEventListener('click', () => {
        d.wordCards = d.wordCards.filter(x => x.id !== b.dataset.wcdel);
        Core.State.save();
        render();
      }));
      catRow.querySelectorAll('[data-wccat]').forEach(b => b.addEventListener('click', () => { cat = b.dataset.wccat; render(); }));
    }

    overlay.querySelector('#wc-scope-chips').addEventListener('click', (e) => {
      const t = e.target.closest('[data-wcscope]');
      if (!t) return;
      scope = t.dataset.wcscope;
      overlay.querySelectorAll('#wc-scope-chips .f2-chip').forEach(x => x.classList.toggle('selected', x === t));
      render();
    });
    overlay.querySelector('#wc-add').addEventListener('click', () => editCard(null, render, kind === 'all' ? 'reply' : kind));
    overlay.querySelector('#wc-batch').addEventListener('click', () => batchAdd(render, kind === 'all' ? 'reply' : kind));
    overlay.querySelector('#wc-stroke').addEventListener('click', () => openStrokeWords(render));
    render();
  }

  /* ==================== 笔画组词（按 TA 名字笔画配词） ==================== */
  // 常见名字用字笔画表（约150字）；不在表内的字用兜底算法并标注 ~
  const STROKES = {
    一:1, 丁:2, 力:2, 子:3, 飞:3, 凡:3, 千:3, 山:3, 川:3, 才:3,
    天:4, 文:4, 云:4, 木:4, 月:4, 心:4, 方:4, 丹:4, 凤:4, 王:4,
    玉:5, 平:5, 兰:5, 乐:5, 冬:5, 宁:5, 龙:5, 石:5, 生:5, 田:5,
    伟:6, 军:6, 刚:6, 华:6, 阳:6, 宇:6, 安:6, 冰:6, 帆:6, 光:6,
    李:7, 芳:7, 丽:7, 希:7, 妍:7, 君:7, 灵:7, 芷:7, 芸:7, 辰:7,
    明:8, 杰:8, 英:8, 欣:8, 怡:8, 雨:8, 泽:8, 林:8, 佳:8, 诗:8,
    娜:9, 洋:9, 思:9, 星:9, 柔:9, 柏:9, 柯:9, 玲:9, 珊:9, 虹:9,
    娟:10, 涛:10, 桂:10, 诺:10, 宸:10, 晓:10, 倩:10, 海:10, 峰:10, 航:10,
    敏:11, 梅:11, 涵:11, 梓:11, 梦:11, 晨:11, 雪:11, 清:11, 苒:11, 若:8,
    强:12, 超:12, 萱:12, 然:12, 晴:12, 琪:12, 辉:12, 景:12, 舒:12, 童:12,
    楠:13, 颖:13, 楚:13, 靖:13, 新:13, 微:13, 煜:13, 瑞:13, 路:13, 暖:13,
    静:14, 瑶:14, 碧:14, 嘉:14, 睿:14, 翡:14, 翠:14, 嫣:14, 歌:14, 境:14,
    磊:15, 慧:15, 毅:15, 蕊:15, 霄:15, 震:15, 蝶:15, 黎:15, 德:15, 澄:15,
    燕:16, 臻:16, 霏:16, 霖:16, 霓:16, 翰:16, 融:16, 锦:16, 穆:16, 璇:15,
    霞:17, 璐:17, 灿:17, 黛:17, 曦:20, 鑫:24, 沐:7, 远:7, 依:8, 浩:10,
    波:8, 勇:9, 艳:10, 彤:7, 立:5, 世:5, 永:5, 正:5, 书:4, 双:4,
    // 常见姓氏
    张:7, 刘:6, 陈:7, 杨:7, 黄:11, 赵:9, 吴:7, 周:8, 徐:10, 孙:6,
    马:3, 朱:6, 胡:9, 郭:10, 何:7, 高:10, 罗:8, 郑:8, 梁:11, 谢:12,
    宋:7, 唐:10, 许:6, 韩:12, 冯:5, 邓:4, 曹:11, 彭:12, 曾:12, 肖:7,
    董:12, 潘:15, 袁:10, 蔡:14, 蒋:12, 余:7, 杜:7, 叶:5, 程:12, 苏:7,
    魏:17, 吕:6, 任:6, 沈:7, 姚:9, 卢:5, 姜:9, 崔:11, 钟:9, 谭:14,
    陆:7, 汪:7, 范:8, 金:8, 廖:14, 贾:10, 夏:10, 韦:4, 付:5, 白:5,
    邹:7, 孟:8, 熊:14, 秦:10, 邱:7, 江:6, 尹:4, 薛:16, 闫:6, 段:9,
    雷:13, 侯:9, 史:5, 陶:10, 贺:9, 顾:10, 毛:4, 郝:9, 龚:11, 邵:7,
    万:3, 钱:10, 严:7, 覃:12, 武:8, 戴:17, 莫:10, 孔:4, 向:6, 汤:6,
    // 其他常见名字用字
    爱:10, 斌:12, 鹏:13, 俊:9, 志:7, 秀:7
  };
  // 词库：两字词 + 笔画模式（近似可接受）
  const STROKE_WORDS = [
    ['星河', [9, 12]], ['山海', [3, 10]], ['云帆', [4, 6]], ['晨曦', [11, 20]], ['雨桐', [8, 10]],
    ['明轩', [8, 7]], ['静好', [14, 6]], ['安然', [6, 12]], ['思远', [9, 7]], ['若曦', [8, 20]],
    ['沐宸', [7, 10]], ['一诺', [1, 10]], ['依诺', [8, 10]], ['浩然', [10, 12]], ['欣怡', [8, 8]],
    ['子涵', [3, 11]], ['雨泽', [8, 8]], ['梓萱', [11, 12]], ['天佑', [4, 9]], ['文轩', [4, 7]],
    ['雪晴', [11, 12]], ['嘉懿', [14, 22]], ['梦琪', [11, 12]], ['瑶光', [14, 6]], ['彤云', [7, 4]],
    ['晴川', [12, 3]], ['碧落', [14, 12]], ['慧心', [15, 4]], ['妍丽', [7, 7]], ['倩影', [10, 15]],
    ['颖悟', [13, 10]], ['璐瑶', [17, 14]], ['楠枫', [13, 8]], ['飞鸿', [3, 11]], ['鹏程', [13, 12]],
    ['龙吟', [5, 7]], ['凤鸣', [4, 8]], ['云海', [4, 10]], ['海涛', [10, 10]], ['波光', [8, 6]],
    ['辉映', [12, 9]], ['勇毅', [9, 15]], ['艳丽', [10, 7]], ['燕舞', [16, 14]], ['玲珑', [9, 9]],
    ['桂香', [10, 9]], ['英姿', [8, 9]], ['华年', [6, 6]], ['玉兰', [5, 5]], ['兰亭', [5, 9]],
    ['梅影', [11, 15]], ['鑫源', [24, 13]], ['宇航', [6, 10]], ['欣然', [8, 12]], ['怡然', [8, 12]],
    ['子墨', [3, 15]], ['涵韵', [11, 13]], ['雨露', [8, 21]], ['泽宇', [8, 6]], ['桑榆', [10, 13]],
    ['清风', [11, 4]], ['明月', [8, 4]], ['知夏', [8, 10]], ['念安', [8, 6]], ['如初', [6, 7]]
  ];
  function strokeOf(ch) {
    if (STROKES[ch] != null) return { n: STROKES[ch], guess: false };
    return { n: (ch.charCodeAt(0) % 12) + 3, guess: true };
  }
  function openStrokeWords(onChange) {
    const d = ensureData();
    const peer = currentPeer();
    let name = peer ? peerDisplayName(peer) : '';
    const { overlay, close } = UI.modal({
      title: '✍️ 笔画组词',
      body: `
        <label class="f2-label">按名字笔画配出有缘分的词</label>
        <div class="form-row" style="display:flex;gap:8px">
          <input type="text" id="sw-name" maxlength="8" value="${esc(name)}" placeholder="输入名字（默认取当前 TA）" style="flex:1">
          <button class="btn-primary" id="sw-go"><i class="fas fa-wand-magic-sparkles"></i> 组词</button>
        </div>
        <div id="sw-pattern" style="margin:10px 0"></div>
        <div class="f2-list" id="sw-result"></div>`,
      footer: `<button class="btn-ghost" data-close>关闭</button>`,
      size: 'modal-lg'
    });
    overlay.querySelector('[data-close]').addEventListener('click', close);

    function renderPattern() {
      const box = overlay.querySelector('#sw-pattern');
      if (!name) { box.innerHTML = ''; return; }
      const parts = [...name].map(ch => { const s = strokeOf(ch); return { ch, ...s }; });
      box.innerHTML = `
        <div class="f2-chip-row">${parts.map(p => `<span class="f2-chip" style="cursor:default">${esc(p.ch)} <b>${p.n}</b>${p.guess ? '<i style="font-style:normal;color:var(--c-text-faint)">~</i>' : ''}</span>`).join('')}</div>
        <p style="font-size:12px;color:var(--c-text-faint);margin-top:6px">笔画序列：${parts.map(p => p.n).join('-')}${parts.some(p => p.guess) ? '（带 ~ 为估算笔画）' : ''}</p>`;
    }
    function matchWords() {
      const pat = [...name].map(ch => strokeOf(ch).n);
      const chars = [...name];
      // 名字相邻两字窗口：「雨(8)桐(10)」这种标签用于推导文案
      const windows = [];
      for (let i = 0; i + 1 < pat.length; i++) windows.push({ w: [pat[i], pat[i + 1]], label: `${chars[i]}(${pat[i]})${chars[i + 1]}(${pat[i + 1]})` });
      if (!windows.length) return [];
      const picked = [];
      const seen = new Set();
      // 1) 词的两字笔画与名字某相邻两字完全相同
      STROKE_WORDS.forEach(([word, p]) => {
        if (picked.length >= 3 || seen.has(word)) return;
        const hit = windows.find(x => x.w[0] === p[0] && x.w[1] === p[1]);
        if (hit) { seen.add(word); picked.push({ word, p, why: `${word[0]}(${p[0]}) + ${word[1]}(${p[1]}) = ${p[0] + p[1]}画 → 与TA名字「${hit.label}」同笔画` }); }
      });
      // 2) 词中含有名字里出现过的笔画数
      if (picked.length < 3) STROKE_WORDS.forEach(([word, p]) => {
        if (picked.length >= 3 || seen.has(word)) return;
        const hit = p.find(n => pat.includes(n));
        if (hit != null) { seen.add(word); picked.push({ word, p, why: `含笔画数 ${hit}，与TA名字笔画 ${pat.join('-')} 相通` }); }
      });
      // 3) 两字笔画和与名字某相邻两字之和相近（±1）
      if (picked.length < 3) STROKE_WORDS.forEach(([word, p]) => {
        if (picked.length >= 3 || seen.has(word)) return;
        const hit = windows.find(x => Math.abs(x.w[0] + x.w[1] - p[0] - p[1]) <= 1);
        if (hit) { seen.add(word); picked.push({ word, p, why: `合计 ${p[0] + p[1]}画 ≈ TA名字「${hit.label}」的 ${hit.w[0] + hit.w[1]}画` }); }
      });
      // 4) 兜底：随机补足 3 个
      while (picked.length < 3) {
        const [word, p] = STROKE_WORDS[Math.floor(Math.random() * STROKE_WORDS.length)];
        if (seen.has(word)) continue;
        seen.add(word);
        picked.push({ word, p, why: `合计 ${p[0] + p[1]}画 · 灵机一动的缘分词` });
      }
      return picked;
    }
    function renderResult() {
      const box = overlay.querySelector('#sw-result');
      const found = matchWords();
      box.innerHTML = found.length ? found.map(({ word, p, why }) => `
        <div class="f2-item">
          <span class="f2-item-mood">✍️</span>
          <div class="f2-item-main">
            <div class="f2-item-text">${esc(word)}</div>
            <div class="f2-item-sub">笔画 ${p[0]}-${p[1]} · ${esc(why)}</div>
          </div>
          <button class="btn-ghost" data-swadd="${esc(word)}" style="padding:4px 10px;font-size:12px">收入字卡</button>
        </div>`).join('')
        : '<p style="color:var(--c-text-faint);text-align:center;font-size:12px">名字太短啦，至少输入两个字～</p>';
      box.querySelectorAll('[data-swadd]').forEach(b => b.addEventListener('click', () => {
        const word = b.dataset.swadd;
        if (d.wordCards.some(c => c.text === word && cardKind(c) === 'stroke')) { Core.Toast.show('这张笔画卡已存在', 'error'); return; }
        d.wordCards.push({ id: Core.uid(), text: word, cat: '笔画', kind: 'stroke', scope: 'pub', peers: [], time: Core.now() });
        Core.State.save();
        Core.Toast.show(`「${word}」已加入字卡（笔画卡）`, 'success');
        if (onChange) onChange();
      }));
    }
    overlay.querySelector('#sw-go').addEventListener('click', () => {
      name = overlay.querySelector('#sw-name').value.trim();
      if (!name) { Core.Toast.show('先输入一个名字', 'error'); return; }
      renderPattern(); renderResult();
    });
    renderPattern();
    if (name) renderResult();
  }

  function peerCheckboxList(selected) {
    return peerOptions().map(u => `
      <label class="wc-peer-check"><input type="checkbox" value="${esc(u.username)}" ${(selected || []).includes(u.username) ? 'checked' : ''}>
        <span>${esc(u.nickname || u.username)} <i style="font-style:normal;color:var(--c-text-faint)">@${esc(u.username)}</i></span></label>`).join('')
      || '<p style="color:var(--c-text-faint);font-size:12px">暂无其他用户，专属字卡需要先有聊天对象</p>';
  }

  function editCard(id, onDone, defaultKind = 'reply') {
    const d = ensureData();
    const c = id ? d.wordCards.find(x => x.id === id) : { id: Core.uid(), text: '', cat: '', kind: defaultKind, scope: 'pub', peers: [] };
    const curKind = cardKind(c);
    const em = UI.modal({
      title: id ? '编辑字卡' : '添加字卡',
      body: `
        <label class="f2-label">字卡类型（TA 在什么场景用这张卡）</label>
        <div class="f2-chip-row" id="wc-kindrow">
          ${CARD_KINDS.map(kd => `<button type="button" class="f2-chip selectable ${curKind === kd.k ? 'selected' : ''}" data-wck="${kd.k}" title="${kd.hint}">${kd.icon} ${kd.name}</button>`).join('')}
        </div>
        <p class="wc-kind-hint" id="wc-kindhint"></p>
        <label class="f2-label">字卡内容</label>
        <textarea id="wc-text" class="f2-textarea" rows="3" placeholder="输入字卡内容，例如：晚安，做个好梦～">${esc(c.text)}</textarea>
        <label class="f2-label">分类</label>
        <input type="text" id="wc-cat" list="wc-cat-list" value="${esc(c.cat)}" placeholder="例如：日常 / 关心 / 问候（可留空）">
        <datalist id="wc-cat-list">${[...new Set(d.wordCards.map(x => x.cat).filter(Boolean))].map(x => `<option value="${esc(x)}">`).join('')}</datalist>
        <label class="f2-label">使用范围</label>
        <div class="f2-chip-row">
          <button type="button" class="f2-chip selectable ${c.scope !== 'peer' ? 'selected' : ''}" data-wcr="pub">🌐 通用（所有会话可用）</button>
          <button type="button" class="f2-chip selectable ${c.scope === 'peer' ? 'selected' : ''}" data-wcr="peer">👤 专属（勾选人物可用）</button>
        </div>
        <div id="wc-peers-box" class="${c.scope === 'peer' ? '' : 'hidden'}">
          <label class="f2-label">勾选可使用该字卡的人物</label>
          <div class="wc-peer-list">${peerCheckboxList(c.peers)}</div>
        </div>`,
      footer: `<button class="btn-ghost" data-close>取消</button><button class="btn-primary" id="wc-save">保存</button>`,
      size: 'modal-lg'
    });
    let kindSel = curKind;
    let scope = c.scope || 'pub';
    const chips = em.overlay;
    const kindHint = chips.querySelector('#wc-kindhint');
    function paintKind() {
      chips.querySelectorAll('[data-wck]').forEach(b => b.classList.toggle('selected', b.dataset.wck === kindSel));
      kindHint.textContent = CARD_KINDS.find(kd => kd.k === kindSel)?.hint || '';
    }
    function toggle() {
      chips.querySelector('[data-wcr="pub"]').classList.toggle('selected', scope === 'pub');
      chips.querySelector('[data-wcr="peer"]').classList.toggle('selected', scope === 'peer');
      chips.querySelector('#wc-peers-box').classList.toggle('hidden', scope !== 'peer');
    }
    paintKind();
    em.overlay.querySelector('[data-close]').addEventListener('click', em.close);
    em.overlay.querySelectorAll('[data-wck]').forEach(b => b.addEventListener('click', () => { kindSel = b.dataset.wck; paintKind(); }));
    em.overlay.querySelector('[data-wcr="pub"]').addEventListener('click', () => { scope = 'pub'; toggle(); });
    em.overlay.querySelector('[data-wcr="peer"]').addEventListener('click', () => { scope = 'peer'; toggle(); });
    em.overlay.querySelector('#wc-save').addEventListener('click', () => {
      const text = em.overlay.querySelector('#wc-text').value.trim();
      if (!text) { Core.Toast.show('请输入字卡内容', 'error'); return; }
      c.text = text;
      c.kind = kindSel;
      c.cat = em.overlay.querySelector('#wc-cat').value.trim();
      c.scope = scope;
      if (scope === 'peer') {
        c.peers = [...em.overlay.querySelectorAll('.wc-peer-list input:checked')].map(i => i.value);
        if (!c.peers.length) { Core.Toast.show('请至少勾选一位人物', 'error'); return; }
      } else {
        c.peers = [];
      }
      if (!id) d.wordCards.unshift(c);
      Core.State.save();
      em.close();
      if (onDone) onDone();
      Core.Toast.show('字卡已保存 🗂️', 'success');
    });
  }

  function batchAdd(onDone, defaultKind = 'reply') {
    const d = ensureData();
    const bm = UI.modal({
      title: '批量添加字卡',
      body: `
        <label class="f2-label">字卡类型（本批全部使用该类型）</label>
        <div class="f2-chip-row" id="wcb-kindrow">
          ${CARD_KINDS.map(kd => `<button type="button" class="f2-chip selectable ${defaultKind === kd.k ? 'selected' : ''}" data-wcbk="${kd.k}" title="${kd.hint}">${kd.icon} ${kd.name}</button>`).join('')}
        </div>
        <label class="f2-label">每行一条字卡内容</label>
        <textarea id="wcb-text" class="f2-textarea" rows="7" placeholder="例如：&#10;早安，今天也要元气满满哦&#10;记得吃午饭呀&#10;晚安，好梦"></textarea>
        <label class="f2-label">统一分类（可留空）</label>
        <input type="text" id="wcb-cat" list="wcb-cat-list" placeholder="例如：日常">
        <datalist id="wcb-cat-list">${[...new Set(d.wordCards.map(x => x.cat).filter(Boolean))].map(x => `<option value="${esc(x)}">`).join('')}</datalist>
        <label class="f2-label">使用范围</label>
        <div class="f2-chip-row">
          <button type="button" class="f2-chip selectable selected" data-wcr="pub">🌐 通用</button>
          <button type="button" class="f2-chip selectable" data-wcr="peer">👤 专属（勾选人物）</button>
        </div>
        <div id="wcb-peers-box" class="hidden">
          <div class="wc-peer-list">${peerCheckboxList([])}</div>
        </div>`,
      footer: `<button class="btn-ghost" data-close>取消</button><button class="btn-primary" id="wcb-save">批量添加</button>`,
      size: 'modal-lg'
    });
    let kindSel = defaultKind;
    let scope = 'pub';
    bm.overlay.querySelector('[data-close]').addEventListener('click', bm.close);
    bm.overlay.querySelectorAll('[data-wcbk]').forEach(b => b.addEventListener('click', () => {
      kindSel = b.dataset.wcbk;
      bm.overlay.querySelectorAll('[data-wcbk]').forEach(x => x.classList.toggle('selected', x === b));
    }));
    bm.overlay.querySelectorAll('[data-wcr]').forEach(b => b.addEventListener('click', () => {
      scope = b.dataset.wcr;
      bm.overlay.querySelectorAll('[data-wcr]').forEach(x => x.classList.toggle('selected', x === b));
      bm.overlay.querySelector('#wcb-peers-box').classList.toggle('hidden', scope !== 'peer');
    }));
    bm.overlay.querySelector('#wcb-save').addEventListener('click', () => {
      const lines = bm.overlay.querySelector('#wcb-text').value.split(/\n+/).map(s => s.trim()).filter(Boolean);
      if (!lines.length) { Core.Toast.show('请至少输入一条内容', 'error'); return; }
      let peers = [];
      if (scope === 'peer') {
        peers = [...bm.overlay.querySelectorAll('.wc-peer-list input:checked')].map(i => i.value);
        if (!peers.length) { Core.Toast.show('请至少勾选一位人物', 'error'); return; }
      }
      const cat = bm.overlay.querySelector('#wcb-cat').value.trim();
      lines.forEach(t => d.wordCards.unshift({ id: Core.uid(), text: t, cat, kind: kindSel, scope, peers }));
      Core.State.save();
      bm.close();
      if (onDone) onDone();
      Core.Toast.show(`已添加 ${lines.length} 张字卡 🗂️`, 'success');
    });
  }

  function sendWordCard(c) {
    if (!c || !requireChat()) return;
    const s = Core.State.data.sessions[Core.State.currentChatId];
    if (s.type === 'group') {
      if (c.scope === 'peer') { Core.Toast.show('专属字卡不能在群聊中使用', 'error'); return; }
    } else {
      const peer = currentPeer();
      if (c.scope === 'peer' && !(c.peers || []).includes(peer)) {
        Core.Toast.show(`该字卡仅限 ${(c.peers || []).map(peerDisplayName).join('、') || '指定人物'} 使用`, 'error');
        return;
      }
    }
    Messaging.sendMessage({ type: 'text', text: c.text });
    Core.Toast.show('字卡已发送', 'success');
  }

  /* 对方可回复使用的字卡内容池（公共 + 对该人物专属；仅限回复卡）；用户要求 AI 回复完全取自其添加的字卡 */
  function cardsOfKind(kind, peer) {
    const d = ensureData();
    return d.wordCards
      .filter(c => c && c.text && c.text.trim() && cardKind(c) === kind
        && (c.scope !== 'peer' || (c.peers || []).includes(peer)))
      .map(c => c.text);
  }
  function cardRepliesFor(peer) {
    return cardsOfKind('reply', peer);
  }

  /* ==================== 视频通话 ==================== */
  let vcState = null;

  function openVideoCall() {
    if (!requireChat()) return;
    const sid = Core.State.currentChatId;
    const s = Core.State.data.sessions[sid];
    if (s.type !== 'private') { Core.Toast.show('视频通话仅支持私聊', 'error'); return; }
    if (vcState) { Core.Toast.show('已在通话中', 'error'); return; }

    const peer = s.members.find(x => x !== Core.State.user.username);
    const peerAvatar = (Core.State.data.contacts || []).find(c => c.username === peer)?.avatar ||
      Core.Auth.getUser(peer)?.avatar || UI.AVATARS[0];

    const ov = document.createElement('div');
    ov.className = 'video-call-overlay';
    ov.innerHTML = `
      <div class="vc-remote">
        <img class="vc-avatar" src="${peerAvatar}" alt="">
        <div class="vc-name">${esc(s.name)}</div>
        <div class="vc-status" id="vc-status"><span class="vc-dot"></span> 等待对方接受…</div>
      </div>
      <div class="vc-local">
        <div class="vc-local-off" id="vc-local-off"><i class="fas fa-video-slash"></i><span>摄像头已关闭</span></div>
        <video id="vc-local-video" class="hidden" autoplay playsinline muted></video>
      </div>
      <div class="vc-timer hidden" id="vc-timer">00:00</div>
      <div class="vc-controls">
        <button class="vc-btn" id="vc-mini" title="缩小为小窗"><i class="fas fa-compress"></i></button>
        <button class="vc-btn" id="vc-cam" title="开关摄像头"><i class="fas fa-video-slash"></i></button>
        <button class="vc-btn" id="vc-mic" title="开关麦克风"><i class="fas fa-microphone"></i></button>
        <button class="vc-btn vc-hangup" id="vc-hangup" title="挂断"><i class="fas fa-phone-slash"></i></button>
      </div>
      <div class="vc-mini-bar hidden" id="vc-mini-bar">
        <img src="${peerAvatar}" class="vc-mini-avatar" alt="">
        <span class="vc-mini-name">${esc(s.name)}</span>
        <span class="vc-mini-timer" id="vc-mini-timer">00:00</span>
        <button class="vc-mini-btn" id="vc-restore" title="恢复"><i class="fas fa-expand"></i></button>
        <button class="vc-mini-btn vc-mini-hangup" id="vc-mini-hangup" title="挂断"><i class="fas fa-phone-slash"></i></button>
      </div>`;
    document.body.appendChild(ov);

    const statusEl = ov.querySelector('#vc-status');
    const timerEl = ov.querySelector('#vc-timer');
    let stream = null, camOn = false, micOn = true, connected = false, startT = 0, timerId = null, answerId = null;

    const fmt = (sec) => `${String(Math.floor(sec / 60)).padStart(2, '0')}:${String(sec % 60).padStart(2, '0')}`;
    const tick = () => { timerEl.textContent = fmt(Math.floor((Date.now() - startT) / 1000)); };
    const setStatus = (txt) => { statusEl.innerHTML = `<span class="vc-dot${connected ? ' on' : ''}"></span> ${txt}`; };

    async function toggleCam() {
      if (!camOn) {
        try {
          stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
          const v = ov.querySelector('#vc-local-video');
          v.srcObject = stream;
          v.classList.remove('hidden');
          ov.querySelector('#vc-local-off').classList.add('hidden');
          stream.getAudioTracks().forEach(t => { t.enabled = micOn; });
          camOn = true;
        } catch (err) {
          Core.Toast.show('无法访问摄像头', 'error');
        }
      } else {
        stream?.getTracks().forEach(t => t.stop());
        stream = null;
        camOn = false;
        ov.querySelector('#vc-local-video').classList.add('hidden');
        ov.querySelector('#vc-local-off').classList.remove('hidden');
      }
      ov.querySelector('#vc-cam i').className = camOn ? 'fas fa-video' : 'fas fa-video-slash';
      ov.querySelector('#vc-cam').classList.toggle('on', camOn);
      if (connected) setStatus(camOn ? '通话中 · 摄像头已开启' : '通话中 · 摄像头未开启');
    }

    function toggleMic() {
      micOn = !micOn;
      stream?.getAudioTracks().forEach(t => { t.enabled = micOn; });
      ov.querySelector('#vc-mic i').className = micOn ? 'fas fa-microphone' : 'fas fa-microphone-slash';
    }

    function hangup(log, byPeer) {
      if (answerId) clearTimeout(answerId);
      if (timerId) clearInterval(timerId);
      if (peerHangupId) clearTimeout(peerHangupId);
      stream?.getTracks().forEach(t => t.stop());
      ov.remove();
      vcState = null;
      if (log) {
        Messaging.sendMessage({
          type: 'card', cardIcon: 'fa-video', cardTitle: '视频通话',
          lines: connected
            ? [`通话时长 ${fmt(Math.floor((Date.now() - startT) / 1000))}`, byPeer ? '对方已挂断' : '我方已挂断', camOn ? '本方摄像头：已开启' : '本方摄像头：未开启']
            : [byPeer ? '对方取消了通话' : '未接通']
        });
        if (byPeer) Core.Toast.show('对方已挂断通话', 'info');
      }
    }

    /* ---- 缩小为小窗（可拖动） ---- */
    const miniBar = ov.querySelector('#vc-mini-bar');
    const miniTimer = ov.querySelector('#vc-mini-timer');
    let minimized = false;
    function setMinimized(on) {
      minimized = on;
      ov.classList.toggle('vc-minimized', on);
      miniBar.classList.toggle('hidden', !on);
      if (on && connected) miniTimer.textContent = timerEl.textContent;
    }
    ov.querySelector('#vc-mini').addEventListener('click', () => setMinimized(true));
    ov.querySelector('#vc-restore').addEventListener('click', () => setMinimized(false));
    ov.querySelector('#vc-mini-hangup').addEventListener('click', () => hangup(true));
    // 小窗拖动
    (function enableDrag() {
      let sx = 0, sy = 0, ox = 0, oy = 0, dragging = false;
      miniBar.addEventListener('pointerdown', (e) => {
        if (e.target.closest('.vc-mini-btn')) return;
        dragging = true;
        sx = e.clientX; sy = e.clientY;
        const r = miniBar.getBoundingClientRect();
        ox = r.left; oy = r.top;
        miniBar.setPointerCapture(e.pointerId);
      });
      miniBar.addEventListener('pointermove', (e) => {
        if (!dragging) return;
        miniBar.style.left = Math.max(0, Math.min(window.innerWidth - 220, ox + e.clientX - sx)) + 'px';
        miniBar.style.top = Math.max(0, Math.min(window.innerHeight - 60, oy + e.clientY - sy)) + 'px';
        miniBar.style.right = 'auto'; miniBar.style.bottom = 'auto';
      });
      miniBar.addEventListener('pointerup', () => { dragging = false; });
    })();

    /* ---- 对方主动挂断（接通后随机 30s~120s 概率触发） ---- */
    let peerHangupId = null;

    answerId = setTimeout(() => {
      connected = true;
      startT = Date.now();
      timerEl.classList.remove('hidden');
      setStatus(camOn ? '通话中 · 摄像头已开启' : '通话中 · 对方摄像头已关闭');
      timerId = setInterval(() => { tick(); if (minimized) miniTimer.textContent = timerEl.textContent; }, 500);
      tick();
      // 对方 30s~120s 后主动挂断（概率可调：d.peerFreq.peerHangup 控制是否启用）
      const d = ensureData();
      const hangProb = (d.peerFreq?.peerHangup || 'off') === 'off' ? 0
        : (typeof Features4 !== 'undefined' && Features4.freqProb) ? Features4.freqProb(d.peerFreq.peerHangup) : 0.3;
      if (hangProb > 0 && Math.random() < hangProb) {
        peerHangupId = setTimeout(() => hangup(true, true), 30000 + Math.random() * 90000);
      }
    }, 1500 + Math.random() * 1500);

    ov.querySelector('#vc-cam').addEventListener('click', toggleCam);
    ov.querySelector('#vc-mic').addEventListener('click', toggleMic);
    ov.querySelector('#vc-hangup').addEventListener('click', () => hangup(true));
    vcState = { hangup };
  }

  /* ==================== 格言 ==================== */
  function quoteSeedIdx(len) {
    const dt = new Date();
    const key = `${dt.getFullYear()}-${dt.getMonth() + 1}-${dt.getDate()}`;
    let h = 0;
    for (const ch of key) h = (h * 31 + ch.charCodeAt(0)) % 100000;
    return h % Math.max(1, len);
  }

  function openQuotes() {
    const d = ensureData();
    const { overlay, close } = UI.modal({
      title: '📖 格言',
      body: `
        <div class="qt-daily">
          <div class="qt-daily-label"><i class="fas fa-feather"></i> 每 日 一 句</div>
          <div class="qt-daily-text" id="qt-daily-text"></div>
          <div class="qt-daily-author" id="qt-daily-author"></div>
          <div class="qt-daily-acts">
            <button class="btn-ghost" id="qt-another"><i class="fas fa-shuffle"></i> 换一句</button>
            <button class="btn-ghost" id="qt-daily-send"><i class="fas fa-paper-plane"></i> 发送到聊天</button>
          </div>
        </div>
        <button class="btn-primary" id="qt-add" style="width:100%;margin-bottom:10px"><i class="fas fa-plus"></i> 添加格言</button>
        <div class="f2-list" id="qt-list"></div>`,
      footer: `<button class="btn-ghost" data-close>关闭</button>`,
      size: 'modal-lg'
    });
    overlay.querySelector('[data-close]').addEventListener('click', close);
    let dailyIdx = 0;

    function setDaily(idx) {
      if (!d.quotes.length) return;
      dailyIdx = ((idx % d.quotes.length) + d.quotes.length) % d.quotes.length;
      const q = d.quotes[dailyIdx];
      overlay.querySelector('#qt-daily-text').textContent = `“${q.text}”`;
      overlay.querySelector('#qt-daily-author').textContent = `—— ${q.author || '佚名'}`;
    }

    function render() {
      const list = overlay.querySelector('#qt-list');
      list.innerHTML = d.quotes.length ? d.quotes.map(q => `
        <div class="f2-item">
          <span class="f2-item-mood">💬</span>
          <div class="f2-item-main">
            <div class="f2-item-text">${esc(q.text)}</div>
            <div class="f2-item-sub">—— ${esc(q.author || '佚名')}</div>
          </div>
          <button class="icon-btn" data-qtsend="${q.id}" title="发送到聊天"><i class="fas fa-paper-plane"></i></button>
          <button class="icon-btn" data-qtedit="${q.id}" title="编辑"><i class="fas fa-pen"></i></button>
          <button class="icon-btn f2-del" data-qtdel="${q.id}" title="删除"><i class="fas fa-trash-can"></i></button>
        </div>`).join('') : '<p style="color:var(--c-text-faint);text-align:center">还没有格言，添加一句喜欢的吧</p>';
      list.querySelectorAll('[data-qtsend]').forEach(b => b.addEventListener('click', () => {
        const q = d.quotes.find(x => x.id === b.dataset.qtsend);
        if (q) sendCard('fa-quote-right', '格言', [`“${q.text}”`, `—— ${q.author || '佚名'}`]);
      }));
      list.querySelectorAll('[data-qtedit]').forEach(b => b.addEventListener('click', () => editQuote(b.dataset.qtedit, render)));
      list.querySelectorAll('[data-qtdel]').forEach(b => b.addEventListener('click', () => {
        d.quotes = d.quotes.filter(x => x.id !== b.dataset.qtdel);
        Core.State.save();
        render();
      }));
    }

    setDaily(quoteSeedIdx(d.quotes.length));
    overlay.querySelector('#qt-another').addEventListener('click', () => setDaily(dailyIdx + 1 + Math.floor(Math.random() * Math.max(1, d.quotes.length - 1))));
    overlay.querySelector('#qt-daily-send').addEventListener('click', () => {
      const q = d.quotes[dailyIdx];
      if (q) sendCard('fa-quote-right', '格言', [`“${q.text}”`, `—— ${q.author || '佚名'}`]);
    });
    overlay.querySelector('#qt-add').addEventListener('click', () => editQuote(null, () => { render(); setDaily(dailyIdx); }));
    render();
  }

  function editQuote(id, onDone) {
    const d = ensureData();
    const q = id ? d.quotes.find(x => x.id === id) : { id: Core.uid(), text: '', author: '' };
    const qm = UI.modal({
      title: id ? '编辑格言' : '添加格言',
      body: `
        <label class="f2-label">格言内容</label>
        <textarea id="qt-text" class="f2-textarea" rows="3" placeholder="写下喜欢的一句话">${esc(q.text)}</textarea>
        <label class="f2-label">作者 / 出处（可留空）</label>
        <input type="text" id="qt-author" value="${esc(q.author)}" placeholder="例如：泰戈尔">`,
      footer: `<button class="btn-ghost" data-close>取消</button><button class="btn-primary" id="qt-save">保存</button>`,
      size: 'modal-lg'
    });
    qm.overlay.querySelector('[data-close]').addEventListener('click', qm.close);
    qm.overlay.querySelector('#qt-save').addEventListener('click', () => {
      const text = qm.overlay.querySelector('#qt-text').value.trim();
      if (!text) { Core.Toast.show('请输入格言内容', 'error'); return; }
      q.text = text;
      q.author = qm.overlay.querySelector('#qt-author').value.trim();
      if (!id) d.quotes.unshift(q);
      Core.State.save();
      qm.close();
      if (onDone) onDone();
      Core.Toast.show('格言已保存 📖', 'success');
    });
  }

  /* ==================== TA 的屏幕共享（模拟 TA 手机实时画面） ==================== */
  const SCREEN_SONGS = [['夏夜晚风', '微风电台'], ['Cloudy', '橘子海'], ['慢热', '满舒克'], ['Lemon', '米津玄师'], ['晴天', '周杰伦'], ['夜空中最亮的星', '逃跑计划']];
  const SCREEN_VIDEOS = [
    ['今天的vlog｜一个人逛超市也太治愈了', 'vlog · 1.2w 赞'],
    ['这个街头采访笑死我了哈哈哈', '搞笑 · 8.6w 赞'],
    ['三分钟学会一道家常菜', '美食 · 3.4w 赞'],
    ['深夜电台：写给不想睡的你', '情感 · 2.1w 赞'],
    ['小猫踩奶合集，一看就停不下来', '萌宠 · 9.9w 赞']
  ];
  const SCREEN_NOTES = [
    ['英语单词打卡 Day 42', 'abandon 已经背了三遍了……\n今天必须背完 T 开头！'],
    ['会议纪要整理', '1. 周三前交方案初稿\n2. 和设计对齐进度\n3. 下周复盘'],
    ['读书笔记', '「人是为活着本身而活着的，\n而不是为了活着之外的任何事物所活着。」']
  ];
  const SCREEN_FEEDS = [
    ['TA 转发了一条动态', '今天的晚霞也太好看了吧，拍不出来十分之一的美'],
    ['TA 在看', '朋友晒的旅行照片 · 「下一站想去海边」'],
    ['TA 点赞了', '一张可爱猫猫的图片 🐱']
  ];
  const SCREEN_BUBBLES = ['你、你怎么在看这边啦', '嘿嘿，被你抓到了', '我在干嘛都被你看光了', '别笑！我这叫劳逸结合', '这首歌超好听的，安利给你', '你也在干嘛呢', '就给你一个人看哦', '看完不许笑话我'];
  const SCREEN_APP_LABELS = { home: '主屏幕', chat: '和你的聊天窗口', music: '听歌', video: '刷视频', notes: '记笔记', moments: '刷动态', photos: '相册', photoView: '看照片', settings: '设置' };
  const SCREEN_PHOTOS = [['🤳', '上周拍的自拍，还没舍得发'], ['🐱', '猫猫照镜子，超好笑'], ['🌅', '下班路上的晚霞'], ['🍜', '昨晚加班吃的拉面'], ['🌊', '去年夏天的海边'], ['📚', '周末在窗边看的书']];
  const SCREEN_SETTINGS = [
    ['fa-user', '账号与安全', '昵称、头像、隐私'],
    ['fa-bell', '消息通知', '已开启 · 特别关注：你'],
    ['fa-moon', '深色模式', '跟随系统'],
    ['fa-wifi', '网络', 'Wi-Fi 已连接'],
    ['fa-shield-halved', '隐私', '⚠️ 正在被屏幕共享…']
  ];
  // 我操纵屏幕时 TA 的实时反应（按操作类型）
  const SCREEN_REACT = {
    open: ['咦，你怎么点开了{X}？', '别乱点我手机啦！', '好吧，让你看看{X}', '想看什么自己点哦'],
    photo: ['别看那张！丑死了', '这张拍得还行哈', '你也喜欢这张吗', '给你看照片可以，不许存'],
    song: ['哎，你怎么乱切我的歌', '这首也超好听的', '行行行，随你切'],
    like: ['你替我点的赞我看到了哦', '嘿嘿，被你发现了', '这个赞我收下了'],
    draft: ['你别乱打字啊！', '喂！那是我手机！', '你还真能闹，行吧'],
    home: ['看完了？', '回到主屏啦', '还想看什么？']
  };
  let screenState = null;
  const ssPick = (arr) => arr[Math.floor(Math.random() * arr.length)];

  function ssAppHtml(app, s) {
    if (app === 'home') {
      const tz = Core.State.data.peerProfile?.tz || 'Asia/Shanghai';
      let tStr = '';
      try { tStr = new Intl.DateTimeFormat('zh-CN', { hour: '2-digit', minute: '2-digit', hour12: false, timeZone: tz }).format(new Date()); }
      catch (e) { tStr = new Date().toTimeString().slice(0, 5); }
      const icons = [['chat', 'fa-comments', '聊天'], ['music', 'fa-music', '音乐'], ['video', 'fa-clapperboard', '视频'], ['photos', 'fa-images', '相册'], ['notes', 'fa-pen-nib', '笔记'], ['moments', 'fa-globe', '动态'], ['settings', 'fa-gear', '设置']];
      return `<div class="ssapp-home">
        <div class="ssapp-home-time">${tStr}</div>
        <div class="ssapp-grid">${icons.map(([k, i, n]) => `<button class="ssapp-icon" data-ssapp="${k}"><i class="fas ${i}"></i><span>${n}</span></button>`).join('')}</div>
        <div class="ssapp-dock"><button class="ssapp-icon" data-ssapp="chat"><i class="fas fa-comments"></i><span>聊天</span></button><button class="ssapp-icon" data-ssapp="music"><i class="fas fa-music"></i><span>音乐</span></button></div>
      </div>`;
    }
    if (app === 'chat') {
      const me = Core.State.user.username;
      const msgs = (Core.State.getMessages(Core.State.currentChatId) || [])
        .filter(m => (m.type === 'text' || m.type === 'sticker') && !m.recalled).slice(-3);
      return `<div class="ssapp-chat">
        <div class="ssapp-chat-head"><i class="fas fa-comments"></i> ${esc(s.name)}（和你的聊天）</div>
        <div class="ssapp-chat-body">${msgs.length ? msgs.map(m => {
          const mine = m.from === me;
          const txt = m.type === 'sticker' ? '[表情包]' : (m.text || '').slice(0, 26);
          return `<div class="ssapp-msg ${mine ? 'mine' : ''}">${esc(txt)}</div>`;
        }).join('') : '<div class="ssapp-msg">在吗？</div>'}</div>
        <div class="ssapp-chat-inputrow"><input id="ssapp-draft" placeholder="你可以在 TA 的手机上打字…" maxlength="24"><i class="fas fa-paper-plane"></i></div>
      </div>`;
    }
    if (app === 'music') {
      const [song, artist] = ssPick(SCREEN_SONGS);
      return `<div class="ssapp-music">
        <div class="ssapp-cover"><i class="fas fa-compact-disc"></i></div>
        <div class="ssapp-song">${esc(song)}</div>
        <div class="ssapp-artist">${esc(artist)}</div>
        <div class="ssapp-progress"><span></span></div>
        <div class="ssapp-ctrl"><i class="fas fa-backward-step"></i><i class="fas fa-circle-pause"></i><i class="fas fa-forward-step" data-ssact="song" title="点我帮 TA 切歌"></i></div>
      </div>`;
    }
    if (app === 'video') {
      const [txt, meta] = ssPick(SCREEN_VIDEOS);
      return `<div class="ssapp-video">
        <div class="ssapp-vtext">${esc(txt)}<br><small>${esc(meta)}</small></div>
        <div class="ssapp-vops"><span data-ssact="like" title="点我帮 TA 点赞"><i class="fas fa-heart"></i></span><span><i class="fas fa-comment"></i></span><span><i class="fas fa-share"></i></span></div>
      </div>`;
    }
    if (app === 'notes') {
      const [title, body] = ssPick(SCREEN_NOTES);
      return `<div class="ssapp-notes"><h5><i class="fas fa-pen-nib"></i> ${esc(title)}</h5><p>${esc(body)}</p></div>`;
    }
    if (app === 'photos') {
      return `<div class="ssapp-photos">
        <div class="ssapp-appbar"><i class="fas fa-images"></i> TA 的相册</div>
        <div class="ssapp-pgrid">${SCREEN_PHOTOS.map(([e, d], ix) => `<button class="ssapp-photo" data-ssact="photo:${ix}"><span>${e}</span><small>${esc(d)}</small></button>`).join('')}</div>
      </div>`;
    }
    if (app === 'photoView') {
      const [e, d] = SCREEN_PHOTOS[screenState.photoIx || 0] || SCREEN_PHOTOS[0];
      return `<div class="ssapp-photoview"><div class="ssapp-big">${e}</div><p>${esc(d)}</p><button class="ssapp-back" data-ssapp="photos"><i class="fas fa-chevron-left"></i> 返回相册</button></div>`;
    }
    if (app === 'settings') {
      return `<div class="ssapp-settings">
        <div class="ssapp-appbar"><i class="fas fa-gear"></i> 设置</div>
        ${SCREEN_SETTINGS.map(([i, n, d]) => `<div class="ssapp-setrow"><i class="fas ${i}"></i><div><b>${n}</b><small>${d}</small></div></div>`).join('')}
      </div>`;
    }
    const [ft, fb] = ssPick(SCREEN_FEEDS);
    return `<div class="ssapp-moments"><div class="ssapp-mhead">动态</div><div class="ssapp-mcard"><b>${esc(ft)}</b>${esc(fb)}</div><div class="ssapp-mcard"><b>TA 刚刚刷到</b>「今天也要元气满满呀」</div></div>`;
  }

  function openPeerScreen() {
    if (!requireChat()) return;
    const sid = Core.State.currentChatId;
    const s = Core.State.data.sessions[sid];
    if (s.type !== 'private') { Core.Toast.show('屏幕共享仅支持私聊', 'error'); return; }
    if (screenState) { Core.Toast.show('正在观看 TA 的屏幕', 'error'); return; }
    screenState = { sid, timers: [], app: 'chat' };

    const ov = document.createElement('div');
    ov.className = 'screen-share-overlay';
    ov.innerHTML = `
      <div class="ss-top">
        <span class="ss-live"><span class="ss-live-dot"></span> LIVE</span>
        <span class="ss-name">TA 的屏幕 · ${esc(s.name)}</span>
        <span class="ss-ops">
          <button class="ss-btn" id="ss-mini" title="缩小为小窗"><i class="fas fa-compress"></i></button>
          <button class="ss-btn ss-danger" id="ss-stop" title="停止观看"><i class="fas fa-phone-slash"></i></button>
        </span>
      </div>
      <div class="ss-stage">
        <div class="ss-phone">
          <div class="ss-statusbar">
            <span id="ss-time">--:--</span>
            <span class="ss-sig"><i class="fas fa-signal"></i><i class="fas fa-wifi"></i><i class="fas fa-battery-three-quarters"></i><b id="ss-batt"></b></span>
          </div>
          <div class="ss-appwrap"><div class="ss-app" id="ss-app"><div class="ssapp-wait"><i class="fas fa-spinner fa-spin"></i> 正在等待 TA 同意共享…</div></div></div>
          <div class="ss-homeline" id="ss-homeline" title="回主屏 / 随时切换别的功能"><span></span></div>
          <div class="ss-bubble hidden" id="ss-bubble"></div>
        </div>
        <div class="ss-hint">这是 TA 同意共享的实时画面 · 几分钟后 TA 可能随时停止</div>
      </div>
      <div class="ss-mini hidden" id="ss-mini-bar">
        <i class="fas fa-mobile-screen-button"></i>
        <span class="ss-mini-name">${esc(s.name)} 的屏幕</span>
        <span class="ss-mini-app" id="ss-mini-app">…</span>
        <button class="ss-btn" id="ss-restore" title="恢复"><i class="fas fa-expand"></i></button>
        <button class="ss-btn ss-danger" id="ss-mini-stop" title="停止观看"><i class="fas fa-phone-slash"></i></button>
      </div>`;
    document.body.appendChild(ov);

    const appEl = ov.querySelector('#ss-app');
    const miniApp = ov.querySelector('#ss-mini-app');
    const bubbleEl = ov.querySelector('#ss-bubble');
    const startT = Date.now();
    let batt = 42 + Math.floor(Math.random() * 52);
    let draftCount = 0; // 每次观看最多替 TA 发出 2 条
    const fmt = (sec) => `${String(Math.floor(sec / 60)).padStart(2, '0')}:${String(sec % 60).padStart(2, '0')}`;

    const tickBatt = () => { if (batt > 5) batt -= 1; ov.querySelector('#ss-batt').textContent = batt + '%'; };
    const tickTime = () => {
      const tz = Core.State.data.peerProfile?.tz || 'Asia/Shanghai';
      try { ov.querySelector('#ss-time').textContent = new Intl.DateTimeFormat('zh-CN', { hour: '2-digit', minute: '2-digit', hour12: false, timeZone: tz }).format(new Date()); }
      catch (e) { ov.querySelector('#ss-time').textContent = new Date().toTimeString().slice(0, 5); }
    };
    const renderApp = (view) => {
      if (!screenState) return;
      screenState.view = view;
      appEl.innerHTML = ssAppHtml(view, s);
      appEl.style.animation = 'none'; void appEl.offsetWidth; appEl.style.animation = '';
      miniApp.textContent = SCREEN_APP_LABELS[view] || '';
    };
    const showBubble = (text) => {
      bubbleEl.textContent = '💬 ' + (text || ssPick(SCREEN_BUBBLES));
      bubbleEl.classList.remove('hidden');
      const t = setTimeout(() => bubbleEl.classList.add('hidden'), 4200);
      screenState.timers.push(t);
    };
    const ssReact = (type, x) => {
      const tpl = ssPick(SCREEN_REACT[type] || []);
      showBubble(tpl.replace('{X}', x || ''));
    };

    /* ---- 操纵 TA 的手机：事件委托（开 app / 动作 / 草稿） ---- */
    const openApp = (view) => {
      renderApp(view);
      if (view !== 'home' && Math.random() < 0.55) ssReact('open', SCREEN_APP_LABELS[view] || '');
    };
    const handleAct = (act, el) => {
      if (act === 'song') { renderApp('music'); ssReact('song'); return; }
      if (act === 'like') {
        const icon = el?.querySelector('i') || el;
        if (icon) { icon.classList.add('ss-liked'); }
        ssReact('like'); return;
      }
      if (act?.startsWith('photo:')) {
        screenState.photoIx = Number(act.split(':')[1]) || 0;
        renderApp('photoView'); ssReact('photo'); return;
      }
    };
    appEl.addEventListener('click', (e) => {
      const openEl = e.target.closest('[data-ssapp]');
      if (openEl) {
        const v = openEl.dataset.ssapp;
        if (v === 'home') { renderApp('home'); ssReact('home'); } else openApp(v);
        return;
      }
      const actEl = e.target.closest('[data-ssact]');
      if (actEl) { handleAct(actEl.dataset.ssact, actEl); return; }
    });
    // 底部退出键：随时回主屏，换别的功能看
    ov.querySelector('#ss-homeline').addEventListener('click', () => { renderApp('home'); ssReact('home'); });
    // 草稿彩蛋：在 TA 的聊天框打字，几秒后 TA 会帮你发出去
    appEl.addEventListener('input', (e) => {
      if (e.target.id !== 'ssapp-draft' || !screenState || screenState.stopped) return;
      const text = (e.target.value || '').trim();
      if (!text || draftCount >= 2) return;
      if (e.target.dataset.pending === '1') return;
      e.target.dataset.pending = '1';
      const t = setTimeout(() => {
        if (!screenState || screenState.stopped) return;
        const val = (e.target.value || '').trim();
        e.target.dataset.pending = '0';
        if (!val) return;
        draftCount += 1;
        ssReact('draft');
        setTimeout(() => {
          if (!screenState) return;
          Core.State.addMessage(screenState.sid, {
            id: Core.uid(), from: s.members.find(x => x !== Core.State.user.username), to: Core.State.user.username,
            type: 'text', text: val, time: Core.now(), status: 'delivered'
          });
          e.target.value = '';
          Core.Toast.show('TA 把你打的字发出去了 😆', 'info');
        }, 1200);
      }, 2500 + Math.floor(Math.random() * 2000));
      screenState.timers.push(t);
    });

    const startShow = () => {
      if (!screenState || screenState.stopped) return;
      screenState.started = true;
      renderApp('home'); // 从主屏开始，像真的看到 TA 的手机
      tickTime(); tickBatt();
      const addT = (id) => screenState.timers.push(id);
      addT(setInterval(tickTime, 30000));
      addT(setInterval(tickBatt, 45000));
      // TA 自主行为：只在你停留在主屏/大图/设置页时，TA 才自己打开 app（浏览具体 app 时不抢屏）
      addT(setInterval(() => {
        if (!screenState || screenState.stopped) return;
        const idleViews = ['home', 'photoView', 'settings'];
        if (idleViews.includes(screenState.view)) {
          renderApp(ssPick(['chat', 'music', 'video', 'notes', 'moments', 'photos']));
        }
      }, 28000));
      addT(setInterval(() => showBubble(), 18000 + Math.floor(Math.random() * 22000)));
      showBubble();
      addT(setTimeout(() => stopShare(true), 240000 + Math.floor(Math.random() * 240000)));
    };
    const stopShare = (byPeer) => {
      if (!screenState) return;
      screenState.stopped = true;
      screenState.timers.forEach(id => { clearInterval(id); clearTimeout(id); });
      ov.remove();
      screenState = null;
      Messaging.sendMessage({
        type: 'card', cardIcon: 'fa-mobile-screen-button', cardTitle: '屏幕共享',
        lines: [`观看时长 ${fmt(Math.floor((Date.now() - startT) / 1000))}`, byPeer ? 'TA 停止了共享' : '我停止了观看']
      });
      if (byPeer) Core.Toast.show('TA 停止了屏幕共享', 'info');
    };
    screenState.stop = stopShare;

    const answerId = setTimeout(startShow, 1500 + Math.floor(Math.random() * 1500));
    screenState.timers.push(answerId);

    ov.querySelector('#ss-stop').addEventListener('click', () => stopShare(false));
    ov.querySelector('#ss-mini-stop').addEventListener('click', () => stopShare(false));
    ov.querySelector('#ss-mini').addEventListener('click', () => { ov.classList.add('ss-minimized'); ov.querySelector('#ss-mini-bar').classList.remove('hidden'); });
    ov.querySelector('#ss-restore').addEventListener('click', () => { ov.classList.remove('ss-minimized'); ov.querySelector('#ss-mini-bar').classList.add('hidden'); });
  }

  /* ==================== TA 看我的屏幕（TA 发起请求 → 我同意 → TA 浏览我的页面并评论） ==================== */
  const MY_BROWSE = ['home', 'chat', 'photos', 'music', 'moments'];
  const MY_REACT = {
    home: ['你的壁纸好可爱呀', '你的手机好整洁', '咦，这个图标我也有'],
    chat: ['原来你在和我聊天呀', '嘿嘿，我看看我们聊了什么', '这条消息好可爱'],
    photos: ['你也有猫猫的照片！', '这张晚霞拍得不错哦', '你的相册好有生活气息'],
    music: ['这首歌我也听过！', '品味不错嘛', '你在听这个呀'],
    moments: ['这个动态好有趣', '你刷的这个我也刷到过']
  };
  let myScreenState = null;

  function openMyScreenView() {
    if (!requireChat()) return;
    const sid = Core.State.currentChatId;
    const s = Core.State.data.sessions[sid];
    if (s.type !== 'private') { Core.Toast.show('屏幕共享仅支持私聊', 'error'); return; }
    if (screenState) { Core.Toast.show('你正在看 TA 的屏幕，先退出再试', 'error'); return; }
    if (myScreenState) { Core.Toast.show('TA 正在看你的屏幕', 'error'); return; }
    myScreenState = { sid, timers: [], view: 'home' };

    const ov = document.createElement('div');
    ov.className = 'screen-share-overlay';
    ov.innerHTML = `
      <div class="ss-top">
        <span class="ss-live warn"><span class="ss-live-dot"></span> LIVE</span>
        <span class="ss-name">${esc(s.name)} 正在看你的屏幕</span>
        <span class="ss-ops"><button class="ss-btn ss-danger" id="ms-stop" title="停止共享"><i class="fas fa-phone-slash"></i> 停止共享</button></span>
      </div>
      <div class="ss-stage">
        <div class="ss-phone">
          <div class="ss-statusbar">
            <span id="ms-time">--:--</span>
            <span class="ss-sig"><i class="fas fa-signal"></i><i class="fas fa-wifi"></i><i class="fas fa-battery-three-quarters"></i><b id="ms-batt"></b></span>
          </div>
          <div class="ss-appwrap"><div class="ss-app" id="ms-app"><div class="ssapp-wait"><i class="fas fa-spinner fa-spin"></i> TA 正在接入…</div></div></div>
          <div class="ss-homeline idle"><span></span></div>
          <div class="ss-bubble hidden" id="ms-bubble"></div>
        </div>
        <div class="ss-hint">TA 正在浏览你的手机 · 随时可以停止共享</div>
      </div>`;
    document.body.appendChild(ov);

    const appEl = ov.querySelector('#ms-app');
    const bubbleEl = ov.querySelector('#ms-bubble');
    const startT = Date.now();
    let batt = 55 + Math.floor(Math.random() * 40);
    const fmt = (sec) => `${String(Math.floor(sec / 60)).padStart(2, '0')}:${String(sec % 60).padStart(2, '0')}`;

    const showMyBubble = (text) => {
      bubbleEl.textContent = '💬 ' + (text || ssPick(SCREEN_BUBBLES));
      bubbleEl.classList.remove('hidden');
      const t = setTimeout(() => bubbleEl.classList.add('hidden'), 4200);
      myScreenState.timers.push(t);
    };
    const renderView = (view) => {
      if (!myScreenState) return;
      myScreenState.view = view;
      appEl.innerHTML = ssAppHtml(view, s);
      appEl.style.animation = 'none'; void appEl.offsetWidth; appEl.style.animation = '';
    };
    const tickTime = () => {
      try { ov.querySelector('#ms-time').textContent = new Intl.DateTimeFormat('zh-CN', { hour: '2-digit', minute: '2-digit', hour12: false }).format(new Date()); }
      catch (e) { ov.querySelector('#ms-time').textContent = new Date().toTimeString().slice(0, 5); }
    };
    const tickBatt = () => { if (batt > 5) batt -= 1; ov.querySelector('#ms-batt').textContent = batt + '%'; };

    const stopMyShare = (byPeer) => {
      if (!myScreenState) return;
      myScreenState.stopped = true;
      myScreenState.timers.forEach(id => { clearInterval(id); clearTimeout(id); });
      ov.remove();
      myScreenState = null;
      Messaging.sendMessage({
        type: 'card', cardIcon: 'fa-mobile-screen-button', cardTitle: '屏幕共享',
        lines: [`TA 观看时长 ${fmt(Math.floor((Date.now() - startT) / 1000))}`, byPeer ? 'TA 看够了，主动停止了' : '我停止了共享']
      });
      if (byPeer) Core.Toast.show('TA 看够了你的屏幕', 'info');
    };

    // TA 开始浏览：主屏起步，每 20-35s 换页面，70% 概率评论
    const startBrowse = () => {
      if (!myScreenState || myScreenState.stopped) return;
      renderView('home'); tickTime(); tickBatt();
      showMyBubble(ssPick(MY_REACT.home));
      const addT = (id) => myScreenState.timers.push(id);
      addT(setInterval(tickTime, 30000));
      addT(setInterval(tickBatt, 45000));
      addT(setInterval(() => {
        if (!myScreenState || myScreenState.stopped) return;
        const v = ssPick(MY_BROWSE.filter(x => x !== myScreenState.view));
        renderView(v);
        if (Math.random() < 0.7) showMyBubble(ssPick(MY_REACT[v] || SCREEN_BUBBLES));
      }, 20000 + Math.floor(Math.random() * 15000)));
      addT(setInterval(() => showMyBubble(), 26000 + Math.floor(Math.random() * 20000)));
      addT(setTimeout(() => stopMyShare(true), 180000 + Math.floor(Math.random() * 180000)));
    };
    const answerId = setTimeout(startBrowse, 1200 + Math.floor(Math.random() * 1200));
    myScreenState.timers.push(answerId);

    ov.querySelector('#ms-stop').addEventListener('click', () => stopMyShare(false));
  }

  /* ==================== 初始化 ==================== */
  function init() {
    initPanel();
    const bind = (id, fn) => document.getElementById(id)?.addEventListener('click', fn);
    bind('btn-cards', openCards);
    bind('btn-quote', openQuotes);
    bind('btn-video', openVideoCall);
    bind('btn-screen', openPeerScreen);
  }

  return { init, openCards, openQuotes, openVideoCall, openPeerScreen, openMyScreenView, uploadSticker, cardRepliesFor, cardsOfKind, CARD_KINDS };
})();
