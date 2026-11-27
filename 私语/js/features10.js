/* ============ 私语 · 第四十批扩展 (网易云/英语学习/绘画/学习/学习记录/喝水/睡眠/运动) ============ */
const Features10 = (() => {

  const esc = (s) => UI.escapeHtml(String(s ?? ''));

  /* ---- 数据惰性初始化 ---- */
  function ed() {
    const d = Core.State.data;
    if (!d.netease) d.netease = { logged: false, user: { name: '', avatar: '' }, liked: [], recent: [] };
    if (!d.english) d.english = { custom: [], mastered: [], quizBest: 0 };
    if (!d.study) d.study = { custom: [], mastered: [] };
    if (!d.studylog) d.studylog = {
      subjects: [{ id: 's1', name: '英语' }, { id: 's2', name: '数学' }, { id: 's3', name: '阅读' }],
      days: {}, checkins: {}
    };
    if (!d.water) d.water = { goal: 8, cup: 250, days: {}, remind: { on: false, min: 60 }, lastDrink: 0 };
    if (!d.sleep) d.sleep = { records: [], tags: ['深睡', '浅睡', '多梦', '失眠', '自然醒'] };
    if (!d.sport) d.sport = {
      modes: [
        { id: 'm1', name: '跑步', icon: '🏃', perMin: 10 },
        { id: 'm2', name: '健身', icon: '🏋️', perMin: 7 },
        { id: 'm3', name: '瑜伽', icon: '🧘', perMin: 3 },
        { id: 'm4', name: '游泳', icon: '🏊', perMin: 9 },
        { id: 'm5', name: '骑行', icon: '🚴', perMin: 6.5 },
        { id: 'm6', name: '跳绳', icon: '🪢', perMin: 11 }
      ],
      records: []
    };
    return d;
  }

  /* ---- 工具 ---- */
  const dayKey = (t) => { const x = new Date(t ?? Date.now()); return `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, '0')}-${String(x.getDate()).padStart(2, '0')}`; };
  const hashStr = (s) => { let h = 0; for (let i = 0; i < String(s).length; i++) h = (h * 31 + String(s).charCodeAt(i)) >>> 0; return h; };
  const fmtMin = (m) => m >= 60 ? `${Math.floor(m / 60)}h${m % 60 ? (m % 60) + 'm' : ''}` : `${m}m`;
  const fmtDur = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
  const IMG = (p, size) => `https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=${encodeURIComponent(p)}&image_size=${size || 'square'}`;
  function requireChat() {
    if (!Core.State.currentChatId) { Core.Toast.show('请先打开一个会话', 'error'); return false; }
    return true;
  }

  /* ---- 承载：手机内全屏 App 页优先（features8 视图栈），非手机模式兜底为弹窗 ---- */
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
      back: () => { try { if (typeof view.onClose === 'function') view.onClose(); } catch (e) { /* 忽略 */ } close(); },
      setTitle: () => { }, setActions: () => { }
    };
    overlay.querySelector('[data-close]').addEventListener('click', api.back);
    view.render(body, api);
    return api;
  }

  /* ==================== 图片池（trae text_to_image） ==================== */
  const FOOD_PROMPTS = [
    'steaming bowl of braised beef noodles, food photography, warm light, close-up',
    'crispy golden fried chicken with dipping sauce, food photography, studio light',
    'hot spicy hotpot with bubbling red broth, food photography, appetizing',
    'creamy milk tea with pearls, dessert photography, soft light',
    'colorful sushi platter on wooden board, food photography, fresh',
    'hawaiian pizza cheese pull close-up, food photography, rustic table',
    'fluffy strawberry cake slice with cream, dessert photography, pastel',
    'steamed dumplings in bamboo basket, food photography, morning light',
    'grilled salmon steak with vegetables, food photography, healthy meal',
    'bowl of tomato egg noodles, home cooking, food photography, cozy'
  ];
  const foodImg = (name) => IMG(FOOD_PROMPTS[hashStr(name) % FOOD_PROMPTS.length]);

  const PAINT_TEMPLATES = [
    { name: '小猫线稿', p: 'simple line art of a cute sitting cat, clean black outlines on white background, coloring book page style' },
    { name: '风景速写', p: 'simple line art of mountains and a lake with a small house, clean outlines on white background, coloring book style' },
    { name: '花朵图案', p: 'simple line art of a sunflower with leaves, clean black outlines on white background, coloring book page style' },
    { name: '小房子', p: 'simple line art of a cottage with a tree and fence, clean outlines on white background, coloring book style' },
    { name: '海豚跳跃', p: 'simple line art of a dolphin jumping over ocean waves, clean black outlines on white background, coloring book style' },
    { name: '星球火箭', p: 'simple line art of a rocket flying around a planet with stars, clean outlines on white background, coloring book style' }
  ].map(t => ({ ...t, url: IMG(t.p) }));

  const NE_COVER_PROMPTS = [
    'dreamy lofi music album cover, girl listening to headphones by the window at dusk, anime style, purple sunset',
    'minimal music album cover, ocean waves at golden hour, soft gradient sky',
    'retro city pop album cover, night street with neon signs and vending machine, 80s japan aesthetic',
    'acoustic folk album cover, acoustic guitar on a wooden chair by a sunny window',
    'chill r&b album cover, silhouette of a person under a streetlamp in the rain, blue tones',
    'indie pop album cover, pastel clouds and paper airplane, dreamy illustration',
    'classical piano album cover, grand piano in an empty concert hall with soft light beam',
    'electronic music album cover, abstract geometric aurora gradient waves, vivid colors'
  ];
  const neCover = (i) => IMG(NE_COVER_PROMPTS[i % NE_COVER_PROMPTS.length]);

  /* ==================== 网易云音乐 ==================== */
  const NE_SONGS = [
    ['晚风告白', '声叶', 214], ['深夜电台', 'Moyun', 247], ['南方小站', '陈拾', 198], ['六月的雨季', '青柚', 231],
    ['慢速快乐', '半乾', 186], ['城市星光', 'Mzy', 263], ['海边的信', '骆栖', 205], ['一页秋天', '栖迟', 224],
    ['无名路口', '灰鲸出走', 242], ['薄荷与晚霞', '苏禾', 199], ['晚安电台', '眠耳', 276], ['候鸟日记', '北屿', 218],
    ['雨停之前', '野橘', 233], ['巷口的猫', '拾音社', 191], ['星轨之下', '白昼行者', 255], ['碎云', '浮屿', 209],
    ['周三晴', '空気糖', 187], ['长途月光', '银杉', 261], ['纸飞机航线', '绕梁', 220], ['慢一点也没关系', '软糖罐头', 204],
    ['路灯下的舞步', '夜航船', 238], ['仲夏备忘录', '汽水诗', 196], ['环岛旅行', '风铃草', 249], ['雪落有声', '温叙', 227]
  ].map(([name, ar, dur], i) => ({ id: 'n' + i, name, ar, dur, cover: i }));
  const NE_LYRICS = ['耳机分你一只，晚风对半分', '路灯把影子拉得很长很长', '这首歌循环第三遍啦', '窗外下起了小雨，淅淅沥沥',
    '把心事调成了静音', '夏天的尾巴扫过指尖', '宇宙在耳机里小声唱歌', '今天也要好好吃饭呀', '月亮加班中，星星提前下班', '把温柔调成最大音量'];
  const NE_NAMES = ['云村小住', '睡前听歌的人', '南巷清风', '晚风电台', '半糖去冰', '深海电台'];
  const NE_AVATARS = UI.AVATARS;

  function openNetease() {
    const d = ed();
    const st = { tab: 'daily', song: null, playing: false, pos: 0, timer: null, lyrics: [], playBody: null, playApi: null };
    const songOf = (id) => NE_SONGS.find(s => s.id === id);
    function stopPlay() { if (st.timer) { clearInterval(st.timer); st.timer = null; } st.playing = false; }

    /* ---- 登录页（模拟扫码） ---- */
    function renderLogin(el, api) {
      el.innerHTML = `
        <div style="text-align:center;padding:14px 0">
          <p style="margin-bottom:10px;color:var(--c-text-soft)">使用 云村 APP 扫一扫登录</p>
          <canvas id="ne-qr" width="190" height="190" style="border:6px solid #e60026;border-radius:14px;cursor:pointer;max-width:100%" title="点击模拟扫码"></canvas>
          <p style="margin-top:10px;font-size:12px;color:var(--c-text-faint)">▲ 点击二维码模拟扫码登录</p>
        </div>`;
      const cv = el.querySelector('#ne-qr');
      const ctx = cv.getContext('2d');
      ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, 190, 190);
      ctx.fillStyle = '#222';
      let seed = hashStr(dayKey()) % 97;
      const rnd = () => { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; };
      for (let y = 0; y < 19; y++) for (let x = 0; x < 19; x++) if (rnd() > 0.52) ctx.fillRect(x * 10, y * 10, 9, 9);
      ctx.fillStyle = '#e60026'; ctx.fillRect(0, 0, 30, 30); ctx.fillRect(160, 0, 30, 30); ctx.fillRect(0, 160, 30, 30);
      ctx.fillStyle = '#fff'; ctx.fillRect(8, 8, 14, 14); ctx.fillRect(168, 8, 14, 14); ctx.fillRect(8, 168, 14, 14);
      ctx.fillStyle = '#e60026'; ctx.fillRect(12, 12, 6, 6); ctx.fillRect(172, 12, 6, 6); ctx.fillRect(12, 172, 6, 6);
      cv.addEventListener('click', () => {
        d.netease.logged = true;
        d.netease.user = { name: NE_NAMES[Math.floor(Math.random() * NE_NAMES.length)], avatar: NE_AVATARS[Math.floor(Math.random() * NE_AVATARS.length)] };
        Core.State.save();
        Core.Toast.show(`欢迎回来，${d.netease.user.name} 🎵`, 'success');
        api.rerender();
      });
    }

    /* ---- 首页（一级页） ---- */
    function renderNeteaseHome(el, api) {
      const u = d.netease.user;
      const daily = NE_SONGS.filter((_, i) => (hashStr(dayKey()) + i * 7) % 3 === 0).slice(0, 6);
      while (daily.length < 6) daily.push(NE_SONGS[(hashStr(dayKey()) + daily.length * 11) % NE_SONGS.length]);
      const liked = d.netease.liked.map(songOf).filter(Boolean);
      const recent = (d.netease.recent || []).map(songOf).filter(Boolean);
      const lists = {
        daily: { name: '每日推荐', songs: daily },
        liked: { name: `我喜欢 (${liked.length})`, songs: liked },
        recent: { name: '最近播放', songs: recent }
      };
      const cur = lists[st.tab] || lists.daily;
      el.innerHTML = `
        <div class="ne-head">
          <img class="ne-ava" src="${u.avatar}" alt="">
          <div style="flex:1"><b>${esc(u.name)}</b><div style="font-size:12px;color:var(--c-text-faint)">Lv.8 · 云村村民</div></div>
          <button class="btn-ghost" id="ne-logout" style="font-size:12px;padding:4px 10px">退出登录</button>
        </div>
        <div class="f2-chip-row" id="ne-tabs">
          ${Object.entries(lists).map(([k, v]) => `<button class="f2-chip selectable ${st.tab === k ? 'selected' : ''}" data-netab="${k}">${v.name}</button>`).join('')}
        </div>
        <div class="ne-list">${cur.songs.length ? cur.songs.map(s => `
          <div class="ne-song" data-neplay="${s.id}">
            <img class="ne-cover" src="${neCover(s.cover)}" alt="">
            <div class="ne-songinfo"><b>${esc(s.name)}</b><span>${esc(s.ar)} · ${fmtDur(s.dur)}</span></div>
            ${d.netease.liked.includes(s.id) ? '<i class="fas fa-heart ne-heart"></i>' : ''}
            <i class="fas fa-circle-play"></i>
          </div>`).join('') : '<div class="f8-empty">这里还空空的～</div>'}</div>`;
      el.querySelector('#ne-logout').addEventListener('click', () => {
        stopPlay();
        d.netease.logged = false; d.netease.user = { name: '', avatar: '' }; Core.State.save();
        api.rerender();
      });
      el.querySelectorAll('[data-netab]').forEach(b => b.addEventListener('click', () => { st.tab = b.dataset.netab; api.rerender(); }));
      el.querySelectorAll('[data-neplay]').forEach(r => r.addEventListener('click', () => {
        const s = songOf(r.dataset.neplay);
        if (!s) return;
        openPlay(s);
      }));
    }

    /* ---- 播放页（二级页：返回回歌单首页） ---- */
    function openPlay(s) {
      st.song = s;
      st.pos = 0; st.playing = true;
      d.netease.recent = [s.id, ...(d.netease.recent || []).filter(x => x !== s.id)].slice(0, 12);
      Core.State.save();
      st.lyrics = [NE_LYRICS[hashStr(s.name) % NE_LYRICS.length], NE_LYRICS[(hashStr(s.name) + 3) % NE_LYRICS.length], NE_LYRICS[(hashStr(s.name) + 6) % NE_LYRICS.length]];
      mount({
        title: '正在播放', icon: 'fa-circle-play',
        render: (body, api) => {
          st.playBody = body; st.playApi = api;
          const cur = st.song || s;
          body.innerHTML = `
            <button class="btn-ghost" id="ne-back" style="margin-bottom:8px"><i class="fas fa-chevron-left"></i> 返回歌单</button>
            <div class="ne-playstage">
              <img class="ne-bigcover ${st.playing ? 'spin' : ''}" src="${neCover(cur.cover)}" alt="">
              <b style="font-size:18px">${esc(cur.name)}</b>
              <span style="color:var(--c-text-faint)">${esc(cur.ar)}</span>
              <div class="ne-lyric" id="ne-lyric">♪ ${esc(st.lyrics[0] || NE_LYRICS[0])}</div>
              <div class="ne-prog"><div class="ne-progfill" id="ne-bar" style="width:${(st.pos / cur.dur) * 100}%"></div></div>
              <div class="ne-time"><span id="ne-pos">${fmtDur(st.pos)}</span><span id="ne-dur">${fmtDur(cur.dur)}</span></div>
              <div class="ne-btns">
                <button class="ne-ctl" id="ne-prev"><i class="fas fa-backward-step"></i></button>
                <button class="ne-ctl big" id="ne-toggle"><i class="fas fa-${st.playing ? 'pause' : 'play'}"></i></button>
                <button class="ne-ctl" id="ne-next"><i class="fas fa-forward-step"></i></button>
                <button class="ne-ctl ${d.netease.liked.includes(cur.id) ? 'on' : ''}" id="ne-like" title="喜欢"><i class="fas fa-heart"></i></button>
                <button class="ne-ctl" id="ne-share" title="分享到聊天"><i class="fas fa-share"></i></button>
              </div>
            </div>`;
          body.querySelector('#ne-back').addEventListener('click', () => api.back());
          body.querySelector('#ne-toggle').addEventListener('click', () => { st.playing = !st.playing; api.rerender(); });
          body.querySelector('#ne-prev').addEventListener('click', () => nextSong(-1));
          body.querySelector('#ne-next').addEventListener('click', () => nextSong(1));
          body.querySelector('#ne-like').addEventListener('click', () => {
            const i = d.netease.liked.indexOf(cur.id);
            if (i >= 0) d.netease.liked.splice(i, 1); else d.netease.liked.push(cur.id);
            Core.State.save();
            Core.Toast.show(i >= 0 ? '已取消喜欢' : '已加入我喜欢 ❤', 'success');
            api.rerender();
          });
          body.querySelector('#ne-share').addEventListener('click', () => {
            if (!requireChat()) return;
            Messaging.sendMessage({
              type: 'card', cardIcon: 'fa-headphones', cardTitle: '🎵 正在听',
              lines: [`${cur.name} - ${cur.ar}`, `时长 ${fmtDur(cur.dur)}`, '来自 网易云音乐 · 一起听吗'],
              detail: { kind: 'song', title: cur.name, body: `${cur.ar} · ${fmtDur(cur.dur)}`, t: Core.now() }
            });
            Core.Toast.show('已分享到当前会话 🎶', 'success');
          });
        },
        onClose: () => { stopPlay(); st.playBody = null; st.playApi = null; }
      });
      startTimer();
    }
    function startTimer() {
      if (st.timer) return;
      st.timer = setInterval(() => {
        if (!st.song) return stopPlay();
        if (!st.playing) return;
        st.pos++;
        if (st.pos >= st.song.dur) return nextSong(1);
        const box = st.playBody;
        if (!box || !box.isConnected) return stopPlay();
        const bar = box.querySelector('#ne-bar'), t1 = box.querySelector('#ne-pos'), t2 = box.querySelector('#ne-dur'), ly = box.querySelector('#ne-lyric');
        if (!bar) return stopPlay();
        const pct = Math.min(100, (st.pos / st.song.dur) * 100);
        bar.style.width = pct + '%';
        if (t1) t1.textContent = fmtDur(st.pos);
        if (t2) t2.textContent = fmtDur(st.song.dur);
        if (ly) ly.textContent = st.lyrics[Math.min(st.lyrics.length - 1, Math.floor(pct / 34))];
      }, 1000);
    }
    function nextSong(dir) {
      const i = NE_SONGS.findIndex(x => x.id === (st.song && st.song.id));
      st.song = NE_SONGS[(i + dir + NE_SONGS.length) % NE_SONGS.length];
      st.pos = 0; st.playing = true;
      d.netease.recent = [st.song.id, ...(d.netease.recent || []).filter(x => x !== st.song.id)].slice(0, 12);
      Core.State.save();
      st.lyrics = [NE_LYRICS[hashStr(st.song.name) % NE_LYRICS.length], NE_LYRICS[(hashStr(st.song.name) + 3) % NE_LYRICS.length], NE_LYRICS[(hashStr(st.song.name) + 6) % NE_LYRICS.length]];
      if (st.timer) { clearInterval(st.timer); st.timer = null; }
      if (st.playApi) st.playApi.rerender();
      startTimer();
    }

    /* 一级页：登录页 或 首页 */
    mount({
      title: '网易云音乐', icon: 'fa-headphones',
      render: (body, api) => { if (!d.netease.logged) renderLogin(body, api); else renderNeteaseHome(body, api); },
      onClose: stopPlay
    });
  }

  /* ==================== 外卖商品详情（图/月销/评分/制作过程/虚拟评价） ==================== */
  const COOK_STEPS = ['备料：新鲜食材洗净切好，码放整齐', '热锅下油，爆香葱蒜', '主料下锅，大火快炒锁住汁水', '加入秘制调味汁，翻炒均匀', '小火收汁，装盘点缀葱花'];
  const REVIEW_NAMES = ['吃货小分队', '奶茶不加冰', '深夜干饭人', '碳水教父', '干饭第一名', '爱吃的荔枝', '隔壁老王', '甜品雷达'];
  const REVIEW_TEXTS = ['味道很正，包装也干净，会回购！', '分量十足，两个人吃刚刚好', '送得很快，到手还是热的', '口味稍微偏辣，不能吃辣的注意啦',
    '照片和实物一样，好评！', '汤底很浓郁，喝到一滴不剩', '第二次点了，稳定发挥', '米饭有点软，菜是真不错'];
  function openTakeoutDetail(item, onAdd) {
    const h = hashStr(item.name);
    const sales = 100 + h % 9900;
    const stars = (4 + (h % 10) / 10).toFixed(1);
    const reviews = Array.from({ length: 3 + h % 3 }, (_, i) => ({
      name: REVIEW_NAMES[(h + i * 13) % REVIEW_NAMES.length],
      stars: 3 + (h + i) % 3,
      text: REVIEW_TEXTS[(h + i * 7) % REVIEW_TEXTS.length]
    }));
    mount({
      title: `🍽️ ${item.name}`, icon: 'fa-utensils',
      render: (body, api) => {
        body.innerHTML = `
        <img src="${foodImg(item.name)}" style="width:100%;border-radius:12px;max-height:200px;object-fit:cover" alt="">
        <div style="display:flex;align-items:center;gap:12px;margin:10px 0;flex-wrap:wrap">
          <b style="font-size:20px;color:var(--c-red)">¥${item.price}</b>
          <span style="color:#ff9800"><i class="fas fa-star"></i> ${stars}</span>
          <span style="color:var(--c-text-faint)">月售 ${sales} 份</span>
          <span style="font-size:22px">${item.icon || '🍽️'}</span>
        </div>
        <div class="f10-sect">👨‍🍳 制作过程</div>
        <ol class="f10-steps">${COOK_STEPS.map(s => `<li>${s}</li>`).join('')}</ol>
        <div class="f10-sect">💬 虚拟评价 (${reviews.length})</div>
        ${reviews.map(r => `
          <div class="f10-review">
            <img class="f10-rava" src="${UI.AVATARS[hashStr(r.name) % UI.AVATARS.length]}" alt="">
            <div style="flex:1"><b style="font-size:13px">${esc(r.name)}</b>
              <span style="color:#ff9800;font-size:12px"> ${'★'.repeat(r.stars)}${'☆'.repeat(5 - r.stars)}</span>
              <div style="font-size:13px;color:var(--c-text-soft)">${esc(r.text)}</div></div>
          </div>`).join('')}
        <button class="btn-primary" id="f10-tkadd" style="width:100%;margin-top:12px"><i class="fas fa-cart-plus"></i> 加入购物车</button>`;
        body.querySelector('#f10-tkadd').addEventListener('click', () => {
          if (onAdd) onAdd();
          Core.Toast.show(`已加购「${item.name}」🛒`, 'success');
          api.back();
        });
      },
      onClose: () => { }
    });
  }

  /* ==================== 旅行 · 路线评价 ==================== */
  const TRIP_REVIEW_POOL = ['这条路线安排得很顺，不用走回头路', '风景比照片还好看，值得！', '建议早点出发，人少凉快', '路上餐厅不多，记得带点干粮',
    '交通比想象中方便，跟着导航走就行', '日落时间一定要算好，太出片了', '带件外套，山上风大', '整体节奏刚刚好，不累'];
  function travelPeerReview(trip) {
    trip.reviews = trip.reviews || [];
    trip.reviews.push({
      id: Core.uid(), by: 'peer', stars: 3 + Math.floor(Math.random() * 3),
      text: TRIP_REVIEW_POOL[Math.floor(Math.random() * TRIP_REVIEW_POOL.length)], t: Core.now()
    });
    Core.State.save();
    Core.Toast.show(`${trip.dest} 有了新的路线评价 💬`, 'info');
  }
  function openTripReviews(trip) {
    const d = ed();
    trip.reviews = trip.reviews || [];
    const st = { stars: 5 };
    mount({
      title: `🛣️ 路线评价 · ${trip.dest}`, icon: 'fa-route',
      render: (overlay) => {
        overlay.innerHTML = `
        <div id="f10-revlist"></div>
        <div class="f10-sect">写一条评价</div>
        <div class="f2-chip-row" id="f10-revstars">
          ${[1, 2, 3, 4, 5].map(n => `<button class="f2-chip selectable ${n === 5 ? 'selected' : ''}" data-rstar="${n}">${'★'.repeat(n)}</button>`).join('')}
        </div>
        <textarea id="f10-revtext" class="f2-input" rows="2" placeholder="这条路走得怎么样？"></textarea>
        <button class="btn-primary" id="f10-revadd" style="width:100%;margin-top:8px">发布评价</button>`;
        overlay.querySelectorAll('[data-rstar]').forEach(b => b.addEventListener('click', () => {
          st.stars = Number(b.dataset.rstar);
          overlay.querySelectorAll('[data-rstar]').forEach(x => x.classList.toggle('selected', x === b));
        }));
        function renderList() {
          const el = overlay.querySelector('#f10-revlist');
          el.innerHTML = trip.reviews.length ? trip.reviews.map(r => `
        <div class="f10-review">
          <img class="f10-rava" src="${r.by === 'peer' ? UI.AVATARS[0] : (Core.State.data.profile?.avatar || UI.AVATARS[1])}" alt="">
          <div style="flex:1"><b style="font-size:13px">${r.by === 'peer' ? 'TA' : '我'}</b>
            <span style="color:#ff9800;font-size:12px"> ${'★'.repeat(r.stars)}${'☆'.repeat(5 - r.stars)}</span>
            <div style="font-size:13px;color:var(--c-text-soft)">${esc(r.text)}</div></div>
          ${r.by === 'me' ? `<button class="f8-tk-del" data-revdel="${r.id}"><i class="fas fa-times"></i></button>` : ''}
        </div>`).join('') : '<div class="f8-empty">还没有路线评价</div>';
          el.querySelectorAll('[data-revdel]').forEach(b => b.addEventListener('click', () => {
            trip.reviews = trip.reviews.filter(x => x.id !== b.dataset.revdel);
            Core.State.save(); renderList();
          }));
        }
        overlay.querySelector('#f10-revadd').addEventListener('click', () => {
          const text = overlay.querySelector('#f10-revtext').value.trim();
          if (!text) { Core.Toast.show('写点什么吧', 'error'); return; }
          trip.reviews.push({ id: Core.uid(), by: 'me', stars: st.stars, text, t: Core.now() });
          Core.State.save();
          overlay.querySelector('#f10-revtext').value = '';
          Core.Toast.show('评价已发布 ⭐', 'success');
          renderList();
        });
        renderList();
      },
      onClose: () => { }
    });
  }

  /* ==================== 英语学习 ==================== */
  const EN_BANK = [
    ...['abandon 放弃; v', 'delicate 精致的', 'genuine 真诚的', 'cherish 珍惜', 'cozy 温馨的', 'vivid 生动的', 'serene 宁静的', 'brave 勇敢的',
      'wander 漫步', 'glimpse 一瞥', 'blossom 绽放', 'twinkle 闪烁', 'whisper 低语', 'destiny 命运', 'sincere 诚挚的', 'graceful 优雅的',
      'How have you been? 最近怎么样？', 'Long time no see 好久不见', 'Take your time 慢慢来', 'It is up to you 由你决定',
      'I appreciate it 十分感谢', 'That makes sense 有道理', 'Keep in touch 保持联系', 'You deserve it 你应得的'
    ].map(s => { const [w, m] = s.split(' '); return { id: 'e' + hashStr(s), lang: 'en', word: s.trim(), mean: m || '' }; }),
    ...['こんにちは / 你好（日语）', 'ありがとう / 谢谢（日语）', 'おやすみ / 晚安（日语）', 'がんばって / 加油（日语）',
      '안녕하세요 / 你好（韩语）', '감사합니다 / 谢谢（韩语）', '잘 자요 / 晚安（韩语）', '화이팅 / 加油（韩语）',
      'Bonjour / 你好（法语）', 'Merci / 谢谢（法语）', 'Bonne nuit / 晚安（法语）', 'Bon courage / 加油（法语）'
    ].map(s => { const [w, m] = s.split(' / '); return { id: 'e' + hashStr(s), lang: s.includes('（日') ? 'ja' : s.includes('（韩') ? 'ko' : 'fr', word: w, mean: m }; })
  ];
  const EN_LANGS = { en: '英语', ja: '日语', ko: '韩语', fr: '法语' };
  function speak(text, lang) {
    try {
      if (!('speechSynthesis' in window)) return;
      const u = new SpeechSynthesisUtterance(String(text).replace(/[\u4e00-\u9fa5（）]/g, ''));
      u.lang = { en: 'en-US', ja: 'ja-JP', ko: 'ko-KR', fr: 'fr-FR' }[lang] || 'en-US';
      u.rate = 0.9;
      speechSynthesis.cancel();
      speechSynthesis.speak(u);
    } catch (e) { /* 静默降级 */ }
  }
  function openEnglish() {
    const d = ed();
    const bank = () => [...EN_BANK, ...d.english.custom];
    const st = { tab: 'today', lang: 'all', quiz: null, view: 0, flipped: false };
    mount({
      title: '🔤 英语学习', icon: 'fa-book-open',
      render: (overlay, api) => {
        overlay.innerHTML = `
        <div class="f8-tabs">
          <button class="f8-tab selected" data-etab="today">📌 每日一词</button>
          <button class="f8-tab" data-etab="bank">📚 词库</button>
          <button class="f8-tab" data-etab="quiz">🎯 测验</button>
          <button class="f8-tab" data-etab="add">➕ 添加</button>
        </div>
        <div id="e-stage"></div>`;
        overlay.querySelectorAll('[data-etab]').forEach(b => b.addEventListener('click', () => {
          st.tab = b.dataset.etab; st.quiz = null; st.flipped = false;
          overlay.querySelectorAll('[data-etab]').forEach(x => x.classList.toggle('selected', x === b));
          render();
        }));

    function dailyWord() {
      const all = bank();
      return all[hashStr(dayKey()) % all.length];
    }
    function render() {
      const el = overlay.querySelector('#e-stage');
      if (st.tab === 'today') {
        const w = dailyWord();
        el.innerHTML = `
          <div class="f10-bigcard">
            <div class="f10-lang">${EN_LANGS[w.lang] || w.lang}</div>
            <b class="f10-word">${esc(w.word)}</b>
            <div class="f10-mean">${esc(w.mean || '（自定义词条）')}</div>
            <button class="btn-ghost" id="e-speak"><i class="fas fa-volume-high"></i> 发音</button>
          </div>
          <p style="text-align:center;color:var(--c-text-faint);font-size:12px">每天一个新词，坚持就是胜利 🌱</p>`;
        el.querySelector('#e-speak').addEventListener('click', () => speak(w.word, w.lang));
      } else if (st.tab === 'bank') {
        const all = bank().filter(w => st.lang === 'all' || w.lang === st.lang);
        el.innerHTML = `
          <div class="f2-chip-row">${['all', ...Object.keys(EN_LANGS)].map(l => `<button class="f2-chip selectable ${st.lang === l ? 'selected' : ''}" data-elang="${l}">${l === 'all' ? '全部' : EN_LANGS[l]}</button>`).join('')}</div>
          <div class="f10-list">${all.map(w => `
            <div class="f10-item"><div style="flex:1"><b>${esc(w.word)}</b><div style="font-size:12px;color:var(--c-text-faint)">${esc(w.mean || '')} · ${EN_LANGS[w.lang]}</div></div>
            <button class="btn-ghost" data-espeak="${w.id}" title="发音"><i class="fas fa-volume-high"></i></button></div>`).join('') || '<div class="f8-empty">暂无词条</div>'}</div>`;
        el.querySelectorAll('[data-elang]').forEach(b => b.addEventListener('click', () => { st.lang = b.dataset.elang; render(); }));
        el.querySelectorAll('[data-espeak]').forEach(b => b.addEventListener('click', () => {
          const w = bank().find(x => x.id === b.dataset.espeak);
          if (w) speak(w.word, w.lang);
        }));
      } else if (st.tab === 'quiz') {
        if (!st.quiz) {
          el.innerHTML = `
            <div style="text-align:center;padding:16px">
              <p>10 道释义配对选择题，看看你能对几题？</p>
              <p style="color:var(--c-text-faint);font-size:13px">历史最高：${d.english.quizBest} / 10</p>
              <button class="btn-primary" id="e-start" style="margin-top:10px">开始测验</button>
            </div>`;
          el.querySelector('#e-start').addEventListener('click', () => { st.quiz = { qs: makeQuiz(), i: 0, score: 0 }; render(); });
        } else {
          const q = st.quiz.qs[st.quiz.i];
          if (!q) {
            const best = Math.max(d.english.quizBest, st.quiz.score);
            const isNew = st.quiz.score > d.english.quizBest;
            d.english.quizBest = best; Core.State.save();
            el.innerHTML = `
              <div style="text-align:center;padding:20px">
                <div style="font-size:40px">${st.quiz.score >= 8 ? '🏆' : st.quiz.score >= 5 ? '💪' : '📖'}</div>
                <h3>得分：${st.quiz.score} / 10</h3>
                ${isNew ? '<p style="color:var(--c-accent)">新纪录！</p>' : ''}
                <button class="btn-primary" id="e-again" style="margin-top:10px">再来一轮</button>
              </div>`;
            el.querySelector('#e-again').addEventListener('click', () => { st.quiz = null; render(); });
          } else {
            el.innerHTML = `
              <div class="f10-quizmeta">第 ${st.quiz.i + 1} / 10 题 · 得分 ${st.quiz.score}</div>
              <div class="f10-bigcard"><b class="f10-word">${esc(q.word.word)}</b></div>
              <div class="f10-opts">${q.opts.map((o, i) => `<button class="f10-opt" data-eopt="${i}">${esc(o)}</button>`).join('')}</div>
              <div id="e-feedback" style="text-align:center;min-height:24px"></div>`;
            el.querySelectorAll('[data-eopt]').forEach(b => b.addEventListener('click', () => {
              const pick = q.opts[Number(b.dataset.eopt)];
              const ok = pick === q.word.mean;
              if (ok) st.quiz.score++;
              el.querySelectorAll('[data-eopt]').forEach(x => { x.disabled = true; if (q.opts[Number(x.dataset.eopt)] === q.word.mean) x.classList.add('right'); });
              if (!ok) b.classList.add('wrong');
              el.querySelector('#e-feedback').innerHTML = ok ? '<span style="color:var(--c-green)">✔ 答对啦！</span>' : `<span style="color:var(--c-red)">✘ 正确：${esc(q.word.mean)}</span>`;
              setTimeout(() => { st.quiz.i++; st.flipped = false; render(); }, 900);
            }));
          }
        }
      } else {
        el.innerHTML = `
          <label class="f2-label">语言</label>
          <select id="e-clang" class="f2-input">${Object.entries(EN_LANGS).map(([k, v]) => `<option value="${k}">${v}</option>`).join('')}</select>
          <label class="f2-label">单词 / 短语</label>
          <input type="text" id="e-cword" class="f2-input" placeholder="如：serendipity">
          <label class="f2-label">释义</label>
          <input type="text" id="e-cmean" class="f2-input" placeholder="如：不期而遇的美好">
          <button class="btn-primary" id="e-csave" style="width:100%;margin-top:10px">保存</button>`;
        const eImp = document.createElement('button');
        eImp.className = 'btn-ghost';
        eImp.style.cssText = 'width:100%;margin-top:8px';
        eImp.innerHTML = '<i class="fas fa-file-import"></i> 导入词库（JSON / CSV / TXT）';
        eImp.addEventListener('click', () => Features14.importEnglish());
        el.appendChild(eImp);
        el.querySelector('#e-csave').addEventListener('click', () => {
          const word = el.querySelector('#e-cword').value.trim();
          if (!word) { Core.Toast.show('请输入单词', 'error'); return; }
          d.english.custom.push({ id: Core.uid(), lang: el.querySelector('#e-clang').value, word, mean: el.querySelector('#e-cmean').value.trim() });
          Core.State.save();
          Core.Toast.show('词条已保存 📖', 'success');
          el.querySelector('#e-cword').value = ''; el.querySelector('#e-cmean').value = '';
        });
      }
    }
    function makeQuiz() {
      const pool = bank().filter(w => w.mean);
      const qs = [];
      const used = new Set();
      while (qs.length < 10 && used.size < pool.length) {
        const w = pool[Math.floor(Math.random() * pool.length)];
        if (used.has(w.id)) continue;
        used.add(w.id);
        const opts = [w.mean];
        while (opts.length < 4) {
          const o = pool[Math.floor(Math.random() * pool.length)].mean;
          if (!opts.includes(o)) opts.push(o);
        }
        opts.sort(() => Math.random() - 0.5);
        qs.push({ word: w, opts });
      }
      return qs;
    }
    render();
      },
      onClose: () => { }
    });
  }

  /* ==================== 绘画（自由画板 + 临摹） ==================== */
  function openPaint() {
    const d = ed();
    const COLORS = ['#222222', '#e74c3c', '#e67e22', '#f1c40f', '#2ecc71', '#3498db', '#9b59b6', '#ffffff'];
    const st = { color: COLORS[0], width: 3, eraser: false, tpl: null, tab: 'draw' };
    mount({
      title: '🎨 绘画', icon: 'fa-palette',
      render: (overlay, api) => {
        overlay.innerHTML = `
        <div class="f8-tabs">
          <button class="f8-tab selected" data-ptab="draw">🖌️ 画板</button>
          <button class="f8-tab" data-ptab="copy">📋 临摹例图</button>
        </div>
        <div id="pt-tplbox" class="hidden"></div>
        <div id="pt-refbox" class="hidden" style="text-align:center;margin-bottom:6px"></div>
        <canvas id="pt-canvas" width="560" height="380" class="f10-canvas"></canvas>
        <div class="f10-tools">
          <div class="f2-chip-row" id="pt-colors">${COLORS.map((c, i) => `<button class="f10-dot ${i === 0 ? 'selected' : ''}" data-pcolor="${c}" style="background:${c}"></button>`).join('')}</div>
          <div class="f2-chip-row">
            ${[2, 4, 8].map((w, i) => `<button class="f2-chip selectable ${i === 1 ? 'selected' : ''}" data-pw="${w}">${w}px</button>`).join('')}
            <button class="f2-chip selectable" id="pt-eraser"><i class="fas fa-eraser"></i> 橡皮</button>
            <button class="f2-chip" id="pt-clear"><i class="fas fa-trash"></i> 清空</button>
          </div>
          <div class="f2-chip-row">
            <button class="f2-chip" id="pt-save"><i class="fas fa-download"></i> 存入相册</button>
            <button class="f2-chip" id="pt-send"><i class="fas fa-paper-plane"></i> 发送到聊天</button>
          </div>
        </div>`;
    const cv = overlay.querySelector('#pt-canvas');
    const ctx = cv.getContext('2d');
    ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, cv.width, cv.height);
    let drawing = false, last = null;
    const pos = (e) => { const r = cv.getBoundingClientRect(); return { x: (e.clientX - r.left) * (cv.width / r.width), y: (e.clientY - r.top) * (cv.height / r.height) }; };
    cv.addEventListener('pointerdown', (e) => { drawing = true; last = pos(e); cv.setPointerCapture(e.pointerId); });
    cv.addEventListener('pointermove', (e) => {
      if (!drawing) return;
      const p = pos(e);
      ctx.strokeStyle = st.eraser ? '#ffffff' : st.color;
      ctx.lineWidth = st.eraser ? st.width * 4 : st.width;
      ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      ctx.beginPath(); ctx.moveTo(last.x, last.y); ctx.lineTo(p.x, p.y); ctx.stroke();
      last = p;
    });
    cv.addEventListener('pointerup', () => { drawing = false; last = null; });
    overlay.querySelectorAll('[data-pcolor]').forEach(b => b.addEventListener('click', () => {
      st.color = b.dataset.pcolor; st.eraser = false;
      overlay.querySelector('#pt-eraser').classList.remove('selected');
      overlay.querySelectorAll('[data-pcolor]').forEach(x => x.classList.toggle('selected', x === b));
    }));
    overlay.querySelectorAll('[data-pw]').forEach(b => b.addEventListener('click', () => {
      st.width = Number(b.dataset.pw);
      overlay.querySelectorAll('[data-pw]').forEach(x => x.classList.toggle('selected', x === b));
    }));
    overlay.querySelector('#pt-eraser').addEventListener('click', () => { st.eraser = !st.eraser; overlay.querySelector('#pt-eraser').classList.toggle('selected', st.eraser); });
    overlay.querySelector('#pt-clear').addEventListener('click', () => { ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, cv.width, cv.height); Core.Toast.show('画布已清空', 'info'); });
    const dataURL = () => cv.toDataURL('image/png');
    overlay.querySelector('#pt-save').addEventListener('click', () => {
      d.drawings = d.drawings || [];
      d.drawings.unshift({ id: Core.uid(), data: dataURL(), time: Core.now() });
      if (d.drawings.length > 20) d.drawings = d.drawings.slice(0, 20);
      Core.State.save();
      Core.Toast.show('已存入相册 🖼️', 'success');
    });
    overlay.querySelector('#pt-send').addEventListener('click', () => {
      if (!requireChat()) return;
      Messaging.sendMessage({ type: 'image', url: dataURL() });
      Core.Toast.show('画作已发送 🎨', 'success');
    });
    overlay.querySelectorAll('[data-ptab]').forEach(b => b.addEventListener('click', () => {
      st.tab = b.dataset.ptab;
      overlay.querySelectorAll('[data-ptab]').forEach(x => x.classList.toggle('selected', x === b));
      renderTpl();
    }));
    function renderTpl() {
      const box = overlay.querySelector('#pt-tplbox');
      const ref = overlay.querySelector('#pt-refbox');
      if (st.tab !== 'copy') { box.classList.add('hidden'); ref.classList.add('hidden'); return; }
      box.classList.remove('hidden');
      box.innerHTML = `
        <div class="f10-sect">选一张例图来临摹吧</div>
        <div class="f10-tplgrid">${PAINT_TEMPLATES.map((t, i) => `
          <div class="f10-tpl ${st.tpl === i ? 'selected' : ''}" data-ptpl="${i}">
            <img src="${t.url}" alt="${esc(t.name)}"><span>${esc(t.name)}</span>
          </div>`).join('')}</div>`;
      box.querySelectorAll('[data-ptpl]').forEach(el => el.addEventListener('click', () => {
        st.tpl = Number(el.dataset.ptpl);
        ref.classList.remove('hidden');
        ref.innerHTML = `<img src="${PAINT_TEMPLATES[st.tpl].url}" style="max-width:170px;border-radius:10px;border:2px solid var(--c-accent)" alt=""><div style="font-size:12px;color:var(--c-text-faint)">范例：${esc(PAINT_TEMPLATES[st.tpl].name)} · 左图画布开画</div>`;
        renderTpl();
      }));
    }
    renderTpl();
      },
      onClose: () => { }
    });
  }

  /* ==================== 学习（万能学习卡） ==================== */
  const STUDY_BANK = [
    { cat: '科学', cards: [['光速约为多少', '每秒约30万公里'], ['水的化学式', 'H₂O'], ['地球绕太阳一圈要多久', '约365.25天'], ['人体最大的器官', '皮肤'],
      ['声音在真空中能传播吗', '不能，真空无法传声'], [' DNA 的中文名称', '脱氧核糖核酸'], ['月球到地球平均距离', '约38万公里'], ['植物光合作用吸收什么气体', '二氧化碳']] },
    { cat: '历史', cards: [['秦始皇统一六国在哪一年', '公元前221年'], ['四大发明是哪四个', '造纸术/印刷术/火药/指南针'], ['丝绸之路的起点', '长安（今西安）'], ['郑和下西洋的朝代', '明朝'],
      ['第一次世界大战爆发年份', '1914年'], ['唐代的都城', '长安'], ['《史记》的作者', '司马迁'], ['活字印刷术的发明者', '毕昇']] },
    { cat: '地理', cards: [['世界最高峰', '珠穆朗玛峰'], ['世界上最长的河流', '尼罗河（约6650km）'], ['中国面积最大的省级行政区', '新疆'], ['地球上最大的海洋', '太平洋'],
      ['五岳之首是哪座山', '泰山'], ['长江注入哪片海', '东海'], ['撒哈拉沙漠位于哪个洲', '非洲'], ['日本的首都', '东京']] },
    { cat: '文学', cards: [['"床前明月光"的作者', '李白'], ['《红楼梦》的作者', '曹雪芹'], ['"但愿人长久"出自哪首词', '《水调歌头》苏轼'], ['鲁迅的原名', '周树人'],
      ['《西游记》中孙悟空的师父', '菩提祖师（学艺）/唐僧（取经）'], ['"落霞与孤鹜齐飞"出自', '《滕王阁序》王勃'], ['安徒生是哪国作家', '丹麦'], ['《骆驼祥子》的作者', '老舍']] },
    { cat: '编程', cards: [['HTML 的作用', '定义网页结构'], ['CSS 中改变文字颜色', 'color 属性'], ['JS 中声明常量的关键字', 'const'], ['1 + "1" 在 JS 中的结果', '"11"（字符串拼接）'],
      ['HTTP 404 表示', '资源未找到'], ['Git 的作用', '版本控制'], ['数组去重常用数据结构', 'Set'], ['console.log 的作用', '向控制台输出调试信息']] }
  ];
  function openStudy() {
    const d = ed();
    const st = { tab: 'browse', cat: 'all', i: 0, flipped: false, test: null };
    const allCards = () => {
      const builtin = STUDY_BANK.flatMap(g => g.cards.map(([f, b]) => ({ id: 'b:' + hashStr(g.cat + f), cat: g.cat, f, b })));
      return [...builtin, ...d.study.custom];
    };
    mount({
      title: '📖 学习', icon: 'fa-clone',
      render: (overlay, api) => {
        overlay.innerHTML = `
        <div class="f8-tabs">
          <button class="f8-tab selected" data-stab="browse">👀 浏览</button>
          <button class="f8-tab" data-stab="test">🧠 自测</button>
          <button class="f8-tab" data-stab="prog">📊 进度</button>
          <button class="f8-tab" data-stab="add">➕ 添加</button>
        </div>
        <div id="s-stage"></div>`;
    overlay.querySelectorAll('[data-stab]').forEach(b => b.addEventListener('click', () => {
      st.tab = b.dataset.stab; st.flipped = false; st.i = 0;
      overlay.querySelectorAll('[data-stab]').forEach(x => x.classList.toggle('selected', x === b));
      render();
    }));
    const isMastered = (c) => d.study.mastered.includes(c.id);
    function render() {
      const el = overlay.querySelector('#s-stage');
      const cards = st.cat === 'all' ? allCards() : allCards().filter(c => c.cat === st.cat);
      if (st.tab === 'browse') {
        const c = cards[Math.min(st.i, cards.length - 1)];
        if (!c) { el.innerHTML = '<div class="f8-empty">该分类暂无卡片</div>'; return; }
        el.innerHTML = `
          <div class="f2-chip-row">${['all', ...STUDY_BANK.map(g => g.cat), ...[...new Set(d.study.custom.map(x => x.cat))]].map(k => `<button class="f2-chip selectable ${st.cat === k ? 'selected' : ''}" data-scat="${esc(k)}">${k === 'all' ? '全部' : esc(k)}</button>`).join('')}</div>
          <div class="f10-flip ${st.flipped ? 'on' : ''}" id="s-card">
            <div class="f10-flipinner">
              <div class="f10-flipface front"><span class="f10-cat">${esc(c.cat)}</span><p>${esc(c.f)}</p><em>点击翻面</em></div>
              <div class="f10-flipface back"><span class="f10-cat">答案</span><p>${esc(c.b)}</p></div>
            </div>
          </div>
          <div class="f2-chip-row" style="justify-content:center">
            <button class="btn-ghost" id="s-prev">← 上一张</button>
            <span style="align-self:center;color:var(--c-text-faint);font-size:12px">${Math.min(st.i + 1, cards.length)} / ${cards.length}</span>
            <button class="btn-ghost" id="s-next">下一张 →</button>
          </div>`;
        overlay.querySelector('#s-card').addEventListener('click', () => { st.flipped = !st.flipped; render(); });
        el.querySelector('#s-prev').addEventListener('click', () => { st.i = Math.max(0, st.i - 1); st.flipped = false; render(); });
        el.querySelector('#s-next').addEventListener('click', () => { st.i = Math.min(cards.length - 1, st.i + 1); st.flipped = false; render(); });
        el.querySelectorAll('[data-scat]').forEach(b => b.addEventListener('click', () => { st.cat = b.dataset.scat; st.i = 0; st.flipped = false; render(); }));
      } else if (st.tab === 'test') {
        if (!st.test) {
          const pool = cards.filter(c => !isMastered(c));
          el.innerHTML = `
            <div style="text-align:center;padding:14px">
              <p>待自测卡片：<b>${pool.length}</b> 张（已掌握 ${cards.filter(isMastered).length} 张）</p>
              <button class="btn-primary" id="s-go" ${pool.length ? '' : 'disabled'} style="margin-top:8px">抽一张开始</button>
            </div>`;
          const go = el.querySelector('#s-go');
          if (go) go.addEventListener('click', () => { st.test = pool[Math.floor(Math.random() * pool.length)]; st.flipped = false; render(); });
        } else {
          const c = st.test;
          el.innerHTML = `
            <div class="f10-bigcard">
              <span class="f10-cat">${esc(c.cat)}</span>
              <b class="f10-word">${esc(c.f)}</b>
              ${st.flipped ? `<div class="f10-mean">${esc(c.b)}</div>
                <div class="f2-chip-row" style="justify-content:center;margin-top:10px">
                  <button class="btn-primary" id="s-known">✔ 已掌握</button>
                  <button class="btn-ghost" id="s-unknown">还没记住</button>
                </div>` : '<button class="btn-primary" id="s-reveal" style="margin-top:12px">揭示答案</button>'}
            </div>`;
          const rv = el.querySelector('#s-reveal');
          if (rv) rv.addEventListener('click', () => { st.flipped = true; render(); });
          const k1 = el.querySelector('#s-known');
          if (k1) k1.addEventListener('click', () => {
            if (!d.study.mastered.includes(c.id)) d.study.mastered.push(c.id);
            Core.State.save(); st.test = null;
            Core.Toast.show('太棒了，已掌握 ✔', 'success'); render();
          });
          const k2 = el.querySelector('#s-unknown');
          if (k2) k2.addEventListener('click', () => { st.test = null; render(); });
        }
      } else if (st.tab === 'prog') {
        el.innerHTML = STUDY_BANK.map(g => {
          const list = allCards().filter(c => c.cat === g.cat);
          const m = list.filter(isMastered).length;
          const pct = list.length ? Math.round(m / list.length * 100) : 0;
          return `<div class="f10-item"><div style="flex:1"><b>${esc(g.cat)}</b>
            <div class="f10-bar"><div class="f10-barfill" style="width:${pct}%"></div></div></div>
            <span style="color:var(--c-text-faint);font-size:12px">${m}/${list.length}</span></div>`;
        }).join('') + (d.study.custom.length ? `<div class="f10-item"><div style="flex:1"><b>自定义</b>
            <div class="f10-bar"><div class="f10-barfill" style="width:${Math.round(d.study.custom.filter(isMastered).length / d.study.custom.length * 100) || 0}%"></div></div></div>
            <span style="color:var(--c-text-faint);font-size:12px">${d.study.custom.filter(isMastered).length}/${d.study.custom.length}</span></div>` : '');
      } else {
        el.innerHTML = `
          <label class="f2-label">分类</label>
          <input type="text" id="s-ccat" class="f2-input" placeholder="如：科学 / 单词 / 自定义">
          <label class="f2-label">正面（问题）</label>
          <input type="text" id="s-cfront" class="f2-input" placeholder="如：光速是多少">
          <label class="f2-label">背面（答案）</label>
          <input type="text" id="s-cback" class="f2-input" placeholder="如：每秒约30万公里">
          <button class="btn-primary" id="s-csave" style="width:100%;margin-top:10px">保存卡片</button>
          <div class="f10-sect" style="margin-top:14px">从文档导入</div>
          <button class="btn-ghost" id="s-docimp" style="width:100%"><i class="fas fa-file-pdf"></i> 导入 PDF / TXT / 粘贴文本</button>`;
        const docimp = el.querySelector('#s-docimp');
        if (docimp) docimp.addEventListener('click', () => {
          if (typeof Features11 !== 'undefined' && Features11.openDocImport) Features11.openDocImport();
          else Core.Toast.show('功能加载中…', 'error');
        });
        el.querySelector('#s-csave').addEventListener('click', () => {
          const f = el.querySelector('#s-cfront').value.trim(), b = el.querySelector('#s-cback').value.trim();
          if (!f || !b) { Core.Toast.show('问题和答案都要填', 'error'); return; }
          d.study.custom.push({ id: Core.uid(), cat: el.querySelector('#s-ccat').value.trim() || '自定义', f, b });
          Core.State.save();
          Core.Toast.show('卡片已保存 📇', 'success');
          el.querySelector('#s-ccat').value = ''; el.querySelector('#s-cfront').value = ''; el.querySelector('#s-cback').value = '';
        });
      }
    }
    render();
      },
      onClose: () => { }
    });
  }

  /* ==================== 学习记录打卡 ==================== */
  function openStudyLog() {
    const d = ed();
    mount({
      title: '📚 学习记录', icon: 'fa-book-open',
      render: (overlay, api) => {
        overlay.innerHTML = `
        <div class="f10-stat">
          <div><b id="sl-total">0</b><span>今日分钟</span></div>
          <div><b id="sl-streak">0</b><span>连续打卡</span></div>
          <div><b id="sl-days">0</b><span>累计打卡</span></div>
        </div>
        <div class="f2-chip-row" style="justify-content:center">
          <button class="btn-primary" id="sl-checkin">✅ 今日打卡</button>
        </div>
        <div id="sl-subjects"></div>
        <div class="f2-chip-row">
          <input type="text" id="sl-newsub" class="f2-input" placeholder="新科目名称" style="flex:1;min-width:120px">
          <button class="btn-ghost" id="sl-addsub"><i class="fas fa-plus"></i> 添加</button>
        </div>
        <div class="f10-sect">近 7 天</div>
        <div id="sl-history"></div>`;
    const today = dayKey();
    function streak() {
      let n = 0;
      const t = new Date();
      for (;;) {
        const k = dayKey(t);
        if (d.studylog.checkins[k]) { n++; t.setDate(t.getDate() - 1); } else break;
      }
      return n;
    }
    function render() {
      const day = d.studylog.days[today] || {};
      const total = Object.values(day).reduce((a, b) => a + b, 0);
      overlay.querySelector('#sl-total').textContent = total;
      overlay.querySelector('#sl-streak').textContent = streak();
      overlay.querySelector('#sl-days').textContent = Object.keys(d.studylog.checkins).length;
      const box = overlay.querySelector('#sl-subjects');
      box.innerHTML = d.studylog.subjects.length ? d.studylog.subjects.map(s => `
        <div class="f10-item">
          <b style="flex:1">${esc(s.name)}</b>
          <span style="color:var(--c-text-faint);font-size:12px">今日 ${day[s.id] || 0} 分钟</span>
          <button class="btn-ghost" data-sladd="${s.id}">+时长</button>
          <button class="f8-tk-del" data-sldel="${s.id}"><i class="fas fa-times"></i></button>
        </div>`).join('') : '<div class="f8-empty">先添加一个学习科目吧</div>';
      box.querySelectorAll('[data-sladd]').forEach(b => b.addEventListener('click', () => {
        const s = d.studylog.subjects.find(x => x.id === b.dataset.sladd);
        const v = Number(prompt(`「${s.name}」今天学了多少分钟？`, '30'));
        if (!v || v <= 0) return;
        d.studylog.days[today] = d.studylog.days[today] || {};
        d.studylog.days[today][s.id] = (d.studylog.days[today][s.id] || 0) + Math.round(v);
        Core.State.save(); render();
      }));
      box.querySelectorAll('[data-sldel]').forEach(b => b.addEventListener('click', () => {
        if (!confirm('删除该科目？（历史记录保留）')) return;
        d.studylog.subjects = d.studylog.subjects.filter(x => x.id !== b.dataset.sldel);
        Core.State.save(); render();
      }));
      const his = overlay.querySelector('#sl-history');
      const keys = [];
      const t2 = new Date();
      for (let i = 0; i < 7; i++) { keys.push(dayKey(t2)); t2.setDate(t2.getDate() - 1); }
      his.innerHTML = keys.map(k => {
        const dd = d.studylog.days[k] || {};
        const m = Object.values(dd).reduce((a, b) => a + b, 0);
        return `<div class="f10-item"><span style="flex:1">${k}${k === today ? '（今天）' : ''}</span>
          <span>${m ? fmtMin(m) : '—'}</span>${d.studylog.checkins[k] ? '<i class="fas fa-circle-check" style="color:var(--c-green);margin-left:6px"></i>' : ''}</div>`;
      }).join('');
    }
    overlay.querySelector('#sl-addsub').addEventListener('click', () => {
      const name = overlay.querySelector('#sl-newsub').value.trim();
      if (!name) return;
      d.studylog.subjects.push({ id: Core.uid(), name });
      Core.State.save();
      overlay.querySelector('#sl-newsub').value = '';
      render();
    });
    overlay.querySelector('#sl-checkin').addEventListener('click', () => {
      if (d.studylog.checkins[today]) { Core.Toast.show('今天已经打过卡啦 ✅', 'info'); return; }
      d.studylog.checkins[today] = true;
      Core.State.save(); render();
      Core.Toast.show('打卡成功，连续 ' + streak() + ' 天 🔥', 'success');
    });
    render();
      },
      onClose: () => { }
    });
  }

  /* ==================== 喝水 ==================== */
  let waterTimer = null;
  function openWater() {
    const d = ed();
    mount({
      title: '💧 喝水', icon: 'fa-droplet',
      render: (overlay, api) => {
        overlay.innerHTML = `
        <div style="text-align:center">
          <div style="font-size:42px" id="w-emoji">💧</div>
          <div class="f10-bar" style="max-width:260px;margin:8px auto"><div class="f10-barfill" id="w-bar"></div></div>
          <div><b id="w-count" style="font-size:26px">0</b> / <span id="w-goal">8</span> 杯
            <span style="color:var(--c-text-faint);font-size:12px">（<span id="w-ml">0</span> / <span id="w-goalml">2000</span> ml）</span></div>
        </div>
        <div class="f2-chip-row" style="justify-content:center;margin-top:8px">
          <button class="btn-primary" id="w-plus">＋1 杯</button>
          <button class="btn-ghost" id="w-minus">－1</button>
        </div>
        <div class="f10-sect">设置</div>
        <div class="f2-chip-row">
          <label style="align-self:center;font-size:13px">目标杯数</label>
          <input type="number" id="w-setgoal" class="f2-input" style="width:70px" min="1" max="30" value="${d.water.goal}">
          <label style="align-self:center;font-size:13px">每杯 ml</label>
          <input type="number" id="w-setcup" class="f2-input" style="width:80px" min="50" max="1000" step="50" value="${d.water.cup}">
          <button class="btn-ghost" id="w-setsave">保存</button>
        </div>
        <div class="f2-chip-row">
          <label style="align-self:center;font-size:13px">定时提醒</label>
          <button class="f2-chip selectable ${d.water.remind.on ? 'selected' : ''}" id="w-remtoggle">${d.water.remind.on ? '已开启' : '已关闭'}</button>
          <input type="number" id="w-setmin" class="f2-input" style="width:70px" min="10" max="240" value="${d.water.remind.min}">
          <label style="align-self:center;font-size:13px">分钟</label>
        </div>
        <div class="f10-sect">近 7 天</div>
        <div id="w-history"></div>`;
    let lastToast = 0;
    function render() {
      const k = dayKey();
      const n = d.water.days[k] || 0;
      overlay.querySelector('#w-count').textContent = n;
      overlay.querySelector('#w-goal').textContent = d.water.goal;
      overlay.querySelector('#w-ml').textContent = n * d.water.cup;
      overlay.querySelector('#w-goalml').textContent = d.water.goal * d.water.cup;
      overlay.querySelector('#w-bar').style.width = Math.min(100, n / d.water.goal * 100) + '%';
      overlay.querySelector('#w-emoji').textContent = n >= d.water.goal ? '🎉' : n > 0 ? '💧' : '🥤';
      const his = overlay.querySelector('#w-history');
      const keys = [];
      const t = new Date();
      for (let i = 0; i < 7; i++) { keys.push(dayKey(t)); t.setDate(t.getDate() - 1); }
      his.innerHTML = keys.map(kk => {
        const c = d.water.days[kk] || 0;
        return `<div class="f10-item"><span style="flex:1">${kk}${kk === k ? '（今天）' : ''}</span><span>${c} 杯 · ${c * d.water.cup} ml</span></div>`;
      }).join('');
    }
    overlay.querySelector('#w-plus').addEventListener('click', () => {
      const k = dayKey();
      const before = d.water.days[k] || 0;
      d.water.days[k] = before + 1;
      d.water.lastDrink = Core.now();
      Core.State.save(); render();
      if (before + 1 === d.water.goal) Core.Toast.show(`今日目标达成 🎉（${d.water.goal} 杯）`, 'success');
    });
    overlay.querySelector('#w-minus').addEventListener('click', () => {
      const k = dayKey();
      d.water.days[k] = Math.max(0, (d.water.days[k] || 0) - 1);
      Core.State.save(); render();
    });
    overlay.querySelector('#w-setsave').addEventListener('click', () => {
      d.water.goal = Math.max(1, Number(overlay.querySelector('#w-setgoal').value) || 8);
      d.water.cup = Math.max(50, Number(overlay.querySelector('#w-setcup').value) || 250);
      Core.State.save(); render();
      Core.Toast.show('设置已保存 💧', 'success');
    });
    overlay.querySelector('#w-remtoggle').addEventListener('click', () => {
      d.water.remind.on = !d.water.remind.on;
      d.water.remind.min = Math.max(10, Number(overlay.querySelector('#w-setmin').value) || 60);
      Core.State.save();
      overlay.querySelector('#w-remtoggle').textContent = d.water.remind.on ? '已开启' : '已关闭';
      overlay.querySelector('#w-remtoggle').classList.toggle('selected', d.water.remind.on);
      Core.Toast.show(d.water.remind.on ? `每 ${d.water.remind.min} 分钟提醒一次 💧` : '提醒已关闭', 'info');
    });
    if (d.water.remind.on) {
      waterTimer = setInterval(() => {
        if (!d.water.remind.on) return;
        const gap = (Core.now() - (d.water.lastDrink || 0)) / 60000;
        if (gap >= d.water.remind.min && Core.now() - lastToast > d.water.remind.min * 60000) {
          lastToast = Core.now();
          Core.Toast.show('该喝水啦 💧 别忘了补充水分～', 'info');
        }
      }, 30000);
    }
    render();
      },
      onClose: () => { if (waterTimer) { clearInterval(waterTimer); waterTimer = null; } }
    });
  }

  /* ==================== 睡眠 ==================== */
  function openSleep() {
    const d = ed();
    const st = { tags: [] };
    mount({
      title: '🌙 睡眠记录', icon: 'fa-moon',
      render: (overlay, api) => {
        overlay.innerHTML = `
        <div class="f10-sect">记一笔</div>
        <div class="f2-chip-row">
          <label style="align-self:center;font-size:13px">日期</label>
          <input type="date" id="sp-date" class="f2-input" style="width:150px" value="${dayKey()}">
          <label style="align-self:center;font-size:13px">入睡</label>
          <input type="time" id="sp-start" class="f2-input" style="width:110px" value="23:30">
          <label style="align-self:center;font-size:13px">起床</label>
          <input type="time" id="sp-end" class="f2-input" style="width:110px" value="07:10">
        </div>
        <div class="f2-chip-row" id="sp-tags"></div>
        <div class="f2-chip-row">
          <input type="text" id="sp-newtag" class="f2-input" placeholder="自定义状态标签" style="flex:1;min-width:120px">
          <button class="btn-ghost" id="sp-addtag"><i class="fas fa-plus"></i></button>
        </div>
        <button class="btn-primary" id="sp-save" style="width:100%;margin-top:8px">保存记录</button>
        <div class="f10-sect">近 7 天平均 <span id="sp-avg" style="color:var(--c-accent)"></span></div>
        <div id="sp-list"></div>`;
    function calcMin(s, e) {
      const [h1, m1] = s.split(':').map(Number), [h2, m2] = e.split(':').map(Number);
      let v = (h2 * 60 + m2) - (h1 * 60 + m1);
      if (v <= 0) v += 1440;
      return v;
    }
    function renderTags() {
      const box = overlay.querySelector('#sp-tags');
      box.innerHTML = d.sleep.tags.map((t) => `<button class="f2-chip selectable ${st.tags.includes(t) ? 'selected' : ''}" data-sptag="${esc(t)}">${esc(t)}</button>`).join('');
      box.querySelectorAll('[data-sptag]').forEach(b => b.addEventListener('click', (e) => {
        const t = b.dataset.sptag;
        if (e.shiftKey) { // shift+点击删除标签
          d.sleep.tags = d.sleep.tags.filter(x => x !== t);
          st.tags = st.tags.filter(x => x !== t);
          Core.State.save(); renderTags();
          Core.Toast.show(`标签「${t}」已删除`, 'info');
          return;
        }
        const i2 = st.tags.indexOf(t);
        if (i2 >= 0) st.tags.splice(i2, 1); else st.tags.push(t);
        b.classList.toggle('selected', st.tags.includes(t));
      }));
    }
    function render() {
      renderTags();
      const list = overlay.querySelector('#sp-list');
      const rec = d.sleep.records;
      const recent = rec.slice(0, 7);
      overlay.querySelector('#sp-avg').textContent = recent.length ? '平均 ' + fmtMin(Math.round(recent.reduce((a, r) => a + r.min, 0) / recent.length)) : '';
      list.innerHTML = rec.length ? rec.slice(0, 14).map(r => `
        <div class="f10-item">
          <div style="flex:1"><b>${esc(r.date)}</b>
            <div style="font-size:12px;color:var(--c-text-faint)">${r.start}-${r.end} · ${fmtMin(r.min)}${r.tags && r.tags.length ? ' · ' + r.tags.map(esc).join('、') : ''}</div></div>
          <button class="f8-tk-del" data-spdel="${r.id}"><i class="fas fa-times"></i></button>
        </div>`).join('') : '<div class="f8-empty">还没有记录，今晚早点睡呀 🌙</div>';
      list.querySelectorAll('[data-spdel]').forEach(b => b.addEventListener('click', () => {
        d.sleep.records = d.sleep.records.filter(x => x.id !== b.dataset.spdel);
        Core.State.save(); render();
      }));
    }
    overlay.querySelector('#sp-addtag').addEventListener('click', () => {
      const t = overlay.querySelector('#sp-newtag').value.trim();
      if (!t) return;
      if (!d.sleep.tags.includes(t)) d.sleep.tags.push(t);
      Core.State.save();
      overlay.querySelector('#sp-newtag').value = '';
      renderTags();
    });
    overlay.querySelector('#sp-save').addEventListener('click', () => {
      const date = overlay.querySelector('#sp-date').value || dayKey();
      const start = overlay.querySelector('#sp-start').value || '23:30';
      const end = overlay.querySelector('#sp-end').value || '07:10';
      const min = calcMin(start, end);
      d.sleep.records.unshift({ id: Core.uid(), date, start, end, min, tags: [...st.tags], t: Core.now() });
      if (d.sleep.records.length > 60) d.sleep.records = d.sleep.records.slice(0, 60);
      Core.State.save(); render();
      Core.Toast.show(`已记录 ${fmtMin(min)} 睡眠 🌙`, 'success');
    });
    render();
      },
      onClose: () => { }
    });
  }

  /* ==================== 运动 ==================== */
  function openSport() {
    const d = ed();
    const st = { mid: null, startAt: 0, timer: null };
    mount({
      title: '🏃 运动', icon: 'fa-person-running',
      render: (overlay, api) => {
        overlay.innerHTML = `
        <div class="f10-sect">选择运动模式</div>
        <div id="sp-modes" class="f2-chip-row"></div>
        <div class="f2-chip-row">
          <input type="text" id="sp-newmode" class="f2-input" placeholder="新模式名称" style="flex:1;min-width:110px">
          <input type="number" id="sp-newper" class="f2-input" style="width:80px" placeholder="千卡/分" min="0.5" step="0.5">
          <button class="btn-ghost" id="sp-addmode"><i class="fas fa-plus"></i></button>
        </div>
        <div class="f10-sportstage">
          <div id="sp-timer" style="font-size:34px;font-weight:700;letter-spacing:2px">00:00</div>
          <div id="sp-curmode" style="color:var(--c-text-faint);font-size:13px">未开始</div>
          <div class="f2-chip-row" style="justify-content:center;margin-top:8px">
            <button class="btn-primary" id="sp-start"><i class="fas fa-play"></i> 开始</button>
            <button class="btn-ghost" id="sp-stop" disabled><i class="fas fa-stop"></i> 停止</button>
          </div>
        </div>
        <div class="f10-sect">本周消耗 <span id="sp-week" style="color:var(--c-accent)"></span></div>
        <div id="sp-list"></div>`;
    const modeOf = (id) => d.sport.modes.find(m => m.id === id);
    function renderModes() {
      const box = overlay.querySelector('#sp-modes');
      box.innerHTML = d.sport.modes.map(m => `
        <button class="f2-chip selectable ${st.mid === m.id ? 'selected' : ''}" data-spmode="${m.id}" ${st.startAt ? 'disabled' : ''}>${m.icon} ${esc(m.name)} <small>${m.perMin}k/min</small></button>`).join('');
      box.querySelectorAll('[data-spmode]').forEach(b => b.addEventListener('click', () => {
        if (st.startAt) return;
        st.mid = b.dataset.spmode; renderModes();
      }));
    }
    function weekTotal() {
      const now = new Date();
      const mon = new Date(now);
      mon.setDate(now.getDate() - ((now.getDay() + 6) % 7));
      mon.setHours(0, 0, 0, 0);
      return d.sport.records.filter(r => r.t >= mon.getTime()).reduce((a, r) => a + r.cal, 0);
    }
    function render() {
      renderModes();
      overlay.querySelector('#sp-week').textContent = weekTotal() + ' 千卡';
      const list = overlay.querySelector('#sp-list');
      list.innerHTML = d.sport.records.length ? d.sport.records.slice(0, 12).map(r => `
        <div class="f10-item"><div style="flex:1"><b>${esc(r.name)}</b>
          <div style="font-size:12px;color:var(--c-text-faint)">${fmtMin(r.min)} · ${r.cal} 千卡</div></div>
          <span style="font-size:12px;color:var(--c-text-faint)">${new Date(r.t).getMonth() + 1}/${new Date(r.t).getDate()}</span></div>`).join('')
        : '<div class="f8-empty">还没有运动记录，动起来 🏃</div>';
    }
    overlay.querySelector('#sp-addmode').addEventListener('click', () => {
      const name = overlay.querySelector('#sp-newmode').value.trim();
      const per = Number(overlay.querySelector('#sp-newper').value) || 5;
      if (!name) { Core.Toast.show('给运动起个名字', 'error'); return; }
      d.sport.modes.push({ id: Core.uid(), name, icon: '✨', perMin: per });
      Core.State.save();
      overlay.querySelector('#sp-newmode').value = ''; overlay.querySelector('#sp-newper').value = '';
      renderModes();
    });
    overlay.querySelector('#sp-start').addEventListener('click', () => {
      const m = modeOf(st.mid);
      if (!m) { Core.Toast.show('先选择一个运动模式', 'error'); return; }
      st.startAt = Date.now();
      overlay.querySelector('#sp-curmode').textContent = `进行中：${m.icon} ${m.name}`;
      overlay.querySelector('#sp-start').disabled = true;
      overlay.querySelector('#sp-stop').disabled = false;
      st.timer = setInterval(() => {
        const sec = Math.floor((Date.now() - st.startAt) / 1000);
        overlay.querySelector('#sp-timer').textContent = fmtDur(sec);
      }, 1000);
    });
    overlay.querySelector('#sp-stop').addEventListener('click', () => {
      if (!st.startAt) return;
      const m = modeOf(st.mid);
      const min = Math.max(1, Math.round((Date.now() - st.startAt) / 60000));
      const cal = Math.round(m.perMin * min);
      if (st.timer) { clearInterval(st.timer); st.timer = null; }
      st.startAt = 0;
      overlay.querySelector('#sp-start').disabled = false;
      overlay.querySelector('#sp-stop').disabled = true;
      overlay.querySelector('#sp-timer').textContent = '00:00';
      overlay.querySelector('#sp-curmode').textContent = '未开始';
      d.sport.records.unshift({ id: Core.uid(), mid: m.id, name: m.name, min, cal, t: Core.now() });
      if (d.sport.records.length > 60) d.sport.records = d.sport.records.slice(0, 60);
      Core.State.save(); render();
      Core.Toast.show(`${m.name} ${fmtMin(min)} · 消耗约 ${cal} 千卡 🔥`, 'success');
    });
    render();
      },
      onClose: () => { if (st.timer) { clearInterval(st.timer); st.timer = null; } }
    });
  }

  function init() { /* 无全局绑定，入口均来自主屏 App */ }

  return { init, openNetease, openTakeoutDetail, openTripReviews, travelPeerReview, openEnglish, openPaint, openStudy, openStudyLog, openWater, openSleep, openSport, foodImgOf: (n) => foodImg(n) };
})();
