/* ============ 私语 · 第四十二批 P1 扩展 (广场/匿名匹配/同人文/AI助手) ============ */
const Features12 = (() => {

  const esc = (s) => UI.escapeHtml(String(s ?? ''));
  const pick = (a) => a[Math.floor(Math.random() * a.length)];
  const pickN = (a, n) => { const c = [...a]; const r = []; while (r.length < n && c.length) r.push(c.splice(Math.floor(Math.random() * c.length), 1)[0]); return r; };
  const fmtT = (t) => { const m = new Date(t); return `${m.getMonth() + 1}-${m.getDate()} ${String(m.getHours()).padStart(2, '0')}:${String(m.getMinutes()).padStart(2, '0')}`; };
  const dayKey = () => { const n = new Date(); return `${n.getFullYear()}-${n.getMonth() + 1}-${n.getDate()}`; };
  const hashStr = (s) => { let h = 0; for (let i = 0; i < String(s).length; i++) h = (h * 31 + String(s).charCodeAt(i)) >>> 0; return h; };

  const NETIZENS = ['晚风', '拾星子', '橘子海', 'Momo', '山间雾', '一杯冰美式', '路过蜻蜓', '白羊小羊', '深夜修勾', '半岛铁盒', '雾都夜话', '半颗糖', '桃桃乌龙', '月亮邮差', '盐汽水', '碳酸小狗'];

  /* ==================== 数据 ==================== */
  function seedSquarePosts() {
    const t = Date.now();
    const mk = (cat, by, text, likes, reposts, comments, dh) => ({
      id: Core.uid(), cat, by, avatar: pick(UI.AVATARS), text, likes, liked: false, reposts,
      comments: comments.map((c, i) => ({ id: Core.uid(), by: c[0], text: c[1], t: t - (dh - i * 0.3) * 3600000 })),
      t: t - dh * 3600000
    });
    return [
      mk('推荐', 'Momo', '今天的天空是橘子味的，分享给你们看🍊', 128, 12, [['晚风', '好看！求原图'], ['拾星子', '这也太治愈了']], 2),
      mk('情感', '晚风', '喜欢一个人是什么感觉？大概就是手机一响就希望是 TA。', 96, 8, [['橘子海', '太真实了'], ['山间雾', '然后一看是 10086']], 5),
      mk('日常', '白羊小羊', '第一次烤蛋糕大成功！虽然卖相一般但真的好吃，配方放评论了', 67, 5, [['深夜修勾', '蹲一个配方'], ['一杯冰美式', '卖相不重要，好吃就行']], 4),
      mk('树洞', '山间雾', '有时候觉得自己像个透明人，在群里说话永远没人接。', 154, 3, [['雾都夜话', '我接你！你说'], ['半颗糖', '抱抱，我懂这种感觉'], ['路过蜻蜓', '来树洞区，我们都在']], 8),
      mk('二次元', '半岛铁盒', '新番第三集的反转绝了，不剧透，都给我去看！', 88, 21, [['桃桃乌龙', '已经被剧透了呜呜'], ['碳酸小狗', '这季霸权预定']], 3),
      mk('推荐', '拾星子', '安利一首循环一整天的歌：《晚风心里吹》，心情不好的时候听', 45, 9, [['Momo', '加入歌单了']], 7),
      mk('情感', '橘子海', '和喜欢的人一起吃了顿饭，TA 把最后一块肉夹给了我，谁懂啊！', 132, 6, [['晚风', '这还不冲？'], ['月亮邮差', '我懂我懂！']], 6),
      mk('日常', '一杯冰美式', '周一美式，一周没事。咖啡续命人集合☕', 76, 4, [['深夜修勾', '集合！'], ['盐汽水', '美式yyds']], 9),
      mk('树洞', '雾都夜话', '凌晨了还睡不着，脑子里全是白天说错的话，脚趾抠地。', 91, 2, [['山间雾', '别想了，没人记得的'], ['半颗糖', '抱抱，快睡吧']], 12),
      mk('二次元', '桃桃乌龙', '画了新头像！是自家 OC，大人们请用（双手奉上）', 113, 15, [['半岛铁盒', '神仙画画'], ['碳酸小狗', '蹲个稿位']], 5),
      mk('推荐', '月亮邮差', '发现一家宝藏书店，里面有只猫店长，会趴在收银台睡觉', 149, 18, [['晚风', '地址交出来！'], ['Momo', '猫店长接待吗']], 10),
      mk('情感', '半颗糖', '异地恋第 412 天，今天视频的时候 TA 给我看了窗外的雪。', 201, 25, [['橘子海', '要一直幸福下去'], ['拾星子', '看哭了']], 15)
    ];
  }
  const HOT_POOL = [
    ['#今天也要好好吃饭#', '12.4w'], ['#失眠夜聊#', '9.8w'], ['#期末周破防瞬间#', '8.1w'],
    ['#冬天第一杯奶茶#', '7.6w'], ['#猫咪迷惑行为大赏#', '6.9w'], ['#暗恋那件小事#', '6.2w'],
    ['#新番导视#', '5.5w'], ['#打工日记#', '4.8w'], ['#周末去哪玩#', '4.1w'],
    ['#深夜树洞#', '3.7w'], ['#手账分享#', '3.2w'], ['#耳机分你一半#', '2.9w']
  ];

  const BOTTLE_POOL = [
    '陌生人你好，今天我被老板夸了，开心！',
    '如果你捡到这个瓶子，请替我去看一次海。',
    '我喜欢的人不知道我喜欢 TA，好难受。',
    '今天生日，一个人过，祝我生日快乐吧。',
    '希望你今天遇到的都是温柔的人。',
    '刚分手，把难过装进瓶子里扔掉。',
    '考研倒计时 100 天，陌生人的祝福给我力量！',
    '世界那么大，谢谢你捡到我的瓶子。'
  ];
  const TOPIC_POOL = [
    '你最近单曲循环的一首歌是？', '如果可以回到过去，你想回到哪一天？',
    '今天遇到的最治愈的瞬间', '用三个词形容你的 2026',
    '你心中最完美的周末是什么样的？', '说一个你一直想去但没去的地方'
  ];
  const ANON_NAMES = ['匿名小鹿', '匿名狐狸', '匿名浣熊', '匿名企鹅', '匿名水獭', '匿名柴犬', '匿名猫猫', '匿名兔叽'];
  const REAL_NAMES = ['林晚', '苏叶', '陈默', '顾一', '许清', '周粥', '沈星', '江离'];

  function ed() {
    const d = Core.State.data;
    if (!d.square) {
      d.square = { cats: ['推荐', '情感', '日常', '树洞', '二次元'], posts: seedSquarePosts(), hotDay: '', hot: [] };
    }
    if (!d.anon) {
      d.anon = { matches: [], bottles: [], topicDay: '', topic: null, topicReplies: [] };
    }
    if (!d.fanfics) d.fanfics = [];   // {id,title,opts:{a,b,world,trope,mood,len},text,t,fav}
    if (!d.assistant) d.assistant = { history: [] }; // {kind,input,output,t}
    return d;
  }
  function dailyHot() {
    const d = ed();
    if (d.square.hotDay !== dayKey()) {
      d.square.hotDay = dayKey();
      const h = hashStr(dayKey());
      const rot = HOT_POOL.map((_, i) => HOT_POOL[(i + h) % HOT_POOL.length]);
      d.square.hot = rot.slice(0, 6).map((x, i) => ({ rank: i + 1, tag: x[0], heat: x[1] }));
      Core.State.save();
    }
    return d.square.hot;
  }
  function dailyTopic() {
    const d = ed();
    if (d.anon.topicDay !== dayKey()) {
      d.anon.topicDay = dayKey();
      d.anon.topic = TOPIC_POOL[hashStr(dayKey()) % TOPIC_POOL.length];
      d.anon.topicReplies = pickN(NETIZENS, 3).map(n => ({ id: Core.uid(), by: n, text: pick(TOPIC_SEED_REPLIES), t: Date.now() - Math.floor(Math.random() * 10 + 1) * 3600000 }));
      Core.State.save();
    }
    return d.anon.topic;
  }
  const TOPIC_SEED_REPLIES = [
    '《晚风心里吹》，循环三天了', '想回到毕业那天，好好说再见', '楼下小猫蹭了我一下',
    '充实、迷茫、期待', '睡到自然醒，然后吃火锅', '冰岛！想看极光', '海边，日出，和喜欢的人'
  ];

  /* ==================== 承载 ==================== */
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

  /* ==================== T10 广场 ==================== */
  function openSquare() {
    const d = ed();
    let curCat = '推荐';
    let showHot = false;
    mount({
      title: '🏙️ 广场', icon: 'fa-hashtag',
      render: (overlay, api) => {
        const posts = d.square.posts.filter(p => curCat === '全部' || p.cat === curCat).sort((a, b) => b.t - a.t);
        overlay.innerHTML = `
        <div class="f10-tabbar" style="display:flex;gap:6px;overflow-x:auto;scrollbar-width:none;padding-bottom:8px">
          ${['全部', ...d.square.cats].map(c => `<button class="f2-chip selectable ${!showHot && curCat === c ? 'selected' : ''}" data-cat="${esc(c)}">${esc(c)}</button>`).join('')}
          <button class="f2-chip selectable ${showHot ? 'selected' : ''}" data-hot="1" style="flex-shrink:0"><i class="fas fa-fire" style="color:#ff6b35"></i> 热点</button>
        </div>
        <button class="btn-primary" id="sq-new" style="width:100%;margin:6px 0"><i class="fas fa-feather"></i> 发推文</button>
        <div id="sq-body"></div>`;

        const body = overlay.querySelector('#sq-body');
        overlay.querySelectorAll('[data-cat]').forEach(b => b.addEventListener('click', () => { curCat = b.dataset.cat; showHot = false; api.rerender(); }));
        overlay.querySelector('[data-hot]').addEventListener('click', () => { showHot = true; api.rerender(); });
        overlay.querySelector('#sq-new').addEventListener('click', () => openSquareComposer(api));

        if (showHot) {
          body.innerHTML = `
          <div class="f10-sect">今日热点榜 · 每天更新</div>
          ${dailyHot().map(h => `
            <div class="f11-sq-post" data-hottag="${esc(h.tag)}" style="cursor:pointer">
              <div style="display:flex;align-items:center;gap:10px">
                <span style="font-weight:700;width:20px;text-align:center;color:${h.rank <= 3 ? '#ff6b35' : 'var(--c-text-faint)'}">${h.rank}</span>
                <span style="flex:1;font-size:14px">${esc(h.tag)}</span>
                <span style="font-size:12px;color:var(--c-text-faint)">🔥${esc(h.heat)}</span>
              </div>
            </div>`).join('')}
          <p style="font-size:12px;color:var(--c-text-faint);text-align:center;margin:10px 0">点热点可发布相关推文</p>`;
          body.querySelectorAll('[data-hottag]').forEach(el => el.addEventListener('click', () => openSquareComposer(api, el.dataset.hottag + ' ')));
          return;
        }

        body.innerHTML = posts.length ? posts.map(p => `
          <div class="f11-sq-post" data-pid="${p.id}">
            <div style="display:flex;gap:8px">
              <img src="${p.avatar}" style="width:36px;height:36px;border-radius:50%;flex-shrink:0">
              <div style="flex:1;min-width:0">
                <div style="font-size:13px"><b>${esc(p.by)}</b> <span style="color:var(--c-text-faint);font-size:11px">· ${fmtT(p.t)} · ${esc(p.cat)}</span></div>
                <div style="font-size:14px;line-height:1.6;margin:4px 0;word-break:break-word">${esc(p.text)}</div>
                <div style="display:flex;gap:16px;font-size:12px;color:var(--c-text-soft)">
                  <button class="f11-sq-act ${p.liked ? 'liked' : ''}" data-like="${p.id}"><i class="fas fa-heart"></i> ${p.likes || ''}</button>
                  <button class="f11-sq-act" data-rp="${p.id}"><i class="fas fa-retweet"></i> ${p.reposts || ''}</button>
                  <button class="f11-sq-act" data-cm="${p.id}"><i class="fas fa-comment"></i> ${p.comments.length || ''}</button>
                  <button class="f11-sq-act" data-pm="${p.id}"><i class="fas fa-envelope"></i> 私信</button>
                </div>
                <div class="f11-sq-cmts" data-cbox="${p.id}" style="display:none">
                  ${p.comments.map(c => `<div style="font-size:12px;padding:3px 0"><b>${esc(c.by)}</b>：${esc(c.text)}</div>`).join('')}
                  <div style="display:flex;gap:6px;margin-top:4px">
                    <input type="text" class="f2-input" data-cinput="${p.id}" placeholder="写评论…" style="flex:1;padding:5px 8px;font-size:12px">
                    <button class="btn-primary" data-csend="${p.id}" style="padding:5px 10px;font-size:12px">发</button>
                  </div>
                </div>
              </div>
            </div>
          </div>`).join('') : '<p style="text-align:center;color:var(--c-text-faint);padding:20px">这个分类还没有推文，来发第一条吧</p>';

        body.querySelectorAll('[data-like]').forEach(b => b.addEventListener('click', () => {
          const p = d.square.posts.find(x => x.id === b.dataset.like);
          if (!p) return;
          p.liked = !p.liked; p.likes += p.liked ? 1 : -1;
          Core.State.save(); api.rerender();
        }));
        body.querySelectorAll('[data-rp]').forEach(b => b.addEventListener('click', () => {
          const p = d.square.posts.find(x => x.id === b.dataset.rp);
          if (!p) return;
          p.reposts++;
          d.square.posts.unshift({
            id: Core.uid(), cat: p.cat, by: Core.State.user.nickname || '我', avatar: Core.State.user.avatar || UI.AVATARS[0],
            text: `转发了 @${p.by}：${p.text}`, likes: 0, liked: false, reposts: 0, comments: [], t: Date.now()
          });
          Core.State.save(); api.rerender();
          Core.Toast.show('已转发到你的推文 🔁', 'success');
        }));
        body.querySelectorAll('[data-cm]').forEach(b => b.addEventListener('click', () => {
          const box = body.querySelector(`[data-cbox="${b.dataset.cm}"]`);
          const open = box.style.display !== 'none';
          box.style.display = open ? 'none' : 'block';
          if (!open) box.querySelector('input')?.focus();
        }));
        body.querySelectorAll('[data-csend]').forEach(b => b.addEventListener('click', () => {
          const p = d.square.posts.find(x => x.id === b.dataset.csend);
          const inp = body.querySelector(`[data-cinput="${b.dataset.csend}"]`);
          const text = inp.value.trim();
          if (!p || !text) return;
          p.comments.push({ id: Core.uid(), by: Core.State.user.nickname || '我', text, t: Date.now() });
          Core.State.save(); api.rerender();
        }));
        body.querySelectorAll('[data-pm]').forEach(b => b.addEventListener('click', () => {
          const p = d.square.posts.find(x => x.id === b.dataset.pm);
          if (!p) return;
          const uname = 'sq_' + p.by.replace(/\s/g, '');
          Core.State.addContact({ username: uname, nickname: p.by, avatar: p.avatar });
          const sid = Core.State.getOrCreateSession(uname, 'private');
          Core.Toast.show(`已打开与 ${p.by} 的私聊 💌`, 'success');
          setTimeout(() => UI.openChat(sid), 250);
        }));
      },
      onClose: () => { }
    });
  }
  function openSquareComposer(api, prefix) {
    const d = ed();
    const { overlay, close } = UI.modal({
      title: '发推文',
      body: `
        <label class="f2-label">分类</label>
        <select id="sqc-cat" class="f2-input">${d.square.cats.map(c => `<option>${esc(c)}</option>`).join('')}</select>
        <label class="f2-label">内容（140 字以内）</label>
        <textarea id="sqc-text" class="f2-input" rows="4" maxlength="140" placeholder="分享此刻…">${esc(prefix || '')}</textarea>`,
      footer: `<button class="btn-ghost" data-c>取消</button><button class="btn-primary" id="sqc-ok">发布</button>`
    });
    overlay.querySelector('[data-c]').addEventListener('click', close);
    overlay.querySelector('#sqc-ok').addEventListener('click', () => {
      const text = overlay.querySelector('#sqc-text').value.trim();
      if (!text) { Core.Toast.show('写点什么吧', 'error'); return; }
      d.square.posts.unshift({
        id: Core.uid(), cat: overlay.querySelector('#sqc-cat').value, by: Core.State.user.nickname || '我',
        avatar: Core.State.user.avatar || UI.AVATARS[0], text, likes: 0, liked: false, reposts: 0, comments: [], t: Date.now()
      });
      Core.State.save(); close(); api.rerender();
      Core.Toast.show('推文已发布 🪶', 'success');
    });
  }

  /* ==================== T11 匿名匹配 ==================== */
  const ANON_REPLIES = {
    音乐: ['我最近循环《晚风心里吹》，你呢？', '音乐是灵魂的解药', '耳机分你一半呀🎧', '我喜欢下雨天听慢歌'],
    电影: ['上周刚刷完一部老片，哭了', '你喜欢什么类型的电影？', '我觉得电影院的爆米花比电影香（不是）', '悬疑片爱好者举手'],
    游戏: ['开黑吗？我辅助贼六', '最近沉迷一款独立游戏', '游戏里的朋友也很真实', '你玩手游还是端游？'],
    美食: ['火锅蘸料你放香菜吗', '深夜看这个不合适吧（饿了）', '我会做可乐鸡翅！', '甜食治愈一切'],
    旅行: ['想去看海，一个人也行', '旅行最棒的是偶遇', '我去过最远的地方是云南', '下次想去冰岛看极光'],
    学习: ['期末周破防了', '一起学习打卡吗', '图书馆的氛围很安心', '学不下去就摸鱼十分钟'],
     default: ['哈哈哈哈哈真的吗', '我也是这么想的！', '然后呢然后呢', '有点意思，展开说说', '（疯狂点头）', '你今天过得怎么样？', '和你聊天好舒服']
  };
  function anonReply(match) {
    const pool = ANON_REPLIES[match.interest] || ANON_REPLIES.default;
    if (match.msgs.length === 0) return `你好呀～我是${match.maskName}，匹配到我们有缘！你也喜欢${match.interest}吗？`;
    return Math.random() < 0.7 ? pick(pool) : pick(ANON_REPLIES.default);
  }

  function openAnon() {
    const d = ed();
    mount({
      title: '🎭 匿名匹配', icon: 'fa-mask',
      render: (overlay, api) => {
        overlay.innerHTML = `
        <div class="f10-tabbar" style="display:flex;gap:6px;padding-bottom:8px">
          <button class="f2-chip selectable selected" data-tab="match">匹配</button>
          <button class="f2-chip selectable" data-tab="bottle">漂流瓶</button>
          <button class="f2-chip selectable" data-tab="topic">话题墙</button>
        </div>
        <div id="an-body"></div>`;
        const body = overlay.querySelector('#an-body');
        const tabs = overlay.querySelectorAll('[data-tab]');
        const sel = (k) => { tabs.forEach(x => x.classList.toggle('selected', x.dataset.tab === k)); renderTab(k); };
        tabs.forEach(b => b.addEventListener('click', () => sel(b.dataset.tab)));

        function renderTab(k) {
          if (k === 'match') renderMatch();
          else if (k === 'bottle') renderBottle();
          else renderTopic();
        }

        /* ---- 匹配 ---- */
        function renderMatch() {
          body.innerHTML = `
          <div class="f10-sect">设置你的匹配条件</div>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">
            <div><label class="f2-label">希望 TA 是</label>
              <select id="an-gender" class="f2-input"><option>不限</option><option>男生</option><option>女生</option></select></div>
            <div><label class="f2-label">年龄段</label>
              <select id="an-age" class="f2-input"><option>不限</option><option>18-22</option><option>23-28</option><option>29+</option></select></div>
          </div>
          <label class="f2-label">兴趣方向</label>
          <select id="an-interest" class="f2-input">${['音乐', '电影', '游戏', '美食', '旅行', '学习'].map(x => `<option>${x}</option>`).join('')}</select>
          <label class="f2-label">今日话题</label>
          <select id="an-topic" class="f2-input">${['随意聊', '最近的心情', '暗恋这件小事', '深夜emo', '周末计划'].map(x => `<option>${x}</option>`).join('')}</select>
          <button class="btn-primary" id="an-go" style="width:100%;margin-top:8px"><i class="fas fa-wand-magic-sparkles"></i> 开始匹配</button>
          ${d.anon.matches.length ? `<div class="f10-sect">历史匹配</div>
          ${d.anon.matches.slice().reverse().map(m => `
            <div class="f11-sq-post" data-mid="${m.id}" style="cursor:pointer">
              <div style="display:flex;align-items:center;gap:8px">
                <span style="font-size:20px">${m.mask ? '🎭' : '😊'}</span>
                <div style="flex:1"><b style="font-size:13px">${esc(m.mask ? m.maskName : m.name)}</b>
                  <div style="font-size:11px;color:var(--c-text-faint)">${esc(m.interest)} · ${m.msgs.length} 条消息${m.mask ? ' · 未揭面' : ' · 已揭面'}</div></div>
                <i class="fas fa-chevron-right" style="color:var(--c-text-faint)"></i>
              </div>
            </div>`).join('')}` : ''}`;
          body.querySelector('#an-go').addEventListener('click', () => {
            const cond = {
              gender: body.querySelector('#an-gender').value,
              age: body.querySelector('#an-age').value,
              interest: body.querySelector('#an-interest').value,
              topic: body.querySelector('#an-topic').value
            };
            body.querySelector('#an-go').disabled = true;
            body.querySelector('#an-go').innerHTML = '<i class="fas fa-spinner fa-spin"></i> 正在为你寻找有缘人…';
            setTimeout(() => {
              const m = {
                id: Core.uid(), cond, interest: cond.interest,
                maskName: pick(ANON_NAMES), name: pick(REAL_NAMES),
                gender: cond.gender === '不限' ? pick(['男生', '女生']) : cond.gender,
                age: cond.age === '不限' ? String(Math.floor(Math.random() * 10 + 19)) : String(Math.floor(Math.random() * 4) + parseInt(cond.age)),
                avatar: pick(UI.AVATARS), msgs: [], myCount: 0, peerCount: 0, need: 8,
                mask: true, added: false, t: Date.now()
              };
              d.anon.matches.push(m);
              Core.State.save();
              Core.Toast.show('匹配成功！🎭', 'success');
              openAnonChat(m.id, api);
            }, 900);
          });
          body.querySelectorAll('[data-mid]').forEach(el => el.addEventListener('click', () => openAnonChat(el.dataset.mid, api)));
        }

        /* ---- 漂流瓶 ---- */
        function renderBottle() {
          body.innerHTML = `
          <div style="text-align:center;padding:16px 8px">
            <div style="font-size:42px">🌊</div>
            <p style="font-size:13px;color:var(--c-text-soft)">把心事装进瓶子，让它漂向远方</p>
            <button class="btn-primary" id="bt-throw" style="width:100%;margin-bottom:8px"><i class="fas fa-paper-plane"></i> 扔一个瓶子</button>
            <button class="btn-ghost" id="bt-pick" style="width:100%"><i class="fas fa-hand-holding"></i> 捡一个瓶子</button>
          </div>
          <div id="bt-result"></div>
          ${d.anon.bottles.length ? `<div class="f10-sect">我扔出的瓶子（${d.anon.bottles.length}）</div>
          ${d.anon.bottles.slice().reverse().map(b => `<div class="f11-sq-post"><div style="font-size:13px">${esc(b.text)}</div><div style="font-size:11px;color:var(--c-text-faint);margin-top:4px">${fmtT(b.t)} · 漂流中</div></div>`).join('')}` : ''}`;
          body.querySelector('#bt-throw').addEventListener('click', () => {
            const { overlay: bo, close: bc } = UI.modal({
              title: '🍾 扔瓶子',
              body: `<textarea id="bt-text" class="f2-input" rows="3" maxlength="100" placeholder="写下想说的话，扔进大海…"></textarea>`,
              footer: `<button class="btn-ghost" data-c>取消</button><button class="btn-primary" id="bt-ok">扔进大海</button>`
            });
            bo.querySelector('[data-c]').addEventListener('click', bc);
            bo.querySelector('#bt-ok').addEventListener('click', () => {
              const text = bo.querySelector('#bt-text').value.trim();
              if (!text) { Core.Toast.show('瓶子不能是空的', 'error'); return; }
              d.anon.bottles.push({ id: Core.uid(), text, t: Date.now() });
              Core.State.save(); bc(); renderBottle();
              Core.Toast.show('瓶子已漂向远方 🌊', 'success');
            });
          });
          body.querySelector('#bt-pick').addEventListener('click', () => {
            const text = pick(BOTTLE_POOL);
            const from = pick(NETIZENS);
            body.querySelector('#bt-result').innerHTML = `
            <div class="f11-sq-post" style="border-left:3px solid var(--c-accent)">
              <div style="font-size:12px;color:var(--c-text-faint);margin-bottom:4px">🍾 来自「${esc(from)}」的瓶子</div>
              <div style="font-size:14px;line-height:1.7">${esc(text)}</div>
              <div style="display:flex;gap:8px;margin-top:8px">
                <button class="btn-ghost" id="bt-back" style="flex:1;font-size:12px;padding:6px">扔回大海</button>
                <button class="btn-primary" id="bt-keep" style="flex:1;font-size:12px;padding:6px">收藏这句话</button>
              </div>
            </div>`;
            body.querySelector('#bt-back').addEventListener('click', () => {
              body.querySelector('#bt-result').innerHTML = '';
              Core.Toast.show('瓶子继续漂向下一个人 🌊');
            });
            body.querySelector('#bt-keep').addEventListener('click', () => {
              const dd = Core.State.data;
              dd.quotes = dd.quotes || [];
              dd.quotes.push({ id: Core.uid(), text, from: '漂流瓶 · ' + from });
              Core.State.save();
              body.querySelector('#bt-result').innerHTML = '';
              Core.Toast.show('已收藏到格言 ✨', 'success');
            });
          });
        }

        /* ---- 话题墙 ---- */
        function renderTopic() {
          const topic = dailyTopic();
          body.innerHTML = `
          <div class="f11-sq-post" style="background:linear-gradient(135deg,var(--c-accent),var(--c-accent-deep));color:#fff">
            <div style="font-size:12px;opacity:.85">📌 今日话题</div>
            <div style="font-size:16px;font-weight:600;margin-top:4px">${esc(topic)}</div>
          </div>
          <div style="display:flex;gap:6px;margin:8px 0">
            <input type="text" id="tp-input" class="f2-input" placeholder="写下你的回答…" style="flex:1">
            <button class="btn-primary" id="tp-send">跟帖</button>
          </div>
          <div class="f10-sect">${d.anon.topicReplies.length} 条跟帖</div>
          ${d.anon.topicReplies.slice().reverse().map(r => `
            <div class="f11-sq-post"><b style="font-size:13px">${esc(r.by)}</b>
              <div style="font-size:14px;margin-top:2px">${esc(r.text)}</div>
              <div style="font-size:11px;color:var(--c-text-faint);margin-top:3px">${fmtT(r.t)}</div>
            </div>`).join('')}`;
          const send = () => {
            const inp = body.querySelector('#tp-input');
            const text = inp.value.trim();
            if (!text) return;
            d.anon.topicReplies.push({ id: Core.uid(), by: Core.State.user.nickname || '我', text, t: Date.now() });
            Core.State.save(); renderTopic();
          };
          body.querySelector('#tp-send').addEventListener('click', send);
          body.querySelector('#tp-input').addEventListener('keydown', e => { if (e.key === 'Enter') send(); });
        }

        renderMatch();
      },
      onClose: () => { }
    });
  }

  function openAnonChat(mid, parentApi) {
    const d = ed();
    const m = d.anon.matches.find(x => x.id === mid);
    if (!m) return;
    mount({
      title: m.mask ? `🎭 ${m.maskName}` : `😊 ${m.name}`, icon: 'fa-mask',
      render: (overlay, api) => {
        const progress = Math.min(m.myCount, m.need);
        overlay.innerHTML = `
        <div style="text-align:center;font-size:12px;color:var(--c-text-soft);padding:6px;background:var(--c-bg-soft,var(--c-panel));border-radius:10px;margin-bottom:8px">
          ${m.mask ? `🎭 匿名保护中 · 已聊 ${progress}/${m.need} 句，聊满 ${m.need} 句可揭开面具` : `面具已揭开：${esc(m.name)} · ${esc(m.gender)} · ${esc(m.age)}岁`}
        </div>
        <div id="ac-msgs" style="max-height:38vh;overflow-y:auto;scrollbar-width:none;display:flex;flex-direction:column;gap:6px;padding:4px"></div>
        <div style="display:flex;gap:6px;margin-top:8px">
          <input type="text" id="ac-input" class="f2-input" placeholder="说点什么…" style="flex:1" ${m.mask === false && m.added ? '' : ''}>
          <button class="btn-primary" id="ac-send">发送</button>
        </div>
        <div style="display:flex;gap:6px;margin-top:8px">
          ${m.mask ? `<button class="btn-ghost" id="ac-unmask" style="flex:1;${m.myCount >= m.need ? '' : 'opacity:.5'}" ${m.myCount >= m.need ? '' : 'disabled'}><i class="fas fa-mask"></i> 揭开面具</button>` : ''}
          ${!m.mask && !m.added ? `<button class="btn-primary" id="ac-add" style="flex:1"><i class="fab fa-weixin"></i> 加微信</button>` : ''}
          ${m.added ? `<button class="btn-ghost" id="ac-goto" style="flex:1"><i class="fas fa-comment-dots"></i> 打开私聊</button>` : ''}
        </div>`;
        const msgBox = overlay.querySelector('#ac-msgs');
        function renderMsgs() {
          msgBox.innerHTML = m.msgs.length ? m.msgs.map(x => `
            <div style="align-self:${x.me ? 'flex-end' : 'flex-start'};max-width:80%;background:${x.me ? 'var(--c-bubble-me)' : 'var(--c-bubble-other,var(--c-panel))'};padding:7px 10px;border-radius:12px;font-size:13px;line-height:1.5">${esc(x.text)}</div>`).join('')
            : '<p style="text-align:center;color:var(--c-text-faint);font-size:12px;padding:14px">打个招呼吧，对方正在等你开口</p>';
          msgBox.scrollTop = msgBox.scrollHeight;
        }
        renderMsgs();
        const send = () => {
          const inp = overlay.querySelector('#ac-input');
          const text = inp.value.trim();
          if (!text) return;
          m.msgs.push({ me: true, text, t: Date.now() });
          m.myCount++;
          Core.State.save(); inp.value = ''; renderMsgs();
          setTimeout(() => {
            m.msgs.push({ me: false, text: anonReply(m), t: Date.now() });
            m.peerCount++;
            Core.State.save(); renderMsgs();
            if (m.mask && m.myCount >= m.need) api.rerender();
          }, 600 + Math.random() * 800);
        };
        overlay.querySelector('#ac-send').addEventListener('click', send);
        overlay.querySelector('#ac-input').addEventListener('keydown', e => { if (e.key === 'Enter') send(); });
        overlay.querySelector('#ac-unmask')?.addEventListener('click', () => {
          if (m.myCount < m.need) { Core.Toast.show(`再聊 ${m.need - m.myCount} 句才能揭面`, 'error'); return; }
          m.mask = false;
          Core.State.save(); api.rerender();
          Core.Toast.show(`TA 是 ${m.name}！🎉`, 'success');
        });
        overlay.querySelector('#ac-add')?.addEventListener('click', () => {
          const uname = 'anon_' + m.name;
          Core.State.addContact({ username: uname, nickname: m.name, avatar: m.avatar });
          Core.State.getOrCreateSession(uname, 'private');
          m.added = true;
          Core.State.save(); api.rerender();
          Core.Toast.show(`已添加 ${m.name} 为联系人 💚`, 'success');
        });
        overlay.querySelector('#ac-goto')?.addEventListener('click', () => {
          const sid = Core.State.getOrCreateSession('anon_' + m.name, 'private');
          UI.openChat(sid);
        });
      },
      onClose: () => { }
    });
  }

  /* ==================== T12 同人文 ==================== */
  const FF_SEG = {
    甜: [
      '{A}转过头，正好撞进{B}带笑的眼睛里。那一瞬间，空气都变成了甜的。',
      '"给你。"{B}把温热的奶茶塞进{A}手里，指尖不经意擦过，两个人同时红了耳尖。',
      '夜色温柔，{B}轻声说："有你在的地方，就是我想回去的地方。"',
      '{A}数了数，今天{B}一共对自己笑了七次。七次，足够心动一整个季节。'
    ],
    虐: [
      '{A}站在雨里，看着{B}的背影越走越远，喉咙里那句"别走"终究没有说出口。',
      '后来{A}才明白，有些人一旦错过，就是一生。{B}的名字，成了心口永远的朱砂痣。',
      '"我们……到此为止吧。"{B}说这句话的时候，眼睛里没有一点光。',
      '{A}把关于{B}的一切都锁进抽屉最深处，连同那些说不出口的爱意。'
    ],
    治愈: [
      '日子慢慢过，{B}总会在{A}疲惫的时候，递上一杯热水，什么都不说，却什么都懂了。',
      '阳光透过窗帘洒进来，{A}睁开眼，看见{B}在厨房忙碌的背影，忽然觉得岁月静好。',
      '"没关系，慢慢来。"{B}揉了揉{A}的头发，声音轻得像一片羽毛。',
      '那些难熬的日子，因为{B}的陪伴，都变成了可以笑着讲出来的故事。'
    ],
    燃: [
      '"认输？这两个字不在我的字典里！"{A}抹掉嘴角的血，眼神比刀锋还亮。',
      '{B}挡在{A}身前，声音不大却字字铿锵："想动 TA，先过我这关。"',
      '绝地反击，就在此刻。{A}和{B}背靠背站着，身后是彼此交付的整个世界。',
      '命运可以打倒他们一百次，他们就会站起来一百零一次。'
    ]
  };
  const FF_BRIDGE = {
    先婚后爱: ['一纸婚约把两个陌生人绑在了一起。{A}本以为这只是一场交易，直到某个深夜，{B}为熟睡的 TA 轻轻盖上被子。', '婚后的日子平淡如水，可{A}发现，自己越来越在意{B}的一举一动。'],
    破镜重圆: ['三年后再见，{B}成熟了许多，眼神落在{A}身上时，依旧带着当年的温度。', '"这次，换我来追你。"{B}拦住{A}的去路，语气是前所未有的认真。'],
    欢喜冤家: ['{A}和{B}见面就吵，朋友们都打赌他们迟早打起来——或者在一起。', '"谁要喜欢 TA 啊！"{A}嘴硬地别过头，却在{B}转身时偷偷红了脸。'],
    青梅竹马: ['{A}和{B}认识二十年了，熟悉到连对方打喷嚏的节奏都一清二楚。可最近，{A}发现自己看{B}的眼神变了。', '从小一起长大的人突然表白了，{A}的大脑当场宕机。'],
    失忆: ['{A}醒来时什么都不记得了，只有一个自称{B}的人守在床边，眼眶通红："你还活着，就好。"', '记忆可以丢失，心动不会。{A}看着{B}忙前忙后的身影，心脏不受控制地狂跳。'],
    身份错位: ['互换身份的第七天，{A}终于体会到{B}这些年的不易。', '"原来你一直在替我扛着这一切。"{A}握住{B}的手，声音哽咽。']
  };
  const FF_WORLD = {
    现代: '城市的霓虹灯次第亮起，车水马龙里藏着无数故事。',
    古风: '长安城的雪落了满街，青石板路上传来嗒嗒的马蹄声。',
    仙侠: '云海之上，仙山若隐若现，剑光划破长空。',
    校园: '九月的梧桐叶落了满地，教学楼里传来朗朗读书声。',
    末世: '废土之上，残阳如血，幸存者在废墟中寻找微光。',
    西幻: '王城的钟声敲了十二下，蔷薇缠绕的城堡里烛光摇曳。'
  };
  function genFanfic(opts, cont) {
    const a = opts.a, b = opts.b;
    const fill = (s) => s.replaceAll('{A}', a).replaceAll('{B}', b);
    const segs = [];
    if (!cont) segs.push(fill(FF_WORLD[opts.world] || FF_WORLD.现代));
    const bridges = FF_BRIDGE[opts.trope] || FF_BRIDGE.欢喜冤家;
    segs.push(fill(pick(bridges)));
    const moodPool = FF_SEG[opts.mood] || FF_SEG.甜;
    const n = opts.len === '中篇' ? 4 : 2;
    pickN(moodPool, n).forEach(s => segs.push(fill(s)));
    if (!cont) segs.push(fill(pick(moodPool)));
    return segs.join('\n\n');
  }
  function openFanfic() {
    const d = ed();
    mount({
      title: '🖋️ 同人文', icon: 'fa-feather',
      render: (overlay, api) => {
        overlay.innerHTML = `
        <div class="f10-tabbar" style="display:flex;gap:6px;padding-bottom:8px">
          <button class="f2-chip selectable selected" data-tab="gen">生成</button>
          <button class="f2-chip selectable" data-tab="list">记录（${d.fanfics.length}）</button>
          <button class="f2-chip selectable" data-tab="fav">收藏（${d.fanfics.filter(x => x.fav).length}）</button>
        </div>
        <div id="ff-body"></div>`;
        const body = overlay.querySelector('#ff-body');
        const tabs = overlay.querySelectorAll('[data-tab]');
        const sel = (k) => { tabs.forEach(x => x.classList.toggle('selected', x.dataset.tab === k)); renderTab(k); };
        tabs.forEach(b => b.addEventListener('click', () => sel(b.dataset.tab)));

        function renderTab(k) {
          if (k === 'gen') renderGen();
          else if (k === 'list') renderList(false);
          else renderList(true);
        }
        function renderGen() {
          body.innerHTML = `
          <label class="f2-label">CP（用 x 分隔，如：顾一 x 林晚）</label>
          <input type="text" id="ff-cp" class="f2-input" placeholder="顾一 x 林晚" value="顾一 x 林晚">
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:4px">
            <div><label class="f2-label">世界观</label>
              <select id="ff-world" class="f2-input">${Object.keys(FF_WORLD).map(x => `<option>${x}</option>`).join('')}</select></div>
            <div><label class="f2-label">梗</label>
              <select id="ff-trope" class="f2-input">${Object.keys(FF_BRIDGE).map(x => `<option>${x}</option>`).join('')}</select></div>
            <div><label class="f2-label">情绪</label>
              <select id="ff-mood" class="f2-input">${Object.keys(FF_SEG).map(x => `<option>${x}</option>`).join('')}</select></div>
            <div><label class="f2-label">篇幅</label>
              <select id="ff-len" class="f2-input"><option>短篇</option><option>中篇</option></select></div>
          </div>
          <button class="btn-primary" id="ff-go" style="width:100%;margin-top:8px"><i class="fas fa-wand-magic-sparkles"></i> 生成文章</button>
          <div id="ff-result"></div>`;
          body.querySelector('#ff-go').addEventListener('click', () => {
            const cpRaw = body.querySelector('#ff-cp').value.trim() || 'A x B';
            const parts = cpRaw.split(/[xX×\/、&]+/).map(s => s.trim()).filter(Boolean);
            const opts = {
              a: parts[0] || 'A', b: parts[1] || 'TA',
              world: body.querySelector('#ff-world').value,
              trope: body.querySelector('#ff-trope').value,
              mood: body.querySelector('#ff-mood').value,
              len: body.querySelector('#ff-len').value
            };
            const text = genFanfic(opts);
            const f = { id: Core.uid(), title: `${opts.a}×${opts.b} · ${opts.trope}`, opts, text, t: Date.now(), fav: false };
            d.fanfics.push(f);
            Core.State.save();
            Core.Toast.show('文章已生成 🖋️', 'success');
            openFanficView(f.id, api);
          });
        }
        function renderList(onlyFav) {
          const items = d.fanfics.filter(x => !onlyFav || x.fav).slice().reverse();
          body.innerHTML = items.length ? items.map(f => `
            <div class="f11-sq-post" data-fid="${f.id}" style="cursor:pointer">
              <div style="display:flex;align-items:center;gap:8px">
                <div style="flex:1;min-width:0">
                  <b style="font-size:13px">${esc(f.title)}</b>
                  <div style="font-size:12px;color:var(--c-text-faint);margin-top:2px">${esc(f.opts.world)} · ${esc(f.opts.mood)} · ${esc(f.opts.len)} · ${fmtT(f.t)}</div>
                  <div style="font-size:12px;color:var(--c-text-soft);margin-top:3px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(f.text.slice(0, 50))}…</div>
                </div>
                <button class="f11-sq-act ${f.fav ? 'liked' : ''}" data-fav="${f.id}" style="font-size:16px"><i class="fas fa-star"></i></button>
              </div>
            </div>`).join('') : `<p style="text-align:center;color:var(--c-text-faint);padding:20px">${onlyFav ? '还没有收藏' : '还没有生成记录，去生成第一篇吧'}</p>`;
          body.querySelectorAll('[data-fid]').forEach(el => el.addEventListener('click', (e) => {
            if (e.target.closest('[data-fav]')) return;
            openFanficView(el.dataset.fid, api);
          }));
          body.querySelectorAll('[data-fav]').forEach(b => b.addEventListener('click', () => {
            const f = d.fanfics.find(x => x.id === b.dataset.fav);
            if (!f) return;
            f.fav = !f.fav;
            Core.State.save(); api.rerender();
          }));
        }
        renderGen();
      },
      onClose: () => { }
    });
  }
  function openFanficView(fid, parentApi) {
    const d = ed();
    const f = d.fanfics.find(x => x.id === fid);
    if (!f) return;
    mount({
      title: f.title, icon: 'fa-feather',
      render: (overlay, api) => {
        overlay.innerHTML = `
        <div style="max-height:44vh;overflow-y:auto;scrollbar-width:none;padding:4px;font-size:14px;line-height:1.9">
          ${f.text.split('\n\n').map(p => `<p style="margin:0 0 12px;text-indent:2em">${esc(p)}</p>`).join('')}
        </div>
        <div style="display:flex;gap:6px;margin-top:8px">
          <button class="btn-primary" id="fv-cont" style="flex:1"><i class="fas fa-forward"></i> 续写</button>
          <button class="btn-ghost" id="fv-rewrite" style="flex:1"><i class="fas fa-rotate"></i> 改写</button>
          <button class="btn-ghost" id="fv-fav" style="flex:1"><i class="fas fa-star" style="${f.fav ? 'color:#f5a623' : ''}"></i> ${f.fav ? '已收藏' : '收藏'}</button>
          <button class="btn-ghost" id="fv-del" style="color:var(--c-danger,#e74c3c)"><i class="fas fa-trash"></i></button>
        </div>`;
        overlay.querySelector('#fv-cont').addEventListener('click', () => {
          f.text += '\n\n' + genFanfic(f.opts, true);
          f.t = Date.now();
          Core.State.save(); api.rerender();
          Core.Toast.show('已续写一段 ✍️', 'success');
        });
        overlay.querySelector('#fv-rewrite').addEventListener('click', () => {
          f.text = genFanfic(f.opts);
          f.t = Date.now();
          Core.State.save(); api.rerender();
          Core.Toast.show('已按相同设定改写 🔄', 'success');
        });
        overlay.querySelector('#fv-fav').addEventListener('click', () => {
          f.fav = !f.fav;
          Core.State.save(); api.rerender();
        });
        overlay.querySelector('#fv-del').addEventListener('click', () => {
          d.fanfics = d.fanfics.filter(x => x.id !== fid);
          Core.State.save(); api.back();
          if (parentApi && parentApi.rerender) parentApi.rerender();
          Core.Toast.show('已删除', 'success');
        });
      },
      onClose: () => { }
    });
  }

  /* ==================== T13 AI 助手 ==================== */
  const AI_CONT = [
    '窗外的风轻轻吹过，带走了最后一丝犹豫。有些决定，其实早就做好了。',
    'TA 深吸一口气，推开了那扇门。门后的一切，都将从今天开始改变。',
    '时间仿佛在这一刻静止了。所有喧嚣都退去，只剩下心跳的声音。',
    '「走吧。」TA 轻声说，眼里带着前所未有的坚定。',
    '故事还没有结束，恰恰相反，它才刚刚开始。',
    '夜色渐深，台灯下的人影动了动，翻开了新的一页。',
    '那一瞬间，所有的线索都串联了起来，真相呼之欲出。'
  ];
  const POS_WORDS = ['开心', '喜欢', '温柔', '幸福', '美好', '甜', '笑', '爱', '希望', '治愈', '快乐', '暖'];
  const NEG_WORDS = ['难过', '哭', '痛苦', '失去', '孤独', '后悔', '累', '伤', '怕', '遗憾', '沉默', '雨'];
  const STOP_WORDS = new Set(['我们', '他们', '你们', '自己', '一个', '什么', '就是', '没有', '知道', '觉得', '时候', '现在', '已经', '还是', '不是', '这个', '那个', '因为', '所以', '但是', '如果', '可以', '不会', '不要', '真的', '一直', '这么', '那么']);
  const IDIOMS = ['一帆风顺', '心想事成', '万事如意', '画龙点睛', '锦上添花', '雪中送炭', '行云流水', '水落石出', '出人头地', '地久天长', '长生不老', '生龙活虎', '虎虎生威', '威风凛凛', '凛然正气', '气壮山河', '河清海晏', '晏然自若', '若无其事', '事半功倍', '倍道而行', '行云流水', '水滴石穿', '穿针引线', '意气风发', '发愤图强', '强词夺理', '理直气壮', '壮志凌云', '云开见日', '日新月异', '异想天开', '开门见山', '山清水秀', '秀外慧中', '中流砥柱'];
  const TRIVIA = [
    { q: '太阳系中最大的行星是？', opts: ['木星', '土星', '海王星', '火星'], a: 0 },
    { q: '《红楼梦》的作者是？', opts: ['罗贯中', '曹雪芹', '施耐庵', '吴承恩'], a: 1 },
    { q: '光速约为每秒多少公里？', opts: ['3万公里', '30万公里', '300万公里', '3000公里'], a: 1 },
    { q: '"但愿人长久"的下一句是？', opts: ['千里共婵娟', '月是故乡明', '天涯共此时', '明月几时有'], a: 0 },
    { q: '企鹅生活在哪里？', opts: ['北极', '南极', '赤道', '青藏高原'], a: 1 },
    { q: '钢琴一共有多少个键？', opts: ['76', '82', '88', '96'], a: 2 },
    { q: '哪一种动物被称为"沙漠之舟"？', opts: ['骆驼', '骏马', '牦牛', '羚羊'], a: 0 },
    { q: '水的化学式是？', opts: ['CO₂', 'H₂O', 'O₂', 'NaCl'], a: 1 }
  ];

  function openAssistant() {
    const d = ed();
    mount({
      title: '✨ AI 助手', icon: 'fa-wand-magic-sparkles',
      render: (overlay, api) => {
        overlay.innerHTML = `
        <div class="f10-tabbar" style="display:flex;gap:6px;padding-bottom:8px">
          <button class="f2-chip selectable selected" data-tab="cont">续写</button>
          <button class="f2-chip selectable" data-tab="ana">分析</button>
          <button class="f2-chip selectable" data-tab="game">小游戏</button>
        </div>
        <div id="ai-body"></div>`;
        const body = overlay.querySelector('#ai-body');
        const tabs = overlay.querySelectorAll('[data-tab]');
        const sel = (k) => { tabs.forEach(x => x.classList.toggle('selected', x.dataset.tab === k)); renderTab(k); };
        tabs.forEach(b => b.addEventListener('click', () => sel(b.dataset.tab)));
        function renderTab(k) {
          if (k === 'ana') renderAna();
          else if (k === 'game') renderGame();
          else renderCont();
        }
        const saveHist = (kind, input, output) => {
          d.assistant.history.push({ kind, input, output, t: Date.now() });
          if (d.assistant.history.length > 20) d.assistant.history.shift();
          Core.State.save();
        };

        /* ---- 续写 ---- */
        function renderCont() {
          body.innerHTML = `
          <textarea id="ai-in" class="f2-input" rows="5" placeholder="粘贴一段文字，我帮你续写…"></textarea>
          <button class="btn-primary" id="ai-go" style="width:100%;margin-top:8px"><i class="fas fa-pen-nib"></i> 帮我续写</button>
          <div id="ai-out"></div>
          ${d.assistant.history.filter(h => h.kind === '续写').length ? `<div class="f10-sect">最近续写</div>
            ${d.assistant.history.filter(h => h.kind === '续写').slice(-3).reverse().map(h => `
              <div class="f11-sq-post"><div style="font-size:12px;color:var(--c-text-faint)">原文：${esc(h.input.slice(0, 30))}…</div>
              <div style="font-size:13px;margin-top:4px">续写：${esc(h.output)}</div></div>`).join('')}` : ''}`;
          body.querySelector('#ai-go').addEventListener('click', () => {
            const text = body.querySelector('#ai-in').value.trim();
            if (!text) { Core.Toast.show('先输入一段文字', 'error'); return; }
            const cont = pickN(AI_CONT, 2).join('');
            body.querySelector('#ai-out').innerHTML = `
            <div class="f11-sq-post" style="border-left:3px solid var(--c-accent)">
              <div style="font-size:12px;color:var(--c-text-faint);margin-bottom:4px">✨ 续写结果</div>
              <div style="font-size:14px;line-height:1.8">${esc(cont)}</div>
            </div>`;
            saveHist('续写', text, cont);
          });
        }

        /* ---- 分析 ---- */
        function renderAna() {
          body.innerHTML = `
          <textarea id="ai-in" class="f2-input" rows="5" placeholder="粘贴一段文字，我帮你分析…"></textarea>
          <button class="btn-primary" id="ai-go" style="width:100%;margin-top:8px"><i class="fas fa-chart-pie"></i> 开始分析</button>
          <div id="ai-out"></div>`;
          body.querySelector('#ai-go').addEventListener('click', () => {
            const text = body.querySelector('#ai-in').value.trim();
            if (!text) { Core.Toast.show('先输入一段文字', 'error'); return; }
            const chars = text.replace(/\s/g, '').length;
            const paras = text.split(/\n+/).filter(x => x.trim()).length;
            const sents = text.split(/[。！？!?；;]+/).filter(x => x.trim()).length;
            const pos = POS_WORDS.filter(w => text.includes(w));
            const neg = NEG_WORDS.filter(w => text.includes(w));
            const emo = pos.length > neg.length ? `偏积极 😊（正面词 ${pos.length} 个）` : neg.length > pos.length ? `偏低落 🌧️（负面词 ${neg.length} 个）` : '比较中性 😌';
            const freq = {};
            const clean = text.replace(/[\s\p{P}\p{S}]/gu, '');
            for (let i = 0; i < clean.length - 1; i++) {
              const g = clean.slice(i, i + 2);
              if (STOP_WORDS.has(g)) continue;
              freq[g] = (freq[g] || 0) + 1;
            }
            const kws = Object.entries(freq).filter(([, n]) => n > 1).sort((a, b) => b[1] - a[1]).slice(0, 5).map(([w]) => w);
            const out = `字数 ${chars} · 段落 ${paras} · 句子 ${sents}；情感倾向：${emo}${kws.length ? '；关键词：' + kws.join('、') : ''}`;
            body.querySelector('#ai-out').innerHTML = `
            <div class="f11-sq-post" style="border-left:3px solid var(--c-accent)">
              <div style="font-size:13px;line-height:2">
                <div>📏 字数：<b>${chars}</b>　段落：<b>${paras}</b>　句子：<b>${sents}</b></div>
                <div>💗 情感倾向：${emo}</div>
                ${pos.length ? `<div>✅ 正面词：${esc(pos.join('、'))}</div>` : ''}
                ${neg.length ? `<div>🌧️ 负面词：${esc(neg.join('、'))}</div>` : ''}
                ${kws.length ? `<div>🔑 关键词：${esc(kws.join('、'))}</div>` : ''}
              </div>
            </div>`;
            saveHist('分析', text, out);
          });
        }

        /* ---- 小游戏 ---- */
        function renderGame() {
          body.innerHTML = `
          <div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:8px;margin-bottom:10px">
            <button class="btn-ghost" data-g="num" style="font-size:13px;padding:10px 4px">🔢 猜数字</button>
            <button class="btn-ghost" data-g="idiom" style="font-size:13px;padding:10px 4px">🐉 成语接龙</button>
            <button class="btn-ghost" data-g="quiz" style="font-size:13px;padding:10px 4px">❓ 知识问答</button>
          </div>
          <div id="ai-game"></div>`;
          const area = body.querySelector('#ai-game');
          body.querySelectorAll('[data-g]').forEach(b => b.addEventListener('click', () => {
            if (b.dataset.g === 'num') gameNum();
            else if (b.dataset.g === 'idiom') gameIdiom();
            else gameQuiz();
          }));

          function gameNum() {
            const st = { target: Math.floor(Math.random() * 100) + 1, tries: 0 };
            area.innerHTML = `
            <div class="f11-sq-post">
              <b>🔢 猜数字</b><div style="font-size:13px;margin:6px 0">我想好了一个 1-100 的数字，来猜吧！</div>
              <div style="display:flex;gap:6px"><input type="number" id="gn-in" class="f2-input" min="1" max="100" placeholder="1-100" style="flex:1"><button class="btn-primary" id="gn-go">猜</button></div>
              <div id="gn-hint" style="font-size:13px;margin-top:8px;color:var(--c-text-soft)"></div>
            </div>`;
            const go = () => {
              const v = parseInt(area.querySelector('#gn-in').value);
              const hint = area.querySelector('#gn-hint');
              if (!v || v < 1 || v > 100) { hint.textContent = '输入 1-100 的数字哦'; return; }
              st.tries++;
              if (v === st.target) {
                hint.innerHTML = `🎉 猜对了！就是 ${st.target}，共用了 ${st.tries} 次${st.tries <= 5 ? '，太厉害了！' : '！'}`;
                saveHist('小游戏', '猜数字', `${st.tries} 次猜中 ${st.target}`);
              } else hint.textContent = `${v > st.target ? '📉 大了' : '📈 小了'}，再猜猜（第 ${st.tries} 次）`;
            };
            area.querySelector('#gn-go').addEventListener('click', go);
            area.querySelector('#gn-in').addEventListener('keydown', e => { if (e.key === 'Enter') go(); });
          }

          function gameIdiom() {
            const st = { cur: pick(IDIOMS), used: new Set() };
            st.used.add(st.cur);
            area.innerHTML = `
            <div class="f11-sq-post">
              <b>🐉 成语接龙</b><div style="font-size:13px;margin:6px 0">我出：<b style="color:var(--c-accent-deep);font-size:16px" id="gi-cur">${st.cur}</b>，接最后一个字「${st.cur.slice(-1)}」</div>
              <div style="display:flex;gap:6px"><input type="text" id="gi-in" class="f2-input" placeholder="你的成语" maxlength="4" style="flex:1"><button class="btn-primary" id="gi-go">接</button></div>
              <div id="gi-hint" style="font-size:13px;margin-top:8px;color:var(--c-text-soft)"></div>
            </div>`;
            const go = () => {
              const v = area.querySelector('#gi-in').value.trim();
              const hint = area.querySelector('#gi-hint');
              if (v.length !== 4) { hint.textContent = '成语要是四个字哦'; return; }
              if (v[0] !== st.cur.slice(-1)) { hint.textContent = `要以「${st.cur.slice(-1)}」开头哦`; return; }
              if (st.used.has(v)) { hint.textContent = '这个成语用过了'; return; }
              const next = IDIOMS.find(x => x[0] === v.slice(-1) && !st.used.has(x));
              st.used.add(v);
              if (!next) {
                hint.innerHTML = `🏆 你赢了！「${v.slice(-1)}」字开头的成语我想不到了`;
                saveHist('小游戏', '成语接龙', `获胜，最后一个成语 ${v}`);
                return;
              }
              st.cur = next; st.used.add(next);
              area.querySelector('#gi-cur').textContent = next;
              hint.innerHTML = `接得好！我接：<b>${next}</b>，轮到你了（「${next.slice(-1)}」）`;
              area.querySelector('#gi-in').value = '';
            };
            area.querySelector('#gi-go').addEventListener('click', go);
            area.querySelector('#gi-in').addEventListener('keydown', e => { if (e.key === 'Enter') go(); });
          }

          function gameQuiz() {
            const st = { qs: pickN(TRIVIA, 5), i: 0, score: 0 };
            function renderQ() {
              if (st.i >= st.qs.length) {
                area.innerHTML = `
                <div class="f11-sq-post" style="text-align:center">
                  <div style="font-size:32px">${st.score >= 4 ? '🏆' : st.score >= 2 ? '👍' : '💪'}</div>
                  <b>答题结束！得分 ${st.score}/${st.qs.length}</b>
                  <div style="font-size:13px;color:var(--c-text-soft);margin-top:4px">${st.score >= 4 ? '学霸本霸！' : st.score >= 2 ? '还不错，继续加油' : '再接再厉哦'}</div>
                </div>`;
                saveHist('小游戏', '知识问答', `得分 ${st.score}/${st.qs.length}`);
                return;
              }
              const q = st.qs[st.i];
              area.innerHTML = `
              <div class="f11-sq-post">
                <div style="font-size:12px;color:var(--c-text-faint)">第 ${st.i + 1}/${st.qs.length} 题 · 当前得分 ${st.score}</div>
                <b style="font-size:14px">${esc(q.q)}</b>
                <div style="display:grid;gap:6px;margin-top:8px">
                  ${q.opts.map((o, i) => `<button class="btn-ghost" data-opt="${i}" style="text-align:left;font-size:13px">${esc(o)}</button>`).join('')}
                </div>
                <div id="gq-fb" style="font-size:13px;margin-top:6px"></div>
              </div>`;
              area.querySelectorAll('[data-opt]').forEach(b => b.addEventListener('click', () => {
                const ok = parseInt(b.dataset.opt) === q.a;
                if (ok) st.score++;
                area.querySelector('#gq-fb').textContent = ok ? '✅ 答对了！' : `❌ 答错了，正确答案是「${q.opts[q.a]}」`;
                area.querySelectorAll('[data-opt]').forEach(x => x.disabled = true);
                st.i++;
                setTimeout(renderQ, 900);
              }));
            }
            renderQ();
          }
        }

        renderCont();
      },
      onClose: () => { }
    });
  }

  function init() { /* 无全局绑定，入口均来自主屏 App / 空间 */ }

  return { init, openSquare, openAnon, openFanfic, openAssistant };
})();
