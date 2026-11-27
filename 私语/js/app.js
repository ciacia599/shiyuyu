/* ============ 私语 · 应用入口 ============ */
(function () {
  /* ---- 主题恢复 ---- */
  const theme = Core.store.get(Core.KEYS.THEME, 'morandi');
  document.documentElement.setAttribute('data-theme', theme);

  /* ---- 完全免登录直接进入 ---- */
  Core.Auth.ensureGuest().then(u => enterApp(u.username));

  /* ---- 进入应用 ---- */
  function enterApp(username) {
    Core.State.load(username);
    document.getElementById('current-avatar').src = Core.State.user.avatar || UI.AVATARS[0];
    document.getElementById('current-nickname').textContent = Core.State.user.nickname;

    Core.Sync.init();
    Core.Sync.flushOffline();

    Messaging.init();
    Features.init();
    Features2.init();
    Features3.init();
    Features4.init();
    Features5.init();
    Features6.init();
    Features7.init();
    if (typeof Features8 !== 'undefined') Features8.init();
    if (typeof Features8 !== 'undefined' && Features8.applyUiTheme) Features8.applyUiTheme();
    if (typeof Features9 !== 'undefined') Features9.init();
    if (typeof Features10 !== 'undefined') Features10.init();
    if (typeof Features11 !== 'undefined') Features11.init();
    if (typeof Features12 !== 'undefined') Features12.init();
    if (typeof Features13 !== 'undefined') Features13.init();
    if (typeof Features14 !== 'undefined') Features14.init();
    if (typeof Features15 !== 'undefined') Features15.init();
    Extras.init();
    Group.init();
    Settings.init();

    UI.renderSessions();
    bindEvents();

    // 手机模式：进入应用直接显示小手机主屏（launcher 默认开启）
    if (Core.State.data.iosPhone?.launcher !== false && typeof Features8 !== 'undefined' && Features8.openIosPhone) {
      setTimeout(() => Features8.openIosPhone({ embedded: true }), 360);
    }
  }

  /* ---- 事件绑定 ---- */
  function bindEvents() {
    // 搜索
    document.getElementById('session-search').addEventListener('input', (e) => {
      UI.renderSessions(e.target.value.trim());
    });

    // 标签切换
    document.querySelectorAll('.tab-item').forEach(t => {
      t.addEventListener('click', () => {
        document.querySelectorAll('.tab-item').forEach(x => x.classList.remove('active'));
        t.classList.add('active');
        const tab = t.dataset.tab;
        document.getElementById('chats-seg').style.display = tab === 'chats' ? 'flex' : 'none';
        if (tab === 'contacts') showContacts();
        else if (tab === 'spaces') showSpaces();
        else if (tab === 'home') Features3.renderHome();
        else renderChatsSeg();
      });
    });

    // 会话页分段：消息 / 群聊 / 朋友圈（朋友圈=群聊后一页）
    window.__chatsSeg = window.__chatsSeg || 'msg';
    document.getElementById('chats-seg').style.display = 'flex';
    document.querySelectorAll('#chats-seg .chats-seg-item').forEach(b => {
      b.addEventListener('click', () => {
        document.querySelectorAll('#chats-seg .chats-seg-item').forEach(x => x.classList.toggle('active', x === b));
        window.__chatsSeg = b.dataset.seg;
        renderChatsSeg();
      });
    });
    function renderChatsSeg() {
      const seg = window.__chatsSeg;
      if (seg === 'group') return renderGroupsSeg();
      if (seg === 'moments') return renderMomentsSeg();
      UI.renderSessions(document.getElementById('session-search').value);
    }
    function renderGroupsSeg() {
      const list = document.getElementById('session-list');
      const groups = Object.values(Core.State.data.sessions).filter(s => s.type === 'group').sort((a, b) => b.lastTime - a.lastTime);
      list.innerHTML = groups.length ? groups.map(s => `
        <div class="session-item" data-sid="${s.id}">
          <div class="avatar-wrap"><img class="session-avatar" src="${s.avatar || UI.AVATARS[0]}" alt="">
            ${s.unread ? `<span class="unread-badge">${s.unread > 99 ? '99+' : s.unread}</span>` : ''}</div>
          <div class="session-info">
            <div class="session-top"><span class="session-name">${UI.escapeHtml(s.name)}</span><span class="session-time">${s.lastTime ? UI.fmtTime(s.lastTime) : ''}</span></div>
            <div class="session-preview">${s.members.length} 位成员 · ${UI.escapeHtml(s.lastMsg || '暂无消息')}</div>
          </div>
        </div>`).join('')
        : '<p style="text-align:center;color:var(--c-text-faint);padding:26px 0;font-size:13px">还没有群聊，点下方「创建群聊」建一个吧</p>';
      list.querySelectorAll('[data-sid]').forEach(el => el.addEventListener('click', () => UI.openChat(el.dataset.sid)));
    }
    function renderMomentsSeg() {
      const list = document.getElementById('session-list');
      const d = Core.State.data;
      const me = Core.State.user.username;
      const info = (u) => {
        if (u === me) return { name: Core.State.user.nickname || u, avatar: Core.State.user.avatar || UI.AVATARS[0] };
        const c = (d.contacts || []).find(x => x.username === u);
        return { name: c?.nickname || Core.Auth.getUser(u)?.nickname || u, avatar: c?.avatar || Core.Auth.getUser(u)?.avatar || UI.AVATARS[0] };
      };
      const moments = [...(d.moments || [])].sort((a, b) => b.time - a.time);
      list.innerHTML = `
        <div style="padding:8px">
          <button class="btn-primary" id="seg-mom-open" style="width:100%;font-size:13px;padding:8px"><i class="fas fa-camera-retro"></i> 打开完整朋友圈 / 发布动态</button>
        </div>
        ${moments.length ? moments.map(m => {
          const p = info(m.from);
          const liked = (m.likes || []).includes(me);
          return `
          <div class="f11-sq-post" style="margin:0 8px 8px" data-mid="${m.id}">
            <div style="display:flex;gap:8px">
              <img src="${p.avatar}" style="width:36px;height:36px;border-radius:50%;flex-shrink:0">
              <div style="flex:1;min-width:0">
                <div style="font-size:13px"><b>${UI.escapeHtml(p.name)}</b> <span style="color:var(--c-text-faint);font-size:11px">· ${UI.fmtTime(m.time)}</span></div>
                ${m.text ? `<div style="font-size:14px;line-height:1.6;margin:3px 0;word-break:break-word">${UI.escapeHtml(m.text)}</div>` : ''}
                ${(m.images || []).length ? `<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:4px;margin:4px 0">${m.images.map(src => `<img src="${src}" style="width:100%;aspect-ratio:1;object-fit:cover;border-radius:8px">`).join('')}</div>` : ''}
                <div style="display:flex;gap:14px;font-size:12px;color:var(--c-text-soft)">
                  <button class="f11-sq-act ${liked ? 'liked' : ''}" data-mlike="${m.id}"><i class="fas fa-heart"></i> ${(m.likes || []).length || ''}</button>
                  <span style="font-size:12px;color:var(--c-text-faint)"><i class="fas fa-comment"></i> ${(m.comments || []).length || ''}</span>
                </div>
                ${(m.comments || []).length ? `<div class="f11-sq-cmts" style="display:block">${m.comments.map(c => `<div style="font-size:12px;padding:2px 0"><b>${UI.escapeHtml(info(c.from).name)}</b>：${UI.escapeHtml(c.text)}</div>`).join('')}</div>` : ''}
              </div>
            </div>
          </div>`;
        }).join('') : '<p style="text-align:center;color:var(--c-text-faint);padding:26px 0;font-size:13px">还没有动态，去发布第一条吧</p>'}`;
      document.getElementById('seg-mom-open').addEventListener('click', () => {
        if (typeof Features9 !== 'undefined' && Features9.openMoments) Features9.openMoments();
      });
      list.querySelectorAll('[data-mlike]').forEach(b => b.addEventListener('click', () => {
        const m = (d.moments || []).find(x => x.id === b.dataset.mlike);
        if (!m) return;
        m.likes = m.likes || [];
        if (m.likes.includes(me)) m.likes = m.likes.filter(u => u !== me);
        else m.likes.push(me);
        Core.State.save();
        renderMomentsSeg();
      }));
    }

    // 消息搜索
    document.getElementById('btn-search-msg').addEventListener('click', Group.openSearch);

    // 退出聊天（返回主页/会话列表）
    document.getElementById('btn-chat-exit').addEventListener('click', () => {
      document.querySelector('.app')?.classList.remove('show-chat');
      document.getElementById('chat-window').classList.add('hidden');
      document.getElementById('chat-empty').classList.remove('hidden');
      Core.State.currentChatId = null;
      UI.renderSessions(document.getElementById('session-search').value);
    });

    // 手机模式：微信式返回（聊天→会话列表 / 会话列表→主屏）
    document.getElementById('btn-chat-back').addEventListener('click', () => {
      document.getElementById('btn-chat-exit').click();
    });
    document.getElementById('btn-pm-home').addEventListener('click', () => {
      document.getElementById('f8-phone-stage')?.__goHome?.();
    });

    // 点击头像昵称 → 编辑个人资料
    document.querySelector('.user-chip').addEventListener('click', () => Features3.openProfile());
    document.querySelector('.user-chip').style.cursor = 'pointer';

    // T20：聊天头部模式切换（事件委托，chat-status 会被 openChat 重写，直接绑定会失效）
    document.getElementById('chat-status').addEventListener('click', (e) => {
      if (!e.target.closest('#chat-mode-tag')) return;
      if (typeof Features13 !== 'undefined' && Features13.openChatMode) Features13.openChatMode();
      else Core.Toast.show('功能加载中…', 'error');
    });

    // 发起私聊
    document.getElementById('btn-new-chat').addEventListener('click', openNewChat);

    // 手机模式：聊天「+」工具栏折叠面板（事件委托：DOM 被移入手机屏幕/重建后仍然有效）
    document.addEventListener('click', (e) => {
      const panel = document.getElementById('f8-pm-toolpanel');
      if (!panel) return;
      if (e.target.closest('#btn-pm-plus')) {
        e.preventDefault();
        panel.classList.add('show');
        return;
      }
      if (!panel.contains(e.target)) {
        if (panel.classList.contains('show')) panel.classList.remove('show');
        return;
      }
      const cat = e.target.closest('.f8-pm-tcat');
      if (cat) {
        panel.querySelectorAll('.f8-pm-tcat').forEach(x => x.classList.toggle('active', x === cat));
        panel.querySelectorAll('.f8-pm-tgrid').forEach(g => g.classList.toggle('show', g.dataset.cat === cat.dataset.cat));
        return;
      }
      const pb = e.target.closest('[data-pmbtn]');
      if (pb) {
        const orig = document.getElementById('btn-' + pb.dataset.pmbtn);
        if (orig) orig.click();
        else Core.Toast.show('该功能入口缺失', 'error');
        panel.classList.remove('show');
      }
    });
  }

  /* ---- 联系人视图 ---- */
  function showContacts() {
    const list = document.getElementById('session-list');
    const contacts = Core.State.data.contacts;
    const allUsers = Object.values(Core.Auth.allUsers()).filter(u => u.username !== Core.State.user.username);
    const merged = [...contacts, ...allUsers.filter(u => !contacts.find(c => c.username === u.username))];
    list.innerHTML = `
      <div style="display:flex;gap:8px;padding:10px">
        <button class="btn-primary" id="pm-contact-pm" style="flex:1;font-size:13px;padding:8px"><i class="fas fa-comment-dots"></i> 发起私聊</button>
        <button class="btn-primary" id="pm-contact-grp" style="flex:1;font-size:13px;padding:8px"><i class="fas fa-users"></i> 创建群聊</button>
      </div>
      <div style="padding:6px 8px;color:var(--c-text-soft);font-size:13px">联系人 (${merged.length})</div>
      ${merged.map(c => `
        <div class="session-item" data-cname="${c.username}">
          <div class="avatar-wrap"><img class="session-avatar" src="${c.avatar || UI.AVATARS[0]}" alt=""></div>
          <div class="session-info">
            <div class="session-top"><span class="session-name">${c.nickname || c.username}</span></div>
            <div class="session-preview">@${c.username}</div>
          </div>
        </div>`).join('')}
      <div style="height:1px;background:var(--c-border);margin:8px 0"></div>
      <div class="session-item" id="pm-contact-moments" style="cursor:pointer">
        <div class="avatar-wrap" style="background:var(--c-accent);color:#fff"><i class="fas fa-camera-retro"></i></div>
        <div class="session-info">
          <div class="session-top"><span class="session-name">朋友圈</span></div>
          <div class="session-preview">查看与分享动态</div>
        </div>
      </div>`;
    list.querySelectorAll('[data-cname]').forEach(el => {
      el.addEventListener('click', () => {
        const c = merged.find(x => x.username === el.dataset.cname);
        Core.State.addContact(c);
        const sid = Core.State.getOrCreateSession(c.username, 'private');
        UI.openChat(sid);
      });
    });
    const btnPm = document.getElementById('pm-contact-pm');
    const btnGrp = document.getElementById('pm-contact-grp');
    const btnMo = document.getElementById('pm-contact-moments');
    if (btnPm) btnPm.addEventListener('click', openNewChat);
    if (btnGrp) btnGrp.addEventListener('click', () => typeof Group !== 'undefined' && Group.openCreateGroup && Group.openCreateGroup());
    if (btnMo) btnMo.addEventListener('click', () => typeof Features9 !== 'undefined' && Features9.openMoments && Features9.openMoments());
  }

  /* ---- 空间视图 ---- */
  function showSpaces() {
    const list = document.getElementById('session-list');
    const d = Core.State.data;
    const secStyle = 'padding:10px 8px;color:var(--c-text-soft);font-size:13px;margin-top:4px';
    const iconStyle = 'background:var(--c-bubble-me);border-radius:12px;width:44px;height:44px;display:flex;align-items:center;justify-content:center';
    const iconColor = 'color:var(--c-accent-deep)';

    const spaces = [
      { key:'moments',name:'朋友圈', icon:'fa-camera-retro', preview:(typeof Features9 !== 'undefined' && Features9.momentUnread ? Features9.momentUnread() : 0) + ' 条新动态' },
      { key:'diary',  name:'日记', icon:'fa-book', preview:`${d.diaries?.length||0} 篇日记` },
      { key:'letter', name:'信件', icon:'fa-envelope', preview:`${d.letters?.length||0} 封信` },
      { key:'books',  name:'书库', icon:'fa-book-open', preview:`${d.books?.length||0} 本书` },
      { key:'shift',  name:'现实转移', icon:'fa-galaxy', preview:'世界转移中心' },
      { key:'oc',     name:'OC设定', icon:'fa-id-badge', preview:'我的角色设定' },
      { key:'manifest',name:'显化愿望', icon:'fa-sun', preview:'显化与感恩' },
      { key:'cards',  name:'字卡', icon:'fa-clone', preview:`${d.wordCards?.length||0} 张字卡` },
      { key:'quote',  name:'格言', icon:'fa-quote-right', preview:`${d.quotes?.length||0} 条格言` },
      { key:'peer',   name:'对方主动频率', icon:'fa-heart-pulse', preview:'调整对方主动行为' },
      { key:'system', name:'系统', icon:'fa-toolbox', preview:'数据与系统功能' },
      { key:'settings', name:'提醒设置', icon:'fa-bell', preview:'通知/电话/保活开关' },
      { key:'anniv',  name:'纪念日', icon:'fa-calendar-heart', preview:`${d.anniversaries?.length||0} 个纪念日` },
      { key:'pomodoro', name:'番茄钟', icon:'fa-stopwatch', preview:'专注与陪伴' },
      { key:'memo',   name:'备忘录', icon:'fa-bell', preview:`${d.memos?.filter(m=>!m.done)?.length||0} 个待办` },
      { key:'dict',   name:'词典', icon:'fa-book-open', preview:`${(d.dictWords?.length||0)+20} 个词条` },
      { key:'tree',   name:'双人种树', icon:'fa-seedling', preview:`成长值 ${d.tree?.water||0}/35` },
      { key:'codiary', name:'一起写日记', icon:'fa-book', preview:`${d.coDiaries?.length||0} 篇共同日记` },
      { key:'inspiration', name:'灵感', icon:'fa-lightbulb', preview:`${d.inspirations?.length||0} 条灵感` },
      { key:'distance', name:'距离', icon:'fa-ruler-combined', preview:`TA 在${d.peerProfile?.city||'上海'} · 点我查看距离` },
      { key:'weather', name:'TA 的天气', icon:'fa-cloud-sun', preview: d.peerWeather ? `${d.peerWeather.icon} ${d.peerWeather.name} ${d.peerWeather.temp}°` : `TA 在${d.peerProfile?.city||'上海'} · 点击可刷新` },
      { key:'api',    name:'AI 助手', icon:'fa-robot', preview: d.aiCfg?.key ? `已配置 · ${d.aiCfg.model||''}` : 'AI 解读占卜 / TA 的意图' },
      { key:'takeout', name:'外卖', icon:'fa-burger', preview:`${d.takeouts?.length||0} 单外卖` },
      { key:'travel', name:'旅行', icon:'fa-plane-departure', preview:`${d.travels?.length||0} 次旅行` },
      { key:'outfit', name:'衣服搭配', icon:'fa-shirt', preview:'给对方搭配衣服' },
      { key:'health', name:'健康检测', icon:'fa-heart-pulse', preview:'步数/睡眠/心率' },
      { key:'worldbook', name:'世界书', icon:'fa-book', preview: d.worldBook?.activeCharId ? `模仿中：${d.worldBook.characters.find(c=>c.id===d.worldBook.activeCharId)?.name||''}` : `${d.worldBook?.characters?.length||0} 个角色` },
      { key:'beauty', name:'界面美化', icon:'fa-palette', preview: d.uiTheme?.bgImage ? '已设置背景' : '背景/气泡/颜色/头像框' },
      { key:'iosphone', name:'小手机', icon:'fa-mobile-screen-button', preview:`${d.iosPhone?.apps?.length||0} 个 App · iPhone 主屏` },
      { key:'adult', name:'成年模式', icon:'fa-fire', preview: d.adultMode?.enabled ? '已开启 🔞 TA 会更亲密' : '18+ 亲密模式（需验证）' },
      { key:'deskpet', name:'桌面桌宠', icon:'fa-paw', preview: d.deskPet?.enabled ? `已养：${d.deskPet.skin}` : '浮在页面上的可爱宠物' },
      { key:'charcard', name:'角色卡', icon:'fa-address-card', preview:`${d.charCards?.length||0} 张角色卡` },
      { key:'simulator', name:'模拟器', icon:'fa-user-astronaut', preview:`${d.simulators?.length||0} 个人设 · 对话扮演` },
      { key:'isekai', name:'异世界', icon:'fa-hat-wizard', preview:`${d.isekai?.worlds?.length||0} 个世界` },
      { key:'textgame', name:'文游', icon:'fa-dice-d20', preview:`${d.textGames?.length||0} 个故事` },
      { key:'forum', name:'论坛', icon:'fa-comments', preview:`${d.forum?.posts?.length||0} 个帖子` },
      { key:'square', name:'广场', icon:'fa-hashtag', preview:`${d.square?.posts?.length||0} 条推文 · 热点榜` },
      { key:'anon', name:'匿名匹配', icon:'fa-mask', preview:'匹配 AI 网友 · 漂流瓶 · 话题墙' },
      { key:'fanfic', name:'同人文', icon:'fa-feather', preview:`${d.fanfics?.length||0} 篇生成记录` },
      { key:'assistant', name:'AI助手', icon:'fa-wand-magic-sparkles', preview:'续写 · 分析 · 小游戏' },
      { key:'intimate', name:'亲密', icon:'fa-heart', preview:'亲密互动 · 同居小屋 · 心跳共振' },
      { key:'memories', name:'回忆', icon:'fa-box-archive', preview:'时间胶囊 · 回忆册 · 拍立得 · 天气穿搭' },
      { key:'mcptools', name:'MCP工具', icon:'fa-plug', preview:'天气/计算器/翻译/搜索/抽签' },
    ];

    list.innerHTML = `
      <div style="padding:10px 8px;color:var(--c-text-soft);font-size:13px">我的空间</div>
      ${spaces.map(s => `
      <div class="session-item" data-space="${s.key}">
        <div class="avatar-wrap" style="${iconStyle}"><i class="fas ${s.icon}" style="${iconColor}"></i></div>
        <div class="session-info"><div class="session-name">${s.name}</div><div class="session-preview">${s.preview}</div></div>
      </div>`).join('')}`;

    // 通用绑定：优先调用对应 Features 的 open 函数，其次回退到点击原按钮
    const binds = {
      moments:  () => { if (typeof Features9 !== 'undefined' && Features9.openMoments) Features9.openMoments(); else Core.Toast.show('功能加载中…','error'); },
      diary:    () => { try { document.getElementById('btn-diary').click(); } catch(e) {} },
      letter:   () => { try { document.getElementById('btn-letter').click(); } catch(e) {} },
      books:    () => { try { document.getElementById('btn-read').click(); } catch(e) {} },
      shift:    () => { if (typeof Features4 !== 'undefined' && Features4.openRealityShift) Features4.openRealityShift(); else Core.Toast.show('功能加载中…','error'); },
      oc:       () => { if (typeof Features3 !== 'undefined' && Features3.openOC) Features3.openOC(); else Core.Toast.show('功能加载中…','error'); },
      manifest: () => { if (typeof Features3 !== 'undefined' && Features3.openManifest) Features3.openManifest(); else Core.Toast.show('功能加载中…','error'); },
      cards:    () => { if (typeof Features5 !== 'undefined' && Features5.openCards) Features5.openCards(); else Core.Toast.show('功能加载中…','error'); },
      quote:    () => { if (typeof Features5 !== 'undefined' && Features5.openQuotes) Features5.openQuotes(); else Core.Toast.show('功能加载中…','error'); },
      peer:     () => { if (typeof Features4 !== 'undefined' && Features4.openPeerFreq) Features4.openPeerFreq(); else Core.Toast.show('功能加载中…','error'); },
      system:   () => { if (typeof Features3 !== 'undefined' && Features3.openSystem) Features3.openSystem(); else Core.Toast.show('功能加载中…','error'); },
      settings: () => { if (typeof Features9 !== 'undefined' && Features9.openSettings) Features9.openSettings(); else Core.Toast.show('功能加载中…','error'); },
      anniv:    () => { if (typeof Features8 !== 'undefined' && Features8.openAnniversaries) Features8.openAnniversaries(); else Core.Toast.show('功能加载中…','error'); },
      pomodoro: () => { if (typeof Features8 !== 'undefined' && Features8.openPomodoro) Features8.openPomodoro(); else Core.Toast.show('功能加载中…','error'); },
      memo:     () => { if (typeof Features8 !== 'undefined' && Features8.openMemos) Features8.openMemos(); else Core.Toast.show('功能加载中…','error'); },
      dict:     () => { if (typeof Features8 !== 'undefined' && Features8.openDict) Features8.openDict(); else Core.Toast.show('功能加载中…','error'); },
      tree:     () => { if (typeof Features8 !== 'undefined' && Features8.openTree) Features8.openTree(); else Core.Toast.show('功能加载中…','error'); },
      codiary:  () => { if (typeof Features8 !== 'undefined' && Features8.openCoDiary) Features8.openCoDiary(); else Core.Toast.show('功能加载中…','error'); },
      inspiration: () => { if (typeof Features8 !== 'undefined' && Features8.openInspiration) Features8.openInspiration(); else Core.Toast.show('功能加载中…','error'); },
      distance:   () => { if (typeof Features8 !== 'undefined' && Features8.openDistance) Features8.openDistance(); else Core.Toast.show('功能加载中…','error'); },
      api:      () => { if (typeof Features8 !== 'undefined' && Features8.openAiSettings) Features8.openAiSettings(); else Core.Toast.show('功能加载中…','error'); },
      weather:  () => { if (typeof Features4 !== 'undefined' && Features4.openWeatherSettings) Features4.openWeatherSettings(); else Core.Toast.show('功能加载中…','error'); },
      takeout:  () => { if (typeof Features8 !== 'undefined' && Features8.openTakeout) Features8.openTakeout(); else Core.Toast.show('功能加载中…','error'); },
      travel:   () => { if (typeof Features8 !== 'undefined' && Features8.openTravel) Features8.openTravel(); else Core.Toast.show('功能加载中…','error'); },
      outfit:   () => { if (typeof Features8 !== 'undefined' && Features8.openOutfit) Features8.openOutfit(); else Core.Toast.show('功能加载中…','error'); },
      health:   () => { if (typeof Features8 !== 'undefined' && Features8.openHealth) Features8.openHealth(); else Core.Toast.show('功能加载中…','error'); },
      worldbook: () => { if (typeof Features8 !== 'undefined' && Features8.openWorldBook) Features8.openWorldBook(); else Core.Toast.show('功能加载中…','error'); },
      beauty: () => { if (typeof Features8 !== 'undefined' && Features8.openBeauty) Features8.openBeauty(); else Core.Toast.show('功能加载中…','error'); },
      iosphone: () => { if (typeof Features8 !== 'undefined' && Features8.openIosPhone) Features8.openIosPhone({ embedded: true }); else Core.Toast.show('功能加载中…','error'); },
      adult: () => { if (typeof Features8 !== 'undefined' && Features8.openAdultMode) Features8.openAdultMode(); else Core.Toast.show('功能加载中…','error'); },
      deskpet: () => { if (typeof Features8 !== 'undefined' && Features8.openDeskPet) Features8.openDeskPet(); else Core.Toast.show('功能加载中…','error'); },
      charcard: () => { if (typeof Features11 !== 'undefined' && Features11.openCharCard) Features11.openCharCard(); else Core.Toast.show('功能加载中…','error'); },
      simulator: () => { if (typeof Features11 !== 'undefined' && Features11.openSimulator) Features11.openSimulator(); else Core.Toast.show('功能加载中…','error'); },
      isekai: () => { if (typeof Features11 !== 'undefined' && Features11.openIsekai) Features11.openIsekai(); else Core.Toast.show('功能加载中…','error'); },
      textgame: () => { if (typeof Features11 !== 'undefined' && Features11.openTextGame) Features11.openTextGame(); else Core.Toast.show('功能加载中…','error'); },
      forum: () => { if (typeof Features11 !== 'undefined' && Features11.openForum) Features11.openForum(); else Core.Toast.show('功能加载中…','error'); },
      square: () => { if (typeof Features12 !== 'undefined' && Features12.openSquare) Features12.openSquare(); else Core.Toast.show('功能加载中…','error'); },
      anon: () => { if (typeof Features12 !== 'undefined' && Features12.openAnon) Features12.openAnon(); else Core.Toast.show('功能加载中…','error'); },
      fanfic: () => { if (typeof Features12 !== 'undefined' && Features12.openFanfic) Features12.openFanfic(); else Core.Toast.show('功能加载中…','error'); },
      assistant: () => { if (typeof Features12 !== 'undefined' && Features12.openAssistant) Features12.openAssistant(); else Core.Toast.show('功能加载中…','error'); },
      intimate: () => { if (typeof Features13 !== 'undefined' && Features13.openIntimate) Features13.openIntimate(); else Core.Toast.show('功能加载中…','error'); },
      memories: () => { if (typeof Features13 !== 'undefined' && Features13.openMemories) Features13.openMemories(); else Core.Toast.show('功能加载中…','error'); },
      mcptools: () => { if (typeof Features13 !== 'undefined' && Features13.openMcpTools) Features13.openMcpTools(); else Core.Toast.show('功能加载中…','error'); },
    };
    list.querySelectorAll('[data-space]').forEach(el => {
      const key = el.dataset.space;
      if (binds[key]) el.addEventListener('click', binds[key]);
    });
  }

  /* ---- 发起私聊 ---- */
  function openNewChat() {
    const me = Core.State.user.username;
    const contacts = Core.State.data.contacts;
    const registered = Object.values(Core.Auth.allUsers()).filter(u => u.username !== me);
    // 已注册用户 + 已有自定义联系人合并去重
    const all = [...contacts];
    registered.forEach(u => { if (!all.find(c => c.username === u.username)) all.push(u); });

    const { overlay, close } = UI.modal({
      title: '发起私聊',
      body: `
        <div class="contact-list">
          ${all.length ? all.map(u => `
            <div class="contact-option" data-u="${u.username}">
              <img src="${u.avatar || UI.AVATARS[0]}" style="width:40px;height:40px;border-radius:50%">
              <div><div style="font-weight:500">${u.nickname || u.username}</div><div style="font-size:11px;color:var(--c-text-faint)">@${u.username}</div></div>
            </div>`).join('') : '<p style="color:var(--c-text-faint)">还没有联系人，点下方按钮自定义添加一个吧。</p>'}
        </div>
        <div style="margin-top:16px">
          <button class="btn-primary" id="add-custom" style="width:100%"><i class="fas fa-user-plus"></i> 自定义添加联系人</button>
        </div>`,
      footer: `<button class="btn-ghost" data-close>关闭</button>`,
      size: 'modal-lg'
    });
    overlay.querySelector('[data-close]').addEventListener('click', close);
    overlay.querySelectorAll('[data-u]').forEach(el => {
      el.addEventListener('click', () => {
        const u = all.find(x => x.username === el.dataset.u);
        Core.State.addContact(u);
        const sid = Core.State.getOrCreateSession(u.username, 'private');
        UI.openChat(sid);
        close();
      });
    });
    overlay.querySelector('#add-custom').addEventListener('click', () => {
      openAddContactModal((c) => {
        Core.State.addContact(c);
        const sid = Core.State.getOrCreateSession(c.username, 'private');
        UI.openChat(sid);
        close();
      });
    });
  }

  /* ---- 自定义添加联系人（不要求对方已注册，本地 AI 扮演） ---- */
  function openAddContactModal(onDone) {
    const pool = (Core.State.data.avatarPool || []);
    const { overlay, close } = UI.modal({
      title: '添加联系人',
      body: `
        <p style="font-size:12px;color:var(--c-text-faint);margin-bottom:10px">自定义对方的用户名和昵称，TA 会由本地智能陪伴扮演，无需对方注册。头像请自己上传或从头像库选择。</p>
        <div class="form-row">
          <label>用户名（英文/数字，唯一标识）</label>
          <input type="text" id="ac-username" placeholder="例如：xiaoyu" autocomplete="off">
        </div>
        <div class="form-row">
          <label>昵称</label>
          <input type="text" id="ac-nickname" placeholder="例如：小鱼" autocomplete="off">
        </div>
        <div class="form-row">
          <label>对方头像（上传图片，或从头像库选）</label>
          <div style="display:flex;gap:8px;margin-bottom:8px">
            <input type="file" id="ac-file" accept="image/*" hidden>
            <button class="btn-primary" id="ac-upload" style="padding:6px 14px;font-size:13px" type="button"><i class="fas fa-upload"></i> 上传头像</button>
            ${pool.length ? '' : '<span style="font-size:12px;color:var(--c-text-faint);align-self:center">头像库为空，先上传吧</span>'}
          </div>
          <div class="avatar-options" id="ac-avatars"></div>
        </div>`,
      footer: `<button class="btn-ghost" data-close>取消</button><button class="btn-primary" id="ac-save"><i class="fas fa-check"></i> 添加</button>`,
      size: 'modal-lg'
    });
    const avBox = overlay.querySelector('#ac-avatars');
    function renderPool() {
      const list = (Core.State.data.avatarPool || []);
      avBox.innerHTML = list.map((a) =>
        `<img class="avatar-opt${a.url === avatar ? ' selected' : ''}" src="${a.url}" data-avatar="${a.url}" style="width:38px;height:38px;border-radius:50%;cursor:pointer;border:2px solid transparent;object-fit:cover">`
      ).join('');
      avBox.querySelectorAll('.avatar-opt').forEach(el => el.addEventListener('click', () => {
        avBox.querySelectorAll('.avatar-opt').forEach(x => x.classList.remove('selected'));
        el.classList.add('selected');
        avatar = el.dataset.avatar;
      }));
    }
    let avatar = pool[0]?.url || '';
    renderPool();
    overlay.querySelector('#ac-upload').addEventListener('click', () => overlay.querySelector('#ac-file').click());
    overlay.querySelector('#ac-file').addEventListener('change', async (e) => {
      const f = e.target.files[0];
      if (!f) return;
      if (f.size > 8 * 1024 * 1024) { Core.Toast.show('图片不能超过 8MB', 'error'); return; }
      try {
        const url = await Features7.fileToDataURL(f, 256);
        Core.State.data.avatarPool = Core.State.data.avatarPool || [];
        Core.State.data.avatarPool.push({ id: Core.uid(), name: f.name.replace(/\.[^.]+$/, ''), url });
        Core.State.save();
        avatar = url;
        renderPool();
      } catch (err) { Core.Toast.show('图片读取失败', 'error'); }
      e.target.value = '';
    });
    overlay.querySelector('[data-close]').addEventListener('click', close);
    overlay.querySelector('#ac-save').addEventListener('click', () => {
      const username = overlay.querySelector('#ac-username').value.trim().replace(/\s+/g, '_');
      const nickname = overlay.querySelector('#ac-nickname').value.trim() || username;
      if (!/^[A-Za-z0-9_\-]{1,20}$/.test(username)) { Core.Toast.show('用户名需为 1-20 位英文/数字/_-', 'error'); return; }
      if (username === Core.State.user.username) { Core.Toast.show('不能添加自己', 'error'); return; }
      if (Core.State.data.contacts.find(c => c.username === username) || Core.Auth.getUser(username)) {
        Core.Toast.show('该联系人已存在', 'error'); return;
      }
      if (!avatar) { Core.Toast.show('请先上传一张对方头像', 'error'); return; }
      const c = { username, nickname, avatar, custom: true };
      Core.Toast.show(`已添加联系人「${nickname}」`, 'success');
      close();
      onDone && onDone(c);
    });
  }

  // 回车键快捷登录
  ['login-username', 'login-password'].forEach(id => {
    document.getElementById(id)?.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') document.getElementById('btn-login').click();
    });
  });
})();
