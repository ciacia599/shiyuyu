/* ============ 私语 · 第八批扩展 (留言 / 灵感) ============ */
const Features8 = (() => {

  /* ---- 数据惰性初始化 ---- */
  function ensureData() {
    const d = Core.State.data;
    d.notes = d.notes || [];
    d.inspirations = d.inspirations || [];
    d.dictWords = d.dictWords || [];   // 自定义词条 {id,word,py,def,ex}
    d.tree = d.tree || { water: 0, log: [] }; // 双人种树 {water, log:[{by,text,t}]}
    d.coDiaries = d.coDiaries || [];   // 一起写日记 {id,title,date,parts:[{by,text,t}]}
    d.aiCfg = d.aiCfg || { url: 'https://api.openai.com/v1/chat/completions', key: '', model: 'gpt-4o-mini' }; // AI 助手（OpenAI 兼容接口，独立于天气）
    d.myCity = d.myCity || '上海'; // 我的城市（用于距离计算）
    // 外卖（美团风分类）
    d.takeoutCats = d.takeoutCats || [
      { id: 'cat_noodle', name: '面食', items: [
        { id: Core.uid(), name: '红烧牛肉面', price: 28, icon: '🍜' },
        { id: Core.uid(), name: '螺蛳粉', price: 22, icon: '🍲' },
        { id: Core.uid(), name: '兰州拉面', price: 20, icon: '🍜' },
        { id: Core.uid(), name: '炸酱面', price: 18, icon: '🍝' }
      ]},
      { id: 'cat_drink', name: '奶茶咖啡饮料', items: [
        { id: Core.uid(), name: '珍珠奶茶', price: 18, icon: '🧋' },
        { id: Core.uid(), name: '美式咖啡', price: 15, icon: '☕' },
        { id: Core.uid(), name: '水果茶', price: 20, icon: '🍹' },
        { id: Core.uid(), name: '可乐', price: 6, icon: '🥤' }
      ]},
      { id: 'cat_snack', name: '小吃', items: [
        { id: Core.uid(), name: '炸串拼盘', price: 25, icon: '🍢' },
        { id: Core.uid(), name: '烤冷面', price: 12, icon: '🍳' },
        { id: Core.uid(), name: '手抓饼', price: 10, icon: '🥞' },
        { id: Core.uid(), name: '关东煮', price: 16, icon: '🍢' }
      ]},
      { id: 'cat_grocery', name: '杂货', items: [
        { id: Core.uid(), name: '泡面', price: 5, icon: '🍜' },
        { id: Core.uid(), name: '牛奶', price: 8, icon: '🥛' },
        { id: Core.uid(), name: '薯片', price: 12, icon: '🍟' },
        { id: Core.uid(), name: '水果拼盘', price: 20, icon: '🍎' }
      ]}
    ];
    d.travels = d.travels || defaultTravels();   // 旅行计划 {id,dest,way,spots:[],hotel,t,status,reviews:[]}（首次进入即有示例行程与评价）
    d.outfits = d.outfits || [];          // 衣服搭配/订单 {id,for:'peer'|'me',top,bottom,shoes,price,t}
    d.health = d.health || { me: { steps: 6800, sport: '慢跑 30min', sleep: 7.2, water: 1.8, heart: 72 }, peer: { steps: 5200, sport: '瑜伽 40min', sleep: 8.0, water: 1.5, heart: 68 } };
    // 世界书：角色设定（TA 可模仿角色对话）
    d.worldBook = d.worldBook || { characters: [], activeCharId: null };
    // 界面美化：背景图/气泡样式/颜色/头像框
    d.uiTheme = d.uiTheme || { bgImage: '', bubbleStyle: 'rounded', bubbleMe: '#95b8e8', bubbleOther: '#ffffff', textColor: '', avatarFrame: 'circle' };
    // 小手机（iPhone 界面）：主屏 App 列表 {id,name,icon,color,target,dock}
    if (!d.iosPhone) d.iosPhone = { apps: defaultIosApps(), launcher: true, v2: true, v3: true, v4: true, widgets: [] };
    d.vappCustom = d.vappCustom || {}; // 虚拟软件自定义内容 {kind:[{id,t,a}]}
    if (!d.iosPhone.v2) { // v2 迁移：补 3 个虚拟软件 + 主屏开关（只迁移一次，删除后不重建）
      d.iosPhone.v2 = true;
      if (d.iosPhone.launcher === undefined) d.iosPhone.launcher = true;
      if (!d.iosPhone.apps.some(a => String(a.target).startsWith('vapp:'))) {
        d.iosPhone.apps.push(
          { id: Core.uid(), name: '抖音', icon: 'fa-music', color: 'linear-gradient(135deg,#fe2c55,#161823)', target: 'vapp:douyin', dock: false },
          { id: Core.uid(), name: '小红书', icon: 'fa-book-open', color: 'linear-gradient(135deg,#ff2442,#c81e1e)', target: 'vapp:xhs', dock: false },
          { id: Core.uid(), name: '微博', icon: 'fa-comment-dots', color: 'linear-gradient(135deg,#ff8200,#e6162d)', target: 'vapp:weibo', dock: false }
        );
      }
    }
    if (!d.iosPhone.v3) { // v3 迁移：补 5 个新虚拟软件（按 target 去重，用户删过的不重建）
      d.iosPhone.v3 = true;
      [
        { name: 'B站', icon: 'fa-tv', color: 'linear-gradient(135deg,#00a1d6,#fb7299)', target: 'vapp:bilibili' },
        { name: '快手', icon: 'fa-bolt', color: 'linear-gradient(135deg,#ff7700,#ff4906)', target: 'vapp:kuaishou' },
        { name: '知乎', icon: 'fa-circle-question', color: 'linear-gradient(135deg,#0084ff,#004ea8)', target: 'vapp:zhihu' },
        { name: '网易云', icon: 'fa-headphones', color: 'linear-gradient(135deg,#e60026,#8f0909)', target: 'vapp:netease' },
        { name: '淘宝', icon: 'fa-bag-shopping', color: 'linear-gradient(135deg,#ff9000,#ff5000)', target: 'vapp:taobao' }
      ].forEach(v => {
        if (!d.iosPhone.apps.some(a => a.target === v.target)) {
          d.iosPhone.apps.push({ id: Core.uid(), name: v.name, icon: v.icon, color: v.color, target: v.target, dock: false });
        }
      });
    }
    if (!d.iosPhone.v4) { // v4 迁移：空间功能移出为主屏独立 App + 小组件数组（按 target 去重，删除后不重建）
      d.iosPhone.v4 = true;
      if (!Array.isArray(d.iosPhone.widgets)) d.iosPhone.widgets = [];
      if (!d.vappCustom) d.vappCustom = {};
      [
        { name: '纪念日', icon: 'fa-calendar-heart', color: IOS_COLORS[8], target: 'anniv' },
        { name: '词典', icon: 'fa-book-open', color: IOS_COLORS[1], target: 'dict' },
        { name: '种树', icon: 'fa-seedling', color: IOS_COLORS[10], target: 'tree' },
        { name: '写日记', icon: 'fa-book', color: IOS_COLORS[7], target: 'codiary' },
        { name: '距离', icon: 'fa-ruler-combined', color: IOS_COLORS[2], target: 'distance' },
        { name: '读书', icon: 'fa-book-open', color: IOS_COLORS[6], target: 'books' },
        { name: '格言', icon: 'fa-quote-right', color: IOS_COLORS[4], target: 'quote' },
        { name: '频率', icon: 'fa-heart-pulse', color: IOS_COLORS[8], target: 'peer' },
        { name: 'OC', icon: 'fa-id-badge', color: IOS_COLORS[3], target: 'oc' },
        { name: '显化', icon: 'fa-sun', color: IOS_COLORS[4], target: 'manifest' },
        { name: '系统', icon: 'fa-toolbox', color: IOS_COLORS[9], target: 'system' },
        { name: '穿梭', icon: 'fa-galaxy', color: IOS_COLORS[11], target: 'shift' },
        { name: '成年', icon: 'fa-fire', color: IOS_COLORS[6], target: 'adult' },
        { name: '桌宠', icon: 'fa-paw', color: IOS_COLORS[0], target: 'deskpet' }
      ].forEach(v => {
        if (!d.iosPhone.apps.some(a => a.target === v.target)) {
          d.iosPhone.apps.push({ id: Core.uid(), name: v.name, icon: v.icon, color: v.color, target: v.target, dock: false });
        }
      });
    }
    if (!d.iosPhone.v5) { // v5 迁移：主屏多页 + 壁纸/深色模式 + 控制中心
      d.iosPhone.v5 = true;
      const nonDock = (d.iosPhone.apps || []).filter(a => !a.dock).map(a => a.id);
      const PAGE = 20;
      d.iosPhone.pages = [];
      for (let i = 0; i < nonDock.length; i += PAGE) d.iosPhone.pages.push(nonDock.slice(i, i + PAGE));
      if (!d.iosPhone.pages.length) d.iosPhone.pages = [[]];
      d.iosPhone.wallpaper = d.iosPhone.wallpaper || '';
      d.iosPhone.dark = d.iosPhone.dark || false;
      d.iosPhone.cc = d.iosPhone.cc || { airplane: false, wifi: true, silent: false, bluetooth: true, data: true };
    }
    if (!d.iosPhone.v6) { // v6 迁移：第四十批新 App + 网易云升级为完整版
      d.iosPhone.v6 = true;
      (d.iosPhone.apps || []).forEach(a => { if (a.target === 'vapp:netease') a.target = 'netease'; });
      [
        { name: '英语', icon: 'fa-language', color: 'linear-gradient(135deg,#0a84ff,#5e5ce6)', target: 'english' },
        { name: '绘画', icon: 'fa-palette', color: 'linear-gradient(135deg,#ff6482,#bf5af2)', target: 'paint' },
        { name: '学习', icon: 'fa-graduation-cap', color: 'linear-gradient(135deg,#30d158,#64d2ff)', target: 'study' },
        { name: '打卡', icon: 'fa-calendar-check', color: 'linear-gradient(135deg,#ffd60a,#ff9f0a)', target: 'studylog' },
        { name: '喝水', icon: 'fa-glass-water', color: 'linear-gradient(135deg,#64d2ff,#0a84ff)', target: 'water' },
        { name: '睡眠', icon: 'fa-moon', color: 'linear-gradient(135deg,#5e5ce6,#3634a3)', target: 'sleep' },
        { name: '运动', icon: 'fa-person-running', color: 'linear-gradient(135deg,#34c759,#128c46)', target: 'sport' }
      ].forEach(v => {
        if ((d.iosPhone.apps || []).some(a => a.target === v.target)) return;
        const app = { id: Core.uid(), name: v.name, icon: v.icon, color: v.color, target: v.target, dock: false };
        d.iosPhone.apps.push(app);
        const pages = d.iosPhone.pages = d.iosPhone.pages && d.iosPhone.pages.length ? d.iosPhone.pages : [[]];
        let last = pages[pages.length - 1];
        if (last.length >= 20) { last = []; pages.push(last); }
        last.push(app.id);
      });
    }
    if (!d.iosPhone.v7) { // v7 迁移：第四十二批新 App（角色卡/模拟器/异世界/文游/论坛）
      d.iosPhone.v7 = true;
      [
        { name: '角色卡', icon: 'fa-address-card', color: IOS_COLORS[3], target: 'charcard' },
        { name: '模拟器', icon: 'fa-user-astronaut', color: IOS_COLORS[11], target: 'simulator' },
        { name: '异世界', icon: 'fa-hat-wizard', color: IOS_COLORS[7], target: 'isekai' },
        { name: '文游', icon: 'fa-dice-d20', color: IOS_COLORS[1], target: 'textgame' },
        { name: '论坛', icon: 'fa-comments', color: IOS_COLORS[2], target: 'forum' }
      ].forEach(v => {
        if ((d.iosPhone.apps || []).some(a => a.target === v.target)) return;
        const app = { id: Core.uid(), name: v.name, icon: v.icon, color: v.color, target: v.target, dock: false };
        d.iosPhone.apps.push(app);
        const pages = d.iosPhone.pages = d.iosPhone.pages && d.iosPhone.pages.length ? d.iosPhone.pages : [[]];
        let last = pages[pages.length - 1];
        if (last.length >= 20) { last = []; pages.push(last); }
        last.push(app.id);
      });
    }
    if (!d.iosPhone.v8) { // v8 迁移：第四十二批 P1 新 App（广场/匿名匹配/同人文/AI助手）
      d.iosPhone.v8 = true;
      [
        { name: '广场', icon: 'fa-hashtag', color: IOS_COLORS[5], target: 'square' },
        { name: '匿名匹配', icon: 'fa-mask', color: IOS_COLORS[9], target: 'anon' },
        { name: '同人文', icon: 'fa-feather', color: IOS_COLORS[8], target: 'fanfic' },
        { name: 'AI助手', icon: 'fa-wand-magic-sparkles', color: IOS_COLORS[3], target: 'assistant' }
      ].forEach(v => {
        if ((d.iosPhone.apps || []).some(a => a.target === v.target)) return;
        const app = { id: Core.uid(), name: v.name, icon: v.icon, color: v.color, target: v.target, dock: false };
        d.iosPhone.apps.push(app);
        const pages = d.iosPhone.pages = d.iosPhone.pages && d.iosPhone.pages.length ? d.iosPhone.pages : [[]];
        let last = pages[pages.length - 1];
        if (last.length >= 20) { last = []; pages.push(last); }
        last.push(app.id);
      });
    }
    if (!d.iosPhone.v9) { // v9 迁移：第四十二批 P2 新 App（亲密/回忆/MCP工具）
      d.iosPhone.v9 = true;
      [
        { name: '亲密', icon: 'fa-heart', color: IOS_COLORS[6], target: 'intimate' },
        { name: '回忆', icon: 'fa-box-archive', color: IOS_COLORS[7], target: 'memories' },
        { name: 'MCP工具', icon: 'fa-plug', color: IOS_COLORS[3], target: 'mcptools' }
      ].forEach(v => {
        if ((d.iosPhone.apps || []).some(a => a.target === v.target)) return;
        const app = { id: Core.uid(), name: v.name, icon: v.icon, color: v.color, target: v.target, dock: false };
        d.iosPhone.apps.push(app);
        const pages = d.iosPhone.pages = d.iosPhone.pages && d.iosPhone.pages.length ? d.iosPhone.pages : [[]];
        let last = pages[pages.length - 1];
        if (last.length >= 20) { last = []; pages.push(last); }
        last.push(app.id);
      });
    }
    if (!d.iosPhone.v10) { // v10 迁移：补「衣服搭配」App 图标（功能已存在但主屏缺图标）
      d.iosPhone.v10 = true;
      if (!(d.iosPhone.apps || []).some(a => a.target === 'outfit')) {
        const app = { id: Core.uid(), name: '衣服搭配', icon: 'fa-shirt', color: IOS_COLORS[5], target: 'outfit', dock: false };
        d.iosPhone.apps.push(app);
        const pages = d.iosPhone.pages = d.iosPhone.pages && d.iosPhone.pages.length ? d.iosPhone.pages : [[]];
        let last = pages[pages.length - 1];
        if (last.length >= 20) { last = []; pages.push(last); }
        last.push(app.id);
      }
    }
    if (!d.iosPhone.v11) { // v11 迁移：聊天玩法 App（观影/听歌/读书/游戏/提问/疑惑解答）
      d.iosPhone.v11 = true;
      if (!(d.iosPhone.apps || []).some(a => a.target === 'chatfun')) {
        const app = { id: Core.uid(), name: '聊天玩法', icon: 'fa-dice', color: IOS_COLORS[4], target: 'chatfun', dock: false };
        d.iosPhone.apps.push(app);
        const pages = d.iosPhone.pages = d.iosPhone.pages && d.iosPhone.pages.length ? d.iosPhone.pages : [[]];
        let last = pages[pages.length - 1];
        if (last.length >= 20) { last = []; pages.push(last); }
        last.push(app.id);
      }
    }
    d.adultMode = d.adultMode || { enabled: false };
    d.peerAdultPool = d.peerAdultPool || []; // 自定义亲密消息库 {id,text}（空则用内置）
    // 拍一拍：自定义后缀（我拍TA / TA拍我）
    d.patPat = d.patPat || { mine: '的肩膀，说了声晚安', peer: '的脑袋，说想我了' };
    d.kaomojis = d.kaomojis || []; // 自定义颜文字 {id,text}
    // 桌面桌宠
    d.deskPet = d.deskPet || { enabled: false, skin: '🐱', x: null, y: null };
    return d;
  }

  /* ---- 界面美化：应用主题到 DOM ---- */
  function applyUiTheme() {
    const d = ensureData();
    const t = d.uiTheme;
    let style = document.getElementById('ui-theme-style');
    if (!style) { style = document.createElement('style'); style.id = 'ui-theme-style'; document.head.appendChild(style); }
    const css = [];
    // 聊天背景：会话级 s.bg 优先，否则用全局 t.bgImage
    const msgBox = document.getElementById('messages');
    if (msgBox) {
      const curSid = Core.State.currentChatId;
      const sessBg = curSid ? d.sessions?.[curSid]?.bg : null;
      const bg = sessBg || t.bgImage || '';
      if (bg.startsWith('css:')) {
        msgBox.style.backgroundImage = bg.slice(4);
      } else {
        msgBox.style.backgroundImage = bg ? `url("${bg}")` : '';
      }
      msgBox.style.backgroundSize = 'cover';
      msgBox.style.backgroundPosition = 'center';
      msgBox.style.backgroundAttachment = 'fixed';
    }
    // 气泡颜色 / 文字颜色
    if (t.bubbleMe) css.push(`:root { --c-bubble-me: ${t.bubbleMe}; }`);
    if (t.bubbleOther) css.push(`:root { --c-bubble-other: ${t.bubbleOther}; }`);
    if (t.textColor) css.push(`:root { --c-text: ${t.textColor}; }`);
    // 气泡样式
    document.documentElement.classList.toggle('bubble-wechat', t.bubbleStyle === 'wechat');
    document.documentElement.classList.toggle('bubble-rect', t.bubbleStyle === 'rect');
    // 头像框
    const af = t.avatarFrame || 'circle';
    document.documentElement.style.setProperty('--avatar-radius', af === 'square' ? '8px' : af === 'rounded' ? '12px' : '50%');
    document.documentElement.style.setProperty('--avatar-ring', af === 'ring' ? '0 0 0 3px var(--c-accent-deep), 0 0 0 5px #fff' : 'none');
    // 自定义 CSS（界面美化·导入代码）
    if (t.customCss) css.push(t.customCss);
    style.textContent = css.join('\n');
  }

  const esc = (s) => UI.escapeHtml(String(s ?? ''));
  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];

  function currentPeer() {
    const sid = Core.State.currentChatId;
    if (!sid) return null;
    const s = Core.State.data.sessions[sid];
    if (!s || s.type !== 'private') return null;
    return { sid, peer: s.members.find(x => x !== Core.State.user.username) || null };
  }
  function peerName(peer) {
    return (Core.State.data.contacts || []).find(c => c.username === peer)?.nickname
      || Core.Auth.getUser(peer)?.nickname || peer;
  }
  function requirePrivateChat() {
    const ctx = currentPeer();
    if (!ctx || !ctx.peer) { Core.Toast.show('请先打开一个私聊会话', 'error'); return null; }
    return ctx;
  }

  /* ---- 旅行预置示例：首次进入旅行页即有行程与路线评价，无需先规划 ---- */
  function defaultTravels() {
    const mkRev = (by, stars, text, daysAgo) => ({ id: Core.uid(), by, stars, text, t: Core.now() - daysAgo * 86400000 });
    return [
      {
        id: Core.uid(), dest: '三亚', way: '飞机', spots: ['天涯海角', '亚龙湾', '蜈支洲岛'], hotel: '海景大床房 ¥680/晚',
        status: 'done', t: Core.now() - 21 * 86400000,
        reviews: [mkRev('me', 5, '海边日落太治愈了，蜈支洲岛浮潜值得一去', 20), mkRev('peer', 4, '海鲜很新鲜，就是晒得有点黑哈哈', 19)]
      },
      {
        id: Core.uid(), dest: '京都', way: '飞机', spots: ['清水寺', '伏见稻荷', '岚山竹林'], hotel: '町屋民宿 ¥520/晚',
        status: 'done', t: Core.now() - 90 * 86400000,
        reviews: [mkRev('peer', 5, '秋天来最好，枫叶红得刚好，岚山小火车一定要坐', 89)]
      },
      {
        id: Core.uid(), dest: '成都', way: '高铁', spots: ['宽窄巷子', '大熊猫基地', '都江堰'], hotel: '春熙路附近民宿 ¥300/晚',
        status: 'done', t: Core.now() - 45 * 86400000,
        reviews: [mkRev('me', 4, '火锅吃到扶墙出，熊猫基地记得早点去排队', 44)]
      }
    ];
  }

  /* ==================== 留言 ==================== */
  const NOTE_REPLY_FALLBACK = [
    '收到你的留言啦，我会慢慢看的～',
    '看到你的留言了，心里暖暖的。',
    '留言已查收，想我了就随时来找我呀。',
    '嗯！我把这句话存起来了。'
  ];
  let notesCtx = null; // 当前打开的留言箱上下文 { sid, peer, tab, overlay, render }

  function openNotes() {
    const ctx = requirePrivateChat();
    if (!ctx) return;
    const { sid, peer } = ctx;
    const { overlay, close } = UI.modal({
      title: '📝 留言箱 · ' + peerName(peer),
      body: `
        <div class="f8-tabs">
          <button type="button" class="f8-tab selected" data-ntab="inbox">📥 TA的留言 <span class="f8-badge" id="nt-unread">0</span></button>
          <button type="button" class="f8-tab" data-ntab="write">✍️ 我要留言</button>
        </div>
        <div id="nt-inbox-page"></div>
        <div id="nt-write-page" class="hidden">
          <label class="f2-label">给 TA 留句话（TA 会在聊天里收到，也会存进这个留言箱）</label>
          <textarea id="nt-text" class="f2-textarea" rows="5" maxlength="600" placeholder="例如：今晚我可能睡得晚，别等我啦～"></textarea>
          <div class="nt-count"><span id="nt-len">0</span>/600</div>
          <button class="btn-primary" id="nt-send" style="width:100%;margin-top:8px"><i class="fas fa-paper-plane"></i> 投递留言</button>
        </div>`,
      footer: `<button class="btn-ghost" data-close>关闭</button>`,
      size: 'modal-lg'
    });
    overlay.querySelector('[data-close]').addEventListener('click', () => { notesCtx = null; close(); });

    notesCtx = { sid, peer, overlay, tab: 'inbox' };

    function switchTab(tab) {
      notesCtx.tab = tab;
      overlay.querySelectorAll('[data-ntab]').forEach(b => b.classList.toggle('selected', b.dataset.ntab === tab));
      overlay.querySelector('#nt-inbox-page').classList.toggle('hidden', tab !== 'inbox');
      overlay.querySelector('#nt-write-page').classList.toggle('hidden', tab !== 'write');
      if (tab === 'inbox') renderInbox();
    }
    overlay.querySelectorAll('[data-ntab]').forEach(b => b.addEventListener('click', () => switchTab(b.dataset.ntab)));

    const ta = overlay.querySelector('#nt-text');
    const lenEl = overlay.querySelector('#nt-len');
    ta.addEventListener('input', () => { lenEl.textContent = ta.value.length; });

    overlay.querySelector('#nt-send').addEventListener('click', () => {
      const body = ta.value.trim();
      if (!body) { Core.Toast.show('写点什么再投递吧', 'error'); return; }
      sendMyNote(sid, peer, body);
      ta.value = ''; lenEl.textContent = '0';
      switchTab('inbox');
    });

    function renderInbox() {
      const d = ensureData();
      const list = d.notes
        .filter(n => n.peer === peer || n.from === peer || n.to === peer)
        .sort((a, b) => b.time - a.time);
      const unread = list.filter(n => n.from === peer && !n.read).length;
      const badge = overlay.querySelector('#nt-unread');
      badge.textContent = unread;
      badge.classList.toggle('hidden', !unread);
      const me = Core.State.user.username;
      const page = overlay.querySelector('#nt-inbox-page');
      page.innerHTML = list.length ? `<div class="f8-list">${list.map(n => {
        const mine = n.from === me;
        return `
        <div class="f8-note ${mine ? 'mine' : ''} ${!mine && !n.read ? 'unread' : ''}" data-nid="${n.id}">
          <div class="f8-note-head">
            <span>${mine ? '✍️ 我留给 TA' : '📝 TA 留给我'}${!mine && !n.read ? ' <span class="f8-dot"></span>' : ''}</span>
            <span class="f8-note-time">${UI.fmtTime(n.time)}</span>
          </div>
          <div class="f8-note-body">${esc(n.body)}</div>
          <div class="f8-note-ops">
            <button class="f8-link" data-nopen="${n.id}">${n.body.length > 60 ? '展开全文' : '查看'}</button>
            <button class="f8-link f8-danger" data-ndel="${n.id}">删除</button>
          </div>
        </div>`;
      }).join('')}</div>`
        : '<p style="color:var(--c-text-faint);text-align:center;padding:20px 0">还没有留言，去给 TA 写一条吧～<br>TA 也可能在「对方主动频率」开启后主动给你留言</p>';

      page.querySelectorAll('[data-nopen]').forEach(b => b.addEventListener('click', () => {
        const n = d.notes.find(x => x.id === b.dataset.nopen);
        if (!n) return;
        if (n.from !== me && !n.read) { n.read = true; Core.State.save(); renderInbox(); }
        Features7.openDetail({ kind: 'note', title: n.from === me ? '✍️ 我的留言' : '📝 TA的留言', body: n.body, peer: n.from === me ? peerName(peer) : peerName(n.from), t: n.time });
      }));
      page.querySelectorAll('[data-ndel]').forEach(b => b.addEventListener('click', () => {
        d.notes = d.notes.filter(x => x.id !== b.dataset.ndel);
        Core.State.save();
        renderInbox();
      }));
    }

    notesCtx.render = renderInbox;
    switchTab('inbox');
  }

  /* 我给 TA 留言：存箱 + 卡片进聊天 + TA 稍后文字回复（回复也只用字卡） */
  function sendMyNote(sid, peer, body) {
    const d = ensureData();
    const now = Core.now();
    d.notes.push({ id: Core.uid(), from: Core.State.user.username, to: peer, peer, body, time: now, read: true });
    Core.State.save();
    Messaging.sendMessage({
      type: 'card', cardIcon: 'fa-note-sticky', cardTitle: '✍️ 我的留言',
      lines: [body.length > 40 ? body.slice(0, 40) + '…' : body, '点击查看全文'],
      detail: { kind: 'note', title: '✍️ 我的留言', body, peer: peerName(peer), t: now }
    });
    Core.Toast.show('留言已投递 📝', 'success');
    setTimeout(() => {
      if (Core.State.currentChatId !== sid) return;
      const pool = (typeof Features5 !== 'undefined' && Features5.cardRepliesFor) ? Features5.cardRepliesFor(peer) : [];
      const text = pool.length ? pick(pool) : pick(NOTE_REPLY_FALLBACK);
      Core.State.addMessage(sid, {
        id: Core.uid(), from: peer, to: Core.State.user.username,
        type: 'text', text, time: Core.now(), status: 'delivered'
      });
      UI.renderMessages(sid);
      UI.renderSessions(document.getElementById('session-search').value);
    }, 1200 + Math.random() * 1300);
  }

  /* TA 主动留言到达时刷新已打开的留言箱 */
  function refreshNotes() {
    if (notesCtx && document.contains(notesCtx.overlay) && notesCtx.tab === 'inbox') {
      try { notesCtx.render(); } catch (e) {}
    }
  }

  /* ==================== 灵感 ==================== */
  const INSPIRATION_BANK = [
    { cat: '暖心', text: '给一个很久没联系的朋友发一句：突然想起你了，最近好吗？' },
    { cat: '暖心', text: '今天对遇到的第一位服务人员说声谢谢，并看着对方的眼睛微笑。' },
    { cat: '暖心', text: '给未来的自己写一张明信片，约好一年后再拆开。' },
    { cat: '暖心', text: '把今天别人夸你的一句话记下来，失落的时候翻一翻。' },
    { cat: '暖心', text: '选一首你们共同回忆的歌，分享给那个重要的人。' },
    { cat: '暖心', text: '睡前想三件今天发生的小好事，再小都算。' },
    { cat: '生活', text: '回家路上绕一条没走过的小路，留意三个以前没注意到的东西。' },
    { cat: '生活', text: '今晚给自己做一顿摆盘认真的饭，哪怕只是一碗面。' },
    { cat: '生活', text: '整理一个抽屉：扔掉三样东西，把留下的摆整齐。' },
    { cat: '生活', text: '挑一个傍晚去看日落，不带耳机，只带一杯喝的。' },
    { cat: '生活', text: '今天提前半小时睡觉，把手机放在够不到的地方。' },
    { cat: '生活', text: '学做一道新菜，把厨房弄得一团糟也没关系。' },
    { cat: '生活', text: '不带目的地坐一趟公交，在感兴趣的站下车走走。' },
    { cat: '生活', text: '给房间换个布置：移动一件家具，或添一束便宜的花。' },
    { cat: '创意', text: '用「如果颜色会说话」为开头，写十行不需要给任何人看的文字。' },
    { cat: '创意', text: '随手拍五张同一个颜色的东西，拼成一组照片。' },
    { cat: '创意', text: '用三个随机词编一个一分钟故事，讲给 TA 听。' },
    { cat: '创意', text: '画一幅只允许用三种颜色的画，主题是「今天的心情」。' },
    { cat: '创意', text: '给常用的一件物品写一段自我介绍（以它的口吻）。' },
    { cat: '创意', text: '录一段 30 秒的环境音：雨声、车流、或者你自己的哼歌声。' },
    { cat: '创意', text: '把今天梦到的、或者走神时想到的荒诞画面写成一句话。' },
    { cat: '创意', text: '用左手（非惯用手）画一幅简笔画，看看它想表达什么。' },
    { cat: '写作', text: '以「那天之后，我再没有……」为开头写一段文字，写满三行就好。' },
    { cat: '写作', text: '描写你现在窗外的声音，不许出现「好听」「安静」这类词。' },
    { cat: '写作', text: '给 10 岁的自己写一封信，告诉 TA 一件以后才会懂的事。' },
    { cat: '写作', text: '用五种感官各写一句话，描述「周末的早晨」。' },
    { cat: '写作', text: '写一段两个人久别重逢的对话，不写「好久不见」。' },
    { cat: '写作', text: '把今天最想记住的瞬间写成三行小诗，发给想分享的人。' },
    { cat: '小挑战', text: '今天主动和一位不太熟的人聊够三句话。' },
    { cat: '小挑战', text: '列出十个你欣赏自己的点，不许写「没有」。' },
    { cat: '小挑战', text: '今天做一件一直拖着的小事，只做十分钟就可以停。' },
    { cat: '小挑战', text: '用散步代替一次刷手机，出门前不带任何目的。' },
    { cat: '小挑战', text: '对镜子里的自己认真说一句鼓励的话，不许笑场。' },
    { cat: '小挑战', text: '今天尝一种没吃过的食物或饮料，写下第一口的感受。' }
  ];
  let lastInspIdx = -1;
  let inspCtx = null;

  function drawPool() {
    const d = ensureData();
    return [...INSPIRATION_BANK.map((x, i) => ({ text: x.text, cat: x.cat, mine: false, key: 'b' + i })),
            ...d.inspirations.map(x => ({ text: x.text, cat: x.cat || '我的灵感', mine: true, key: 'm' + x.id, fav: x.fav, id: x.id }))];
  }

  function openInspiration() {
    ensureData();
    const { overlay, close } = UI.modal({
      title: '💡 灵感',
      body: `
        <div class="f8-tabs">
          <button type="button" class="f8-tab selected" data-itab="draw">🎲 抽灵感</button>
          <button type="button" class="f8-tab" data-itab="mine">📚 我的灵感库 <span class="f8-badge" id="ip-count">0</span></button>
        </div>
        <div id="ip-draw-page"></div>
        <div id="ip-mine-page" class="hidden"></div>`,
      footer: `<button class="btn-ghost" data-close>关闭</button>`,
      size: 'modal-lg'
    });
    overlay.querySelector('[data-close]').addEventListener('click', () => { inspCtx = null; close(); });
    inspCtx = { overlay };

    function renderDraw() {
      const pool = drawPool();
      if (lastInspIdx < 0 || lastInspIdx >= pool.length) lastInspIdx = Math.floor(Math.random() * pool.length);
      const cur = pool[lastInspIdx];
      const page = overlay.querySelector('#ip-draw-page');
      page.innerHTML = `
        <div class="insp-hero">
          <div class="insp-cat">${esc(cur.cat)}</div>
          <div class="insp-text">${esc(cur.text)}</div>
        </div>
        <div style="display:flex;gap:8px;margin-top:12px">
          <button class="btn-primary" id="ip-shuffle" style="flex:1"><i class="fas fa-shuffle"></i> 换一个</button>
          <button class="btn-ghost" id="ip-fav" title="收藏进我的灵感库"><i class="fas fa-star"></i> 收藏</button>
          <button class="btn-ghost" id="ip-send" title="发送到聊天"><i class="fas fa-paper-plane"></i></button>
        </div>
        <p class="insp-tip">抽到喜欢的灵感可以收藏；你收藏/添加的灵感以后也会被抽中。</p>`;
      overlay.querySelector('#ip-shuffle').addEventListener('click', () => {
        if (pool.length <= 1) { lastInspIdx = 0; return; }
        let n; do { n = Math.floor(Math.random() * pool.length); } while (n === lastInspIdx);
        lastInspIdx = n;
        renderDraw();
      });
      overlay.querySelector('#ip-fav').addEventListener('click', () => {
        if (cur.mine) { Core.Toast.show('这条已经在你的灵感库啦', 'success'); return; }
        saveInspiration(cur.text, cur.cat);
        Core.Toast.show('已收藏进灵感库 ⭐', 'success');
      });
      overlay.querySelector('#ip-send').addEventListener('click', () => sendInspiration(cur));
    }

    function renderMine() {
      const d = ensureData();
      const page = overlay.querySelector('#ip-mine-page');
      overlay.querySelector('#ip-count').textContent = d.inspirations.length;
      page.innerHTML = `
        <label class="f2-label">添加自己的灵感</label>
        <textarea id="ip-addtext" class="f2-textarea" rows="3" maxlength="300" placeholder="写下一个灵感、点子或想做的小事…"></textarea>
        <div style="display:flex;gap:8px;margin:8px 0">
          <input type="text" id="ip-addcat" class="f2-input" placeholder="标签（如：旅行/写作，可留空）" style="flex:1">
          <button class="btn-primary" id="ip-add"><i class="fas fa-plus"></i> 保存</button>
        </div>
        ${d.inspirations.length ? `<div class="f8-list">${d.inspirations.map(x => `
          <div class="f8-insp ${x.fav ? 'fav' : ''}">
            <div class="f8-insp-main">
              <div class="f8-note-body">${esc(x.text)}</div>
              <div class="f8-note-head"><span class="insp-cat-mini">${esc(x.cat || '我的灵感')}</span><span class="f8-note-time">${UI.fmtTime(x.t)}</span></div>
            </div>
            <button class="icon-btn" data-ifav="${x.id}" title="${x.fav ? '取消星标' : '星标'}"><i class="fas fa-star"></i></button>
            <button class="icon-btn" data-isend="${x.id}" title="发送到聊天"><i class="fas fa-paper-plane"></i></button>
            <button class="icon-btn f2-del" data-idel="${x.id}" title="删除"><i class="fas fa-trash-can"></i></button>
          </div>`).join('')}</div>`
          : '<p style="color:var(--c-text-faint);text-align:center;padding:16px 0">灵感库还是空的，抽到好灵感记得收藏～</p>'}`;
      overlay.querySelector('#ip-add').addEventListener('click', () => {
        const text = overlay.querySelector('#ip-addtext').value.trim();
        if (!text) { Core.Toast.show('先写下灵感内容', 'error'); return; }
        const cat = overlay.querySelector('#ip-addcat').value.trim();
        saveInspiration(text, cat);
        Core.Toast.show('灵感已入库 💡', 'success');
        renderMine();
      });
      page.querySelectorAll('[data-ifav]').forEach(b => b.addEventListener('click', () => {
        const x = d.inspirations.find(i => i.id === b.dataset.ifav);
        if (x) { x.fav = !x.fav; Core.State.save(); renderMine(); }
      }));
      page.querySelectorAll('[data-isend]').forEach(b => b.addEventListener('click', () => {
        const x = d.inspirations.find(i => i.id === b.dataset.isend);
        if (x) sendInspiration({ text: x.text, cat: x.cat || '我的灵感' });
      }));
      page.querySelectorAll('[data-idel]').forEach(b => b.addEventListener('click', () => {
        d.inspirations = d.inspirations.filter(i => i.id !== b.dataset.idel);
        Core.State.save();
        renderMine();
      }));
    }

    function saveInspiration(text, cat) {
      const d = ensureData();
      if (d.inspirations.some(i => i.text === text)) return;
      d.inspirations.unshift({ id: Core.uid(), text, cat: cat || '我的灵感', t: Core.now(), fav: false });
      Core.State.save();
    }
    function sendInspiration(cur) {
      if (!requirePrivateChat()) return;
      Messaging.sendMessage({
        type: 'card', cardIcon: 'fa-lightbulb', cardTitle: '💡 灵感',
        lines: [cur.text, '——' + (cur.cat || '灵感')],
        detail: { kind: 'inspiration', title: '💡 灵感 · ' + (cur.cat || ''), body: cur.text, t: Core.now() }
      });
      Core.Toast.show('灵感已发送', 'success');
    }

    overlay.querySelectorAll('[data-itab]').forEach(b => b.addEventListener('click', () => {
      const tab = b.dataset.itab;
      overlay.querySelectorAll('[data-itab]').forEach(x => x.classList.toggle('selected', x === b));
      overlay.querySelector('#ip-draw-page').classList.toggle('hidden', tab !== 'draw');
      overlay.querySelector('#ip-mine-page').classList.toggle('hidden', tab !== 'mine');
      if (tab === 'mine') renderMine();
    }));
    renderDraw();
  }

  /* ==================== 纪念日 ==================== */
  function ensureAnniversaries(d) {
    d.anniversaries = d.anniversaries || [];
  }

  function annivDays(a) {
    const today = new Date(); today.setHours(0,0,0,0);
    const [y, m, d] = a.date.split('-').map(Number);
    const target = new Date(y, m - 1, d); target.setHours(0,0,0,0);
    if (a.type === 'countup') {
      // 累计：从起始日期到今天总天数（与是否每年无关）
      const diff = Math.floor((today - target) / 86400000);
      return { days: Math.max(0, diff), label: '已过' };
    } else {
      // 倒计时：距离目标日期还有几天（可勾选每年重复）
      let next = new Date(today.getFullYear(), m - 1, d);
      if (a.annual && next < today) next.setFullYear(today.getFullYear() + 1);
      if (!a.annual && next < today) next = target; // 非每年且已过，仍显示已过天数
      const diff = Math.floor((next - today) / 86400000);
      return { days: Math.max(0, diff), label: diff >= 0 ? '还有' : '已过' };
    }
  }

  function openAnniversaries() {
    const d = ensureData();
    ensureAnniversaries(d);
    const { overlay, close } = UI.modal({
      title: '🎀 纪念日',
      body: `
        <div class="f2-chip-row" id="an-cat-chips">
          <button type="button" class="f2-chip selectable selected" data-anf="all">全部</button>
          <button type="button" class="f2-chip selectable" data-anf="countdown">⏳ 倒计时</button>
          <button type="button" class="f2-chip selectable" data-anf="countup">📅 累计</button>
        </div>
        <div class="f8-list" id="an-list"></div>
        <div style="display:flex;gap:8px;margin-top:10px">
          <button class="btn-primary" id="an-add" style="flex:1"><i class="fas fa-plus"></i> 添加纪念日</button>
        </div>`,
      footer: `<button class="btn-ghost" data-close>关闭</button>`,
      size: 'modal-xl'
    });
    overlay.querySelector('[data-close]').addEventListener('click', close);
    let f = 'all';
    function render() {
      const list = overlay.querySelector('#an-list');
      const items = d.anniversaries.filter(a => f === 'all' || a.type === f).sort((a, b) => {
        const da = annivDays(a), db = annivDays(b);
        return a.type === 'countdown' ? da.days - db.days : db.days - da.days;
      });
      list.innerHTML = items.length ? items.map(a => {
        const { days, label } = annivDays(a);
        const badgeColor = a.type === 'countdown' ? (days <= 7 ? 'var(--c-red,#e07a7a)' : days <= 30 ? '#e0a878' : 'var(--c-green,#82b894)') : 'var(--c-accent-deep)';
        return `
        <div class="f8-insp">
          <div class="f8-insp-main">
            <div class="f8-note-body">${esc(a.icon || '💝')} ${esc(a.title)}</div>
            <div class="f8-note-head">
              <span style="display:inline-flex;align-items:center;gap:6px">
                <span style="font-size:22px;font-weight:700;color:${badgeColor}">${days}</span>
                <span style="font-size:13px;color:var(--c-text-soft)">天 ${label}</span>
              </span>
              <span class="f8-note-time">${esc(a.date)}${a.annual ? '（每年）' : ''} ${a.note ? '· ' + esc(a.note) : ''}</span>
            </div>
          </div>
          <button class="icon-btn" data-asedit="${a.id}" title="编辑"><i class="fas fa-pen"></i></button>
          <button class="icon-btn" data-asend="${a.id}" title="发送到聊天"><i class="fas fa-paper-plane"></i></button>
          <button class="icon-btn f2-del" data-asdel="${a.id}" title="删除"><i class="fas fa-trash-can"></i></button>
        </div>`;
      }).join('') : '<p style="color:var(--c-text-faint);text-align:center;padding:20px 0">还没有纪念日，点击上方添加吧～</p>';

      list.querySelectorAll('[data-asedit]').forEach(b => b.addEventListener('click', () => editAnniv(b.dataset.asedit, render)));
      list.querySelectorAll('[data-asdel]').forEach(b => b.addEventListener('click', () => {
        d.anniversaries = d.anniversaries.filter(x => x.id !== b.dataset.asdel);
        Core.State.save(); render();
      }));
      list.querySelectorAll('[data-asend]').forEach(b => b.addEventListener('click', () => {
        const a = d.anniversaries.find(x => x.id === b.dataset.asend);
        if (!a) return;
        const { days, label } = annivDays(a);
        if (!requirePrivateChat()) return;
        Messaging.sendMessage({
          type: 'card', cardIcon: 'fa-calendar-heart', cardTitle: '🎀 ' + (a.type === 'countdown' ? '倒计时' : '纪念日'),
          lines: [`${esc(a.icon || '💝')} ${esc(a.title)}`, `${days} 天 ${label} · ${esc(a.date)}`],
          detail: { kind: 'anniv', title: a.title, body: a.date + (a.annual ? '（每年重复）' : '') + String.fromCharCode(10) + label + days + ' 天' + (a.note ? String.fromCharCode(10) + a.note : ''), t: Core.now() }
        });
        Core.Toast.show('纪念日已发送', 'success');
      }));
    }
    overlay.querySelector('#an-add').addEventListener('click', () => editAnniv(null, render));
    overlay.querySelector('#an-cat-chips').addEventListener('click', (e) => {
      const t = e.target.closest('[data-anf]');
      if (!t) return;
      f = t.dataset.anf;
      overlay.querySelectorAll('#an-cat-chips .f2-chip').forEach(x => x.classList.toggle('selected', x === t));
      render();
    });
    render();
  }

  function editAnniv(id, onDone) {
    const d = ensureData();
    ensureAnniversaries(d);
    const a = id ? d.anniversaries.find(x => x.id === id) : { id: Core.uid(), title: '', date: '', type: 'countup', icon: '💝', annual: true, note: '' };
    const em = UI.modal({
      title: id ? '编辑纪念日' : '添加纪念日',
      body: `
        <label class="f2-label">名称</label>
        <input type="text" id="an-title" class="f2-input" value="${esc(a.title)}" placeholder="例如：在一起、生日">
        <label class="f2-label">日期</label>
        <input type="date" id="an-date" class="f2-input" value="${esc(a.date)}">
        <label class="f2-label">图标（可留空，默认💝）</label>
        <input type="text" id="an-icon" class="f2-input" value="${esc(a.icon || '💝')}" maxlength="2" placeholder="💝">
        <label class="f2-label">类型</label>
        <div class="f2-chip-row">
          <button type="button" class="f2-chip selectable ${a.type === 'countup' ? 'selected' : ''}" data-ant="countup">📅 累计天数（从这天开始算起）</button>
          <button type="button" class="f2-chip selectable ${a.type !== 'countup' ? 'selected' : ''}" data-ant="countdown">⏳ 倒计时（距离这天还有几天）</button>
        </div>
        <label class="f2-label" id="an-annual-label">是否每年重复</label>
        <div class="f2-chip-row" id="an-annual-row">
          <button type="button" class="f2-chip selectable ${a.annual ? 'selected' : ''}" data-anr="1">是</button>
          <button type="button" class="f2-chip selectable ${!a.annual ? 'selected' : ''}" data-anr="0">否</button>
        </div>
        <label class="f2-label">备注（可留空）</label>
        <input type="text" id="an-note" class="f2-input" value="${esc(a.note)}" placeholder="例如：希望你永远开心">`,
      footer: `<button class="btn-ghost" data-close>取消</button><button class="btn-primary" id="an-save">保存</button>`,
      size: 'modal-lg'
    });
    let type = a.type || 'countup';
    let annual = !!a.annual;
    em.overlay.querySelector('[data-close]').addEventListener('click', em.close);
    function syncAnnualVisible() {
      const show = type !== 'countup';
      const label = em.overlay.querySelector('#an-annual-label');
      const row = em.overlay.querySelector('#an-annual-row');
      if (label) label.style.display = show ? '' : 'none';
      if (row) row.style.display = show ? '' : 'none';
    }
    em.overlay.querySelectorAll('[data-ant]').forEach(b => b.addEventListener('click', () => {
      type = b.dataset.ant;
      em.overlay.querySelectorAll('[data-ant]').forEach(x => x.classList.toggle('selected', x === b));
      syncAnnualVisible();
    }));
    syncAnnualVisible();
    em.overlay.querySelectorAll('[data-anr]').forEach(b => b.addEventListener('click', () => {
      annual = b.dataset.anr === '1';
      em.overlay.querySelectorAll('[data-anr]').forEach(x => x.classList.toggle('selected', x === b));
    }));
    em.overlay.querySelector('#an-save').addEventListener('click', () => {
      const title = em.overlay.querySelector('#an-title').value.trim();
      const date = em.overlay.querySelector('#an-date').value;
      const icon = em.overlay.querySelector('#an-icon').value.trim();
      const note = em.overlay.querySelector('#an-note').value.trim();
      if (!title) { Core.Toast.show('请输入纪念日名称', 'error'); return; }
      if (!date) { Core.Toast.show('请选择日期', 'error'); return; }
      a.title = title; a.date = date; a.type = type; a.icon = icon; a.annual = annual; a.note = note;
      if (!id) d.anniversaries.unshift(a);
      Core.State.save(); em.close(); if (onDone) onDone();
      Core.Toast.show('纪念日已保存 🎀', 'success');
    });
  }

  /* ==================== 番茄钟 & 陪伴模式 ==================== */
  const POMO_SCENES = [
    { key: 'work',  name: '一起工作', icon: 'fa-briefcase' },
    { key: 'study', name: '一起学习', icon: 'fa-book-open' },
    { key: 'sport', name: '一起运动', icon: 'fa-dumbbell' },
    { key: 'rest',  name: '一起休息', icon: 'fa-couch' },
  ];
  const POMO_DEFAULT_PRESETS = [25, 45, 60];
  const POMO_BREAK_PRESETS = [5, 15];
  let pomoCtx = null; // { phase:'focus'|'break', scene, totalSec, leftSec, timer, overlay, cheerTimer, peerCtx }

  function pomoEnsure(d) {
    d.pomodoro = d.pomodoro || { presets: [...POMO_DEFAULT_PRESETS], breakPresets: [...POMO_BREAK_PRESETS], phrases: [] };
    d.pomodoro.phrases = d.pomodoro.phrases || [];
  }
  function pomoPhrases(d, scene) {
    const list = d.pomodoro.phrases.filter(p => !p.scene || p.scene === scene);
    return list.length ? list : d.pomodoro.phrases;
  }
  function updatePomoToday(page) {
    const d = ensureData();
    pomoEnsure(d);
    const today = new Date().toDateString();
    const recs = (d.pomodoro.history || []).filter(h => new Date(h.t).toDateString() === today);
    const el = page?.querySelector('#pomo-today');
    if (!el) return;
    if (!recs.length) { el.textContent = '暂无记录'; return; }
    const focus = recs.filter(r => r.phase === 'focus').reduce((s, r) => s + r.min, 0);
    const breakM = recs.filter(r => r.phase === 'break').reduce((s, r) => s + r.min, 0);
    el.innerHTML = `专注 <b>${focus}</b> 分钟 · 休息 <b>${breakM}</b> 分钟 · 共 <b>${recs.length}</b> 次`;
  }

  function openPomodoro() {
    const d = ensureData();
    pomoEnsure(d);
    const { overlay, close } = UI.modal({
      title: '🍅 番茄钟 & 陪伴模式',
      body: `
        <div class="f8-tabs">
          <button type="button" class="f8-tab selected" data-ptab="timer">⏱️ 番茄钟</button>
          <button type="button" class="f8-tab" data-ptab="companion">💞 陪伴模式</button>
          <button type="button" class="f8-tab" data-ptab="phrases">💬 鼓励文字</button>
        </div>
        <div id="pt-timer-page"></div>
        <div id="pt-companion-page" class="hidden"></div>
        <div id="pt-phrases-page" class="hidden"></div>`,
      footer: `<button class="btn-ghost" data-close>关闭</button>`,
      size: 'modal-lg'
    });
    overlay.querySelector('[data-close]').addEventListener('click', () => { pomoCtx = null; close(); });

    // 检查是否有待处理的陪伴邀请
    const pendingInv = (() => {
      const ctx = currentPeer();
      if (!ctx) return null;
      const msgs = Core.State.getMessages(ctx.sid) || [];
      return msgs.filter(m => m.type === 'invite' && m.inviteKind === 'pomo' && !m.invStatus).pop() || null;
    })();
    if (pendingInv) {
      const banner = document.createElement('div');
      banner.style.cssText = 'margin-bottom:12px;padding:10px 14px;background:rgba(214,231,250,.6);border:1px solid var(--c-accent);border-radius:12px;display:flex;align-items:center;gap:10px;font-size:13px';
      banner.innerHTML = `
        <span style="flex:1">💞 TA 邀请你开启陪伴模式</span>
        <button class="btn-primary" style="padding:5px 12px;font-size:12px" data-ivacc>同意</button>
        <button class="btn-ghost" style="padding:5px 12px;font-size:12px" data-ivrej>拒绝</button>`;
      overlay.querySelector('.modal-body')?.prepend(banner);
      banner.querySelector('[data-ivacc]').addEventListener('click', () => {
        pendingInv.invStatus = 'accepted';
        Core.State.save();
        banner.remove();
        switchTab('companion');
        Core.Toast.show('已同意，去选择场景开始陪伴吧', 'success');
      });
      banner.querySelector('[data-ivrej]').addEventListener('click', () => {
        pendingInv.invStatus = 'rejected';
        Core.State.save();
        banner.remove();
        Core.Toast.show('已拒绝邀请', 'info');
      });
    }

    function switchTab(tab) {
      overlay.querySelectorAll('[data-ptab]').forEach(b => b.classList.toggle('selected', b.dataset.ptab === tab));
      overlay.querySelector('#pt-timer-page').classList.toggle('hidden', tab !== 'timer');
      overlay.querySelector('#pt-companion-page').classList.toggle('hidden', tab !== 'companion');
      overlay.querySelector('#pt-phrases-page').classList.toggle('hidden', tab !== 'phrases');
      if (tab === 'timer') renderTimer();
      else if (tab === 'companion') renderCompanion();
      else renderPhrases();
    }
    overlay.querySelectorAll('[data-ptab]').forEach(b => b.addEventListener('click', () => switchTab(b.dataset.ptab)));

    /* ---- 番茄钟页面 ---- */
    function renderTimer() {
      const page = overlay.querySelector('#pt-timer-page');
      const running = pomoCtx && pomoCtx.timer;
      page.innerHTML = `
        <div class="pomo-display ${running ? 'running' : ''}">
          <div class="pomo-time" id="pomo-time">${running ? fmtSec(pomoCtx.leftSec) : '25:00'}</div>
          <div class="pomo-phase" id="pomo-phase">${running ? (pomoCtx.phase === 'focus' ? '专注中' : '休息中') : '准备开始'}</div>
        </div>
        <div class="pomo-controls">
          ${!running ? `
            <div class="pomo-presets">
              <span class="f2-label">专注时长</span>
              <div class="f2-chip-row" id="pomo-focus-presets">
                ${d.pomodoro.presets.map(m => `<button type="button" class="f2-chip selectable" data-pmin="${m}">${m}分钟</button>`).join('')}
                <button type="button" class="f2-chip selectable" data-pmin="custom">自定义</button>
              </div>
              <div id="pomo-custom-focus" class="hidden" style="display:flex;gap:8px;margin-top:8px">
                <input type="number" id="pomo-cmin" class="f2-input" min="1" max="180" placeholder="分钟" style="width:100px">
                <button class="btn-primary" id="pomo-cstart">开始</button>
              </div>
            </div>
            <div class="pomo-presets" style="margin-top:14px">
              <span class="f2-label">休息时长</span>
              <div class="f2-chip-row" id="pomo-break-presets">
                ${d.pomodoro.breakPresets.map(m => `<button type="button" class="f2-chip selectable" data-bmin="${m}">${m}分钟</button>`).join('')}
              </div>
            </div>
          ` : `
            <div style="display:flex;gap:10px;justify-content:center;margin-top:16px">
              <button class="btn-ghost" id="pomo-pause">${pomoCtx.paused ? '▶ 继续' : '⏸ 暂停'}</button>
              <button class="btn-ghost" id="pomo-stop" style="color:var(--c-red,#d4766f)">⏹ 结束</button>
            </div>
            <p class="insp-tip" style="margin-top:10px">当前场景：${POMO_SCENES.find(s => s.key === pomoCtx.scene)?.name || '自由专注'}</p>
          `}
        </div>
        <div class="pomo-history" style="margin-top:18px">
          <span class="f2-label">今日记录</span>
          <div id="pomo-today" style="font-size:13px;color:var(--c-text-soft)">暂无记录</div>
        </div>`;

      if (!running) {
        page.querySelectorAll('[data-pmin]').forEach(b => b.addEventListener('click', () => {
          if (b.dataset.pmin === 'custom') {
            page.querySelector('#pomo-custom-focus').classList.remove('hidden');
            page.querySelectorAll('[data-pmin]').forEach(x => x.classList.remove('selected'));
            b.classList.add('selected');
            return;
          }
          const min = parseInt(b.dataset.pmin);
          startPomodoro(min * 60, 'focus', null, overlay);
        }));
        page.querySelector('#pomo-cstart')?.addEventListener('click', () => {
          const min = parseInt(page.querySelector('#pomo-cmin').value);
          if (!min || min < 1) { Core.Toast.show('请输入有效分钟数', 'error'); return; }
          startPomodoro(min * 60, 'focus', null, overlay);
        });
        page.querySelectorAll('[data-bmin]').forEach(b => b.addEventListener('click', () => {
          const min = parseInt(b.dataset.bmin);
          startPomodoro(min * 60, 'break', null, overlay);
        }));
      } else {
        page.querySelector('#pomo-pause')?.addEventListener('click', () => {
          pomoCtx.paused = !pomoCtx.paused;
          page.querySelector('#pomo-pause').textContent = pomoCtx.paused ? '▶ 继续' : '⏸ 暂停';
        });
        page.querySelector('#pomo-stop')?.addEventListener('click', () => stopPomodoro(true));
      }
      updatePomoToday(page);
    }

    /* ---- 陪伴模式页面 ---- */
    function renderCompanion() {
      const page = overlay.querySelector('#pt-companion-page');
      const running = pomoCtx && pomoCtx.timer;
      page.innerHTML = `
        <p style="font-size:13px;color:var(--c-text-soft);margin-bottom:12px">选择陪伴场景，TA 会在计时期间发送鼓励文字给你。</p>
        <div class="pomo-scenes">
          ${POMO_SCENES.map(s => `
            <div class="pomo-scene ${running && pomoCtx.scene === s.key ? 'active' : ''}" data-scene="${s.key}">
              <i class="fas ${s.icon}"></i>
              <span>${s.name}</span>
            </div>`).join('')}
        </div>
        ${!running ? `
          <div style="margin-top:16px">
            <span class="f2-label">陪伴时长</span>
            <div class="f2-chip-row">
              ${d.pomodoro.presets.map(m => `<button type="button" class="f2-chip selectable" data-cmin="${m}">${m}分钟</button>`).join('')}
              <button type="button" class="f2-chip selectable" data-cmin="custom">自定义</button>
            </div>
            <div id="pomo-custom-comp" class="hidden" style="display:flex;gap:8px;margin-top:8px">
              <input type="number" id="pomo-comp-min" class="f2-input" min="1" max="180" placeholder="分钟" style="width:100px">
              <button class="btn-primary" id="pomo-comp-start">开始陪伴</button>
            </div>
          </div>
        ` : `
          <div style="margin-top:16px;text-align:center">
            <p style="font-size:14px;color:var(--c-text)">正在陪伴：${POMO_SCENES.find(s => s.key === pomoCtx.scene)?.name}</p>
            <p style="font-size:13px;color:var(--c-text-soft);margin-top:6px">剩余 ${fmtSec(pomoCtx.leftSec)}</p>
          </div>
        `}`;

      page.querySelectorAll('[data-scene]').forEach(el => el.addEventListener('click', () => {
        if (running) return;
        page.querySelectorAll('[data-scene]').forEach(x => x.classList.remove('active'));
        el.classList.add('active');
      }));
      page.querySelectorAll('[data-cmin]').forEach(b => b.addEventListener('click', () => {
        const scene = page.querySelector('[data-scene].active')?.dataset.scene;
        if (!scene) { Core.Toast.show('先选择一个陪伴场景', 'error'); return; }
        if (b.dataset.cmin === 'custom') {
          page.querySelector('#pomo-custom-comp').classList.remove('hidden');
          page.querySelectorAll('[data-cmin]').forEach(x => x.classList.remove('selected'));
          b.classList.add('selected');
          return;
        }
        startPomodoro(parseInt(b.dataset.cmin) * 60, 'focus', scene, overlay);
      }));
      page.querySelector('#pomo-comp-start')?.addEventListener('click', () => {
        const scene = page.querySelector('[data-scene].active')?.dataset.scene;
        if (!scene) { Core.Toast.show('先选择一个陪伴场景', 'error'); return; }
        const min = parseInt(page.querySelector('#pomo-comp-min').value);
        if (!min || min < 1) { Core.Toast.show('请输入有效分钟数', 'error'); return; }
        startPomodoro(min * 60, 'focus', scene, overlay);
      });
    }

    /* ---- 鼓励文字管理 ---- */
    function renderPhrases() {
      const page = overlay.querySelector('#pt-phrases-page');
      const list = d.pomodoro.phrases;
      page.innerHTML = `
        <label class="f2-label">添加鼓励文字（陪伴/番茄钟时 TA 会随机发送）</label>
        <textarea id="pp-text" class="f2-textarea" rows="2" maxlength="200" placeholder="例如：你做得真好，继续加油！"></textarea>
        <div style="display:flex;gap:8px;margin:8px 0">
          <select id="pp-scene" class="f2-input" style="flex:1">
            <option value="">通用（所有场景）</option>
            ${POMO_SCENES.map(s => `<option value="${s.key}">${s.name}</option>`).join('')}
          </select>
          <button class="btn-primary" id="pp-add"><i class="fas fa-plus"></i> 保存</button>
        </div>
        ${list.length ? `<div class="f8-list">${list.map(p => `
          <div class="f8-insp">
            <div class="f8-insp-main">
              <div class="f8-note-body">${esc(p.text)}</div>
              <div class="f8-note-head"><span class="insp-cat-mini">${p.scene ? POMO_SCENES.find(s => s.key === p.scene)?.name : '通用'}</span><span class="f8-note-time">${UI.fmtTime(p.t)}</span></div>
            </div>
            <button class="icon-btn f2-del" data-pdel="${p.id}" title="删除"><i class="fas fa-trash-can"></i></button>
          </div>`).join('')}</div>`
          : '<p style="color:var(--c-text-faint);text-align:center;padding:16px 0">还没有鼓励文字，添加几条吧～</p>'}`;
      page.querySelector('#pp-add').addEventListener('click', () => {
        const text = page.querySelector('#pp-text').value.trim();
        const scene = page.querySelector('#pp-scene').value;
        if (!text) { Core.Toast.show('写点鼓励的话吧', 'error'); return; }
        d.pomodoro.phrases.unshift({ id: Core.uid(), text, scene, t: Core.now() });
        Core.State.save();
        renderPhrases();
        Core.Toast.show('鼓励文字已保存 💬', 'success');
      });
      page.querySelectorAll('[data-pdel]').forEach(b => b.addEventListener('click', () => {
        d.pomodoro.phrases = d.pomodoro.phrases.filter(x => x.id !== b.dataset.pdel);
        Core.State.save();
        renderPhrases();
      }));
    }

    switchTab('timer');
  }

  function fmtSec(s) {
    const m = Math.floor(s / 60), sec = s % 60;
    return `${String(m).padStart(2, '0')}:${String(sec).padStart(2, '0')}`;
  }

  function startPomodoro(totalSec, phase, scene, overlay) {
    if (pomoCtx?.timer) clearInterval(pomoCtx.timer);
    if (pomoCtx?.cheerTimer) clearInterval(pomoCtx.cheerTimer);
    pomoCtx = { phase, scene, totalSec, leftSec: totalSec, timer: null, paused: false, overlay, peerCtx: currentPeer() };

    const tick = () => {
      if (pomoCtx.paused) return;
      pomoCtx.leftSec--;
      const timeEl = pomoCtx.overlay?.querySelector('#pomo-time');
      const phaseEl = pomoCtx.overlay?.querySelector('#pomo-phase');
      const dispEl = pomoCtx.overlay?.querySelector('.pomo-display');
      if (timeEl) timeEl.textContent = fmtSec(pomoCtx.leftSec);
      if (phaseEl) phaseEl.textContent = pomoCtx.phase === 'focus' ? '专注中' : '休息中';
      if (dispEl) dispEl.style.setProperty('--p', (Math.max(0, pomoCtx.leftSec / pomoCtx.totalSec) * 100) + '%');
      if (pomoCtx.leftSec <= 0) {
        stopPomodoro(false);
        Core.Toast.show(phase === 'focus' ? '🍅 专注结束！休息一下吧' : '☕ 休息结束！', 'success');
        // 发送卡片到聊天
        if (pomoCtx.peerCtx) {
          const sceneName = POMO_SCENES.find(s => s.key === scene)?.name || (phase === 'focus' ? '专注' : '休息');
          Messaging.sendMessage({
            type: 'card', cardIcon: 'fa-stopwatch', cardTitle: phase === 'focus' ? '🍅 番茄钟完成' : '☕ 休息完成',
            lines: [`${sceneName} · ${Math.round(totalSec / 60)} 分钟`, phase === 'focus' ? '辛苦啦，记得休息～' : '休息好了，继续加油！'],
            detail: { kind: 'pomodoro', title: phase === 'focus' ? '番茄钟完成' : '休息完成', body: `${sceneName} ${Math.round(totalSec / 60)} 分钟`, t: Core.now() }
          });
        }
      }
    };
    pomoCtx.timer = setInterval(tick, 1000);

    // 陪伴模式：每 60-90 秒发一条鼓励
    if (scene && pomoCtx.peerCtx) {
      const sendCheer = () => {
        if (!pomoCtx || pomoCtx.paused || !pomoCtx.peerCtx) return;
        const d = ensureData();
        pomoEnsure(d);
        const pool = pomoPhrases(d, scene);
        if (!pool.length) return;
        const text = pick(pool).text;
        Core.State.addMessage(pomoCtx.peerCtx.sid, {
          id: Core.uid(), from: pomoCtx.peerCtx.peer, to: Core.State.user.username,
          type: 'text', text, time: Core.now(), status: 'delivered'
        });
        UI.renderMessages(pomoCtx.peerCtx.sid);
        UI.renderSessions(document.getElementById('session-search').value);
      };
      // 首次 20-40s 后，之后每 60-90s
      pomoCtx.cheerTimer = setTimeout(() => {
        sendCheer();
        pomoCtx.cheerTimer = setInterval(sendCheer, 60000 + Math.random() * 30000);
      }, 20000 + Math.random() * 20000);
    }

    // 记录
    const d = ensureData();
    pomoEnsure(d);
    d.pomodoro.history = d.pomodoro.history || [];
    d.pomodoro.history.push({ t: Core.now(), phase, min: Math.round(totalSec / 60), scene });
    Core.State.save();

    Core.Toast.show(phase === 'focus' ? '🍅 番茄钟开始' : '☕ 休息开始', 'success');
    if (overlay && document.contains(overlay)) {
      // 重新渲染当前 tab
      const activeTab = overlay.querySelector('[data-ptab].selected')?.dataset.ptab;
      if (activeTab === 'timer') {
        const page = overlay.querySelector('#pt-timer-page');
        if (page) {
          // 简单方式：直接替换为运行中界面
          page.innerHTML = `
            <div class="pomo-display running">
              <div class="pomo-time" id="pomo-time">${fmtSec(totalSec)}</div>
              <div class="pomo-phase" id="pomo-phase">专注中</div>
            </div>
            <div class="pomo-controls">
              <div style="display:flex;gap:10px;justify-content:center;margin-top:16px">
                <button class="btn-ghost" id="pomo-pause">⏸ 暂停</button>
                <button class="btn-ghost" id="pomo-stop" style="color:var(--c-red,#d4766f)">⏹ 结束</button>
              </div>
              <p class="insp-tip" style="margin-top:10px">当前场景：${POMO_SCENES.find(s => s.key === scene)?.name || '自由专注'}</p>
            </div>
            <div class="pomo-history" style="margin-top:18px">
              <span class="f2-label">今日记录</span>
              <div id="pomo-today" style="font-size:13px;color:var(--c-text-soft)">加载中…</div>
            </div>`;
          page.querySelector('#pomo-pause').addEventListener('click', () => {
            pomoCtx.paused = !pomoCtx.paused;
            page.querySelector('#pomo-pause').textContent = pomoCtx.paused ? '▶ 继续' : '⏸ 暂停';
          });
          page.querySelector('#pomo-stop').addEventListener('click', () => stopPomodoro(true));
          updatePomoToday(page);
        }
      } else if (activeTab === 'companion') {
        const page = overlay.querySelector('#pt-companion-page');
        if (page) {
          page.innerHTML = `
            <p style="font-size:13px;color:var(--c-text-soft);margin-bottom:12px">选择陪伴场景，TA 会在计时期间发送鼓励文字给你。</p>
            <div class="pomo-scenes">
              ${POMO_SCENES.map(s => `
                <div class="pomo-scene ${scene === s.key ? 'active' : ''}" data-scene="${s.key}">
                  <i class="fas ${s.icon}"></i>
                  <span>${s.name}</span>
                </div>`).join('')}
            </div>
            <div style="margin-top:16px;text-align:center">
              <p style="font-size:14px;color:var(--c-text)">正在陪伴：${POMO_SCENES.find(s => s.key === scene)?.name}</p>
              <p style="font-size:13px;color:var(--c-text-soft);margin-top:6px">剩余 ${fmtSec(totalSec)}</p>
            </div>`;
        }
      }
    }
  }

  function stopPomodoro(manual) {
    if (!pomoCtx) return;
    if (pomoCtx.timer) { clearInterval(pomoCtx.timer); pomoCtx.timer = null; }
    if (pomoCtx.cheerTimer) { clearInterval(pomoCtx.cheerTimer); clearTimeout(pomoCtx.cheerTimer); pomoCtx.cheerTimer = null; }
    if (manual) Core.Toast.show('已结束', 'success');
    // 如果 overlay 还在，重新渲染 timer tab
    const overlay = pomoCtx.overlay;
    pomoCtx = null;
    if (overlay && document.contains(overlay)) {
      const activeTab = overlay.querySelector('[data-ptab].selected')?.dataset.ptab;
      if (activeTab === 'timer') {
        // 触发重新渲染
        const btn = overlay.querySelector('[data-ptab="timer"]');
        if (btn) btn.click();
      }
    }
  }

  /* ==================== 备忘录 ==================== */
  let memoTimer = null;

  function memoEnsure(d) {
    d.memos = d.memos || [];
  }

  function openMemos() {
    const d = ensureData();
    memoEnsure(d);
    const { overlay, close } = UI.modal({
      title: '📌 备忘录',
      body: `
        <div class="f8-tabs">
          <button type="button" class="f8-tab selected" data-mtab="list">📋 任务列表</button>
          <button type="button" class="f8-tab" data-mtab="add">➕ 添加备忘</button>
        </div>
        <div id="mm-list-page"></div>
        <div id="mm-add-page" class="hidden">
          <label class="f2-label">任务内容</label>
          <textarea id="mm-text" class="f2-textarea" rows="3" maxlength="300" placeholder="例如：下午三点开会"></textarea>
          <label class="f2-label">提醒时间（可留空）</label>
          <input type="datetime-local" id="mm-remind" class="f2-input">
          <button class="btn-primary" id="mm-save" style="width:100%;margin-top:12px"><i class="fas fa-check"></i> 保存</button>
        </div>`,
      footer: `<button class="btn-ghost" data-close>关闭</button>`,
      size: 'modal-lg'
    });
    overlay.querySelector('[data-close]').addEventListener('click', close);

    function switchTab(tab) {
      overlay.querySelectorAll('[data-mtab]').forEach(b => b.classList.toggle('selected', b.dataset.mtab === tab));
      overlay.querySelector('#mm-list-page').classList.toggle('hidden', tab !== 'list');
      overlay.querySelector('#mm-add-page').classList.toggle('hidden', tab !== 'add');
      if (tab === 'list') renderList();
    }
    overlay.querySelectorAll('[data-mtab]').forEach(b => b.addEventListener('click', () => switchTab(b.dataset.mtab)));

    overlay.querySelector('#mm-save').addEventListener('click', () => {
      const text = overlay.querySelector('#mm-text').value.trim();
      const remindVal = overlay.querySelector('#mm-remind').value;
      if (!text) { Core.Toast.show('写点内容吧', 'error'); return; }
      const remindAt = remindVal ? new Date(remindVal).getTime() : null;
      d.memos.unshift({ id: Core.uid(), text, done: false, remindAt, createdAt: Core.now(), alerted: false });
      Core.State.save();
      overlay.querySelector('#mm-text').value = '';
      overlay.querySelector('#mm-remind').value = '';
      switchTab('list');
      Core.Toast.show('备忘已保存 📌', 'success');
    });

    function renderList() {
      const page = overlay.querySelector('#mm-list-page');
      const list = [...d.memos].sort((a, b) => {
        if (a.done !== b.done) return a.done ? 1 : -1;
        if (a.remindAt && b.remindAt) return a.remindAt - b.remindAt;
        if (a.remindAt) return -1;
        if (b.remindAt) return 1;
        return b.createdAt - a.createdAt;
      });
      page.innerHTML = list.length ? `<div class="f8-list">${list.map(m => {
        const timeStr = m.remindAt ? new Date(m.remindAt).toLocaleString('zh-CN', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' }) : '';
        const overdue = m.remindAt && !m.done && m.remindAt < Date.now();
        return `
        <div class="f8-memo ${m.done ? 'done' : ''} ${overdue ? 'overdue' : ''}">
          <button class="memo-check" data-mcheck="${m.id}" title="${m.done ? '取消完成' : '完成'}">
            <i class="fas ${m.done ? 'fa-circle-check' : 'fa-circle'}"></i>
          </button>
          <div class="f8-insp-main">
            <div class="f8-note-body" style="${m.done ? 'text-decoration:line-through;opacity:.6' : ''}">${esc(m.text)}</div>
            <div class="f8-note-head">
              ${timeStr ? `<span class="f8-note-time" style="${overdue ? 'color:var(--c-red,#e07a7a)' : ''}">⏰ ${timeStr}${overdue ? '（已过期）' : ''}</span>` : ''}
              <span class="f8-note-time">${UI.fmtTime(m.createdAt)}</span>
            </div>
          </div>
          <button class="icon-btn f2-del" data-mdel="${m.id}" title="删除"><i class="fas fa-trash-can"></i></button>
        </div>`;
      }).join('')}</div>`
        : '<p style="color:var(--c-text-faint);text-align:center;padding:20px 0">还没有备忘，去添加一条吧～</p>';

      page.querySelectorAll('[data-mcheck]').forEach(b => b.addEventListener('click', () => {
        const m = d.memos.find(x => x.id === b.dataset.mcheck);
        if (m) { m.done = !m.done; Core.State.save(); renderList(); }
      }));
      page.querySelectorAll('[data-mdel]').forEach(b => b.addEventListener('click', () => {
        d.memos = d.memos.filter(x => x.id !== b.dataset.mdel);
        Core.State.save(); renderList();
      }));
    }

    switchTab('list');
  }

  /* 备忘录提醒检查（每 30 秒） */
  function memoTick() {
    const d = Core.State.data;
    if (!d || !d.memos) return;
    const now = Date.now();
    d.memos.forEach(m => {
      if (!m.done && m.remindAt && !m.alerted && m.remindAt <= now) {
        m.alerted = true;
        Core.State.save();
        Core.Toast.show(`⏰ 备忘提醒：${m.text}`, 'info', 5000);
        // 如果当前在私聊，也发一条消息
        const ctx = currentPeer();
        if (ctx) {
          Core.State.addMessage(ctx.sid, {
            id: Core.uid(), from: 'system', to: Core.State.user.username,
            type: 'card', cardIcon: 'fa-bell', cardTitle: '⏰ 备忘提醒',
            lines: [m.text, new Date(m.remindAt).toLocaleString('zh-CN')],
            detail: { kind: 'memo', title: '备忘提醒', body: m.text, t: Core.now() }
          });
          UI.renderMessages(ctx.sid);
          UI.renderSessions(document.getElementById('session-search').value);
        }
      }
    });
  }

  /* ==================== AI 助手（独立功能：解读占卜 / 解读 TA 的意图；与天气无关） ==================== */
  function aiCfgValid() {
    const c = ensureData().aiCfg || {};
    return !!(c.url && c.key && c.model);
  }

  /* 通用对话调用：messages = [{role:'system'|'user'|'assistant', content}]，resolve 文本
   * 支持 aiCfg.fallbacks = [{url,key,model}] 备用 API，主请求失败后依次切换 */
  function aiChat(messages) {
    const c = ensureData().aiCfg || {};
    if (!c.url || !c.key) {
      Core.Toast.show('请先在「我的空间 → AI 助手」填写接口地址和 API Key', 'error');
      return Promise.reject(new Error('ai not configured'));
    }
    const chain = [{ url: c.url, key: c.key, model: c.model }, ...((c.fallbacks || []).filter(x => x && x.url && x.key))];
    let idx = 0;
    const tryOnce = () => {
      const cur = chain[idx];
      return fetch(cur.url.trim(), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + cur.key.trim() },
        body: JSON.stringify({ model: (cur.model || 'gpt-4o-mini').trim(), messages, temperature: 0.8 }),
        signal: AbortSignal.timeout ? AbortSignal.timeout(30000) : undefined
      }).then(async r => {
        if (!r.ok) {
          let detail = '';
          try { detail = (await r.text()).slice(0, 180); } catch (e) {}
          throw new Error('HTTP ' + r.status + ' ' + detail);
        }
        const j = await r.json();
        const text = j.choices && j.choices[0] && j.choices[0].message && j.choices[0].message.content;
        if (!text) throw new Error('返回内容为空或格式不兼容');
        return String(text).trim();
      });
    };
    const runWithFallback = () => tryOnce().catch(err => {
      idx++;
      if (idx < chain.length) {
        if (idx === 1) Core.Toast.show('主 AI 接口失败，切换到备用…', 'error');
        return runWithFallback();
      }
      throw err; // 全部尝试完仍然失败，向上抛
    });
    return runWithFallback();
  }

  /* 通用 AI 解读按钮：点击后调 aiChat 把解读渲染进 boxSel（日记/信件/留言/共写日记共用） */
  function bindAiRead(overlay, btnSel, boxSel, system, buildUser) {
    const btn = overlay.querySelector(btnSel);
    if (!btn) return;
    btn.addEventListener('click', () => {
      const box = overlay.querySelector(boxSel);
      const content = buildUser();
      if (!content) return; // 内容为空时 buildUser 内部已 toast
      btn.disabled = true;
      const old = btn.innerHTML;
      btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> 解读中…';
      box.innerHTML = '<div class="f2-ai-loading">✨ AI 正在解读…</div>';
      aiChat([{ role: 'system', content: system }, { role: 'user', content }])
        .then(t => {
          box.innerHTML = `<div class="f2-ai-reading"><div class="f2-ai-title"><i class="fas fa-wand-magic-sparkles"></i> AI 解读</div><div class="f2-ai-text">${esc(t)}</div></div>`;
        })
        .catch(() => {
          box.innerHTML = '<div style="font-size:13px;color:#c25e5e">❌ 解读失败，请检查「我的空间 → AI 助手」配置与网络。</div>';
        })
        .finally(() => { btn.disabled = false; btn.innerHTML = old; });
    });
  }

  function openAiSettings() {
    const d = ensureData();
    d.aiCfg = d.aiCfg || { url: '', key: '', model: '', fallbacks: [] };
    d.aiCfg.fallbacks = d.aiCfg.fallbacks || [];
    const { overlay, close } = UI.modal({
      title: '🤖 AI 助手',
      body: `
        <p style="font-size:13px;color:var(--c-text-soft);margin:0 0 12px">配置一个兼容 OpenAI 对话协议的 AI 接口，用来<b>解读占卜结果</b>和<b>解读 TA 消息背后的意图</b>。天气功能不在这里，它始终免费实时获取，与 AI 完全独立。</p>
        <label class="f2-label">主接口地址（Chat Completions）</label>
        <input type="text" id="ai-url" class="f2-input" placeholder="https://api.openai.com/v1/chat/completions" value="${esc(d.aiCfg.url || '')}">
        <label class="f2-label" style="margin-top:10px">API Key</label>
        <input type="password" id="ai-key" class="f2-input" placeholder="sk-..." value="${esc(d.aiCfg.key || '')}">
        <label class="f2-label" style="margin-top:10px">模型名称</label>
        <input type="text" id="ai-model" class="f2-input" placeholder="gpt-4o-mini / deepseek-chat / gpt-4o 等" value="${esc(d.aiCfg.model || '')}">
        <div style="display:flex;gap:8px;margin-top:10px;align-items:center">
          <button class="btn-ghost" id="ai-test" style="padding:6px 14px;font-size:13px"><i class="fas fa-plug"></i> 测试连接</button>
          <span id="ai-hint" style="font-size:12px;color:var(--c-text-faint)"></span>
        </div>

        <hr style="margin:14px 0;border-color:rgba(107,130,168,.15)">
        <div style="display:flex;justify-content:space-between;align-items:center;margin:6px 0 8px">
          <div style="font-size:13px;font-weight:600">🔁 备用 API（依次兜底）</div>
          <button class="btn-ghost" id="ai-fallback-add" style="padding:4px 12px;font-size:12px"><i class="fas fa-plus"></i> 加一条</button>
        </div>
        <div id="ai-fallback-list" style="display:flex;flex-direction:column;gap:8px"></div>
        <p style="font-size:12px;color:var(--c-text-faint);margin:6px 0 0">主接口失败时自动依次尝试备用，直到成功或全部失败。备用可以只填 url + key。</p>

        <div style="margin-top:14px;display:flex;flex-direction:column;gap:8px">
          <div style="padding:10px 12px;border:1px dashed var(--c-border);border-radius:12px;font-size:13px">🔮 <b>AI 解读占卜</b>：塔罗/灵签/卦象结果出来后，点「✨ AI 解读」，AI 会结合你默念的问题给整合解读与建议。</div>
          <div style="padding:10px 12px;border:1px dashed var(--c-border);border-radius:12px;font-size:13px">💭 <b>解读 TA 的意图</b>：在对方发来的文字消息上点「解读意图」，AI 分析 TA 的真实情绪与潜台词，并给你回应建议。</div>
        </div>
        <div style="font-size:12px;color:var(--c-text-faint);margin-top:10px">🔒 Key 仅保存在本机浏览器本地，不会上传到任何第三方。</div>`,
      footer: `<button class="btn-ghost" data-close>取消</button><button class="btn-primary" id="ai-save"><i class="fas fa-check"></i> 保存</button>`
    });
    overlay.querySelector('[data-close]').addEventListener('click', close);
    const fbList = overlay.querySelector('#ai-fallback-list');
    const renderFb = () => {
      fbList.innerHTML = d.aiCfg.fallbacks.map((f, i) => `
        <div style="padding:8px 10px;border:1px solid var(--c-border);border-radius:10px;background:rgba(255,255,255,.4)">
          <div style="display:flex;gap:6px;align-items:center;margin-bottom:6px">
            <span style="font-size:11px;color:var(--c-text-faint);width:36px">备用${i + 1}</span>
            <input type="text" class="fb-url" value="${esc(f.url || '')}" placeholder="https://.../chat/completions" style="flex:1;font-size:12px;padding:5px 8px;border:1px solid var(--c-border);border-radius:6px;background:#fff">
            <input type="password" class="fb-key" value="${esc(f.key || '')}" placeholder="sk-..." style="width:150px;font-size:12px;padding:5px 8px;border:1px solid var(--c-border);border-radius:6px;background:#fff">
            <input type="text" class="fb-model" value="${esc(f.model || '')}" placeholder="模型" style="width:120px;font-size:12px;padding:5px 8px;border:1px solid var(--c-border);border-radius:6px;background:#fff">
            <button class="f8-tk-del" data-fbdel="${i}" title="删除"><i class="fas fa-times"></i></button>
          </div>
        </div>`).join('') || '<p style="text-align:center;color:var(--c-text-faint);font-size:12px;padding:6px 0">还没有备用 API，主接口出问题时就没法自动兜底</p>';
      fbList.querySelectorAll('[data-fbdel]').forEach(b => b.addEventListener('click', () => { d.aiCfg.fallbacks.splice(Number(b.dataset.fbdel), 1); readForm(); renderFb(); }));
    };
    const readForm = () => {
      d.aiCfg.url = overlay.querySelector('#ai-url').value.trim();
      d.aiCfg.key = overlay.querySelector('#ai-key').value.trim();
      d.aiCfg.model = overlay.querySelector('#ai-model').value.trim();
      const fbs = [];
      fbList.querySelectorAll('[data-fbdel]').forEach((row) => {
        const p = row.parentElement.querySelector('[style*="flex:1"]');
        // 用 fb-url 定位更稳定
      });
      fbList.querySelectorAll('.fb-url').forEach((urlEl, i) => {
        const keyEl = fbList.querySelectorAll('.fb-key')[i];
        const modelEl = fbList.querySelectorAll('.fb-model')[i];
        const fu = urlEl.value.trim(), fk = keyEl.value.trim(), fm = modelEl.value.trim();
        if (fu && fk) fbs.push({ url: fu, key: fk, model: fm });
      });
      d.aiCfg.fallbacks = fbs;
      Core.State.save();
    };
    overlay.querySelector('#ai-fallback-add').addEventListener('click', () => { d.aiCfg.fallbacks.push({ url: '', key: '', model: '' }); renderFb(); });
    renderFb();
    overlay.querySelector('#ai-save').addEventListener('click', () => { readForm(); Core.Toast.show('AI 助手设置已保存 🤖', 'success'); close(); });
    overlay.querySelector('#ai-test').addEventListener('click', () => {
      readForm();
      const hint = overlay.querySelector('#ai-hint');
      if (!aiCfgValid()) { hint.textContent = '请先填齐地址 / Key / 模型'; hint.style.color = '#c25e5e'; return; }
      hint.style.color = 'var(--c-text-faint)';
      hint.textContent = '正在连接…';
      aiChat([{ role: 'user', content: '用一句不超过20字的话跟我打个招呼' }])
        .then(t => { hint.style.color = '#3a9d6d'; hint.textContent = '✅ ' + t.slice(0, 60); })
        .catch(e => { hint.style.color = '#c25e5e'; hint.textContent = '❌ ' + (e.message || '连接失败'); });
    });
  }

  /* AI 解读 TA 消息意图（info: {peerName, text, mood}） */
  function openIntentReading(info) {
    const { overlay, close } = UI.modal({
      title: '💭 AI 解读 TA 的意图',
      body: `
        <div style="padding:10px 12px;background:var(--c-bg-soft,#f7f5fa);border-radius:12px;font-size:13px;margin-bottom:12px">
          <div style="color:var(--c-text-faint);font-size:12px">${esc(info.peerName)} 说</div>
          <div style="margin:4px 0">${esc(info.text)}</div>
          ${info.mood ? `<div style="font-size:12px;color:var(--c-accent-deep)">心情标签：${esc(info.mood)}</div>` : ''}
        </div>
        <div id="ai-intent-out" style="font-size:14px;line-height:1.7"><i class="fas fa-spinner fa-spin"></i> AI 正在琢磨 TA 的心思…</div>`,
      footer: `<button class="btn-ghost" data-close>关闭</button>`,
      size: 'modal-lg'
    });
    overlay.querySelector('[data-close]').addEventListener('click', close);
    const out = overlay.querySelector('#ai-intent-out');
    const sys = '你是一个温柔细腻的情感解读助手，擅长从聊天消息里读出说话者的情绪与潜在意图。';
    const user = `我的聊天对象「${info.peerName}」刚发来这条消息：\n「${info.text}」${info.mood ? `\nTA 这条消息自带的心情标签是：${info.mood}` : ''}\n请解读 TA 发这句话时可能的真实情绪和潜在意图（分「TA 的情绪」「TA 的意图」两小段），最后用「你可以这样回」给一条具体的回应建议。整体控制在 180 字以内，口语化、亲切。`;
    aiChat([{ role: 'system', content: sys }, { role: 'user', content: user }])
      .then(t => { out.innerHTML = `<div class="f2-ai-text">${esc(t)}</div>`; })
      .catch(() => { out.innerHTML = '<div style="color:#c25e5e">❌ 解读失败，请检查「我的空间 → AI 助手」里的接口配置与网络。</div>'; });
  }


  /* ==================== 词典 ==================== */
  const DICT_BANK = [
    { w: '晚风', py: 'wǎn fēng', def: '傍晚时分轻轻吹拂的风。', ex: '晚风很温柔，像你今天说的话。' },
    { w: '拥抱', py: 'yōng bào', def: '张开双臂把对方揽入怀中，表达亲密与安慰。', ex: '难过的时候，一个拥抱就够了。' },
    { w: '星星', py: 'xīng xing', def: '夜空中闪烁的天体，也比喻美好而遥远的存在。', ex: '你抬头看星星的时候，我也在看你。' },
    { w: '奶茶', py: 'nǎi chá', def: '牛奶与茶混合的饮品，当代快乐水。', ex: '没有什么烦恼是一杯奶茶解决不了的。' },
    { w: '月亮', py: 'yuè liang', def: '地球的卫星，常寄托思念。', ex: '今晚的月亮好圆，替我看看你那边的。' },
    { w: '初雪', py: 'chū xuě', def: '入冬后的第一场雪，传说和喜欢的人一起看会永远在一起。', ex: '初雪那天，我们一起去看好不好？' },
    { w: '蝉鸣', py: 'chán míng', def: '夏天蝉的叫声，是盛夏的背景音。', ex: '蝉鸣聒噪的午后，适合想你。' },
    { w: '晚霞', py: 'wǎn xiá', def: '日落时天边彩色的云霞。', ex: '今天的晚霞是橘子味的。' },
    { w: '橘子', py: 'jú zi', def: '酸甜多汁的水果，也形容清新元气的气息。', ex: '你身上有橘子汽水的味道。' },
    { w: '海边', py: 'hǎi biān', def: '大海与陆地相接的地方，适合散步和许愿。', ex: '想去海边，把烦恼都扔进浪里。' },
    { w: '被窝', py: 'bèi wō', def: '被子里温暖的小空间，冬天的避难所。', ex: '冬天最幸福的事，就是赖在被窝里。' },
    { w: '早安', py: 'zǎo ān', def: '清晨的问候，一天的第一个温柔。', ex: '早安要亲口说，才不算敷衍。' },
    { w: '牵手', py: 'qiān shǒu', def: '两个人手握着手，最简单的心动。', ex: '人潮再挤，牵着手就不会走散。' },
    { w: '向日葵', py: 'xiàng rì kuí', def: '花盘始终朝着太阳的花，花语是沉默的爱与忠诚。', ex: '你是我的太阳，我是你的向日葵。' },
    { w: '热可可', py: 'rè kě kě', def: '加热的巧克力饮品，捧在手心的温暖。', ex: '下雪天和热可可最配，和我们也是。' },
    { w: '散步', py: 'sàn bù', def: '没有目的地慢慢走，是最便宜的浪漫。', ex: '晚饭后一起散步，走到路灯都亮了。' },
    { w: '心动', py: 'xīn dòng', def: '心里忽然一动，喜欢的开始。', ex: '心动不是答案，心定才是。' },
    { w: '温柔', py: 'wēn róu', def: '温和柔软，是一种选择出来的力量。', ex: '愿你被这个世界温柔以待。' },
    { w: '陪伴', py: 'péi bàn', def: '在身边一起做平凡的事，是最长情的告白。', ex: '陪伴的意义，就是有人愿意把时间给你。' },
    { w: '思念', py: 'sī niàn', def: '对不在身边的人的想念。', ex: '思念攒够了，就见一面吧。' }
  ];
  function dictPool() {
    const d = ensureData();
    return [...DICT_BANK.map((x, i) => ({ ...x, mine: false, key: 'b' + i })),
            ...d.dictWords.map(x => ({ w: x.word, py: x.py || '', def: x.def, ex: x.ex || '', mine: true, key: 'm' + x.id }))];
  }
  function openDict() {
    const d = ensureData();
    const { overlay, close } = UI.modal({
      title: '📖 词典',
      body: `
        <div style="display:flex;gap:8px">
          <input type="text" id="dc-q" class="f2-input" style="flex:1" placeholder="输入想查的词，如：晚风">
          <button class="btn-primary" id="dc-search" style="white-space:nowrap"><i class="fas fa-search"></i> 查词</button>
          <button class="btn-ghost" id="dc-random" style="white-space:nowrap"><i class="fas fa-dice"></i> 随机</button>
        </div>
        <div id="dc-result" style="margin-top:12px"></div>
        <div style="margin-top:14px;border-top:1px dashed var(--c-border);padding-top:12px">
          <label class="f2-label">我的词条（${d.dictWords.length}）</label>
          <div id="dc-mine"></div>
        </div>`,
      footer: `<button class="btn-ghost" data-close>关闭</button>`,
      size: 'modal-lg'
    });
    overlay.querySelector('[data-close]').addEventListener('click', close);
    const q = overlay.querySelector('#dc-q');
    const result = overlay.querySelector('#dc-result');

    function entryCard(e) {
      return `
        <div class="f8-dict-card">
          <div class="f8-dict-word">${esc(e.w)}${e.py ? ` <span class="f8-dict-py">${esc(e.py)}</span>` : ''}${e.mine ? ' <span class="f8-badge">我的</span>' : ''}</div>
          <div class="f8-dict-def">${esc(e.def)}</div>
          ${e.ex ? `<div class="f8-dict-ex">例句：${esc(e.ex)}</div>` : ''}
          <div style="display:flex;gap:8px;margin-top:10px">
            <button class="btn-primary" data-dcsend style="flex:1;padding:8px"><i class="fas fa-paper-plane"></i> 发给 TA</button>
            <button class="btn-ghost" data-dcsave style="padding:8px 12px" title="存到字卡"><i class="fas fa-bookmark"></i></button>
          </div>
        </div>`;
    }
    function bindEntry(e) {
      result.querySelector('[data-dcsend]')?.addEventListener('click', () => {
        const ctx = currentPeer();
        if (!ctx) { Core.Toast.show('请先打开一个私聊会话', 'error'); return; }
        Messaging.sendMessage({
          type: 'card', cardIcon: 'fa-book-open', cardTitle: `📖 ${e.w}`,
          lines: [e.py || '', e.def, e.ex ? '例句：' + e.ex : ''].filter(Boolean),
          detail: { kind: 'dict', title: `词条：${e.w}`, body: `${e.py ? e.py + '\n' : ''}${e.def}${e.ex ? '\n例句：' + e.ex : ''}`, t: Core.now() }
        });
        Core.Toast.show('词条已发送 📖', 'success');
      });
      result.querySelector('[data-dcsave]')?.addEventListener('click', () => {
        d.wordCards = d.wordCards || [];
        d.wordCards.push({ id: Core.uid(), text: e.w, cat: '词典', kind: 'reply', scope: 'pub', peers: [] });
        Core.State.save();
        Core.Toast.show('已存到字卡 🔖', 'success');
      });
    }
    function showAddForm(word) {
      result.innerHTML = `
        <div class="f8-dict-card">
          <div style="font-size:13px;color:var(--c-text-soft);margin-bottom:8px">词库里没有「${esc(word)}」，添加为我的词条：</div>
          <input type="text" id="dc-py" class="f2-input" placeholder="拼音（选填），如 wǎn fēng" style="margin-bottom:8px">
          <textarea id="dc-def" class="f2-textarea" rows="2" placeholder="释义（必填）"></textarea>
          <textarea id="dc-ex" class="f2-textarea" rows="2" placeholder="例句（选填）" style="margin-top:8px"></textarea>
          <button class="btn-primary" id="dc-add" style="width:100%;margin-top:8px"><i class="fas fa-plus"></i> 添加词条</button>
        </div>`;
      overlay.querySelector('#dc-add').addEventListener('click', () => {
        const def = overlay.querySelector('#dc-def').value.trim();
        if (!def) { Core.Toast.show('释义不能为空', 'error'); return; }
        d.dictWords.push({ id: Core.uid(), word, py: overlay.querySelector('#dc-py').value.trim(), def, ex: overlay.querySelector('#dc-ex').value.trim() });
        Core.State.save();
        Core.Toast.show('词条已添加 📚', 'success');
        renderMine();
        doSearch(word);
      });
    }
    function doSearch(word) {
      word = (word ?? q.value).trim();
      if (!word) { Core.Toast.show('输入一个词再查', 'error'); return; }
      const e = dictPool().find(x => x.w === word);
      if (e) { result.innerHTML = entryCard(e); bindEntry(e); }
      else showAddForm(word);
    }
    overlay.querySelector('#dc-search').addEventListener('click', () => doSearch());
    q.addEventListener('keydown', (e) => { if (e.key === 'Enter') doSearch(); });
    overlay.querySelector('#dc-random').addEventListener('click', () => {
      const e = pick(dictPool());
      q.value = e.w;
      result.innerHTML = entryCard(e); bindEntry(e);
    });
    function renderMine() {
      const box = overlay.querySelector('#dc-mine');
      const lbl = box.previousElementSibling;
      if (lbl && lbl.classList.contains('f2-label')) lbl.textContent = `我的词条（${d.dictWords.length}）`;
      box.innerHTML = d.dictWords.length
        ? `<div class="f8-list">${d.dictWords.map(x => `
            <div class="f8-note" style="padding:8px 12px">
              <div style="display:flex;justify-content:space-between;align-items:center">
                <b>${esc(x.word)}</b>
                <button class="f8-link f8-danger" data-dcdel="${x.id}">删除</button>
              </div>
              <div style="font-size:12px;color:var(--c-text-soft);margin-top:2px">${esc(x.def)}</div>
            </div>`).join('')}</div>`
        : '<p style="color:var(--c-text-faint);font-size:13px">还没有自定义词条，查一个新词并添加吧。</p>';
      box.querySelectorAll('[data-dcdel]').forEach(b => b.addEventListener('click', () => {
        d.dictWords = d.dictWords.filter(x => x.id !== b.dataset.dcdel);
        Core.State.save(); renderMine();
      }));
    }
    renderMine();
  }
  /* TA 推荐词语（频率项 wordPrompt 触发） */
  function dictRecommend(sid, peer) {
    const e = pick(dictPool());
    const uid = Core.State.user.username;
    Core.State.addMessage(sid, {
      id: Core.uid(), from: peer, to: uid, type: 'card',
      cardIcon: 'fa-book-open', cardTitle: `📖 TA 推荐一词：${e.w}`,
      lines: [e.py ? `拼音：${e.py}` : '', `释义：${e.def}`, e.ex ? `例句：${e.ex}` : '', pick(['这个词让我想到了你～', '今天学到的好词，分享给你', '觉得这个词很适合我们'])].filter(Boolean),
      detail: { kind: 'dict', title: `词条：${e.w}`, body: `${e.py ? '拼音：' + e.py + '\n' : ''}释义：${e.def}${e.ex ? '\n例句：' + e.ex : ''}`, peer, t: Core.now() },
      time: Core.now(), status: 'delivered'
    });
  }

  /* ==================== 双人种树 ==================== */
  const TREE_STAGES = [
    { min: 0, icon: '🌰', name: '种子' }, { min: 3, icon: '🌱', name: '发芽了' },
    { min: 8, icon: '🌿', name: '小树苗' }, { min: 15, icon: '🌳', name: '大树' },
    { min: 25, icon: '🌸', name: '开花了' }, { min: 35, icon: '🍎', name: '结果啦' }
  ];
  const TREE_GOAL = 35;
  function treeStage(water) {
    let s = TREE_STAGES[0];
    for (const st of TREE_STAGES) if (water >= st.min) s = st;
    return s;
  }
  function waterTree(by, silent) {
    const d = ensureData();
    d.tree.water = Math.min(TREE_GOAL, d.tree.water + 1);
    d.tree.log.unshift({ by, t: Core.now() });
    if (d.tree.log.length > 30) d.tree.log.length = 30;
    Core.State.save();
    if (!silent) Core.Toast.show('浇水成功 💧', 'success');
  }
  function openTree() {
    const d = ensureData();
    const { overlay, close } = UI.modal({
      title: '🌳 我们的小树',
      body: `<div id="tree-body"></div>`,
      footer: `<button class="btn-ghost" data-close>关闭</button>`,
      size: 'modal-lg'
    });
    overlay.querySelector('[data-close]').addEventListener('click', close);
    function render() {
      const st = treeStage(d.tree.water);
      const done = d.tree.water >= TREE_GOAL;
      overlay.querySelector('#tree-body').innerHTML = `
        <div class="f8-tree-stage">
          <div class="f8-tree-icon">${st.icon}</div>
          <div class="f8-tree-name">${st.name}</div>
          <div class="f8-tree-bar"><i style="width:${Math.round(d.tree.water / TREE_GOAL * 100)}%"></i></div>
          <div style="font-size:12px;color:var(--c-text-faint)">💧 ${d.tree.water}/${TREE_GOAL} 滴成长值</div>
        </div>
        ${done
          ? `<button class="btn-primary" id="tree-harvest" style="width:100%;margin-top:12px"><i class="fas fa-apple-whole"></i> 收获果实（+50 金币）</button>`
          : `<button class="btn-primary" id="tree-water" style="width:100%;margin-top:12px"><i class="fas fa-droplet"></i> 浇水</button>`}
        <div style="margin-top:14px;border-top:1px dashed var(--c-border);padding-top:10px">
          <label class="f2-label">浇水记录</label>
          ${d.tree.log.length ? `<div style="font-size:13px;color:var(--c-text-soft);display:flex;flex-direction:column;gap:4px;max-height:160px;overflow:auto">
            ${d.tree.log.slice(0, 10).map(l => `<div>${l.by === 'me' ? '🧑 我' : '💗 TA'} 浇了水 · ${UI.fmtTime(l.t)}</div>`).join('')}
          </div>` : '<p style="color:var(--c-text-faint);font-size:13px">还没有浇水记录，浇下第一滴水吧～</p>'}
        </div>`;
      overlay.querySelector('#tree-water')?.addEventListener('click', () => {
        waterTree('me');
        render();
        // TA 有 40% 概率稍后也来浇
        if (Math.random() < 0.4) {
          const ctx = currentPeer();
          setTimeout(() => {
            waterTree('peer', true);
            if (ctx) {
              Core.State.addMessage(ctx.sid, { id: Core.uid(), from: ctx.peer, to: Core.State.user.username, type: 'text', text: pick(['我也去给我们的小树浇水啦 💧', '刚给小树浇了水，它好像长高了一点～', '小树说谢谢我们照顾它 🌱']), time: Core.now(), status: 'delivered' });
              if (Core.State.currentChatId === ctx.sid) { UI.renderMessages(ctx.sid); UI.renderSessions(document.getElementById('session-search').value); }
            }
            if (document.contains(overlay)) render();
          }, 2000 + Math.random() * 3000);
        }
      });
      overlay.querySelector('#tree-harvest')?.addEventListener('click', () => {
        d.wallet = d.wallet || { coins: 1000 };
        d.wallet.coins += 50;
        d.tree.water = 0;
        Core.State.save();
        Core.Toast.show('收获果实 🍎 +50 金币，种下了新的种子', 'success');
        render();
      });
    }
    render();
  }
  /* TA 主动浇树（频率项 treeWater 触发） */
  function treeWaterByPeer(sid, peer) {
    const d = ensureData();
    waterTree('peer', true);
    const st = treeStage(d.tree.water);
    Core.State.addMessage(sid, {
      id: Core.uid(), from: peer, to: Core.State.user.username, type: 'card',
      cardIcon: 'fa-seedling', cardTitle: '🌳 TA 给小树浇了水',
      lines: [`当前阶段：${st.icon} ${st.name}`, `成长值：${d.tree.water}/${TREE_GOAL} 滴💧`, d.tree.water >= TREE_GOAL ? '小树结果啦，快去收获吧！' : '一起把它养大吧～'],
      time: Core.now(), status: 'delivered'
    });
  }

  /* ==================== 一起写日记 ==================== */
  /* 共写日记的 TA：优先当前私聊，回落第一个联系人（刷新后 currentChatId 可能为空） */
  function coDiaryPeer() {
    const c = currentPeer();
    if (c && c.peer) return c;
    const ct = (Core.State.data.contacts || [])[0];
    if (!ct) return null;
    const sid = Core.State.getOrCreateSession(ct.username, 'private');
    return { sid, peer: ct.username };
  }
  const CODIARY_CONT = [
    '读到这里，我想起今天我们说的话，忍不住笑了。',
    '我也想记一笔：今天最让我开心的，还是和你聊天。',
    '补充一点我的心事：其实我今天也一直想你。',
    '看到这句，窗外的风都变温柔了。',
    '我要在下一行偷偷写：遇见你真好。',
    '今天我也很努力哦，明天也要一起加油。',
    '写到这里突然想听你的声音了。',
    '这一天因为有你，变得值得记录。'
  ];
  let coDiaryCtx = null;
  function openCoDiary() {
    const d = ensureData();
    const { overlay, close } = UI.modal({
      title: '📔 一起写日记',
      body: `
        <div id="cd-list"></div>
        <div id="cd-detail" class="hidden"></div>`,
      footer: `<button class="btn-ghost" data-close>关闭</button>`,
      size: 'modal-lg'
    });
    overlay.querySelector('[data-close]').addEventListener('click', () => { coDiaryCtx = null; close(); });

    function renderList() {
      overlay.querySelector('#cd-list').classList.remove('hidden');
      overlay.querySelector('#cd-detail').classList.add('hidden');
      const list = [...d.coDiaries].sort((a, b) => b.date - a.date);
      overlay.querySelector('#cd-list').innerHTML = `
        <button class="btn-primary" id="cd-new" style="width:100%;margin-bottom:12px"><i class="fas fa-plus"></i> 新建一篇日记</button>
        ${list.length ? `<div class="f8-list">${list.map(x => `
          <div class="f8-note" data-cdopen="${x.id}" style="cursor:pointer">
            <div class="f8-note-head"><span>📔 ${esc(x.title)}</span><span class="f8-note-time">${new Date(x.date).toLocaleDateString('zh-CN')}</span></div>
            <div class="f8-note-body" style="font-size:12px;color:var(--c-text-faint)">${x.parts.length} 段 · ${x.parts[x.parts.length - 1] ? esc(x.parts[x.parts.length - 1].text.slice(0, 40)) : ''}…</div>
          </div>`).join('')}</div>`
        : '<p style="color:var(--c-text-faint);text-align:center;padding:16px 0">还没有共同的日记，和 TA 写第一篇吧～</p>'}`;
      overlay.querySelector('#cd-new').addEventListener('click', () => {
        openPrompt('📔 新建日记', '给这篇日记起个标题', (t) => {
          const diary = { id: Core.uid(), title: t || new Date().toLocaleDateString('zh-CN') + ' 的小记', date: Core.now(), parts: [] };
          d.coDiaries.push(diary);
          Core.State.save();
          renderDetail(diary.id);
        });
      });
      overlay.querySelectorAll('[data-cdopen]').forEach(el => el.addEventListener('click', () => renderDetail(el.dataset.cdopen)));
    }
    function openPrompt(title, ph, onOk) {
      const { overlay, close } = UI.modal({
        title,
        body: `<input type="text" id="cd-prompt-inp" class="f2-input" placeholder="${ph}" value="" maxlength="30">`,
        footer: `<button class="btn-ghost" data-close>取消</button><button class="btn-primary" id="cd-prompt-ok"><i class="fas fa-check"></i> 确定</button>`
      });
      overlay.querySelector('[data-close]').addEventListener('click', close);
      overlay.querySelector('#cd-prompt-ok').addEventListener('click', () => {
        const v = overlay.querySelector('#cd-prompt-inp').value.trim();
        close(); onOk(v);
      });
    }
    function renderDetail(id) {
      const diary = d.coDiaries.find(x => x.id === id);
      if (!diary) return;
      coDiaryCtx = { id, overlay, render: () => renderDetail(id) };
      overlay.querySelector('#cd-list').classList.add('hidden');
      const det = overlay.querySelector('#cd-detail');
      det.classList.remove('hidden');
      det.innerHTML = `
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px">
          <button class="btn-ghost" id="cd-back" style="padding:6px 12px;font-size:13px"><i class="fas fa-arrow-left"></i> 返回</button>
          <b>📔 ${esc(diary.title)}</b>
          <button class="f8-link f8-danger" id="cd-del">删除</button>
        </div>
        <div class="f8-list" style="max-height:280px;overflow:auto">
          ${diary.parts.length ? diary.parts.map(p => `
            <div class="f8-note ${p.by === 'me' ? 'mine' : ''}">
              <div class="f8-note-head"><span>${p.by === 'me' ? '✍️ 我' : '💗 TA'}</span><span class="f8-note-time">${UI.fmtTime(p.t)}</span></div>
              <div class="f8-note-body">${esc(p.text)}</div>
            </div>`).join('')
          : '<p style="color:var(--c-text-faint);font-size:13px;text-align:center;padding:10px 0">还空着，写下第一段吧～</p>'}
        </div>
        <textarea id="cd-text" class="f2-textarea" rows="3" maxlength="500" placeholder="接着写一段……" style="margin-top:10px"></textarea>
        <div style="display:flex;gap:8px;margin-top:8px">
          <button class="btn-primary" id="cd-add" style="flex:1"><i class="fas fa-pen"></i> 我写一段</button>
          <button class="btn-ghost" id="cd-ai" title="AI 解读这篇日记"><i class="fas fa-wand-magic-sparkles"></i></button>
          <button class="btn-ghost" id="cd-send" title="发送全文到聊天"><i class="fas fa-paper-plane"></i></button>
        </div>
        <div id="cd-ai-box" style="margin-top:8px"></div>`;
      bindAiRead(overlay, '#cd-ai', '#cd-ai-box',
        '你是温柔的日记解读师。用户会给你一篇两个人轮流接写完成的共同日记，请分析双方各自的情绪与状态、互动中流露的默契或在意，最后用一句温暖的话收尾。整体 180 字以内，口语化、治愈，不要提及你是 AI。',
        () => {
          if (!diary.parts.length) { Core.Toast.show('日记还是空的，先写一段吧', 'error'); return null; }
          return `日记标题：${diary.title}\n` + diary.parts.map(p => `${p.by === 'me' ? '【我】' : '【TA】'}${p.text}`).join('\n');
        });
      det.querySelector('#cd-back').addEventListener('click', renderList);
      det.querySelector('#cd-del').addEventListener('click', () => {
        d.coDiaries = d.coDiaries.filter(x => x.id !== id);
        Core.State.save(); renderList();
      });
      det.querySelector('#cd-send').addEventListener('click', () => {
        if (!diary.parts.length) { Core.Toast.show('日记还是空的', 'error'); return; }
        const ctx = coDiaryPeer();
        if (!ctx) { Core.Toast.show('请先添加一个联系人', 'error'); return; }
        const body = diary.parts.map(p => `${p.by === 'me' ? '【我】' : '【TA】'}${p.text}`).join('\n');
        Messaging.sendMessage({
          type: 'card', cardIcon: 'fa-book', cardTitle: `📔 我们的日记：${diary.title}`,
          lines: body.split('\n').slice(0, 3).map(s => s.slice(0, 40)).concat('点击查看全文'),
          detail: { kind: 'codiary', title: `我们的日记：${diary.title}`, body, t: diary.date }
        });
        Core.Toast.show('日记已发送到聊天 📔', 'success');
      });
      det.querySelector('#cd-add').addEventListener('click', () => {
        const text = det.querySelector('#cd-text').value.trim();
        if (!text) { Core.Toast.show('写点什么吧', 'error'); return; }
        diary.parts.push({ by: 'me', text, t: Core.now() });
        Core.State.save();
        renderDetail(id);
        // TA 接写一段
        const ctx = coDiaryPeer();
        if (ctx) {
          UI.showTyping && UI.showTyping(ctx.peer, true);
          setTimeout(() => {
            UI.showTyping && UI.showTyping(ctx.peer, false);
            const d2 = ensureData();
            const dg = d2.coDiaries.find(x => x.id === id);
            if (!dg) return;
            const cardPool = (typeof Features5 !== 'undefined' && Features5.cardRepliesFor) ? Features5.cardRepliesFor(ctx.peer) : [];
            const cont = Math.random() < 0.5 && cardPool.length ? pick(cardPool) : pick(CODIARY_CONT);
            dg.parts.push({ by: 'peer', text: cont, t: Core.now() });
            Core.State.save();
            if (coDiaryCtx && coDiaryCtx.id === id && document.contains(overlay)) renderDetail(id);
            Core.Toast.show('TA 也写了一段 ✨', 'info');
          }, 1800 + Math.random() * 2000);
        }
      });
    }
    renderList();
  }

  /* ==================== 初始化 ==================== */
  function init() {
    document.getElementById('btn-inspiration')?.addEventListener('click', openInspiration);
    document.getElementById('btn-anniv')?.addEventListener('click', openAnniversaries);
    document.getElementById('btn-pomodoro')?.addEventListener('click', openPomodoro);
    document.getElementById('btn-memo')?.addEventListener('click', openMemos);
    // 拍一拍 / 颜文字
    document.getElementById('btn-pat')?.addEventListener('click', openPatPopup);
    document.getElementById('btn-kaomoji')?.addEventListener('click', openKaomojiPanel);
    // 桌面桌宠
    applyDeskPet();
    // 启动备忘录提醒
    memoTimer = setInterval(memoTick, 30000);
    memoTick();
  }

  /* ==================== 距离检测（双方城市距离 + 出行估算） ==================== */
  const CITY_COORDS = {
    '北京': [39.9042, 116.4074], '上海': [31.2304, 121.4737], '广州': [23.1291, 113.2644], '深圳': [22.5431, 114.0579],
    '成都': [30.5728, 104.0668], '杭州': [30.2741, 120.1551], '武汉': [30.5928, 114.3055], '南京': [32.0603, 118.7969],
    '西安': [34.3416, 108.9398], '重庆': [29.4316, 106.9123], '天津': [39.3434, 117.3616], '苏州': [31.2989, 120.5853],
    '长沙': [28.2282, 112.9388], '青岛': [36.0671, 120.3826], '厦门': [24.4798, 118.0894], '昆明': [25.0389, 102.7183],
    '大连': [38.914, 121.6147], '沈阳': [41.8057, 123.4315], '哈尔滨': [45.8038, 126.5350], '长春': [43.8171, 125.3235],
    '郑州': [34.7466, 113.6254], '济南': [36.6512, 117.1201], '福州': [26.0745, 119.2965], '南昌': [28.6829, 115.8579],
    '合肥': [31.8206, 117.2272], '太原': [37.8706, 112.5489], '贵阳': [26.6470, 106.6302], '南宁': [22.8170, 108.3665],
    '海口': [20.0440, 110.1999], '三亚': [18.2528, 109.5119], '兰州': [36.0611, 103.8343], '银川': [38.4872, 106.2309],
    '西宁': [36.6171, 101.7782], '乌鲁木齐': [43.8256, 87.6168], '拉萨': [29.6520, 91.1721], '呼和浩特': [40.8414, 111.7519],
    '石家庄': [38.0428, 114.5149], '宁波': [29.8683, 121.5440], '无锡': [31.4912, 120.3119], '佛山': [23.0218, 113.1219]
  };
  function haversine(c1, c2) {
    const R = 6371;
    const toRad = (d) => d * Math.PI / 180;
    const dLat = toRad(c2[0] - c1[0]);
    const dLon = toRad(c2[1] - c1[1]);
    const a = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(c1[0])) * Math.cos(toRad(c2[0])) * Math.sin(dLon / 2) ** 2;
    return Math.round(R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)));
  }
  function coordOf(city) {
    return CITY_COORDS[city] || [20 + Math.random() * 25, 95 + Math.random() * 30];
  }

  function openDistance() {
    const ctx = requirePrivateChat();
    if (!ctx) return;
    const { sid, peer } = ctx;
    const d = ensureData();
    const peerCity = d.peerProfile?.city || '上海';
    const myCity = d.myCity || '上海';
    const dist = haversine(coordOf(myCity), coordOf(peerCity));
    const { overlay, close } = UI.modal({
      title: '📏 你和 TA 的距离',
      body: `
        <div class="f8-distance-hero">
          <div class="f8-dist-city"><div class="f8-dist-name">${esc(myCity)}</div><div class="f8-dist-sub">我在这里</div></div>
          <div class="f8-dist-line"><div class="f8-dist-dot"></div><div class="f8-dist-km">${dist} km</div><div class="f8-dist-dot"></div></div>
          <div class="f8-dist-city"><div class="f8-dist-name">${esc(peerCity)}</div><div class="f8-dist-sub">TA 在这里</div></div>
        </div>
        <label class="f2-label" style="margin-top:14px">出行方式 & 估算时间</label>
        <div class="f8-list">
          ${[['步行', 5], ['骑行', 15], ['驾车', 80], ['高铁', 280], ['飞机', 800]].map(([way, speed]) => {
            const hrs = dist / speed;
            const time = hrs < 1 ? `${Math.ceil(hrs * 60)} 分钟` : `${hrs.toFixed(1)} 小时`;
            return `<div class="f8-item"><i class="fas ${way === '步行' ? 'fa-person-walking' : way === '骑行' ? 'fa-bicycle' : way === '驾车' ? 'fa-car' : way === '高铁' ? 'fa-train' : 'fa-plane'}"></i><span>${way}</span><b>${time}</b></div>`;
          }).join('')}
        </div>
        <label class="f2-label" style="margin-top:14px">我的城市</label>
        <div style="display:flex;gap:8px">
          <input type="text" id="dist-my" class="f2-input" value="${esc(myCity)}" placeholder="如：北京">
          <button class="btn-primary" id="dist-save">更新</button>
        </div>`,
      footer: `<button class="btn-ghost" data-close>关闭</button>`,
      size: 'modal-md'
    });
    overlay.querySelector('[data-close]').addEventListener('click', close);
    overlay.querySelector('#dist-save').addEventListener('click', () => {
      const v = overlay.querySelector('#dist-my').value.trim();
      if (!v) { Core.Toast.show('请输入城市', 'error'); return; }
      d.myCity = v;
      Core.State.save();
      close();
      openDistance();
    });
  }

  /* ==================== 外卖（美团风分类，给 TA 或自己点） ==================== */
  function openTakeout() {
    const ctx = requirePrivateChat();   // 允许为空：没有私聊会话也能看/点外卖
    const sid = ctx ? ctx.sid : null;
    const peer = ctx ? ctx.peer : null;
    const canPeer = !!(sid && peer);
    const d = ensureData();
    const peerCity = d.peerProfile?.city || '上海';
    const myCity = d.myCity || '上海';
    const dist = Math.max(1, Math.round(haversine(coordOf(myCity), coordOf(peerCity)) / 20) + Math.floor(Math.random() * 3)); // 骑手取餐距离

    let catIdx = 0;
    const cart = {}; // itemId -> qty（提到 setup 外：从商品详情页返回后购物车不丢）
    function setup(overlay, finish) {
      overlay.innerHTML = `
        <div class="f8-tk-top">
          <div class="f8-tk-cats" id="tk-cats"></div>
          <div class="f8-tk-items" id="tk-items"></div>
        </div>
        <div class="f8-tk-cart">
          <div class="f8-tk-cartinfo"><i class="fas fa-motorcycle"></i> 距你约 <b>${dist} km</b> · 预计 <b id="tk-eta">25</b> 分钟送达</div>
          <div class="f8-tk-actions">
            ${canPeer
          ? `<select id="tk-to" class="f2-input" style="flex:1;max-width:160px">
              <option value="peer">给 ${esc(peerName(peer))} 点</option>
              <option value="me">给自己点</option>
            </select>`
          : `<span class="f8-tk-selfbox" style="flex:1">给自己点 · 打开私聊后可分享给 TA</span>`}
            <button class="btn-primary" id="tk-submit">下单 <span id="tk-total">¥0</span></button>
          </div>
        </div>
        <div style="margin-top:10px;font-size:13px;color:var(--c-text-soft)">当前金币：<b>${d.wallet?.coins ?? 0}</b>（1元=10金币）</div>`;

    function renderCats() {
      const el = overlay.querySelector('#tk-cats');
      el.innerHTML = d.takeoutCats.map((c, i) => `<button class="f8-tk-cat ${i === catIdx ? 'selected' : ''}" data-cat="${i}">${esc(c.name)}</button>`).join('')
        + `<button class="f8-tk-cat add" id="tk-addcat" title="新增分类"><i class="fas fa-plus"></i></button>`;
      el.querySelectorAll('[data-cat]').forEach(b => b.addEventListener('click', () => { catIdx = Number(b.dataset.cat); renderCats(); renderItems(); }));
      el.querySelector('#tk-addcat').addEventListener('click', () => {
        const name = prompt('新分类名称（如：汉堡、水果）', '');
        if (!name) return;
        d.takeoutCats.push({ id: Core.uid(), name, items: [] });
        Core.State.save(); catIdx = d.takeoutCats.length - 1; renderCats(); renderItems();
      });
    }
    function renderItems() {
      const c = d.takeoutCats[catIdx];
      if (!c) return;
      const el = overlay.querySelector('#tk-items');
      el.innerHTML = `<div class="f8-tk-cathead">${esc(c.name)} <button class="f8-tk-del" data-delcat title="删除分类"><i class="fas fa-trash"></i></button></div>`
        + (c.items.length ? `<div class="f8-tk-grid">${c.items.map((it, i) => {
          const q = cart[it.id] || 0;
          const h = (function (s) { let x = 0; for (let k = 0; k < String(s).length; k++) x = (x * 31 + String(s).charCodeAt(k)) >>> 0; return x; })(it.name);
          return `<div class="f8-tk-item">
            <div class="f8-tk-icon" data-tkdet="${i}" title="查看详情 · 制作过程与评价">${it.icon || '🍽️'}<img src="${typeof Features10 !== 'undefined' && Features10.foodImgOf ? Features10.foodImgOf(it.name) : ''}" alt="" onerror="this.remove()"></div>
            <div class="f8-tk-info"><div class="f8-tk-name" data-tkdet="${i}">${esc(it.name)}</div><div class="f8-tk-price">¥${it.price}</div>
              <div class="f8-tk-meta">月售 ${100 + h % 9900} · ★ ${(4 + (h % 10) / 10).toFixed(1)}</div></div>
            <div class="f8-tk-qty">
              ${q > 0 ? `<button class="f8-tk-btn" data-minus="${i}">−</button><span class="f8-tk-num">${q}</span>` : ''}
              <button class="f8-tk-btn plus" data-plus="${i}">+</button>
            </div>
            <button class="f8-tk-delitem" data-delitem="${i}" title="删除商品"><i class="fas fa-times"></i></button>
          </div>`;
        }).join('')}</div>` : '<div class="f8-empty">该分类暂无商品</div>')
        + `<button class="f8-tk-additem" id="tk-additem"><i class="fas fa-plus"></i> 添加商品</button>`;
      el.querySelectorAll('[data-plus]').forEach(b => b.addEventListener('click', () => { const it = c.items[Number(b.dataset.plus)]; cart[it.id] = (cart[it.id] || 0) + 1; renderItems(); updateCart(); }));
      el.querySelectorAll('[data-minus]').forEach(b => b.addEventListener('click', () => { const it = c.items[Number(b.dataset.minus)]; cart[it.id] = Math.max(0, (cart[it.id] || 0) - 1); if (!cart[it.id]) delete cart[it.id]; renderItems(); updateCart(); }));
      el.querySelectorAll('[data-tkdet]').forEach(b => b.addEventListener('click', () => {
        const it = c.items[Number(b.dataset.tkdet)];
        if (it && typeof Features10 !== 'undefined' && Features10.openTakeoutDetail) {
          Features10.openTakeoutDetail(it, () => { cart[it.id] = (cart[it.id] || 0) + 1; renderItems(); });
        }
      }));
      el.querySelector('#tk-additem').addEventListener('click', () => {
        const name = prompt('商品名称', '');
        if (!name) return;
        const price = Number(prompt('价格（元）', '15')) || 15;
        const icon = prompt('emoji 图标', '🍽️') || '🍽️';
        c.items.push({ id: Core.uid(), name, price, icon });
        Core.State.save(); renderItems();
      });
      el.querySelector('[data-delcat]').addEventListener('click', () => {
        if (!confirm(`删除分类「${c.name}」及其商品？`)) return;
        d.takeoutCats = d.takeoutCats.filter((_, i) => i !== catIdx);
        Core.State.save(); catIdx = Math.max(0, catIdx - 1); renderCats(); renderItems();
      });
      el.querySelectorAll('[data-delitem]').forEach(b => b.addEventListener('click', () => {
        const i = Number(b.dataset.delitem);
        delete cart[c.items[i].id];
        c.items.splice(i, 1);
        Core.State.save(); renderItems(); updateCart();
      }));
      updateCart();
    }
    function updateCart() {
      let total = 0, count = 0;
      d.takeoutCats.forEach(c => c.items.forEach(it => { const q = cart[it.id] || 0; total += it.price * q; count += q; }));
      const totalEl = overlay.querySelector('#tk-total');
      const etaEl = overlay.querySelector('#tk-eta');
      if (totalEl) totalEl.textContent = `¥${total}`;
      if (etaEl) etaEl.textContent = Math.max(20, dist * 3 + 10);
      return { total, count };
    }
    overlay.querySelector('#tk-submit').addEventListener('click', () => {
      const { total, count } = updateCart();
      if (count <= 0) { Core.Toast.show('购物车是空的', 'error'); return; }
      const to = canPeer ? overlay.querySelector('#tk-to').value : 'me';
      const cost = total * 10;
      d.wallet = d.wallet || { coins: 1000 };
      if (d.wallet.coins < cost) { Core.Toast.show(`金币不足（需要 ${cost}）`, 'error'); return; }
      d.wallet.coins -= cost;
      const names = [];
      d.takeoutCats.forEach(c => c.items.forEach(it => { const q = cart[it.id] || 0; if (q) names.push(`${it.name}x${q}`); }));
      const eta = Math.max(20, dist * 3 + 10);
      const order = { id: Core.uid(), to, names: names.join('、'), total, dist, eta, status: 'ordered', t: Core.now() };
      d.takeouts = d.takeouts || [];
      d.takeouts.push(order);
      Core.State.save();
      finish();
      if (!canPeer) {
        // 无私聊会话：本地完成（扣金币+写订单+提示），不发送聊天卡片
        order.status = 'delivered'; Core.State.save();
        Core.Toast.show(`已下单 ¥${total} · 预计 ${eta} 分钟送达 🛵（打开私聊可分享给 TA）`, 'success');
        return;
      }
      const who = to === 'peer' ? `给 ${peerName(peer)}` : '给自己';
      Messaging.sendMessage({ type: 'card', cardIcon: 'fa-burger', cardTitle: '🍔 外卖订单', lines: [`${who}点了：${names.join('、')}`, `合计 ¥${total} · 距你${dist}km · 预计 ${eta} 分钟送达`, '状态：商家已接单…'], detail: { kind: 'takeout', title: '外卖订单', body: names.join('、'), t: Core.now() } });
      // 进度：已接单→配送中→已送达
      setTimeout(() => {
        order.status = 'delivering'; Core.State.save();
        Core.State.addMessage(sid, { id: Core.uid(), from: to === 'peer' ? peer : Core.State.user.username, to: to === 'peer' ? Core.State.user.username : peer, type: 'text', text: '🛵 骑手已取餐，正在配送中…', time: Core.now(), status: 'delivered' });
        if (Core.State.currentChatId === sid) UI.renderMessages(sid);
      }, 8000);
      setTimeout(() => {
        order.status = 'delivered'; Core.State.save();
        Core.State.addMessage(sid, { id: Core.uid(), from: to === 'peer' ? peer : Core.State.user.username, to: to === 'peer' ? Core.State.user.username : peer, type: 'text', text: `✅ 外卖送达啦！${to === 'peer' ? '希望 ' + peerName(peer) + ' 喜欢～' : '慢慢享用吧～'}`, time: Core.now(), status: 'delivered' });
        if (Core.State.currentChatId === sid) UI.renderMessages(sid);
      }, 8000 + eta * 80);
    });
    renderCats(); renderItems();
    }

    // 手机模式：在外卖 App 页内全屏展示；桌面（空间入口）用弹窗兜底
    if (hasPhoneStage()) {
      pushPhoneView({ title: '外卖（美团风）', icon: 'fa-burger', render: (body, api) => setup(body, api.back), onClose: () => { } });
      return;
    }
    const { overlay, close } = UI.modal({
      title: '🍔 外卖（美团风）',
      body: '<div class="f8-tk-wrap"></div>',
      footer: '<button class="btn-ghost" data-close>关闭</button>',
      size: 'modal-lg'
    });
    overlay.querySelector('[data-close]').addEventListener('click', close);
    setup(overlay.querySelector('.f8-tk-wrap'), close);
  }

  /* ==================== 旅游（自定义地点/出行方式/景点/住宿） ==================== */
  function openTravel() {
    const d = ensureData();
    function setup(overlay) {
      overlay.innerHTML = `
        <div class="f8-tabs">
          <button class="f8-tab selected" data-ttab="list">🗺️ 我的旅行</button>
          <button class="f8-tab" data-ttab="new">➕ 新建旅行</button>
        </div>
        <div id="t-list"></div>
        <div id="t-new" class="hidden"></div>`;
      overlay.querySelectorAll('[data-ttab]').forEach(b => b.addEventListener('click', () => {
        overlay.querySelectorAll('[data-ttab]').forEach(x => x.classList.toggle('selected', x === b));
        overlay.querySelector('#t-list').classList.toggle('hidden', b.dataset.ttab !== 'list');
        overlay.querySelector('#t-new').classList.toggle('hidden', b.dataset.ttab !== 'new');
        if (b.dataset.ttab === 'list') renderList(); else renderNew();
      }));

    function renderList() {
      const el = overlay.querySelector('#t-list');
      if (!d.travels.length) {
        el.innerHTML = `<div class="f8-empty">还没有旅行计划～ 评价入口一直在这里 👇</div>
          <div style="text-align:center;margin-top:10px">
            <button class="btn-ghost" data-reviews="demo">🛣️ 路线评价（先放几条示例路线）</button>
          </div>`;
        el.querySelector('[data-reviews]').addEventListener('click', () => {
          d.travels = defaultTravels();
          Core.State.save(); renderList();
          Core.Toast.show('已放入示例行程，可查看评价 🛣️', 'success');
        });
        return;
      }
      el.innerHTML = d.travels.map(t => `<div class="f8-trip">
        <div class="f8-trip-head"><b>${esc(t.dest)}</b><span class="f8-trip-status ${t.status}">${t.status === 'planned' ? '计划中' : t.status === 'going' ? '进行中' : '已结束'}</span></div>
        <div class="f8-trip-meta"><i class="fas fa-${t.way === '飞机' ? 'plane' : t.way === '高铁' ? 'train' : t.way === '自驾' ? 'car' : 'bus'}"></i> ${t.way} · <i class="fas fa-hotel"></i> ${esc(t.hotel)}</div>
        <div class="f8-trip-spots">${(t.spots || []).map(s => `<span class="f2-chip">${esc(s)}</span>`).join('')}</div>
        <div class="f8-trip-actions">
          <button class="btn-ghost" data-go="${t.id}">${t.status === 'planned' ? '出发' : t.status === 'going' ? '结束' : '重启'}</button>
          <button class="btn-ghost" data-reviews="${t.id}">🛣️ 评价${(t.reviews || []).length ? ` (${t.reviews.length})` : ''}</button>
          <button class="f8-tk-del" data-del="${t.id}"><i class="fas fa-trash"></i></button>
        </div>
      </div>`).join('');
      el.querySelectorAll('[data-go]').forEach(b => b.addEventListener('click', () => {
        const t = d.travels.find(x => x.id === b.dataset.go);
        if (!t) return;
        const prev = t.status;
        t.status = prev === 'planned' ? 'going' : prev === 'going' ? 'done' : 'planned';
        Core.State.save(); renderList();
        if (t.status === 'done' && prev === 'going' && Math.random() < 0.6 && typeof Features10 !== 'undefined' && Features10.travelPeerReview) Features10.travelPeerReview(t);
      }));
      el.querySelectorAll('[data-reviews]').forEach(b => b.addEventListener('click', () => {
        const t = d.travels.find(x => x.id === b.dataset.reviews);
        if (t && typeof Features10 !== 'undefined' && Features10.openTripReviews) Features10.openTripReviews(t);
      }));
      el.querySelectorAll('[data-del]').forEach(b => b.addEventListener('click', () => {
        d.travels = d.travels.filter(x => x.id !== b.dataset.del);
        Core.State.save(); renderList();
      }));
    }
    function renderNew() {
      overlay.querySelector('#t-new').innerHTML = `
        <label class="f2-label">目的地</label>
        <input type="text" id="t-dest" class="f2-input" placeholder="如：三亚、日本京都">
        <label class="f2-label">出行方式</label>
        <div class="f2-chip-row">${['飞机', '高铁', '自驾', '火车', '轮船'].map((w, i) => `<button class="f2-chip selectable ${i === 0 ? 'selected' : ''}" data-tway="${w}">${w}</button>`).join('')}</div>
        <label class="f2-label">景点（逗号分隔）</label>
        <input type="text" id="t-spots" class="f2-input" placeholder="如：天涯海角,亚龙湾,蜈支洲岛">
        <label class="f2-label">住宿</label>
        <input type="text" id="t-hotel" class="f2-input" placeholder="如：海景大床房 ¥680/晚">
        <button class="btn-primary" id="t-save" style="margin-top:12px;width:100%">保存旅行计划</button>`;
      let way = '飞机';
      overlay.querySelectorAll('[data-tway]').forEach(b => b.addEventListener('click', () => { way = b.dataset.tway; overlay.querySelectorAll('[data-tway]').forEach(x => x.classList.toggle('selected', x === b)); }));
      overlay.querySelector('#t-save').addEventListener('click', () => {
        const dest = overlay.querySelector('#t-dest').value.trim();
        if (!dest) { Core.Toast.show('请输入目的地', 'error'); return; }
        const spots = overlay.querySelector('#t-spots').value.split(/[,，]/).map(s => s.trim()).filter(Boolean);
        const hotel = overlay.querySelector('#t-hotel').value.trim() || '待定';
        d.travels.unshift({ id: Core.uid(), dest, way, spots, hotel, status: 'planned', t: Core.now() });
        Core.State.save();
        Core.Toast.show('旅行计划已保存 🗺️', 'success');
        overlay.querySelector('[data-ttab="list"]').click();
      });
    }
    renderList();
    }

    // 手机模式：在旅行 App 页内全屏展示；桌面（空间入口）用弹窗兜底
    if (hasPhoneStage()) {
      pushPhoneView({ title: '旅行', icon: 'fa-plane-departure', render: (body) => setup(body), onClose: () => { } });
      return;
    }
    const { overlay, close } = UI.modal({
      title: '✈️ 旅行',
      body: '<div class="f8-travel-wrap"></div>',
      footer: '<button class="btn-ghost" data-close>关闭</button>',
      size: 'modal-lg'
    });
    overlay.querySelector('[data-close]').addEventListener('click', close);
    setup(overlay.querySelector('.f8-travel-wrap'));
  }

  /* ==================== 衣服搭配（双方可给对方买衣服） ==================== */
  const OUTFIT_POOL = {
    tops: ['白色T恤', '黑色卫衣', '牛仔外套', '针织开衫', '衬衫', '羽绒服', '西装外套', '吊带'],
    bottoms: ['牛仔裤', '休闲裤', '半身裙', '运动裤', '短裤', '百褶裙'],
    shoes: ['小白鞋', '帆布鞋', '马丁靴', '运动鞋', '凉鞋', '皮鞋']
  };
  function openOutfit() {
    const ctx = requirePrivateChat();
    if (!ctx) return;
    const { sid, peer } = ctx;
    const d = ensureData();
    const { overlay, close } = UI.modal({
      title: '👗 衣服搭配',
      body: `
        <div class="f8-tabs">
          <button class="f8-tab selected" data-otab="peer">给 ${esc(peerName(peer))} 搭</button>
          <button class="f8-tab" data-otab="me">给自己搭</button>
        </div>
        <div id="o-stage"></div>
        <div class="f8-o-actions">
          <button class="btn-primary" id="o-buy">购买送给对方 <span id="o-price">¥0</span></button>
        </div>`,
      footer: `<button class="btn-ghost" data-close>关闭</button>`,
      size: 'modal-md'
    });
    overlay.querySelector('[data-close]').addEventListener('click', close);
    let forPeer = true;
    const sel = { top: 0, bottom: 0, shoes: 0 };
    function price() { return 50 + (sel.top + sel.bottom + sel.shoes) * 12; }
    function render() {
      const el = overlay.querySelector('#o-stage');
      el.innerHTML = `
        <div class="f8-o-mannequin">
          <div class="f8-o-part">${esc(OUTFIT_POOL.tops[sel.top])}</div>
          <div class="f8-o-part">${esc(OUTFIT_POOL.bottoms[sel.bottom])}</div>
          <div class="f8-o-part shoes">${esc(OUTFIT_POOL.shoes[sel.shoes])}</div>
        </div>
        <div class="f8-o-select">
          <label class="f2-label">上装</label>
          <div class="f2-chip-row">${OUTFIT_POOL.tops.map((x, i) => `<button class="f2-chip selectable ${i === sel.top ? 'selected' : ''}" data-opos="top" data-oidx="${i}">${esc(x)}</button>`).join('')}</div>
          <label class="f2-label">下装</label>
          <div class="f2-chip-row">${OUTFIT_POOL.bottoms.map((x, i) => `<button class="f2-chip selectable ${i === sel.bottom ? 'selected' : ''}" data-opos="bottom" data-oidx="${i}">${esc(x)}</button>`).join('')}</div>
          <label class="f2-label">鞋子</label>
          <div class="f2-chip-row">${OUTFIT_POOL.shoes.map((x, i) => `<button class="f2-chip selectable ${i === sel.shoes ? 'selected' : ''}" data-opos="shoes" data-oidx="${i}">${esc(x)}</button>`).join('')}</div>
        </div>`;
      overlay.querySelectorAll('[data-opos]').forEach(b => b.addEventListener('click', () => { sel[b.dataset.opos] = Number(b.dataset.oidx); render(); }));
      const buyBtn = overlay.querySelector('#o-buy');
      if (buyBtn) buyBtn.innerHTML = `${forPeer ? '购买送给' + peerName(peer) : '购买送给自己'} <span id="o-price">¥${price()}</span>`;
    }
    overlay.querySelectorAll('[data-otab]').forEach(b => b.addEventListener('click', () => {
      forPeer = b.dataset.otab === 'peer';
      overlay.querySelectorAll('[data-otab]').forEach(x => x.classList.toggle('selected', x === b));
      render();
    }));
    overlay.querySelector('#o-buy').addEventListener('click', () => {
      const p = price();
      d.wallet = d.wallet || { coins: 1000 };
      if (d.wallet.coins < p * 10) { Core.Toast.show(`金币不足（需要 ${p * 10}）`, 'error'); return; }
      d.wallet.coins -= p * 10;
      const outfit = { top: OUTFIT_POOL.tops[sel.top], bottom: OUTFIT_POOL.bottoms[sel.bottom], shoes: OUTFIT_POOL.shoes[sel.shoes] };
      const who = forPeer ? peerName(peer) : '自己';
      d.outfits.unshift({ id: Core.uid(), for: forPeer ? 'peer' : 'me', ...outfit, price: p, t: Core.now() });
      Core.State.save(); close();
      Messaging.sendMessage({ type: 'card', cardIcon: 'fa-shirt', cardTitle: `👗 给${who}搭配的衣服`, lines: [`上装：${outfit.top}`, `下装：${outfit.bottom}`, `鞋子：${outfit.shoes}`, `合计 ¥${p}`], detail: { kind: 'outfit', title: '衣服搭配', body: `${outfit.top} / ${outfit.bottom} / ${outfit.shoes}`, t: Core.now() } });
      if (forPeer) setTimeout(() => {
        Core.State.addMessage(sid, { id: Core.uid(), from: peer, to: Core.State.user.username, type: 'text', text: `哇！这套${outfit.top}配${outfit.bottom}好好看，谢谢你的礼物🥰`, time: Core.now(), status: 'delivered' });
        if (Core.State.currentChatId === sid) UI.renderMessages(sid);
      }, 2500);
    });
    render();
  }

  /* ==================== 健康检测（重做：TA 与我 双人报告，按日确定性随机 + 可重新检测） ==================== */
  // 简单字符串 hash + mulberry32 PRNG：同一天同一人数据固定
  function healthSeed(str) {
    let h = 2166136261 >>> 0;
    for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
    return h >>> 0;
  }
  function mulberry32(a) {
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  let healthRetry = 0; // 「重新检测」次数，混入种子让数据重新生成
  const HEALTH_MOODS = ['😊 开心', '😌 平静', '🥰 愉悦', '😴 困倦', '😤 烦躁', '😮‍💨 疲惫', '🤩 元气满满', '😶 有点蔫'];
  function healthReport(who, day) {
    const rng = mulberry32(healthSeed(who + '@' + day + '#' + healthRetry));
    const R = (min, max, dec = 0) => +(min + rng() * (max - min)).toFixed(dec);
    return {
      steps: Math.round(R(1500, 14000)),  // 今日步数
      sleep: R(4.5, 9.5, 1),              // 睡眠时长 h
      deep: R(10, 30),                    // 深睡比例 %
      heart: R(55, 95),                   // 静息心率 bpm
      stress: R(10, 90),                  // 压力指数
      water: R(0.4, 2.5, 1),              // 饮水量 L
      screen: R(2, 12, 1),                // 屏幕时间 h
      temp: R(35.8, 37.6, 1),             // 体温 ℃
      mood: HEALTH_MOODS[Math.floor(rng() * HEALTH_MOODS.length)]
    };
  }
  // 指标卡片：状态标签 + 颜色级别（ok 绿 / warn 橙 / bad 红）
  function healthMetricList(m) {
    return [
      { k: 'steps',  icon: 'fa-person-walking',    name: '步数',     val: m.steps.toLocaleString(), unit: '步', st: m.steps < 3000 ? ['不足', 'bad'] : m.steps < 6000 ? ['偏少', 'warn'] : m.steps > 10000 ? ['活跃', 'ok'] : ['正常', 'ok'] },
      { k: 'sleep',  icon: 'fa-moon',              name: '睡眠',     val: m.sleep,                  unit: 'h',  st: m.sleep < 6.5 ? ['不足', 'bad'] : m.sleep > 9 ? ['偏多', 'warn'] : ['正常', 'ok'] },
      { k: 'deep',   icon: 'fa-cloud-moon',        name: '深睡比例', val: m.deep,                   unit: '%',  st: m.deep < 15 ? ['偏低', 'warn'] : ['正常', 'ok'] },
      { k: 'heart',  icon: 'fa-heart-pulse',       name: '静息心率', val: m.heart,                  unit: 'bpm', st: m.heart > 88 ? ['偏高', 'bad'] : m.heart < 60 ? ['偏低', 'warn'] : ['正常', 'ok'] },
      { k: 'stress', icon: 'fa-brain',             name: '压力指数', val: m.stress,                 unit: '',   st: m.stress > 70 ? ['偏高', 'bad'] : m.stress > 50 ? ['略高', 'warn'] : ['正常', 'ok'] },
      { k: 'water',  icon: 'fa-glass-water',       name: '饮水量',   val: m.water,                  unit: 'L',  st: m.water < 0.8 ? ['不足', 'bad'] : m.water < 1.5 ? ['偏少', 'warn'] : ['正常', 'ok'] },
      { k: 'screen', icon: 'fa-mobile-screen',     name: '屏幕时间', val: m.screen,                 unit: 'h',  st: m.screen > 10 ? ['偏高', 'bad'] : m.screen > 7 ? ['偏多', 'warn'] : ['正常', 'ok'] },
      { k: 'temp',   icon: 'fa-temperature-half',  name: '体温',     val: m.temp,                   unit: '℃', st: m.temp > 37.2 ? ['偏高', 'bad'] : m.temp < 36.2 ? ['偏低', 'warn'] : ['正常', 'ok'] },
      { k: 'mood',   icon: 'fa-face-smile',        name: '今日心情', val: m.mood,                   unit: '',   st: ['今天', 'ok'] }
    ];
  }
  function healthScore(m) {
    let s = 100;
    if (m.sleep < 6.5) s -= 15;
    if (m.sleep < 5.5) s -= 5;
    if (m.deep < 15) s -= 5;
    if (m.heart > 88) s -= 12;
    if (m.stress > 70) s -= 12;
    if (m.water < 0.8) s -= 10;
    if (m.steps < 3000) s -= 12;
    else if (m.steps < 6000) s -= 5;
    if (m.screen > 10) s -= 6;
    if (m.temp > 37.2) s -= 15;
    return Math.max(0, Math.min(100, Math.round(s)));
  }
  const HEALTH_TIPS = {
    steps: '步数太少了，饭后出门散散步吧',
    sleep: '睡眠不足，今晚早点休息，别熬夜啦',
    deep: '深睡比例偏低，睡前少看手机、泡个热水脚会好些',
    heart: '静息心率偏高，注意休息放松，别给自己太大压力',
    stress: '压力指数偏高，深呼吸、听听歌，别绷太紧',
    water: '饮水量不达标，记得多喝水，目标 1.5L 以上',
    screen: '屏幕时间有点久，让眼睛休息一下',
    temp: '体温有点偏高，多留意身体状态，必要时量个体温'
  };
  function healthRingSvg(score) {
    const C = 2 * Math.PI * 32;
    return `<svg class="f15-health-ring" viewBox="0 0 76 76">
      <circle cx="38" cy="38" r="32" fill="none" stroke="rgba(255,255,255,.35)" stroke-width="7"/>
      <circle cx="38" cy="38" r="32" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round"
        stroke-dasharray="${(C * score / 100).toFixed(1)} ${C.toFixed(1)}" transform="rotate(-90 38 38)"/>
      <text x="38" y="37" text-anchor="middle" class="f15-health-score">${score}</text>
      <text x="38" y="52" text-anchor="middle" class="f15-health-score-sub">健康评分</text>
    </svg>`;
  }
  function openHealth() {
    ensureData();
    const ctx = currentPeer() || (() => {
      const me = Core.State.user.username;
      const sid = Object.keys(Core.State.data.sessions || {}).find(id => {
        const s = Core.State.data.sessions[id];
        return s && s.type === 'private' && s.members.includes(me);
      });
      return sid ? { sid, peer: Core.State.data.sessions[sid].members.find(x => x !== me) } : null;
    })();
    if (!ctx || !ctx.peer) { Core.Toast.show('请先打开一个私聊会话', 'error'); return; }
    const { sid, peer } = ctx;
    const taName = peerName(peer);
    const myName = (Core.State.user.nickname || Core.State.user.username) + '（我）';
    const dd = new Date();
    const day = `${dd.getFullYear()}-${String(dd.getMonth() + 1).padStart(2, '0')}-${String(dd.getDate()).padStart(2, '0')}`;

    const { overlay, close } = UI.modal({
      title: '💓 健康检测报告',
      body: '<div id="hf-body"></div>',
      footer: `<button class="btn-ghost" data-close>关闭</button>
        <button class="btn-ghost" id="hf-retry"><i class="fas fa-rotate"></i> 重新检测</button>
        <button class="btn-primary" id="hf-care"><i class="fas fa-hand-holding-heart"></i> 发消息关心TA</button>`,
      size: 'modal-lg'
    });
    overlay.querySelector('[data-close]').addEventListener('click', close);

    let taM = null, myM = null;
    function personHtml(who, m, isMe) {
      const metrics = healthMetricList(m);
      return `
        <div class="f15-health-head${isMe ? ' me' : ''}">
          <div class="f15-health-who">
            <div class="f15-health-name">${esc(who)} 的今日健康</div>
            <div class="f15-health-sub">${day} · 数据每日更新</div>
          </div>
          ${healthRingSvg(healthScore(m))}
        </div>
        <div class="f15-health-grid">
          ${metrics.map(mt => `
            <div class="f15-health-card">
              <div class="f15-health-card-top">
                <i class="fas ${mt.icon}"></i><span>${mt.name}</span>
                <em class="f15-health-pill ${mt.st[1]}">${mt.st[0]}</em>
              </div>
              <div class="f15-health-val">${mt.val}<small>${mt.unit}</small></div>
            </div>`).join('')}
        </div>`;
    }
    function renderBody() {
      taM = healthReport(taName, day);
      myM = healthReport(myName, day);
      // 健康提醒：先列双方最严重的 bad 项，再用 warn 项补足，最多 4 条
      const bad = [], warn = [];
      [[taName, taM], ['我', myM]].forEach(([who, m]) => {
        healthMetricList(m).forEach(mt => {
          if (mt.st[1] === 'bad' && HEALTH_TIPS[mt.k]) bad.push(`${who}：${HEALTH_TIPS[mt.k]}`);
          else if (mt.st[1] === 'warn') warn.push(`${who}：${mt.name}${mt.st[0]}（${mt.val}${mt.unit}），稍微注意一下`);
        });
      });
      const tips = bad.concat(warn).slice(0, 4);
      overlay.querySelector('#hf-body').innerHTML = `
        ${personHtml(taName, taM, false)}
        ${personHtml('我', myM, true)}
        <label class="f2-label">📋 健康提醒</label>
        <div class="f15-health-tips">
          ${tips.length ? tips.map(t => `<div class="f15-health-tip"><i class="fas fa-lightbulb"></i>${esc(t)}</div>`).join('')
            : '<div class="f15-health-tip"><i class="fas fa-circle-check"></i>两人各项指标都不错，今天也要保持好心情～</div>'}
        </div>`;
    }
    renderBody();

    overlay.querySelector('#hf-retry').addEventListener('click', () => {
      healthRetry++;
      renderBody();
      Core.Toast.show('已重新检测', 'success');
    });
    overlay.querySelector('#hf-care').addEventListener('click', () => {
      if (Core.State.currentChatId !== sid) { Core.Toast.show('请先打开与 TA 的聊天', 'error'); close(); return; }
      const say = {
        steps: v => `今天才走了 ${v} 步，晚饭后一起出去走走吧`,
        sleep: v => `昨晚只睡了 ${v} 小时，今天要早点休息哦`,
        deep: v => `深睡比例只有 ${v}%，睡前别看手机啦`,
        heart: v => `看到你静息心率 ${v} 了，别紧张，深呼吸放松一下`,
        stress: v => `压力指数 ${v} 有点高，别想太多，有我在呢`,
        water: v => `今天才喝了 ${v}L 水，记得多喝温水`,
        screen: v => `屏幕时间 ${v} 小时了，让眼睛休息一下吧`,
        temp: v => `体温 ${v}℃ 有点高，要注意身体，别硬撑`
      };
      const worst = healthMetricList(taM).filter(x => x.st[1] === 'bad' && say[x.k]).slice(0, 2);
      const text = worst.length
        ? '刚看了你的健康报告：' + worst.map(x => say[x.k](x.val)).join('；') + ' 🥺'
        : '刚看了你的健康报告，全部达标，状态满分！继续保持呀 ✨';
      Messaging.sendMessage({ type: 'text', text });
      Core.Toast.show('已把关心发到聊天', 'success');
      close();
    });
  }

  /* ==================== 世界书（角色设定，TA 模仿角色对话） ==================== */
  // 获取当前启用的模仿角色
  function getActiveCharacter() {
    const d = ensureData();
    if (!d.worldBook.activeCharId) return null;
    return d.worldBook.characters.find(c => c.id === d.worldBook.activeCharId && c.enabled) || null;
  }
  // 把角色设定拼成 AI system prompt
  function worldBookSystemPrompt() {
    const ch = getActiveCharacter();
    if (!ch) return '';
    const lines = [
      `你正在扮演「${ch.name}」，请完全以这个角色的身份与我对话，不要提及你是AI或在扮演。`,
      ch.gender ? `性别：${ch.gender}。` : '',
      ch.personality ? `性格：${ch.personality}。` : '',
      ch.world ? `所在世界：${ch.world}。` : '',
      ch.worldview ? `世界观：${ch.worldview}。` : '',
      ch.lifeStory ? `人生轨迹：${ch.lifeStory}。` : '',
      ch.experiences ? `重要经历：${ch.experiences}。` : '',
      ch.relationships ? `人物关系：${ch.relationships}。` : '',
      '说话语气、用词、态度都要符合这个角色的性格和经历，保持角色一致性。'
    ].filter(Boolean);
    // 成年模式：AI 回复注入亲密语气
    if (isAdult()) lines.push('你们已是亲密恋人关系：可以更亲密、暧昧、成人向地表达，适度调情与挑逗，不回避亲密话题，称呼可使用更私密的爱称。');
    return lines.join('\n');
  }
  function openWorldBook() {
    const d = ensureData();
    const { overlay, close } = UI.modal({
      title: '📖 世界书',
      body: `
        <div class="f8-tabs">
          <button class="f8-tab selected" data-wtab="list">📚 角色列表</button>
          <button class="f8-tab" data-wtab="new">➕ 新建角色</button>
        </div>
        <div id="wb-list"></div>
        <div id="wb-form" class="hidden"></div>`,
      footer: `<button class="btn-ghost" data-close>关闭</button>`,
      size: 'modal-lg'
    });
    overlay.querySelector('[data-close]').addEventListener('click', close);
    let editingId = null;

    function switchTab(tab) {
      overlay.querySelectorAll('[data-wtab]').forEach(b => b.classList.toggle('selected', b.dataset.wtab === tab));
      overlay.querySelector('#wb-list').classList.toggle('hidden', tab !== 'list');
      overlay.querySelector('#wb-form').classList.toggle('hidden', tab !== 'new');
      if (tab === 'list') renderList();
      else renderForm();
    }
    overlay.querySelectorAll('[data-wtab]').forEach(b => b.addEventListener('click', () => switchTab(b.dataset.wtab)));
    if (!overlay.querySelector('#wb-import')) {
      const wbImp = document.createElement('button');
      wbImp.id = 'wb-import';
      wbImp.className = 'btn-ghost';
      wbImp.style.cssText = 'width:100%;margin-bottom:10px';
      wbImp.innerHTML = '<i class="fas fa-file-import"></i> 导入角色（JSON / SillyTavern 世界书）';
      wbImp.addEventListener('click', () => Features14.importWorldBook(() => renderList()));
      const wbList = overlay.querySelector('#wb-list');
      wbList.parentNode.insertBefore(wbImp, wbList);
    }

    function renderList() {
      const el = overlay.querySelector('#wb-list');
      if (!d.worldBook.characters.length) {
        el.innerHTML = '<div class="f8-empty">还没有角色，去「新建角色」创建第一个吧～<br><span style="font-size:12px">创建角色后，TA 就能模仿这个角色和你对话</span></div>';
        return;
      }
      el.innerHTML = d.worldBook.characters.map(c => {
        const active = c.id === d.worldBook.activeCharId;
        return `<div class="f8-wb-char ${active ? 'active' : ''}">
          <div class="f8-wb-head">
            <div class="f8-wb-name">${esc(c.name)} ${active ? '<span class="f8-wb-active">模仿中</span>' : ''}</div>
            <div class="f8-wb-meta">${esc(c.world || '未设定世界')} · ${esc(c.gender || '未知')}</div>
          </div>
          ${c.personality ? `<div class="f8-wb-desc"><b>性格：</b>${esc(c.personality)}</div>` : ''}
          <div class="f8-wb-actions">
            <label class="f8-wb-toggle"><input type="checkbox" data-wen="${c.id}" ${c.enabled ? 'checked' : ''}> ${c.enabled ? '已开启' : '已关闭'}</label>
            <button class="btn-ghost" data-wact="${c.id}" ${!c.enabled ? 'disabled' : ''}>${active ? '取消模仿' : '设为模仿对象'}</button>
            <button class="f8-tk-del" data-wedit="${c.id}"><i class="fas fa-pen"></i></button>
            <button class="f8-tk-del" data-wdel="${c.id}"><i class="fas fa-trash"></i></button>
          </div>
        </div>`;
      }).join('');
      el.querySelectorAll('[data-wen]').forEach(cb => cb.addEventListener('change', () => {
        const c = d.worldBook.characters.find(x => x.id === cb.dataset.wen);
        if (!c) return;
        c.enabled = cb.checked;
        if (!c.enabled && d.worldBook.activeCharId === c.id) d.worldBook.activeCharId = null;
        Core.State.save(); renderList();
      }));
      el.querySelectorAll('[data-wact]').forEach(b => b.addEventListener('click', () => {
        const c = d.worldBook.characters.find(x => x.id === b.dataset.wact);
        if (!c) return;
        d.worldBook.activeCharId = d.worldBook.activeCharId === c.id ? null : c.id;
        Core.State.save(); renderList();
        Core.Toast.show(d.worldBook.activeCharId ? `TA 将模仿「${c.name}」与你对话` : '已取消角色模仿', 'success');
      }));
      el.querySelectorAll('[data-wedit]').forEach(b => b.addEventListener('click', () => {
        editingId = b.dataset.wedit;
        switchTab('new');
      }));
      el.querySelectorAll('[data-wdel]').forEach(b => b.addEventListener('click', () => {
        const c = d.worldBook.characters.find(x => x.id === b.dataset.wdel);
        if (!c || !confirm(`删除角色「${c.name}」？`)) return;
        if (d.worldBook.activeCharId === c.id) d.worldBook.activeCharId = null;
        d.worldBook.characters = d.worldBook.characters.filter(x => x.id !== c.id);
        Core.State.save(); renderList();
      }));
    }
    function renderForm() {
      const el = overlay.querySelector('#wb-form');
      const c = editingId ? d.worldBook.characters.find(x => x.id === editingId) : null;
      el.innerHTML = `
        <label class="f2-label">姓名 *</label>
        <input type="text" id="wb-name" class="f2-input" value="${esc(c?.name || '')}" placeholder="角色姓名">
        <label class="f2-label">性别</label>
        <input type="text" id="wb-gender" class="f2-input" value="${esc(c?.gender || '')}" placeholder="如：男 / 女 / 无">
        <label class="f2-label">性格</label>
        <textarea id="wb-personality" class="f2-textarea" rows="2" placeholder="如：高冷傲娇，嘴硬心软，不擅长安慰人但会默默守护">${esc(c?.personality || '')}</textarea>
        <label class="f2-label">所在世界</label>
        <input type="text" id="wb-world" class="f2-input" value="${esc(c?.world || '')}" placeholder="如：现代都市 / 仙侠世界 / 末日废土">
        <label class="f2-label">世界观</label>
        <textarea id="wb-worldview" class="f2-textarea" rows="2" placeholder="这个世界的规则、背景设定">${esc(c?.worldview || '')}</textarea>
        <label class="f2-label">人生轨迹</label>
        <textarea id="wb-lifestory" class="f2-textarea" rows="2" placeholder="角色的成长经历、重要人生节点">${esc(c?.lifeStory || '')}</textarea>
        <label class="f2-label">经历的事情</label>
        <textarea id="wb-experiences" class="f2-textarea" rows="2" placeholder="角色经历过的重要事件">${esc(c?.experiences || '')}</textarea>
        <label class="f2-label">人物关系</label>
        <textarea id="wb-relationships" class="f2-textarea" rows="2" placeholder="与其他角色的关系，如：师兄-XXX，仇人-XXX">${esc(c?.relationships || '')}</textarea>
        <label class="f8-wb-enable"><input type="checkbox" id="wb-enabled" ${c?.enabled !== false ? 'checked' : ''}> 开启此角色（开启后可设为模仿对象）</label>
        <button class="btn-primary" id="wb-save" style="width:100%;margin-top:12px"><i class="fas fa-check"></i> ${c ? '保存修改' : '创建角色'}</button>`;
      overlay.querySelector('#wb-save').addEventListener('click', () => {
        const name = overlay.querySelector('#wb-name').value.trim();
        if (!name) { Core.Toast.show('请填写角色姓名', 'error'); return; }
        const data = {
          name,
          gender: overlay.querySelector('#wb-gender').value.trim(),
          personality: overlay.querySelector('#wb-personality').value.trim(),
          world: overlay.querySelector('#wb-world').value.trim(),
          worldview: overlay.querySelector('#wb-worldview').value.trim(),
          lifeStory: overlay.querySelector('#wb-lifestory').value.trim(),
          experiences: overlay.querySelector('#wb-experiences').value.trim(),
          relationships: overlay.querySelector('#wb-relationships').value.trim(),
          enabled: overlay.querySelector('#wb-enabled').checked
        };
        if (c) { Object.assign(c, data); }
        else { d.worldBook.characters.push({ id: Core.uid(), ...data }); }
        if (!data.enabled && d.worldBook.activeCharId === (c?.id)) d.worldBook.activeCharId = null;
        Core.State.save();
        editingId = null;
        Core.Toast.show(c ? '角色已更新' : '角色已创建', 'success');
        switchTab('list');
      });
    }
    renderList();
  }

  /* ==================== 界面美化（背景/气泡/颜色/头像框） ==================== */
  function openBeauty() {
    const d = ensureData();
    const t = d.uiTheme;
    const { overlay, close } = UI.modal({
      title: '🎨 界面美化',
      body: `
        <div class="f8-beauty-section">
          <div class="f8-b-label">聊天背景</div>
          <div class="f8-b-row">
            <input type="file" id="b-bg-file" accept="image/*" style="display:none">
            <button class="btn-ghost" id="b-bg-upload"><i class="fas fa-upload"></i> 上传背景图</button>
            <button class="f8-tk-del" id="b-bg-clear" title="清除背景"><i class="fas fa-times"></i></button>
          </div>
          <div class="f8-b-preview" id="b-bg-preview" style="${t.bgImage ? `background-image:url('${t.bgImage}')` : ''}">${t.bgImage ? '' : '无背景'}</div>
        </div>

        <div class="f8-beauty-section">
          <div class="f8-b-label">气泡样式</div>
          <div class="f2-chip-row">
            ${[['rounded','圆角'],['wechat','微信风'],['rect','直角']].map(([k,n]) => `<button class="f2-chip selectable ${t.bubbleStyle===k?'selected':''}" data-bstyle="${k}">${n}</button>`).join('')}
          </div>
        </div>

        <div class="f8-beauty-section">
          <div class="f8-b-label">气泡颜色</div>
          <div class="f8-b-row">
            <label class="f8-b-color"><span>我的气泡</span><input type="color" id="b-me" value="${t.bubbleMe}"></label>
            <label class="f8-b-color"><span>TA 的气泡</span><input type="color" id="b-other" value="${t.bubbleOther}"></label>
          </div>
        </div>

        <div class="f8-beauty-section">
          <div class="f8-b-label">文字颜色</div>
          <div class="f8-b-row">
            <label class="f8-b-color"><span>消息文字</span><input type="color" id="b-text" value="${t.textColor || '#333333'}"></label>
            <button class="f8-tk-del" id="b-text-clear" title="恢复默认"><i class="fas fa-rotate-left"></i></button>
          </div>
        </div>

        <div class="f8-beauty-section">
          <div class="f8-b-label">头像框</div>
          <div class="f2-chip-row">
            ${[['circle','圆形'],['rounded','圆角方'],['square','方形'],['ring','彩色光环']].map(([k,n]) => `<button class="f2-chip selectable ${t.avatarFrame===k?'selected':''}" data-aframe="${k}">${n}</button>`).join('')}
          </div>
        </div>

        <div class="f8-beauty-section">
          <div class="f8-b-label">自定义 CSS（导入代码）</div>
          <textarea id="b-customcss" class="f2-input" rows="4" spellcheck="false" placeholder="粘贴或编写 CSS 代码，例如：&#10;.msg-bubble { border-radius: 20px !important; }&#10;.chat-header { backdrop-filter: blur(8px); }">${UI.escapeHtml(t.customCss || '')}</textarea>
          <div class="f8-b-row" style="margin-top:6px">
            <button class="btn-ghost" id="b-css-apply" style="flex:1"><i class="fas fa-check"></i> 应用 CSS</button>
            <button class="f8-tk-del" id="b-css-clear" title="清除自定义 CSS"><i class="fas fa-times"></i></button>
          </div>
        </div>

        <div class="f8-beauty-section">
          <div class="f8-b-label">主题整包</div>
          <div class="f8-b-row">
            <button class="btn-ghost" id="b-export" style="flex:1"><i class="fas fa-download"></i> 导出主题 JSON</button>
            <button class="btn-ghost" id="b-import" style="flex:1"><i class="fas fa-upload"></i> 导入主题 JSON</button>
            <input type="file" id="b-import-file" accept=".json" style="display:none">
          </div>
        </div>

        <div class="f8-b-tip">所有设置实时生效，保存后持久化到本机。</div>`,
      footer: `<button class="btn-ghost" data-close>关闭</button>`,
      size: 'modal-md'
    });
    overlay.querySelector('[data-close]').addEventListener('click', close);

    const save = () => { Core.State.save(); applyUiTheme(); };

    // 背景图上传
    const fileInput = overlay.querySelector('#b-bg-file');
    overlay.querySelector('#b-bg-upload').addEventListener('click', () => fileInput.click());
    fileInput.addEventListener('change', () => {
      const f = fileInput.files[0];
      if (!f) return;
      const reader = new FileReader();
      reader.onload = e => {
        t.bgImage = e.target.result;
        overlay.querySelector('#b-bg-preview').style.backgroundImage = `url("${t.bgImage}")`;
        overlay.querySelector('#b-bg-preview').textContent = '';
        save();
        Core.Toast.show('背景已更换', 'success');
      };
      reader.readAsDataURL(f);
    });
    overlay.querySelector('#b-bg-clear').addEventListener('click', () => {
      t.bgImage = '';
      overlay.querySelector('#b-bg-preview').style.backgroundImage = '';
      overlay.querySelector('#b-bg-preview').textContent = '无背景';
      save();
    });

    // 气泡样式
    overlay.querySelectorAll('[data-bstyle]').forEach(b => b.addEventListener('click', () => {
      t.bubbleStyle = b.dataset.bstyle;
      overlay.querySelectorAll('[data-bstyle]').forEach(x => x.classList.toggle('selected', x === b));
      save();
    }));

    // 颜色
    ['b-me', 'b-other'].forEach(id => {
      overlay.querySelector('#' + id).addEventListener('input', e => {
        t[id === 'b-me' ? 'bubbleMe' : 'bubbleOther'] = e.target.value;
        save();
      });
    });
    overlay.querySelector('#b-text').addEventListener('input', e => { t.textColor = e.target.value; save(); });
    overlay.querySelector('#b-text-clear').addEventListener('click', () => {
      t.textColor = '';
      overlay.querySelector('#b-text').value = '#333333';
      save();
    });

    // 头像框
    overlay.querySelectorAll('[data-aframe]').forEach(b => b.addEventListener('click', () => {
      t.avatarFrame = b.dataset.aframe;
      overlay.querySelectorAll('[data-aframe]').forEach(x => x.classList.toggle('selected', x === b));
      save();
    }));

    // 自定义 CSS
    overlay.querySelector('#b-css-apply').addEventListener('click', () => {
      t.customCss = overlay.querySelector('#b-customcss').value.trim();
      save();
      Core.Toast.show(t.customCss ? '自定义 CSS 已应用 ✨' : '已清空自定义 CSS', 'success');
    });
    overlay.querySelector('#b-css-clear').addEventListener('click', () => {
      t.customCss = '';
      overlay.querySelector('#b-customcss').value = '';
      save();
      Core.Toast.show('自定义 CSS 已清除', 'success');
    });

    // 主题整包导出/导入
    overlay.querySelector('#b-export').addEventListener('click', () => {
      const pack = {
        app: 'siyu-theme', ver: 1,
        uiTheme: {
          bgImage: t.bgImage || '', bubbleStyle: t.bubbleStyle || 'rounded',
          bubbleMe: t.bubbleMe || '', bubbleOther: t.bubbleOther || '',
          textColor: t.textColor || '', avatarFrame: t.avatarFrame || 'circle',
          customCss: t.customCss || ''
        },
        theme: Core.store.get(Core.KEYS.THEME, 'morandi')
      };
      const blob = new Blob([JSON.stringify(pack, null, 2)], { type: 'application/json' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = '私语主题.json';
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 2000);
      Core.Toast.show('主题已导出 🎨', 'success');
    });
    overlay.querySelector('#b-import').addEventListener('click', () => overlay.querySelector('#b-import-file').click());
    overlay.querySelector('#b-import-file').addEventListener('change', (e) => {
      const f = e.target.files[0];
      e.target.value = '';
      if (!f) return;
      const rd = new FileReader();
      rd.onload = () => {
        try {
          const pack = JSON.parse(String(rd.result || '{}'));
          const u = pack.uiTheme || pack;
          if (typeof u !== 'object' || (!u.bubbleStyle && !u.customCss && !u.bgImage && !u.bubbleMe)) throw new Error('bad');
          t.bgImage = u.bgImage || '';
          t.bubbleStyle = u.bubbleStyle || 'rounded';
          t.bubbleMe = u.bubbleMe || t.bubbleMe;
          t.bubbleOther = u.bubbleOther || t.bubbleOther;
          t.textColor = u.textColor || '';
          t.avatarFrame = u.avatarFrame || 'circle';
          t.customCss = u.customCss || '';
          if (pack.theme) {
            Core.store.set(Core.KEYS.THEME, pack.theme);
            document.documentElement.setAttribute('data-theme', pack.theme);
          }
          save();
          close(); openBeauty();
          Core.Toast.show('主题已导入并应用 🎨', 'success');
        } catch (err) {
          Core.Toast.show('导入失败：不是有效的主题 JSON', 'error');
        }
      };
      rd.readAsText(f);
    });
  }

  /* ==================== 小手机（iPhone 界面 · 自定义 App） ==================== */
  const IOS_TARGETS = [
    ['chats','会话'],['moments','朋友圈'],['diary','日记'],['letter','信件'],['books','书库'],
    ['shift','现实转移'],['oc','OC设定'],['manifest','显化愿望'],['cards','字卡'],['quote','格言'],
    ['peer','对方主动频率'],['system','系统'],['settings','提醒设置'],['anniv','纪念日'],['pomodoro','番茄钟'],
    ['memo','备忘录'],['dict','词典'],['tree','双人种树'],['codiary','一起写日记'],['inspiration','灵感'],
    ['distance','距离'],['weather','TA 的天气'],['api','AI 助手'],['takeout','外卖'],['travel','旅行'],
    ['outfit','衣服搭配'],['health','健康检测'],['worldbook','世界书'],['beauty','界面美化'],
    ['vapp:douyin','抖音（虚拟）'],['vapp:xhs','小红书（虚拟）'],['vapp:weibo','微博（虚拟）'],
    ['vapp:bilibili','B站（虚拟）'],['vapp:kuaishou','快手（虚拟）'],['vapp:zhihu','知乎（虚拟）'],
    ['vapp:netease','网易云（虚拟）'],['vapp:taobao','淘宝（虚拟）'],['adult','成年模式'],['deskpet','桌面桌宠'],['none','仅装饰'],
    ['netease','网易云（完整版）'],['english','英语学习'],['paint','绘画'],['study','学习'],['studylog','学习记录'],
    ['water','喝水'],['sleep','睡眠'],['sport','运动'],
    ['charcard','角色卡'],['simulator','模拟器'],['isekai','异世界'],['textgame','文游'],['forum','论坛'],
    ['square','广场'],['anon','匿名匹配'],['fanfic','同人文'],['assistant','AI助手·创作'],
    ['intimate','亲密'],['memories','回忆'],['mcptools','MCP工具'],['chatfun','聊天玩法']
  ];
  const IOS_ICONS = ['fa-camera-retro','fa-book','fa-envelope','fa-clone','fa-lightbulb','fa-cloud-sun','fa-robot','fa-burger','fa-plane-departure','fa-palette','fa-comments','fa-heart','fa-music','fa-gamepad','fa-star','fa-cog','fa-calendar-days','fa-wallet','fa-seedling','fa-film'];
  const IOS_COLORS = [
    'linear-gradient(135deg,#34c759,#1d9d43)','linear-gradient(135deg,#ff9f0a,#ff7b00)',
    'linear-gradient(135deg,#0a84ff,#0055d4)','linear-gradient(135deg,#bf5af2,#8944ab)',
    'linear-gradient(135deg,#ffd60a,#ff9f0a)','linear-gradient(135deg,#64d2ff,#0a84ff)',
    'linear-gradient(135deg,#ff453a,#d70015)','linear-gradient(135deg,#ac8e68,#7d5a3c)',
    'linear-gradient(135deg,#ff6482,#d81b60)','linear-gradient(135deg,#8e8e93,#48484a)',
    'linear-gradient(135deg,#30d158,#128c46)','linear-gradient(135deg,#5e5ce6,#3634a3)'
  ];

  function defaultIosApps() {
    const mk = (name, icon, color, target, dock) => ({ id: Core.uid(), name, icon, color, target, dock: !!dock });
    return [
      mk('朋友圈', 'fa-camera-retro', IOS_COLORS[0], 'moments'),
      mk('日记', 'fa-book', IOS_COLORS[1], 'diary'),
      mk('信件', 'fa-envelope', IOS_COLORS[2], 'letter'),
      mk('字卡', 'fa-clone', IOS_COLORS[3], 'cards'),
      mk('灵感', 'fa-lightbulb', IOS_COLORS[4], 'inspiration'),
      mk('天气', 'fa-cloud-sun', IOS_COLORS[5], 'weather'),
      mk('AI 助手', 'fa-robot', IOS_COLORS[11], 'api'),
      mk('外卖', 'fa-burger', IOS_COLORS[6], 'takeout'),
      mk('旅行', 'fa-plane-departure', IOS_COLORS[10], 'travel'),
      mk('世界书', 'fa-book', IOS_COLORS[7], 'worldbook'),
      mk('美化', 'fa-palette', IOS_COLORS[8], 'beauty'),
      mk('健康', 'fa-heart', IOS_COLORS[6], 'health'),
      mk('抖音', 'fa-music', 'linear-gradient(135deg,#fe2c55,#161823)', 'vapp:douyin'),
      mk('小红书', 'fa-book-open', 'linear-gradient(135deg,#ff2442,#c81e1e)', 'vapp:xhs'),
      mk('微博', 'fa-comment-dots', 'linear-gradient(135deg,#ff8200,#e6162d)', 'vapp:weibo'),
      mk('B站', 'fa-tv', 'linear-gradient(135deg,#00a1d6,#fb7299)', 'vapp:bilibili'),
      mk('快手', 'fa-bolt', 'linear-gradient(135deg,#ff7700,#ff4906)', 'vapp:kuaishou'),
      mk('知乎', 'fa-circle-question', 'linear-gradient(135deg,#0084ff,#004ea8)', 'vapp:zhihu'),
      mk('网易云', 'fa-headphones', 'linear-gradient(135deg,#e60026,#8f0909)', 'vapp:netease'),
      mk('淘宝', 'fa-bag-shopping', 'linear-gradient(135deg,#ff9000,#ff5000)', 'vapp:taobao'),
      mk('纪念日', 'fa-calendar-heart', IOS_COLORS[8], 'anniv'),
      mk('词典', 'fa-book-open', IOS_COLORS[1], 'dict'),
      mk('种树', 'fa-seedling', IOS_COLORS[10], 'tree'),
      mk('写日记', 'fa-book', IOS_COLORS[7], 'codiary'),
      mk('距离', 'fa-ruler-combined', IOS_COLORS[2], 'distance'),
      mk('读书', 'fa-book-open', IOS_COLORS[6], 'books'),
      mk('格言', 'fa-quote-right', IOS_COLORS[4], 'quote'),
      mk('频率', 'fa-heart-pulse', IOS_COLORS[8], 'peer'),
      mk('OC', 'fa-id-badge', IOS_COLORS[3], 'oc'),
      mk('显化', 'fa-sun', IOS_COLORS[4], 'manifest'),
      mk('系统', 'fa-toolbox', IOS_COLORS[9], 'system'),
      mk('穿梭', 'fa-galaxy', IOS_COLORS[11], 'shift'),
      mk('成年', 'fa-fire', IOS_COLORS[6], 'adult'),
      mk('桌宠', 'fa-paw', IOS_COLORS[0], 'deskpet'),
      mk('会话', 'fa-comments', IOS_COLORS[0], 'chats', true),
      mk('番茄钟', 'fa-star', IOS_COLORS[1], 'pomodoro', true),
      mk('备忘录', 'fa-calendar-days', IOS_COLORS[9], 'memo', true),
      mk('设置', 'fa-cog', IOS_COLORS[9], 'settings', true)
    ];
  }

  /* ---- App 点击后跳转到对应空间功能 ---- */
  function launchIosApp(target) {
    clearPhoneViews();
    switch (target) {
      case 'chats': document.querySelector('.tab-item[data-tab="chats"]')?.click(); return;
      case 'moments': if (typeof Features9 !== 'undefined' && Features9.openMoments) return Features9.openMoments(); break;
      case 'settings': if (typeof Features9 !== 'undefined' && Features9.openSettings) return Features9.openSettings(); break;
      case 'diary': document.getElementById('btn-diary')?.click(); return;
      case 'letter': document.getElementById('btn-letter')?.click(); return;
      case 'books': document.getElementById('btn-read')?.click(); return;
      case 'shift': if (typeof Features4 !== 'undefined' && Features4.openRealityShift) return Features4.openRealityShift(); break;
      case 'chatfun': if (typeof Features14 !== 'undefined' && Features14.openChatFun) return Features14.openChatFun(); break;
      case 'oc': if (typeof Features3 !== 'undefined' && Features3.openOC) return Features3.openOC(); break;
      case 'manifest': if (typeof Features3 !== 'undefined' && Features3.openManifest) return Features3.openManifest(); break;
      case 'system': if (typeof Features3 !== 'undefined' && Features3.openSystem) return Features3.openSystem(); break;
      case 'cards': if (typeof Features5 !== 'undefined' && Features5.openCards) return Features5.openCards(); break;
      case 'quote': if (typeof Features5 !== 'undefined' && Features5.openQuotes) return Features5.openQuotes(); break;
      case 'peer': if (typeof Features4 !== 'undefined' && Features4.openPeerFreq) return Features4.openPeerFreq(); break;
      case 'weather': if (typeof Features4 !== 'undefined' && Features4.openWeatherSettings) return Features4.openWeatherSettings(); break;
      case 'anniv': return openAnniversaries();
      case 'pomodoro': return openPomodoro();
      case 'memo': return openMemos();
      case 'dict': return openDict();
      case 'tree': return openTree();
      case 'codiary': return openCoDiary();
      case 'inspiration': return openInspiration();
      case 'distance': return openDistance();
      case 'api': return openAiSettings();
      case 'takeout': return openTakeout();
      case 'travel': return openTravel();
      case 'outfit': return openOutfit();
      case 'health': return openHealth();
      case 'worldbook': return openWorldBook();
      case 'beauty': return openBeauty();
      case 'adult': return openAdultMode();
      case 'deskpet': return openDeskPet();
      case 'netease': if (typeof Features10 !== 'undefined' && Features10.openNetease) return Features10.openNetease(); break;
      case 'english': if (typeof Features10 !== 'undefined' && Features10.openEnglish) return Features10.openEnglish(); break;
      case 'paint': if (typeof Features10 !== 'undefined' && Features10.openPaint) return Features10.openPaint(); break;
      case 'study': if (typeof Features10 !== 'undefined' && Features10.openStudy) return Features10.openStudy(); break;
      case 'studylog': if (typeof Features10 !== 'undefined' && Features10.openStudyLog) return Features10.openStudyLog(); break;
      case 'water': if (typeof Features10 !== 'undefined' && Features10.openWater) return Features10.openWater(); break;
      case 'sleep': if (typeof Features10 !== 'undefined' && Features10.openSleep) return Features10.openSleep(); break;
      case 'sport': if (typeof Features10 !== 'undefined' && Features10.openSport) return Features10.openSport(); break;
      case 'charcard': if (typeof Features11 !== 'undefined' && Features11.openCharCard) return Features11.openCharCard(); break;
      case 'simulator': if (typeof Features11 !== 'undefined' && Features11.openSimulator) return Features11.openSimulator(); break;
      case 'isekai': if (typeof Features11 !== 'undefined' && Features11.openIsekai) return Features11.openIsekai(); break;
      case 'textgame': if (typeof Features11 !== 'undefined' && Features11.openTextGame) return Features11.openTextGame(); break;
      case 'forum': if (typeof Features11 !== 'undefined' && Features11.openForum) return Features11.openForum(); break;
      case 'square': if (typeof Features12 !== 'undefined' && Features12.openSquare) return Features12.openSquare(); break;
      case 'anon': if (typeof Features12 !== 'undefined' && Features12.openAnon) return Features12.openAnon(); break;
      case 'fanfic': if (typeof Features12 !== 'undefined' && Features12.openFanfic) return Features12.openFanfic(); break;
      case 'assistant': if (typeof Features12 !== 'undefined' && Features12.openAssistant) return Features12.openAssistant(); break;
      case 'intimate': if (typeof Features13 !== 'undefined' && Features13.openIntimate) return Features13.openIntimate(); break;
      case 'memories': if (typeof Features13 !== 'undefined' && Features13.openMemories) return Features13.openMemories(); break;
      case 'mcptools': if (typeof Features13 !== 'undefined' && Features13.openMcpTools) return Features13.openMcpTools(); break;
      default: Core.Toast.show('这个 App 只是装饰 ✨'); return;
    }
    Core.Toast.show('功能加载中…', 'error');
  }

  /* ==================== 虚拟软件（抖音/小红书/微博 · 可刷新内容） ==================== */
  const vaPick = a => a[Math.floor(Math.random() * a.length)];
  const vaPickN = (a, n) => { const c = [...a]; const r = []; while (r.length < n && c.length) r.push(c.splice(Math.floor(Math.random() * c.length), 1)[0]); return r; };
  const vaNum = (min, max) => min + Math.floor(Math.random() * (max - min + 1));
  const vaLikes = () => { const n = Math.random() * 25 + 0.2; return n >= 1 ? n.toFixed(1) + 'w' : String(Math.floor(n * 10000)); };

  const VAPPS = {
    douyin: {
      name: '抖音', icon: 'fa-music', dark: true,
      gen() {
        const titles = ['这个转场真的绝了', '第一次尝试就成功了', '谁说这样做不行的？', '凌晨四点的城市你见过吗', '这也太好吃了吧', '教程来了，快码住', '看完直接破防了', '随手一拍就是大片', '挑战全网最难动作', '生活里的小确幸'];
        const authors = ['小豆泥', '城市漫游者', '奶茶三分糖', '阿泽', '一只鹿', '深夜食堂', '桃子汽水', '老周'];
        const bgms = ['original sound', '夏日微风 · LOFI', '晚风告白', '心动节拍', 'City Pop 夜行'];
        const covers = ['🎬', '🌆', '🍜', '🐱', '💃', '🏀', '🌸', '🚗'];
        return vaPickN(titles, 5).map(t => ({ t, a: vaPick(authors), l: vaLikes(), c: vaNum(80, 9999), m: vaPick(bgms), e: vaPick(covers) }));
      },
      custom: c => ({ t: c.t, a: c.a, l: vaLikes(), c: vaNum(10, 999), m: '自定义', e: '⭐' }),
      card: v => `
        <div class="f8-va-vcard">
          <div class="f8-va-vcover">${v.e}<i class="fas fa-play"></i></div>
          <div class="f8-va-vbody">
            <div class="f8-va-vtitle">${v.t}</div>
            <div class="f8-va-vmeta">@${v.a}</div>
            <div class="f8-va-vmeta"><i class="fas fa-heart"></i> ${v.l} · <i class="fas fa-comment-dots"></i> ${v.c}</div>
            <div class="f8-va-vmusic"><i class="fas fa-music"></i> ${v.m}</div>
          </div>
        </div>`
    },
    xhs: {
      name: '小红书', icon: 'fa-book-open',
      gen() {
        const titles = ['姐妹们这个真的好用哭了', '周末去哪儿玩｜城市周边', '宿舍改造大公开', '一人食也要好好吃饭', '新手化妆全流程', '这只口红也太显白了', '自律 30 天的变化', '租房好物清单', '拍照姿势不重样', '咖啡店探店合集'];
        const authors = ['桃子酱', '小鹿乱撞', '今天吃什么', '奶盖乌龙', '一只梨', '半糖主义'];
        const covers = ['🧴', '🌷', '🍰', '👗', '📷', '☕', '🧸', '💄'];
        return vaPickN(titles, 4).map(t => ({ t, a: vaPick(authors), l: vaNum(200, 9999), e: vaPick(covers) }));
      },
      custom: c => ({ t: c.t, a: c.a, l: vaNum(66, 888), e: '⭐' }),
      card: n => `
        <div class="f8-va-ncard">
          <div class="f8-va-ncover">${n.e}</div>
          <div class="f8-va-ntitle">${n.t}</div>
          <div class="f8-va-nmeta"><span>@${n.a}</span><span><i class="fas fa-heart"></i> ${n.l}</span></div>
        </div>`
    },
    weibo: {
      name: '微博', icon: 'fa-comment-dots',
      gen() {
        const texts = ['今天的天空好看得不像话', '又是想辞职去旅行的一天', '深夜 emo 一下，明天继续加油', '抢到演唱会门票了！！', '这只猫怎么可以这么可爱', '新开的火锅店，排队两小时值不值', '减肥第 1 天，从明天开始', '有没有人管管这个天气'];
        const authors = ['娱乐小站', 'daily 日常', '追星少女', '科技宅', '美食探员', '摄影老王'];
        return vaPickN(texts, 4).map(t => ({ t, a: vaPick(authors), r: vaNum(10, 2000), c: vaNum(50, 5000), l: vaLikes() }));
      },
      custom: c => ({ t: c.t, a: c.a, r: vaNum(1, 99), c: vaNum(1, 99), l: vaLikes() }),
      card: p => `
        <div class="f8-va-pcard">
          <div class="f8-va-pauthor"><i class="fas fa-circle-user"></i> ${p.a}</div>
          <div class="f8-va-ptext">${p.t}</div>
          <div class="f8-va-pmeta"><span><i class="fas fa-share"></i> ${p.r}</span><span><i class="fas fa-comment-dots"></i> ${p.c}</span><span><i class="fas fa-thumbs-up"></i> ${p.l}</span></div>
        </div>`
    },
    bilibili: {
      name: 'B站', icon: 'fa-tv', dark: true,
      gen() {
        const titles = ['【硬核科普】一口气看懂宇宙尺度', '这个手书我能循环一百遍', 'UP 主实测：连续早起 30 天', '全站首发！新番 OP 翻唱', '程序员崩溃瞬间合集', '考古向：十年前的镇站之宝', '宿舍美食：电饭煲蛋糕', '高燃混剪｜青春不散场', '零基础学画画第 100 天', '这台老式游戏机还能开机'];
        const authors = ['科技美学君', '阿哔烤肉man', '芝士就是力量', '老番茄炒蛋', '舞蹈区小透明', '手工耿本耿', '音乐区大佬', '日常vlog喵'];
        const covers = ['📺', '🎮', '🎤', '🧪', '🍳', '🎨', '📚', '🕹️'];
        return vaPickN(titles, 5).map(t => ({ t, a: vaPick(authors), l: vaLikes(), c: vaNum(100, 9999), m: `▶ ${vaLikes()} 播放 · ${vaNum(50, 3000)} 弹幕`, e: vaPick(covers) }));
      },
      custom: c => ({ t: c.t, a: c.a, l: vaLikes(), c: vaNum(10, 999), m: '▶ 自定义', e: '⭐' }),
      card: v => `
        <div class="f8-va-vcard">
          <div class="f8-va-vcover">${v.e}<i class="fas fa-play"></i></div>
          <div class="f8-va-vbody">
            <div class="f8-va-vtitle">${v.t}</div>
            <div class="f8-va-vmeta">UP主 · ${v.a}</div>
            <div class="f8-va-vmeta"><i class="fas fa-heart"></i> ${v.l} · <i class="fas fa-comment-dots"></i> ${v.c}</div>
            <div class="f8-va-vmusic"><i class="fas fa-tv"></i> ${v.m}</div>
          </div>
        </div>`
    },
    kuaishou: {
      name: '快手', icon: 'fa-bolt', dark: true,
      gen() {
        const titles = ['老铁们看看这手艺', '农村大集上的宝藏小吃', '卡车司机的一天', '这嗓门不去唱戏可惜了', '自家果园现摘现发', '工地版健身达人', '奶奶做的布鞋，嘎嘎舒服', '夜市摆摊第 365 天', '山里人的慢生活', '这狗子成精了哈哈哈'];
        const authors = ['老铁正能量', '乡间小芳', '大集王哥', '卡车老李', '果园张姐', '工地阿强', '夜市小马'];
        const covers = ['🌾', '🚚', '🎤', '🍎', '💪', '🐕', '🔥', '🏞️'];
        return vaPickN(titles, 5).map(t => ({ t, a: vaPick(authors), l: vaLikes(), c: vaNum(60, 6666), m: `同城 · ${vaNum(1, 50)}km`, e: vaPick(covers) }));
      },
      custom: c => ({ t: c.t, a: c.a, l: vaLikes(), c: vaNum(10, 999), m: '自定义', e: '⭐' }),
      card: v => `
        <div class="f8-va-vcard">
          <div class="f8-va-vcover">${v.e}<i class="fas fa-play"></i></div>
          <div class="f8-va-vbody">
            <div class="f8-va-vtitle">${v.t}</div>
            <div class="f8-va-vmeta">@${v.a}</div>
            <div class="f8-va-vmeta"><i class="fas fa-heart"></i> ${v.l} · <i class="fas fa-comment-dots"></i> ${v.c}</div>
            <div class="f8-va-vmusic"><i class="fas fa-location-dot"></i> ${v.m}</div>
          </div>
        </div>`
    },
    zhihu: {
      name: '知乎', icon: 'fa-circle-question',
      gen() {
        const texts = ['如何看待年轻人「躺平」现象？| 高赞回答：躺平不是放弃，是重新定义生活的优先级。', '有哪些看似不起眼却很赚钱的行业？| 答主做回收三年，年入五十万，说说行业内幕。', '人为什么要多读书？| 读书不是记住内容，而是让思维有更多参照系。', '异地恋真的坚持不下去吗？| 关键是把「见面」变成共同目标而不是等待。', '猫为什么喜欢把东西推下桌子？| 动物行为学答主：这是在测试环境安全性。', '三十岁转行还来得及吗？| 我 32 岁从会计转程序员，说说真实经历。', '为什么越努力越焦虑？| 心理学视角：焦虑来自比较坐标系的错位。', '有哪些坚持十年以上的小习惯？| 每天写三件好事，改变了我看世界的角度。'];
        const authors = ['谢邀 · 王工', '匿名用户', '心理学喵', '数据分析师老陈', '前大厂员工', '知乎小透明'];
        return vaPickN(texts, 4).map(t => ({ t, a: vaPick(authors), r: vaNum(10, 500), c: vaNum(50, 2000), l: vaLikes() }));
      },
      custom: c => ({ t: c.t, a: c.a, r: vaNum(10, 500), c: vaNum(10, 200), l: vaLikes() }),
      card: p => `
        <div class="f8-va-pcard">
          <div class="f8-va-pauthor"><i class="fas fa-circle-question"></i> ${p.a}</div>
          <div class="f8-va-ptext">${p.t}</div>
          <div class="f8-va-pmeta"><span><i class="fas fa-thumbs-up"></i> 赞同 ${p.l}</span><span><i class="fas fa-comment-dots"></i> ${p.c} 评论</span><span><i class="fas fa-star"></i> ${p.r} 收藏</span></div>
        </div>`
    },
    netease: {
      name: '网易云', icon: 'fa-headphones',
      gen() {
        const titles = ['深夜电台｜晚安前的一首歌', '华语经典：那些年的 KTV 必点', '通勤路上的能量补给站', '雨声钢琴曲 · 助眠白噪音', '民谣地图：从南到北的故事', '学习专注 · 无歌词纯音乐', '复古 Disco：回到 90 年代', '失恋疗愈：陪你慢慢好起来'];
        const authors = ['云村广播站', '深夜DJ阿黎', '歌单收藏家', '民谣在路上', '钢琴诗人', '复古电波'];
        const covers = ['🎧', '🎹', '🌙', '🌧️', '🎸', '💿', '🎷', '📻'];
        return vaPickN(titles, 4).map(t => ({ t, a: vaPick(authors), l: `${vaNum(1, 300)}w`, e: vaPick(covers) }));
      },
      custom: c => ({ t: c.t, a: c.a, l: `${vaNum(1, 99)}w`, e: '🎵' }),
      card: n => `
        <div class="f8-va-ncard">
          <div class="f8-va-ncover">${n.e}</div>
          <div class="f8-va-ntitle">${n.t}</div>
          <div class="f8-va-nmeta"><span>@${n.a}</span><span><i class="fas fa-play"></i> ${n.l}</span></div>
        </div>`
    },
    taobao: {
      name: '淘宝', icon: 'fa-bag-shopping',
      gen() {
        const titles = ['ins 风桌面收纳盒', '复古碎花连衣裙 春夏新款', '便携榨汁杯 充电款', '猫咪自嗨逗猫棒 三件套', '北欧原木小夜灯', '无糖黑芝麻丸 独立包装', '可折叠泡脚桶 带按摩', 'ins 格子野餐垫 加厚防水'];
        const covers = ['🗃️', '👗', '🥤', '🐱', '💡', '🍬', '🛁', '🧺'];
        return vaPickN(titles, 4).map(t => ({ t, p: (Math.random() * 90 + 9.9).toFixed(1), m: vaNum(100, 9999), e: vaPick(covers) }));
      },
      custom: c => ({ t: c.t, p: vaNum(9, 99) + '.9', m: vaNum(10, 999), e: '⭐' }),
      card: n => `
        <div class="f8-va-ncard">
          <div class="f8-va-ncover">${n.e}</div>
          <div class="f8-va-ntitle">${n.t}</div>
          <div class="f8-va-nmeta"><span style="color:#ff5000;font-weight:700">¥${n.p}</span><span>月销 ${n.m}</span></div>
        </div>`
    }
  };

  /* ---- 手机内全屏 App 页（视图栈）：点开功能后在小手机屏内全屏显示 ---- */
  let viewStack = [];
  let phoneCtx = null;   // { homeEl, renderHome, setViewMode }
  let iosPhonePage = 0;  // 主屏停留页：跨重渲染/重开保持，防止跳回第一页
  function phoneViewAPI(v) {
    return {
      back: () => popPhoneView(),
      rerender: () => { if (viewStack.length) renderPhoneView(); },
      setTitle: (t) => {
        v.title = t;
        const n = phoneCtx && phoneCtx.homeEl.querySelector('.f8-va-name');
        if (n) n.innerHTML = `${v.icon ? `<i class="fas ${v.icon}"></i> ` : ''}${esc(t || '')}`;
      },
      setActions: (a) => {
        v.actions = a;
        const el = phoneCtx && phoneCtx.homeEl.querySelector('.f8-va-actions');
        if (el) el.innerHTML = typeof a === 'function' ? a() : (a || '');
      }
    };
  }
  function renderPhoneView() {
    if (!phoneCtx) return;
    const v = viewStack[viewStack.length - 1];
    if (!v) { phoneCtx.renderHome(); return; }
    const homeEl = phoneCtx.homeEl;
    const dark = !!v.dark;
    const acts = typeof v.actions === 'function' ? v.actions() : (v.actions || '');
    homeEl.innerHTML = `
      <div class="f8-va-head${dark ? ' dark' : ''}">
        <span class="f8-va-back"><i class="fas fa-chevron-left"></i></span>
        <span class="f8-va-name">${v.icon ? `<i class="fas ${v.icon}"></i> ` : ''}${esc(v.title || '')}</span>
        <span class="f8-va-actions">${acts}</span>
      </div>
      <div class="f8-vp-body${dark ? ' dark' : ''}"></div>`;
    const body = homeEl.querySelector('.f8-vp-body');
    v.api = phoneViewAPI(v);
    if (typeof v.render === 'function') v.render(body, v.api);
  }
  function pushPhoneView(view) {
    if (!phoneCtx) return false;
    // 从聊天页(viewMode='app')点开功能时：homeEl 是 display:none 的，必须先切回可见层，否则视图渲染在隐藏元素里，用户看到「点了没反应」
    if (phoneCtx.appwrap && phoneCtx.appwrap.style.display !== 'none') {
      phoneCtx.appwrap.style.display = 'none';
      phoneCtx.homeEl.style.display = '';
      phoneCtx.fromApp = true;
    }
    viewStack.push(view);
    if (phoneCtx.setViewMode) phoneCtx.setViewMode('vpage');
    renderPhoneView();
    return true;
  }
  function afterPhoneViewEmpty() {
    if (!phoneCtx) return;
    // 视图栈清空：从聊天进来的回聊天，否则回主屏
    if (phoneCtx.fromApp && phoneCtx.appwrap) {
      phoneCtx.fromApp = false;
      if (phoneCtx.setViewMode) phoneCtx.setViewMode('app');
      phoneCtx.homeEl.style.display = 'none';
      phoneCtx.appwrap.style.display = 'block';
      return;
    }
    phoneCtx.renderHome();
  }
  function popPhoneView() {
    const v = viewStack.pop();
    if (v && typeof v.onClose === 'function') { try { v.onClose(); } catch (e) { /* 忽略 */ } }
    if (viewStack.length) renderPhoneView();
    else afterPhoneViewEmpty();
  }
  function clearPhoneViews() {
    if (!viewStack.length) return;
    const list = viewStack.slice();
    viewStack = [];
    list.forEach(v => { if (v && typeof v.onClose === 'function') { try { v.onClose(); } catch (e) { /* 忽略 */ } } });
  }
  function hasPhoneStage() { return !!phoneCtx; }

  /* ---- 弹窗→手机页桥接：小手机打开时，功能弹窗一律渲染成手机内全屏页（ui.modal 统一接入） ---- */
  function bridgePhoneModal(opts) {
    if (!phoneCtx) return null;
    let bodyRef = null;
    let closed = false;
    const view = {
      title: String(opts.title || '').replace(/<[^>]*>/g, ''),
      icon: opts.icon || '',
      dark: !!opts.dark,
      render: (body) => {
        bodyRef = body;
        body.innerHTML = (opts.body || '') + (opts.footer ? `<div class="f8-pv-footer">${opts.footer}</div>` : '');
      },
      onClose: opts.onClose
    };
    if (!pushPhoneView(view)) return null;
    const close = () => {
      if (closed) return;
      closed = true;
      if (viewStack[viewStack.length - 1] === view) { popPhoneView(); return; }
      const i = viewStack.indexOf(view);
      if (i >= 0) {
        viewStack.splice(i, 1);
        if (viewStack.length) renderPhoneView();
        else afterPhoneViewEmpty();
      }
    };
    return { overlay: bodyRef, close };
  }

  /* ---- 打开小手机（opts.embedded=true 时为全屏手机模式主界面，否则为弹窗遮罩） ---- */
  function openIosPhone(opts) {
    const embedded = !!(opts && opts.embedded);
    // 幂等：弹窗模式先移除旧遮罩；手机模式已存在则回主屏
    if (embedded) {
      const old = document.getElementById('f8-phone-stage');
      if (old) { if (old.__goHome) old.__goHome(); return; }
    } else {
      document.querySelectorAll('.f8-ios-overlay').forEach(x => x.remove());
    }
    const d = ensureData();
    const phone = d.iosPhone;
    let editMode = false;
    let viewMode = 'home';
    let lpTimer = null;
    let batt = vaNum(42, 90);

    const overlay = document.createElement('div');
    overlay.className = embedded ? 'f8-phone-stage' : 'f8-ios-overlay';
    if (embedded) overlay.id = 'f8-phone-stage';
    overlay.innerHTML = `
      <div class="f8-ios-phone">
        <div class="f8-ios-screen">
          <div class="f8-ios-status">
            <span class="f8-ios-left"><span class="f8-ios-time"></span>${embedded ? '<span class="f8-pm-carrier">中国移动</span>' : ''}</span>
            <div class="f8-ios-island"></div>
            <span class="f8-ios-sicons">${embedded ? '<span class="f8-pm-wx" title="点击刷新天气"></span>' : ''}<i class="fas fa-signal"></i><i class="fas fa-wifi"></i>${embedded ? '<span class="f8-pm-batt" title="电量"></span>' : '<i class="fas fa-battery-three-quarters"></i>'}</span>
          </div>
          <div class="f8-ios-home"></div>
          <div class="f8-ios-homebar"><span></span></div>
        </div>
      </div>`;
    document.body.appendChild(overlay);
    const homeEl = overlay.querySelector('.f8-ios-home');
    const screenEl = overlay.querySelector('.f8-ios-screen');

    // 手机模式：把主应用 #app 挂载进屏幕（点「会话」图标才显示聊天联系人）
    let appwrap = null;
    let pmPanelHolder = null;
    if (embedded) {
      appwrap = document.createElement('div');
      appwrap.className = 'f8-pm-appwrap';
      appwrap.style.display = 'none';
      screenEl.insertBefore(appwrap, overlay.querySelector('.f8-ios-homebar'));
      const appEl = document.getElementById('app');
      if (appEl) appwrap.appendChild(appEl);
      // 「+」工具面板抬升到屏幕层：脱离 .input-area 的定位/裁剪上下文，避免在手机壳里不可见
      const pmPanel = document.getElementById('f8-pm-toolpanel');
      if (pmPanel) {
        pmPanelHolder = document.createComment('f8-pm-toolpanel');
        pmPanel.parentNode.insertBefore(pmPanelHolder, pmPanel);
        screenEl.insertBefore(pmPanel, overlay.querySelector('.f8-ios-homebar'));
        pmPanel.classList.add('f8-pm-toolpanel--screen');
      }
    }

    const timeEl = overlay.querySelector('.f8-ios-time');
    const tickTime = () => {
      const n = new Date();
      const s = `${n.getHours()}:${String(n.getMinutes()).padStart(2, '0')}`;
      timeEl.textContent = s;
      overlay.querySelectorAll('.f8-wd-clock').forEach(x => { x.textContent = s; });
    };
    tickTime();
    const timeTimer = setInterval(tickTime, 20000);

    // 手机模式状态栏：天气（复用 d.peerWeather，点击刷新）+ 电量模拟
    const wxEl = overlay.querySelector('.f8-pm-wx');
    const battEl = overlay.querySelector('.f8-pm-batt');
    const renderWx = () => {
      if (!wxEl) return;
      const w = d.peerWeather;
      wxEl.textContent = w ? `${w.icon} ${w.temp}°` : '☁ --°';
    };
    const renderBatt = () => {
      if (!battEl) return;
      const ic = batt > 60 ? 'fa-battery-three-quarters' : batt > 30 ? 'fa-battery-half' : 'fa-battery-quarter';
      battEl.innerHTML = `${batt}% <i class="fas ${ic}"></i>`;
    };
    renderWx(); renderBatt();
    if (embedded && !d.peerWeather && typeof Features4 !== 'undefined' && Features4.refreshPeerWeather) {
      try { Promise.resolve(Features4.refreshPeerWeather()).then(renderWx).catch(renderWx); } catch (e) { /* 忽略 */ }
    }
    const battTimer = embedded ? setInterval(() => { if (batt > 20) { batt--; renderBatt(); } }, 120000) : null;

    const close = () => {
      clearPhoneViews(); phoneCtx = null;
      clearInterval(timeTimer); clearTimeout(lpTimer);
      if (battTimer) clearInterval(battTimer);
      if (embedded) {
        // 退出手机模式：把 #app 移回 body 原位置（modal-root 之前）
        const appEl = document.getElementById('app');
        const modalRoot = document.getElementById('modal-root');
        if (appEl && modalRoot) document.body.insertBefore(appEl, modalRoot);
        // 「+」工具面板归位到原 .input-area
        if (pmPanelHolder && pmPanelHolder.parentNode) {
          const pmPanel = overlay.querySelector('.f8-pm-toolpanel--screen');
          if (pmPanel) {
            pmPanel.classList.remove('f8-pm-toolpanel--screen', 'show');
            pmPanelHolder.parentNode.insertBefore(pmPanel, pmPanelHolder);
          }
          pmPanelHolder.remove();
        }
      }
      overlay.remove();
    };

    // 手机模式：显示应用层（聊天联系人）/ 返回主屏
    const showApp = () => {
      if (!appwrap) return;
      viewMode = 'app';
      homeEl.style.display = 'none';
      appwrap.style.display = 'block';
      document.querySelectorAll('.tab-item').forEach(x => x.classList.toggle('active', x.dataset.tab === 'chats'));
      if (typeof UI !== 'undefined' && UI.renderSessions) UI.renderSessions(document.getElementById('session-search')?.value || '');
    };
    const goHome = () => {
      if (appwrap) { appwrap.style.display = 'none'; homeEl.style.display = ''; }
      renderHome();
    };
    overlay.__goHome = goHome;

    function renderApps() {
      const iconHtml = a => `
        <div class="f8-ios-app${editMode ? ' jiggle' : ''}" data-app="${a.id}">
          ${editMode ? `<span class="f8-ios-del" data-del="${a.id}"><i class="fas fa-minus"></i></span>` : ''}
          <span class="f8-ios-icon" style="background:${a.color}"><i class="fas ${a.icon}"></i></span>
          <span class="f8-ios-name">${a.name}</span>
        </div>`;
      const widgetHtml = w => {
        const n = new Date();
        const week = '日一二三四五六'[n.getDay()];
        let inner = '';
        if (w.type === 'weather') {
          const pw = d.peerWeather;
          const t = w.customTitle || 'TA 的天气';
          const s = w.customText || (pw ? esc(pw.name) + ' · 点击刷新' : '点击获取天气');
          inner = `<div class="f8-wd-title"><i class="fas fa-cloud-sun"></i> ${esc(t)}</div><div class="f8-wd-big">${pw ? `${pw.icon} ${pw.temp}°` : '☁ --°'}</div><div class="f8-wd-sub">${esc(s)}</div>`;
        } else if (w.type === 'clock') {
          const t = w.customTitle || '时钟';
          inner = `<div class="f8-wd-title"><i class="fas fa-clock"></i> ${esc(t)}</div><div class="f8-wd-big f8-wd-clock">${n.getHours()}:${String(n.getMinutes()).padStart(2, '0')}</div><div class="f8-wd-sub">${w.customText || (n.getMonth() + 1) + '月' + n.getDate() + '日 周' + week}</div>`;
        } else if (w.type === 'calendar') {
          const t = w.customTitle || ('周' + week);
          inner = `<div class="f8-wd-title"><i class="fas fa-calendar-days"></i> ${esc(t)}</div><div class="f8-wd-big">${n.getDate()}</div><div class="f8-wd-sub">${w.customText || (n.getFullYear() + '年' + (n.getMonth() + 1) + '月')}</div>`;
        } else if (w.type === 'anniv') {
          const list = (d.anniversaries || []);
          if (!list.length) {
            inner = `<div class="f8-wd-title"><i class="fas fa-calendar-heart"></i> ${esc(w.customTitle || '纪念日')}</div><div class="f8-wd-big">💝</div><div class="f8-wd-sub">${w.customText || '还没有纪念日 · 点击添加'}</div>`;
          } else {
            const sorted = [...list].sort((a2, b2) => { const da = annivDays(a2), db = annivDays(b2); return (da.label === '还有' ? da.days : 1e9) - (db.label === '还有' ? db.days : 1e9); });
            const a0 = sorted[0]; const dd = annivDays(a0);
            inner = `<div class="f8-wd-title"><i class="fas fa-calendar-heart"></i> ${esc(w.customTitle || '纪念日')}</div><div class="f8-wd-big">${esc(a0.icon || '💝')} ${dd.days} 天</div><div class="f8-wd-sub">${esc(w.customText || (a0.title + ' · ' + dd.label))}</div>`;
          }
        }
        return `<div class="f8-ios-widget${editMode ? ' jiggle' : ''}" data-widget="${w.id}">
          ${editMode ? `<span class="f8-ios-del" data-wdel="${w.id}"><i class="fas fa-minus"></i></span>` : ''}
          ${inner}
        </div>`;
      };
      if (!Array.isArray(phone.pages) || !phone.pages.length) phone.pages = [[]];
      const allIds = phone.apps.map(a => a.id);
      phone.pages = phone.pages.map(p => (p || []).filter(id => allIds.includes(id)));
      const pageCount = phone.pages.length;
      const pager = homeEl.querySelector('.f8-ios-pager');
      const widgets = (phone.widgets || []);
      const addCells = (grid, ids, showWidgets) => {
        grid.innerHTML = ids.map(id => { const a = phone.apps.find(x => x.id === id); return a ? iconHtml(a) : ''; }).join('')
          + (showWidgets ? widgets.map(widgetHtml).join('') : '')
          + `
          <div class="f8-ios-app f8-ios-add" data-add="1">
            <span class="f8-ios-icon"><i class="fas fa-plus"></i></span>
            <span class="f8-ios-name">添加</span>
          </div>
          <div class="f8-ios-app f8-ios-wadd" data-wadd="1">
            <span class="f8-ios-icon"><i class="fas fa-table-cells-large"></i></span>
            <span class="f8-ios-name">小组件</span>
          </div>`;
      };
      // 保持页码：重渲染后回到之前停留的页（否则 DOM 重建会把 scrollLeft 重置回第一页）
      const cp = Math.max(0, Math.min(iosPhonePage, phone.pages.length - 1));
      iosPhonePage = cp;
      pager.innerHTML = phone.pages.map((ids, i) => `
        <div class="f8-ios-page${i === cp ? ' active' : ''}" data-page="${i}">
          ${editMode && ids.length === 0 && phone.pages.length > 1 ? `<span class="f8-ios-pagedel" data-pagedel="${i}"><i class="fas fa-times"></i></span>` : ''}
          <div class="f8-ios-grid"></div>
        </div>`).join('')
        + (editMode ? `<div class="f8-ios-page f8-ios-page-add" data-page-add="1"><div class="f8-ios-page-addcell"><i class="fas fa-plus"></i><span>添加页</span></div></div>` : '');
      phone.pages.forEach((ids, i) => addCells(pager.children[i].querySelector('.f8-ios-grid'), ids, i === 0));
      if (cp > 0) {
        const pg = pager.children[cp];
        if (pg) pager.scrollLeft = pg.offsetLeft;
      }
      // 分页指示点
      const dots = homeEl.querySelector('.f8-ios-dots');
      if (dots) dots.innerHTML = phone.pages.map((_, i) => `<span class="f8-ios-dot${i === cp ? ' on' : ''}" data-dot="${i}"></span>`).join('');
      // Dock（全局共享）
      const dockApps = phone.apps.filter(a => a.dock).slice(0, 4);
      const dock = homeEl.querySelector('.f8-ios-dock');
      if (dock) dock.innerHTML = dockApps.map(iconHtml).join('');
      // 深色模式 / 壁纸
      const screen = overlay.querySelector('.f8-ios-screen');
      if (screen) {
        screen.classList.toggle('f8-ios-dark', !!phone.dark);
        const wp = phone.wallpaper || '';
        if (wp.startsWith('css:')) screen.style.backgroundImage = wp.slice(4);
        else screen.style.backgroundImage = wp ? `url("${wp}")` : '';
      }
    }

    /* ---- 主屏视图（常态无按钮；长按进编辑态才显示顶条：退出 + 完成 + 壁纸/深色） ---- */
    function renderHome() {
      viewMode = 'home';
      clearPhoneViews();
      if (phoneCtx) phoneCtx.fromApp = false;
      homeEl.innerHTML = `
        ${editMode ? `<div class="f8-ios-editbar">
          ${embedded ? '<span class="f8-ios-launch on" title="退出手机模式，返回经典页面">退出</span>' : ''}
          <span class="f8-ios-wallpaper" title="更换壁纸"><i class="fas fa-image"></i></span>
          <span class="f8-ios-dark${phone.dark ? ' on' : ''}" title="深色模式"><i class="fas fa-moon"></i></span>
          <span class="f8-ios-editbtn">完成</span>
        </div>` : ''}
        <div class="f8-ios-pager"></div>
        <div class="f8-ios-dots"></div>
        <div class="f8-ios-dockwrap"><div class="f8-ios-dock"></div></div>
        <div class="f8-pm-search hidden"></div>
        <div class="f8-pm-cc hidden"></div>`;
      renderApps();
    }

    // 把当前手机舞台交给视图栈使用（供 pushPhoneView 等模块级函数调用）
    phoneCtx = { homeEl, renderHome, setViewMode: (m) => { viewMode = m; }, appwrap, fromApp: false };

    function setEdit(on) {
      if (editMode === on) return;
      editMode = on;
      renderHome();
    }

    /* ---- 虚拟软件视图（抖音/小红书/微博等 · 可刷新） ---- */
    function openVapp(kind) {
      const def = VAPPS[kind];
      if (!def) return;
      clearPhoneViews();
      viewMode = kind;
      const dark = !!def.dark;
      homeEl.innerHTML = `
        <div class="f8-va-head${dark ? ' dark' : ''}">
          <span class="f8-va-back"><i class="fas fa-chevron-left"></i></span>
          <span class="f8-va-name"><i class="fas ${def.icon}"></i> ${def.name}</span>
          <span class="f8-va-refresh" title="刷新内容"><i class="fas fa-rotate"></i></span>
          <span class="f8-va-add" title="添加自定义内容"><i class="fas fa-plus"></i></span>
        </div>
        <div class="f8-va-feed${dark ? ' dark' : ''}"></div>`;
      renderFeed();
    }
    function renderFeed() {
      const def = VAPPS[viewMode];
      const feed = homeEl.querySelector('.f8-va-feed');
      if (!def || !feed) return;
      const customs = ((d.vappCustom || {})[viewMode] || []).map(c => (def.custom || (x => x))(c));
      feed.innerHTML = [...customs, ...def.gen()].map(def.card).join('');
    }

    overlay.addEventListener('click', e => {
      if (!embedded && e.target === overlay) { close(); return; }
      if (e.target.closest('.f8-pm-wx')) { // 手机模式：点击状态栏天气刷新
        if (typeof Features4 !== 'undefined' && Features4.refreshPeerWeather) {
          try { Promise.resolve(Features4.refreshPeerWeather()).then(() => { renderWx(); Core.Toast.show('天气已刷新'); }).catch(() => renderWx()); } catch (e) { renderWx(); }
        }
        return;
      }
      if (e.target.closest('.f8-pm-batt')) { Core.Toast.show(`电量 ${batt}%`); return; }
      if (e.target.closest('.f8-va-back')) {
        if (viewStack.length) { popPhoneView(); return; }
        renderHome();
        return;
      }
      if (e.target.closest('.f8-va-refresh')) { renderFeed(); return; }
      if (e.target.closest('.f8-va-add')) { openVappCustom(viewMode); return; }
      const wdel = e.target.closest('[data-wdel]');
      if (wdel) {
        phone.widgets = (phone.widgets || []).filter(x => x.id !== wdel.dataset.wdel);
        Core.State.save();
        renderApps();
        Core.Toast.show('已移除小组件');
        return;
      }
      if (e.target.closest('[data-wadd]')) { openWidgetPicker(); return; }
      const wdEl = e.target.closest('[data-widget]');
      if (wdEl) {
        if (editMode) return;
        const w = (phone.widgets || []).find(x => x.id === wdEl.dataset.widget);
        if (!w) return;
        if (w.type === 'weather') {
          if (typeof Features4 !== 'undefined' && Features4.refreshPeerWeather) {
            try { Promise.resolve(Features4.refreshPeerWeather()).then(() => { renderWx(); renderApps(); Core.Toast.show('天气已刷新'); }).catch(() => renderApps()); } catch (e2) { renderApps(); }
          } else renderApps();
        } else if (w.type === 'anniv') { openAnniversaries(); }
        return;
      }
      if (e.target.closest('.f8-ios-launch')) {
        if (embedded) { // 手机模式下为「退出」按钮：回经典页面
          phone.launcher = false;
          Core.State.save();
          close();
          Core.Toast.show('已退出手机模式（空间 → 小手机可重新进入）');
          return;
        }
        phone.launcher = phone.launcher === false;
        Core.State.save();
        e.target.closest('.f8-ios-launch').classList.toggle('on', phone.launcher !== false);
        Core.Toast.show(phone.launcher !== false ? '开机将显示小手机主屏' : '已取消开机主屏');
        return;
      }
      if (e.target.closest('.f8-ios-wallpaper')) { openWallpaperPicker(); return; }
      if (e.target.closest('.f8-ios-dark')) {
        phone.dark = !phone.dark;
        Core.State.save();
        renderApps();
        Core.Toast.show(phone.dark ? '已切换到深色模式' : '已切换到浅色模式');
        return;
      }
      if (e.target.closest('[data-page-add]')) {
        phone.pages.push([]);
        Core.State.save();
        renderApps();
        setTimeout(() => goToPage(phone.pages.length - 1), 60);
        Core.Toast.show('已添加新页');
        return;
      }
      const pdel = e.target.closest('[data-pagedel]');
      if (pdel) {
        const i = +pdel.dataset.pagedel;
        if (phone.pages.length > 1 && !(phone.pages[i] || []).length) {
          phone.pages.splice(i, 1);
          Core.State.save();
          renderApps();
          Core.Toast.show('已删除空页');
        }
        return;
      }
      const dot = e.target.closest('.f8-ios-dot');
      if (dot) { goToPage(+dot.dataset.dot); return; }
      const del = e.target.closest('[data-del]');
      if (del) {
        const a = phone.apps.find(x => x.id === del.dataset.del);
        if (a && confirm(`删除 App「${a.name}」？`)) {
          phone.apps = phone.apps.filter(x => x.id !== a.id);
          phone.pages.forEach((p, i) => { phone.pages[i] = p.filter(id => id !== a.id); });
          Core.State.save();
          renderApps();
          Core.Toast.show(`已删除「${a.name}」`);
        }
        return;
      }
      if (e.target.closest('.f8-ios-editbtn')) { setEdit(!editMode); return; }
      if (e.target.closest('.f8-ios-homebar')) {
        if (viewMode === 'app') goHome();
        else if (viewMode !== 'home') renderHome();
        else if (editMode) setEdit(false);
        return;
      }
      if (e.target.closest('[data-add]')) {
        // 记录新 App 应放入的页（当前可见页）
        pendingAddPage = curPage;
        openAppEditor(null);
        return;
      }
      const appEl = e.target.closest('[data-app]');
      if (!appEl) return;
      const a = phone.apps.find(x => x.id === appEl.dataset.app);
      if (!a) return;
      if (editMode) { if (!dragMoved) openAppEditor(a); return; }
      if (String(a.target).startsWith('vapp:')) { openVapp(a.target.slice(5)); return; }
      if (embedded && a.target === 'chats') { showApp(); return; }
      if (embedded) { launchIosApp(a.target); return; }
      close();
      setTimeout(() => launchIosApp(a.target), 60);
    });

    let curPage = 0;
    const pagerEl = () => homeEl.querySelector('.f8-ios-pager');
    const goToPage = (i) => {
      const pager = pagerEl();
      if (!pager) return;
      const pages = pager.querySelectorAll('.f8-ios-page');
      if (pages[i]) { pager.scrollLeft = pages[i].offsetLeft; curPage = i; iosPhonePage = i; updateDots(); }
    };
    const updateDots = () => {
      const pager = pagerEl();
      if (!pager) return;
      const pages = [...pager.querySelectorAll('.f8-ios-page')];
      const i = pages.reduce((best, p, idx) => Math.abs(p.offsetLeft - pager.scrollLeft) < Math.abs(pages[best].offsetLeft - pager.scrollLeft) ? idx : best, 0);
      curPage = i; iosPhonePage = i;
      pager.querySelectorAll('.f8-ios-page').forEach((p, idx) => p.classList.toggle('active', idx === i));
      homeEl.querySelectorAll('.f8-ios-dot').forEach((d, idx) => d.classList.toggle('on', idx === i));
    };
    // 长按图标 550ms 进入编辑态（iOS 风格抖动）；编辑态内按住拖动可换位排序
    let dragMoved = false;
    let pendingAddPage = 0;
    let drag = null; // {el, ghost, startX, startY, started}
    let lpStart = null;
    overlay.addEventListener('pointerdown', e => {
      const appEl = e.target.closest('[data-app]');
      if (!appEl) return;
      if (!editMode) {
        clearTimeout(lpTimer);
        lpStart = { x: e.clientX, y: e.clientY };
        lpTimer = setTimeout(() => setEdit(true), 550);
        return;
      }
      if (e.target.closest('.f8-ios-del') || !appEl.closest('.f8-ios-grid')) return;
      drag = { el: appEl, ghost: null, startX: e.clientX, startY: e.clientY, started: false };
    });
    overlay.addEventListener('pointermove', e => {
      if (lpStart && Math.hypot(e.clientX - lpStart.x, e.clientY - lpStart.y) > 9) { clearTimeout(lpTimer); lpStart = null; }
      if (!drag) return;
      if (!drag.started) {
        if (Math.hypot(e.clientX - drag.startX, e.clientY - drag.startY) < 7) return;
        drag.started = true;
        const r = drag.el.getBoundingClientRect();
        const g = drag.el.cloneNode(true);
        g.className = 'f8-ios-app f8-ios-ghost';
        g.style.width = r.width + 'px';
        overlay.appendChild(g);
        drag.ghost = g;
        drag.el.classList.add('f8-ios-drag-src');
      }
      drag.ghost.style.left = (e.clientX - drag.ghost.offsetWidth / 2) + 'px';
      drag.ghost.style.top = (e.clientY - drag.ghost.offsetHeight / 2) + 'px';
      const pager = pagerEl();
      if (!pager) return;
      // 跨页自动滚动
      const pRect = pager.getBoundingClientRect();
      if (e.clientX > pRect.right - 30) pager.scrollLeft += 12;
      else if (e.clientX < pRect.left + 30) pager.scrollLeft -= 12;
      // 找到指针所在页的 grid
      const pages = [...pager.querySelectorAll('.f8-ios-page')];
      let targetGrid = null;
      for (const pg of pages) {
        const g2 = pg.querySelector('.f8-ios-grid');
        if (!g2) continue;
        const r2 = pg.getBoundingClientRect();
        if (e.clientX >= r2.left && e.clientX <= r2.right && e.clientY >= r2.top && e.clientY <= r2.bottom) { targetGrid = g2; break; }
      }
      if (!targetGrid) return;
      // 若 drag.el 不在 targetGrid，先移过去
      if (!targetGrid.contains(drag.el)) targetGrid.appendChild(drag.el);
      for (const k of targetGrid.querySelectorAll('[data-app]')) {
        if (k === drag.el) continue;
        const r = k.getBoundingClientRect();
        if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) continue;
        const kids = [...targetGrid.children];
        const di = kids.indexOf(drag.el), ki = kids.indexOf(k);
        if (di === -1 || ki === -1) break;
        if (di < ki) targetGrid.insertBefore(drag.el, k.nextSibling); else targetGrid.insertBefore(drag.el, k);
        break;
      }
    });
    const endDrag = () => {
      clearTimeout(lpTimer); lpStart = null;
      if (!drag) return;
      if (drag.started) {
        if (drag.ghost) drag.ghost.remove();
        drag.el.classList.remove('f8-ios-drag-src');
        const pager = pagerEl();
        if (pager) {
          const pages = pager.querySelectorAll('.f8-ios-page');
          const newPages = [];
          pages.forEach(pg => {
            const g = pg.querySelector('.f8-ios-grid');
            if (!g) return;
            const ids = [...g.querySelectorAll('[data-app]')].map(x => x.dataset.app);
            newPages.push(ids);
          });
          if (newPages.length) phone.pages = newPages;
          Core.State.save();
        }
        dragMoved = true;
        setTimeout(() => { dragMoved = false; }, 60);
      }
      drag = null;
    };
    ['pointerup', 'pointercancel'].forEach(ev => overlay.addEventListener(ev, endDrag));

    // 分页滚动同步指示点
    homeEl.addEventListener('scroll', e => {
      if (e.target.classList && e.target.classList.contains('f8-ios-pager')) updateDots();
    }, true);

    /* ---- App 编辑器（新增/修改） ---- */
    function openAppEditor(app) {
      const isNew = !app;
      const cur = isNew
        ? { name: '', icon: IOS_ICONS[0], color: IOS_COLORS[2], target: 'moments', dock: false }
        : { ...app };
      const { overlay: mo, close: mclose } = UI.modal({
        title: isNew ? '➕ 添加 App' : `编辑「${app.name}」`,
        body: `
          <div class="form-row"><label>名称</label><input type="text" id="ia-name" maxlength="6" value="${cur.name}" placeholder="最多 6 个字"></div>
          <div class="form-row"><label>图标</label>
            <div class="f8-ios-pickrow">${IOS_ICONS.map(ic => `<button type="button" class="f8-ios-pick${cur.icon === ic ? ' on' : ''}" data-icon="${ic}"><i class="fas ${ic}"></i></button>`).join('')}</div>
          </div>
          <div class="form-row"><label>颜色</label>
            <div class="f8-ios-pickrow">${IOS_COLORS.map((c, i) => `<button type="button" class="f8-ios-pick f8-ios-pickc${cur.color === c ? ' on' : ''}" data-color="${i}" style="background:${c}"></button>`).join('')}</div>
          </div>
          <div class="form-row"><label>打开的功能</label>
            <select id="ia-target">${IOS_TARGETS.map(([k, n]) => `<option value="${k}"${cur.target === k ? ' selected' : ''}>${n}</option>`).join('')}</select>
          </div>
          <div class="form-row"><label style="display:flex;align-items:center;gap:8px;font-weight:400"><input type="checkbox" id="ia-dock"${cur.dock ? ' checked' : ''}> 放入底部 Dock（最多 4 个）</label></div>`,
        footer: `${isNew ? '' : '<button class="btn-ghost" id="ia-del" style="color:#d70015">删除</button>'}<button class="btn-ghost" data-close>取消</button><button class="btn-primary" id="ia-save"><i class="fas fa-check"></i> 保存</button>`,
        size: 'modal-md'
      });
      mo.querySelector('[data-close]').addEventListener('click', mclose);
      mo.querySelectorAll('[data-icon]').forEach(b => b.addEventListener('click', () => {
        cur.icon = b.dataset.icon;
        mo.querySelectorAll('[data-icon]').forEach(x => x.classList.toggle('on', x === b));
      }));
      mo.querySelectorAll('[data-color]').forEach(b => b.addEventListener('click', () => {
        cur.color = IOS_COLORS[+b.dataset.color];
        mo.querySelectorAll('[data-color]').forEach(x => x.classList.toggle('on', x === b));
      }));
      if (!isNew) mo.querySelector('#ia-del').addEventListener('click', () => {
        if (!confirm(`删除 App「${app.name}」？`)) return;
        phone.apps = phone.apps.filter(x => x.id !== app.id);
        phone.pages.forEach((p, i) => { phone.pages[i] = p.filter(id => id !== app.id); });
        Core.State.save();
        mclose();
        renderApps();
        Core.Toast.show(`已删除「${app.name}」`);
      });
      mo.querySelector('#ia-save').addEventListener('click', () => {
        const name = mo.querySelector('#ia-name').value.trim();
        if (!name) { Core.Toast.show('请填写名称', 'error'); return; }
        cur.name = name;
        cur.target = mo.querySelector('#ia-target').value;
        cur.dock = mo.querySelector('#ia-dock').checked;
        if (cur.dock) {
          const dockCount = phone.apps.filter(x => x.dock && x.id !== cur.id).length;
          if (dockCount >= 4) { Core.Toast.show('Dock 最多 4 个 App', 'error'); return; }
        }
        if (isNew) {
          cur.id = Core.uid();
          phone.apps.push(cur);
          if (cur.dock) {
            // Dock 不进 pages
          } else {
            const idx = Math.min(pendingAddPage || 0, (phone.pages.length - 1));
            if (!phone.pages[idx]) phone.pages[idx] = [];
            phone.pages[idx].push(cur.id);
          }
        } else Object.assign(app, cur);
        Core.State.save();
        mclose();
        renderApps();
        Core.Toast.show(isNew ? `已添加「${name}」` : '已保存', 'success');
      });
    }

    /* ---- 虚拟软件：自定义内容（标题+作者，混入信息流最前） ---- */
    function openVappCustom(kind) {
      const def = VAPPS[kind];
      if (!def) return;
      const list = d.vappCustom[kind] || (d.vappCustom[kind] = []);
      const { overlay: mo, close: mclose } = UI.modal({
        title: `➕「${def.name}」自定义内容`,
        body: `
          <div class="f8-vc-list">${list.length ? list.map(c => `
            <div class="f8-vc-item"><span class="f8-vc-t">${esc(c.t)}<em>@${esc(c.a)}</em></span><button type="button" class="btn-ghost" data-vdel="${c.id}" style="color:#d70015">删除</button></div>`).join('')
            : '<div style="color:var(--c-text-soft);font-size:12px;padding:4px 0">还没有自定义内容，添加后会显示在信息流最前面</div>'}</div>
          <div class="form-row"><label>标题</label><input type="text" id="vc-title" maxlength="40" placeholder="内容标题"></div>
          <div class="form-row"><label>作者</label><input type="text" id="vc-author" maxlength="12" placeholder="作者 / 来源"></div>`,
        footer: `<button class="btn-ghost" data-close>完成</button><button class="btn-primary" id="vc-add"><i class="fas fa-plus"></i> 添加</button>`,
        size: 'modal-md'
      });
      mo.querySelector('[data-close]').addEventListener('click', mclose);
      mo.querySelectorAll('[data-vdel]').forEach(b => b.addEventListener('click', () => {
        d.vappCustom[kind] = list.filter(x => x.id !== b.dataset.vdel);
        Core.State.save();
        mclose(); renderFeed(); openVappCustom(kind);
      }));
      mo.querySelector('#vc-add').addEventListener('click', () => {
        const t = mo.querySelector('#vc-title').value.trim();
        const a = mo.querySelector('#vc-author').value.trim() || '我';
        if (!t) { Core.Toast.show('请填写标题', 'error'); return; }
        list.push({ id: Core.uid(), t, a });
        Core.State.save();
        mclose(); renderFeed(); openVappCustom(kind);
        Core.Toast.show('已添加', 'success');
      });
    }

    /* ---- 主屏小组件：选择类型 + 自定义标题/副标题 ---- */
    function openWidgetPicker() {
      const types = [
        ['weather', '天气', 'fa-cloud-sun', 'TA 城市天气 · 点击刷新'],
        ['clock', '时钟', 'fa-clock', '大数字时间 + 日期'],
        ['calendar', '日历', 'fa-calendar-days', '今天日期 + 星期'],
        ['anniv', '纪念日', 'fa-calendar-heart', '最近的纪念日倒计时']
      ];
      const { overlay: mo, close: mclose } = UI.modal({
        title: '🧩 添加小组件',
        body: `<div class="f8-wd-pick">${types.map(([k, n, ic, sub]) => `
          <button type="button" class="f8-wd-pickitem" data-wtype="${k}">
            <i class="fas ${ic}"></i><span>${n}</span><em>${sub}</em>
          </button>`).join('')}</div>
          <div id="f8-wd-custom" class="hidden" style="margin-top:12px">
            <div class="form-row"><label>自定义标题（留空用默认）</label><input type="text" id="f8-wd-title" maxlength="10" placeholder="如：TA 那边 / 我的时钟"></div>
            <div class="form-row"><label>自定义副标题（留空用默认）</label><input type="text" id="f8-wd-sub" maxlength="20" placeholder="如：上海 · 晴"></div>
            <button class="btn-primary" id="f8-wd-save" style="width:100%"><i class="fas fa-check"></i> 确认添加</button>
          </div>`,
        footer: '<button class="btn-ghost" data-close>取消</button>',
        size: 'modal-md'
      });
      let pendingType = null;
      mo.querySelector('[data-close]').addEventListener('click', mclose);
      mo.querySelectorAll('[data-wtype]').forEach(b => b.addEventListener('click', () => {
        pendingType = b.dataset.wtype;
        mo.querySelector('#f8-wd-custom').classList.remove('hidden');
      }));
      mo.querySelector('#f8-wd-save')?.addEventListener('click', () => {
        if (!pendingType) return;
        if (!Array.isArray(phone.widgets)) phone.widgets = [];
        phone.widgets.push({
          id: Core.uid(),
          type: pendingType,
          customTitle: mo.querySelector('#f8-wd-title').value.trim() || '',
          customText: mo.querySelector('#f8-wd-sub').value.trim() || ''
        });
        Core.State.save();
        mclose();
        renderApps();
        Core.Toast.show('已添加小组件', 'success');
      });
    }

    /* ---- 主屏壁纸选择 ---- */
    function openWallpaperPicker() {
      const presets = [
        { name: '经典紫', v: 'css:linear-gradient(135deg,#667eea,#764ba2)' },
        { name: '天空蓝', v: 'css:linear-gradient(135deg,#89f7fe,#66a6ff)' },
        { name: '日落橙', v: 'css:linear-gradient(135deg,#ff9a9e,#fecfef)' },
        { name: '森林绿', v: 'css:linear-gradient(135deg,#43e97b,#38f9d7)' },
        { name: '深夜黑', v: 'css:linear-gradient(135deg,#232526,#414345)' },
        { name: '默认', v: '' }
      ];
      const { overlay: mo, close: mclose } = UI.modal({
        title: '🖼️ 主屏壁纸',
        body: `<div class="f8-bg-grid">
          ${presets.map(p => `<div class="f8-bg-item" data-wp="${p.v}" style="background-image:${p.v.startsWith('css:') ? p.v.slice(4) : 'none'};background-color:${p.v === '' ? '#764ba2' : ''}"><em>${p.name}</em></div>`).join('')}
        </div>
        <button class="btn-primary" id="f8-wp-upload" style="width:100%;margin-top:12px"><i class="fas fa-upload"></i> 上传本地图片</button>
        <input type="file" id="f8-wp-file" accept="image/*" class="hidden">`,
        footer: '<button class="btn-ghost" data-close>关闭</button>'
      });
      mo.querySelector('[data-close]').addEventListener('click', mclose);
      mo.querySelectorAll('[data-wp]').forEach(item => item.addEventListener('click', () => {
        phone.wallpaper = item.dataset.wp;
        Core.State.save();
        renderApps();
        Core.Toast.show('壁纸已更换', 'success');
      }));
      mo.querySelector('#f8-wp-upload').addEventListener('click', () => mo.querySelector('#f8-wp-file').click());
      mo.querySelector('#f8-wp-file').addEventListener('change', (e) => {
        const file = e.target.files[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = () => {
          const img = new Image();
          img.onload = () => {
            const max = 1080;
            const scale = Math.min(1, max / Math.max(img.width, img.height));
            const cv = document.createElement('canvas');
            cv.width = Math.round(img.width * scale);
            cv.height = Math.round(img.height * scale);
            cv.getContext('2d').drawImage(img, 0, 0, cv.width, cv.height);
            phone.wallpaper = cv.toDataURL('image/jpeg', 0.85);
            Core.State.save();
            renderApps();
            Core.Toast.show('壁纸已上传', 'success');
            mclose();
          };
          img.src = reader.result;
        };
        reader.readAsDataURL(file);
        e.target.value = '';
      });
    }

    /* ---- 下拉：搜索软件 ---- */
    function openSearchPanel() {
      const panel = homeEl.querySelector('.f8-pm-search');
      if (!panel) return;
      const apps = phone.apps;
      const render = (kw) => {
        const k = (kw || '').trim().toLowerCase();
        const list = k ? apps.filter(a => a.name.toLowerCase().includes(k)).slice(0, 12) : apps.slice(0, 12);
        panel.innerHTML = `
          <div class="f8-pm-search-bar">
            <i class="fas fa-search"></i>
            <input type="text" id="f8-pm-search-input" placeholder="搜索 App" value="${esc(kw)}">
            <button class="f8-pm-search-close">取消</button>
          </div>
          <div class="f8-pm-search-list">
            ${list.length ? list.map(a => `
              <div class="f8-pm-search-item" data-sapp="${a.id}">
                <span class="f8-ios-icon" style="background:${a.color};width:40px;height:40px;font-size:18px"><i class="fas ${a.icon}"></i></span>
                <span class="f8-pm-search-name">${a.name}</span>
              </div>`).join('') : '<div class="f8-pm-search-empty">没有找到相关 App</div>'}
          </div>`;
        const input = panel.querySelector('#f8-pm-search-input');
        input.focus();
        input.addEventListener('input', () => render(input.value));
        panel.querySelector('.f8-pm-search-close').addEventListener('click', closeSearch);
        panel.querySelectorAll('[data-sapp]').forEach(it => it.addEventListener('click', () => {
          const a = apps.find(x => x.id === it.dataset.sapp);
          closeSearch();
          if (a) {
            if (String(a.target).startsWith('vapp:')) openVapp(a.target.slice(5));
            else if (embedded && a.target === 'chats') showApp();
            else if (embedded) launchIosApp(a.target);
          }
        }));
      };
      panel.classList.remove('hidden');
      render('');
    }
    function closeSearch() { homeEl.querySelector('.f8-pm-search')?.classList.add('hidden'); }

    /* ---- 下拉：控制中心 ---- */
    function openControlCenter() {
      const panel = homeEl.querySelector('.f8-pm-cc');
      if (!panel) return;
      const cc = phone.cc;
      const cls = (on) => on ? 'on' : '';
      panel.innerHTML = `
        <div class="f8-cc-head">
          <span class="f8-cc-time" id="f8-cc-time"></span>
          <span class="f8-cc-date" id="f8-cc-date"></span>
          <button class="f8-cc-close"><i class="fas fa-chevron-down"></i></button>
        </div>
        <div class="f8-cc-grid">
          <div class="f8-cc-toggles">
            <button class="f8-cc-toggle ${cls(!cc.airplane)}" data-cc="airplane" ${cc.airplane ? 'style="opacity:.5" disabled' : ''}><i class="fas fa-plane"></i><em>飞行模式</em></button>
            <button class="f8-cc-toggle ${cls(cc.wifi)}" data-cc="wifi"><i class="fas fa-wifi"></i><em>WiFi</em></button>
            <button class="f8-cc-toggle ${cls(cc.bluetooth)}" data-cc="bluetooth"><i class="fab fa-bluetooth-b"></i><em>蓝牙</em></button>
            <button class="f8-cc-toggle ${cls(cc.data)}" data-cc="data"><i class="fas fa-signal"></i><em>蜂窝</em></button>
            <button class="f8-cc-toggle ${cls(cc.silent)}" data-cc="silent"><i class="fas fa-bell-slash"></i><em>静音</em></button>
          </div>
          <div class="f8-cc-tools">
            <button class="f8-cc-tool" data-cc-tool="clock"><i class="fas fa-clock"></i><em>时钟</em></button>
            <button class="f8-cc-tool" data-cc-tool="alarm"><i class="fas fa-bell"></i><em>闹钟</em></button>
            <button class="f8-cc-tool ${phone.dark ? 'on' : ''}" data-cc-tool="dark"><i class="fas fa-moon"></i><em>深色</em></button>
            <button class="f8-cc-tool" data-cc-tool="wallpaper"><i class="fas fa-image"></i><em>壁纸</em></button>
          </div>
        </div>`;
      panel.classList.remove('hidden');
      const updateTime = () => {
        const n = new Date();
        const t = panel.querySelector('#f8-cc-time');
        const dt = panel.querySelector('#f8-cc-date');
        if (t) t.textContent = `${n.getHours()}:${String(n.getMinutes()).padStart(2, '0')}`;
        if (dt) dt.textContent = `${n.getMonth() + 1}月${n.getDate()}日 周${'日一二三四五六'[n.getDay()]}`;
      };
      updateTime();
      panel.querySelector('.f8-cc-close').addEventListener('click', closeCC);
      panel.querySelectorAll('[data-cc]').forEach(b => b.addEventListener('click', () => {
        const k = b.dataset.cc;
        if (k === 'airplane') {
          cc.airplane = !cc.airplane;
          if (cc.airplane) { cc.wifi = false; cc.data = false; }
        } else {
          if (cc.airplane) return;
          cc[k] = !cc[k];
        }
        Core.State.save();
        openControlCenter();
      }));
      panel.querySelectorAll('[data-cc-tool]').forEach(b => b.addEventListener('click', () => {
        const k = b.dataset.ccTool;
        if (k === 'dark') { phone.dark = !phone.dark; Core.State.save(); renderApps(); openControlCenter(); }
        else if (k === 'wallpaper') { closeCC(); openWallpaperPicker(); }
        else if (k === 'clock') { closeCC(); if (typeof openPomodoro === 'function') openPomodoro(); else Core.Toast.show('时钟'); }
        else if (k === 'alarm') { closeCC(); if (typeof openPomodoro === 'function') openPomodoro(); else Core.Toast.show('闹钟'); }
      }));
    }
    function closeCC() { homeEl.querySelector('.f8-pm-cc')?.classList.add('hidden'); }

    /* ---- 下拉手势：顶部左侧 → 搜索；顶部右侧 → 控制中心 ---- */
    let pullStart = null;
    overlay.addEventListener('pointerdown', e => {
      if (viewMode !== 'home' || editMode) return;
      if (homeEl.querySelector('.f8-pm-search:not(.hidden), .f8-pm-cc:not(.hidden)')) return;
      if (e.target.closest('.f8-ios-app') || e.target.closest('.f8-ios-widget') || e.target.closest('.f8-ios-dock') || e.target.closest('.f8-ios-homebar')) return;
      const r = screenEl.getBoundingClientRect();
      if (e.clientY > r.top + 80) return;
      pullStart = { x: e.clientX, y: e.clientY, fromRight: e.clientX > r.left + r.width * 0.55 };
    });
    overlay.addEventListener('pointermove', e => {
      if (!pullStart) return;
      if (e.clientY - pullStart.y > 70) {
        if (pullStart.fromRight) openControlCenter(); else openSearchPanel();
        pullStart = null;
      }
    });
    overlay.addEventListener('pointerup', () => { pullStart = null; });

    renderHome();
  }

  /* ==================== 成年模式（18+ 亲密内容） ==================== */
  const ADULT_REPLIES = [
    '想你了，想得有点过分了…', '今晚只想抱着你，什么都不做', '你刚才那句话，让我心跳好快',
    '过来，让我亲一下', '想把你揉进怀里，谁也不给看', '你身上的味道，我一直记得',
    '夜深了，突然特别想要你陪着', '再靠近一点，我又不会吃了你…才怪',
    '你今天特别好看，看得我心痒痒的', '想和你一起赖床到中午',
    '别闹，再闹我可要亲你了', '你是我的，谁也别想抢走',
    '一想到你，嘴角就压不住了', '现在最想做的事，就是抱着你充电'
  ];
  function isAdult() { return !!ensureData().adultMode.enabled; }
  function adultPick() {
    const mine = (ensureData().peerAdultPool || []).map(x => x.text).filter(Boolean);
    const pool = mine.length ? mine : ADULT_REPLIES;
    return pool[Math.floor(Math.random() * pool.length)];
  }

  function openAdultMode() {
    const d = ensureData();
    const am = d.adultMode;
    const { overlay, close } = UI.modal({
      title: '🔞 成年模式',
      body: `
        <div class="f8-adult-banner ${am.enabled ? 'on' : ''}">
          <i class="fas ${am.enabled ? 'fa-fire' : 'fa-lock'}"></i>
          <div>
            <div class="f8-adult-title">${am.enabled ? '成年模式已开启' : '成年模式未开启'}</div>
            <div class="f8-adult-sub">${am.enabled ? 'TA 的回复和主动行为会更亲密暧昧' : '需年满 18 岁验证后开启'}</div>
          </div>
        </div>
        <div class="f8-adult-desc">
          开启后的变化：<br>
          · TA 回复你时可能使用更亲密、暧昧的表达（无字卡兜底时）<br>
          · 频率面板新增「TA 发亲密消息」主动行为，频率可调<br>
          · AI 解读/世界书角色回复注入亲密恋人语气<br>
          · TA 的心情意图标签会更腻歪<br>
          <span class="f8-adult-warn">所有内容均为本地生成的虚拟陪伴文本，仅适合成年人。</span>
        </div>
        <div id="ad-gate"></div>
        <div class="f8-adult-pool-head">
          <span>自定义亲密内容库（<span id="ad-count">${(d.peerAdultPool || []).length}</span> 条）</span>
          <span class="f8-adult-pool-tip">库空时使用内置内容</span>
        </div>
        <div class="f8-adult-pool-add">
          <input type="text" id="ad-new" placeholder="输入一条 TA 会对你说的话…" maxlength="60">
          <button class="btn-primary" id="ad-add" style="padding:6px 14px;font-size:13px">添加</button>
        </div>
        <div id="ad-pool"></div>`,
      footer: `<button class="btn-ghost" data-close>关闭</button>`,
      size: 'modal-md'
    });
    overlay.querySelector('[data-close]').addEventListener('click', close);

    /* ---- 开启/关闭区 ---- */
    const gate = overlay.querySelector('#ad-gate');
    function renderGate() {
      gate.innerHTML = am.enabled
        ? `<button class="btn-ghost" id="ad-off" style="width:100%;color:#d70015"><i class="fas fa-power-off"></i> 关闭成年模式</button>`
        : `<div class="f8-adult-verify">
             <label class="f8-adult-check"><input type="checkbox" id="ad-18"> 我已年满 18 岁，自愿开启成年模式</label>
             <div class="f8-adult-year-row">
               <input type="number" id="ad-year" placeholder="出生年份，如 2000" min="1900" max="${new Date().getFullYear()}">
               <button class="btn-primary" id="ad-on" style="padding:6px 16px;font-size:13px">验证并开启</button>
             </div>
           </div>`;
      if (am.enabled) {
        gate.querySelector('#ad-off').addEventListener('click', () => {
          am.enabled = false;
          Core.State.save();
          Core.Toast.show('成年模式已关闭');
          close();
          openAdultMode();
        });
      } else {
        gate.querySelector('#ad-on').addEventListener('click', () => {
          if (!gate.querySelector('#ad-18').checked) { Core.Toast.show('请先勾选已年满 18 岁', 'error'); return; }
          const year = Number(gate.querySelector('#ad-year').value);
          if (!year || year < 1900 || year > new Date().getFullYear()) { Core.Toast.show('请输入有效的出生年份', 'error'); return; }
          if (new Date().getFullYear() - year < 18) { Core.Toast.show('未满 18 岁不能开启 🔒', 'error'); return; }
          am.enabled = true;
          Core.State.save();
          Core.Toast.show('成年模式已开启 🔞', 'success');
          close();
          openAdultMode();
        });
      }
    }
    renderGate();

    /* ---- 自定义内容库 ---- */
    const poolBox = overlay.querySelector('#ad-pool');
    function renderPool() {
      const list = d.peerAdultPool || [];
      overlay.querySelector('#ad-count').textContent = list.length;
      poolBox.innerHTML = list.length
        ? list.map(x => `
          <div class="f8-adult-item">
            <span class="f8-adult-item-text">${x.text}</span>
            <button class="f8-tk-del" data-del="${x.id}" title="删除"><i class="fas fa-times"></i></button>
          </div>`).join('')
        : `<p style="font-size:12px;color:var(--c-text-faint);margin:6px 0">还没有自定义内容，添加后 TA 发亲密消息将从这里挑选。</p>`;
      poolBox.querySelectorAll('[data-del]').forEach(b => b.addEventListener('click', () => {
        d.peerAdultPool = d.peerAdultPool.filter(x => x.id !== b.dataset.del);
        Core.State.save();
        renderPool();
      }));
    }
    overlay.querySelector('#ad-add').addEventListener('click', () => {
      const inp = overlay.querySelector('#ad-new');
      const text = inp.value.trim();
      if (!text) { Core.Toast.show('请输入内容', 'error'); return; }
      d.peerAdultPool = d.peerAdultPool || [];
      d.peerAdultPool.push({ id: Core.uid(), text });
      Core.State.save();
      inp.value = '';
      renderPool();
      Core.Toast.show('已添加', 'success');
    });
    overlay.querySelector('#ad-new').addEventListener('keydown', e => {
      if (e.key === 'Enter') overlay.querySelector('#ad-add').click();
    });
    renderPool();
  }

  /* ==================== 拍一拍（可自定义内容） ==================== */
  function patTarget() {
    const sid = Core.State.currentChatId;
    const s = sid && Core.State.data.sessions[sid];
    if (!s || s.type !== 'private') return null;
    const peer = s.members.find(x => x !== Core.State.user.username);
    return { sid, peer };
  }
  function peerNickOf(peer) {
    const c = Core.State.data.contacts.find(x => x.username === peer);
    return c?.nickname || peer || 'TA';
  }
  function openPatPopup() {
    const d = ensureData();
    const t = patTarget();
    const { overlay, close } = UI.modal({
      title: '👋 拍一拍',
      body: `
        <div class="form-row"><label>我拍 TA 时</label><input type="text" id="pat-mine" maxlength="20" value="${d.patPat.mine}" placeholder="如：的肩膀，说了声晚安"></div>
        <div class="form-row"><label>TA 拍我时</label><input type="text" id="pat-peer" maxlength="20" value="${d.patPat.peer}" placeholder="如：的脑袋，说想我了"></div>
        <p style="font-size:12px;color:var(--c-text-faint);margin:4px 0 0">格式：我拍了拍「TA」+ 上方内容；拍完后 TA 有 55% 概率拍回来。</p>`,
      footer: `<button class="btn-ghost" data-close>取消</button><button class="btn-primary" id="pat-send" ${t ? '' : 'disabled'}><i class="fas fa-hand-point-up"></i> 拍一拍 TA</button>`,
      size: 'modal-md'
    });
    overlay.querySelector('[data-close]').addEventListener('click', close);
    overlay.querySelector('#pat-send').addEventListener('click', () => {
      d.patPat.mine = overlay.querySelector('#pat-mine').value.trim() || '的肩膀';
      d.patPat.peer = overlay.querySelector('#pat-peer').value.trim() || '的脑袋';
      Core.State.save();
      if (!t) { Core.Toast.show('先打开一个私聊再拍一拍', 'error'); return; }
      const nick = peerNickOf(t.peer);
      const now = Core.now();
      Core.State.addMessage(t.sid, {
        id: Core.uid(), from: Core.State.user.username, to: t.peer, type: 'text',
        text: `👋 我拍了拍「${nick}」${d.patPat.mine}`, time: now, status: 'read'
      });
      close();
      // TA 55% 概率拍回来
      if (Math.random() < 0.55) {
        setTimeout(() => {
          Core.State.addMessage(t.sid, {
            id: Core.uid(), from: t.peer, to: Core.State.user.username, type: 'text',
            text: `👋 「${nick}」拍了拍我${d.patPat.peer}`, time: Core.now(), status: 'delivered'
          });
        }, 1500 + Math.random() * 2000);
      }
    });
  }

  /* ==================== 颜文字（可自定义添加） ==================== */
  const KAOMOJI_BUILTIN = [
    '(◕‿◕)', '(¬‿¬)', '(｡♥‿♥｡)', '¯\\_(ツ)_/¯', '(⌒‿⌒)', '(≧◡≦)', '(T_T)', '(^^;)',
    '(✧ω✧)', '(★‿★)', '(ノ◕ヮ◐)ノ', '(˘︶˘)', '(⊙_☉)', '(¬_¬)', '(ᵔᴥᵔ)', '(｡•̀ᴗ-)✧',
    '٩(◕‿◕｡)۶', '(─‿‿─)', '(⊃｡•́‿•̀｡)⊃', '(⁄ ⁄•⁄ω⁄•⁄ ⁄)', '(╥﹏╥)', '(๑•̀ㅂ•́)و✧',
    '(づ￣ ³￣)づ', '(ﾉ´ヮ`)ﾉ'
  ];
  function insertToInput(text) {
    const inp = document.getElementById('message-input');
    if (!inp) return;
    const s = inp.selectionStart ?? inp.value.length;
    const e = inp.selectionEnd ?? s;
    inp.value = inp.value.slice(0, s) + text + inp.value.slice(e);
    inp.selectionStart = inp.selectionEnd = s + text.length;
    inp.focus();
  }
  function openKaomojiPanel() {
    const d = ensureData();
    const { overlay, close } = UI.modal({
      title: '颜文字 (◕‿◕)',
      body: `
        <div class="f8-adult-pool-add" style="margin:0 0 10px">
          <input type="text" id="kao-new" placeholder="输入自定义颜文字，如 (｀・ω・´)" maxlength="20">
          <button class="btn-primary" id="kao-add" style="padding:6px 14px;font-size:13px">添加</button>
        </div>
        <div class="f8-kao-grid" id="kao-grid"></div>
        <p style="font-size:12px;color:var(--c-text-faint);margin:8px 0 0">点击插入到输入框；自定义的颜文字可点右上角 ✕ 删除。</p>`,
      footer: `<button class="btn-ghost" data-close>关闭</button>`,
      size: 'modal-md'
    });
    overlay.querySelector('[data-close]').addEventListener('click', close);
    const grid = overlay.querySelector('#kao-grid');
    function renderKao() {
      const mine = (d.kaomojis || []).map(k => ({ ...k, custom: true }));
      const all = [...mine, ...KAOMOJI_BUILTIN.map(t => ({ text: t }))];
      grid.innerHTML = all.map(k => `
        <div class="f8-kao-item" data-kao="${encodeURIComponent(k.text)}">
          ${k.custom ? `<span class="f8-kao-del" data-kaodel="${k.id}"><i class="fas fa-times"></i></span>` : ''}
          ${k.text}
        </div>`).join('');
      grid.querySelectorAll('[data-kao]').forEach(el => el.addEventListener('click', ev => {
        if (ev.target.closest('[data-kaodel]')) return;
        insertToInput(decodeURIComponent(el.dataset.kao));
        Core.Toast.show('已插入到输入框', 'success');
      }));
      grid.querySelectorAll('[data-kaodel]').forEach(b => b.addEventListener('click', ev => {
        ev.stopPropagation();
        d.kaomojis = d.kaomojis.filter(x => x.id !== b.dataset.kaodel);
        Core.State.save();
        renderKao();
      }));
    }
    overlay.querySelector('#kao-add').addEventListener('click', () => {
      const inp = overlay.querySelector('#kao-new');
      const text = inp.value.trim();
      if (!text) { Core.Toast.show('请输入颜文字', 'error'); return; }
      d.kaomojis = d.kaomojis || [];
      d.kaomojis.push({ id: Core.uid(), text });
      Core.State.save();
      inp.value = '';
      renderKao();
      Core.Toast.show('已添加', 'success');
    });
    overlay.querySelector('#kao-new').addEventListener('keydown', e => {
      if (e.key === 'Enter') overlay.querySelector('#kao-add').click();
    });
    renderKao();
  }

  /* ==================== 桌面桌宠 ==================== */
  const PET_SKINS = ['🐱', '🐶', '🐰', '🦊', '🐼', '🐨', '🐥', '🐸'];
  const PET_LINES = ['喵～', '今天也要开心哦', '戳我干嘛啦', '抱抱！', '我在这儿陪着你', '要去哪儿呀', '饿饿，饭饭', '一起加油！', '摸摸头', 'zzz…', '你在看什么呀', '陪我玩嘛'];
  function applyDeskPet() {
    const d = ensureData();
    document.getElementById('f8-pet')?.remove();
    if (!d.deskPet.enabled) return;
    const el = document.createElement('div');
    el.id = 'f8-pet';
    el.innerHTML = `<div class="f8-pet-bubble" hidden></div><span class="f8-pet-skin">${d.deskPet.skin}</span>`;
    document.body.appendChild(el);
    if (d.deskPet.x != null) { el.style.left = d.deskPet.x + 'px'; el.style.top = d.deskPet.y + 'px'; el.style.right = 'auto'; el.style.bottom = 'auto'; }
    let dragging = false, moved = false, sx = 0, sy = 0, ox = 0, oy = 0;
    el.addEventListener('pointerdown', e => {
      dragging = true; moved = false;
      sx = e.clientX; sy = e.clientY;
      const r = el.getBoundingClientRect();
      ox = r.left; oy = r.top;
      el.setPointerCapture(e.pointerId);
      e.preventDefault();
    });
    el.addEventListener('pointermove', e => {
      if (!dragging) return;
      const dx = e.clientX - sx, dy = e.clientY - sy;
      if (Math.abs(dx) + Math.abs(dy) > 4) moved = true;
      el.style.left = (ox + dx) + 'px'; el.style.top = (oy + dy) + 'px';
      el.style.right = 'auto'; el.style.bottom = 'auto';
    });
    el.addEventListener('pointerup', () => {
      if (!dragging) return;
      dragging = false;
      const r = el.getBoundingClientRect();
      d.deskPet.x = Math.round(r.left); d.deskPet.y = Math.round(r.top);
      Core.State.save();
      if (!moved) {
        const b = el.querySelector('.f8-pet-bubble');
        b.textContent = PET_LINES[Math.floor(Math.random() * PET_LINES.length)];
        b.hidden = false;
        clearTimeout(el._petT);
        el._petT = setTimeout(() => { b.hidden = true; }, 2500);
      }
    });
  }
  function openDeskPet() {
    const d = ensureData();
    const { overlay, close } = UI.modal({
      title: '🐾 桌面桌宠',
      body: `
        <div class="form-row"><label>开关</label>
          <div style="display:flex;gap:8px">
            <span class="f2-chip${d.deskPet.enabled ? ' selected' : ''}" data-pet="on">🐾 养一只</span>
            <span class="f2-chip${d.deskPet.enabled ? '' : ' selected'}" data-pet="off">先不养</span>
          </div>
        </div>
        <div class="form-row"><label>形象</label>
          <div class="f8-ios-pickrow">${PET_SKINS.map(s => `<button type="button" class="f8-ios-pick f8-pet-skinpick${d.deskPet.skin === s ? ' on' : ''}" data-skin="${s}" style="font-size:18px">${s}</button>`).join('')}</div>
        </div>
        <p style="font-size:12px;color:var(--c-text-faint);margin:4px 0 0">桌宠会浮在页面上：按住可以拖着走，点它会跟你说话。</p>`,
      footer: `<button class="btn-primary" data-close>完成</button>`,
      size: 'modal-md'
    });
    overlay.querySelector('[data-close]').addEventListener('click', close);
    overlay.querySelectorAll('[data-pet]').forEach(c => c.addEventListener('click', () => {
      d.deskPet.enabled = c.dataset.pet === 'on';
      Core.State.save();
      overlay.querySelectorAll('[data-pet]').forEach(x => x.classList.toggle('selected', x === c));
      applyDeskPet();
    }));
    overlay.querySelectorAll('[data-skin]').forEach(b => b.addEventListener('click', () => {
      d.deskPet.skin = b.dataset.skin;
      Core.State.save();
      overlay.querySelectorAll('[data-skin]').forEach(x => x.classList.toggle('on', x === b));
      applyDeskPet();
    }));
  }

  /* ==================== 聊天背景（会话级） ==================== */
  const CHAT_BG_PRESETS = [
    { name: '微信米', v: 'css:#ededed' },
    { name: '暖阳', v: 'css:linear-gradient(135deg,#ffe9c7,#ffd6a5)' },
    { name: '薄荷', v: 'css:linear-gradient(135deg,#d4f1e0,#a8e6cf)' },
    { name: '夜空', v: 'css:linear-gradient(135deg,#2b3a67,#1a1a2e)' },
    { name: '粉雾', v: 'css:linear-gradient(135deg,#fcd5ce,#f8ad9d)' },
    { name: '海蓝', v: 'css:linear-gradient(135deg,#cde7ff,#7fb3ff)' }
  ];
  function applyBgValue(bg) {
    const msgBox = document.getElementById('messages');
    if (!msgBox) return;
    if (!bg) { msgBox.style.backgroundImage = ''; return; }
    msgBox.style.backgroundImage = bg.startsWith('css:') ? bg.slice(4) : `url("${bg}")`;
    msgBox.style.backgroundSize = 'cover';
    msgBox.style.backgroundPosition = 'center';
  }
  function openChatBg(sid) {
    const d = ensureData();
    const s = sid && d.sessions[sid];
    const cur = s ? (s.bg || '') : '';
    const { overlay, close } = UI.modal({
      title: s ? '设置本聊天背景' : '设置聊天背景',
      body: `
        <p style="font-size:12px;color:var(--c-text-faint);margin:0 0 10px">${s ? '仅对此会话生效；留空则使用全局背景。' : '全局默认背景。'}</p>
        <div class="f8-bg-grid">
          <div class="f8-bg-item ${cur === '' ? 'on' : ''}" data-bg="" style="background:#ededed"><em>默认</em></div>
          ${CHAT_BG_PRESETS.map(p => `<div class="f8-bg-item ${cur === p.v ? 'on' : ''}" data-bg="${p.v}" style="background-image:${p.v.slice(4).startsWith('#') ? 'none' : p.v.slice(4)};background-color:${p.v.slice(4).startsWith('#') ? p.v.slice(4) : ''}"><em>${p.name}</em></div>`).join('')}
        </div>
        <button class="btn-primary" id="f8-bg-upload" style="width:100%;margin-top:12px"><i class="fas fa-upload"></i> 上传本地图片</button>
        <input type="file" id="f8-bg-file" accept="image/*" class="hidden">`,
      footer: `<button class="btn-ghost" data-close>关闭</button>`
    });
    overlay.querySelector('[data-close]').addEventListener('click', close);
    overlay.querySelectorAll('[data-bg]').forEach(item => item.addEventListener('click', () => {
      const v = item.dataset.bg;
      if (s) s.bg = v || null; else d.uiTheme.bgImage = v.startsWith('css:') ? '' : v;
      Core.State.save();
      if (s) applyBgValue(v || d.uiTheme.bgImage || ''); else applyUiTheme();
      overlay.querySelectorAll('.f8-bg-item').forEach(x => x.classList.toggle('on', x === item));
      Core.Toast.show('背景已应用', 'success');
    }));
    overlay.querySelector('#f8-bg-upload').addEventListener('click', () => overlay.querySelector('#f8-bg-file').click());
    overlay.querySelector('#f8-bg-file').addEventListener('change', (e) => {
      const file = e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        const img = new Image();
        img.onload = () => {
          const max = 1080;
          const scale = Math.min(1, max / Math.max(img.width, img.height));
          const cv = document.createElement('canvas');
          cv.width = Math.round(img.width * scale);
          cv.height = Math.round(img.height * scale);
          cv.getContext('2d').drawImage(img, 0, 0, cv.width, cv.height);
          const url = cv.toDataURL('image/jpeg', 0.85);
          if (s) s.bg = url; else d.uiTheme.bgImage = url;
          Core.State.save();
          if (s) applyBgValue(url); else applyUiTheme();
          overlay.querySelectorAll('.f8-bg-item').forEach(x => x.classList.remove('on'));
          Core.Toast.show('背景已上传', 'success');
          close();
        };
        img.src = reader.result;
      };
      reader.readAsDataURL(file);
      e.target.value = '';
    });
  }

  return { init, openNotes, openInspiration, refreshNotes, openAnniversaries, openPomodoro, openMemos, openAiSettings, aiChat, openIntentReading, bindAiRead, openDict, dictRecommend, openTree, treeWaterByPeer, openCoDiary, openDistance, openTakeout, openTravel, openOutfit, openHealth, openWorldBook, getActiveCharacter, worldBookSystemPrompt, openBeauty, applyUiTheme, openChatBg, openIosPhone, launchIosApp, pushPhoneView, popPhoneView, clearPhoneViews, hasPhoneStage, bridgePhoneModal, isAdult, adultPick, openAdultMode, openPatPopup, openKaomojiPanel, openDeskPet, applyDeskPet };
})();
