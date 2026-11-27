/* ============ 私语 · UI 渲染模块 ============ */
const UI = (() => {
  const AVATARS = [
    'https://api.dicebear.com/7.x/adventurer/svg?seed=Aurora',
    'https://api.dicebear.com/7.x/adventurer/svg?seed=Luna',
    'https://api.dicebear.com/7.x/adventurer/svg?seed=Milo',
    'https://api.dicebear.com/7.x/adventurer/svg?seed=Zoe',
    'https://api.dicebear.com/7.x/adventurer/svg?seed=Felix',
    'https://api.dicebear.com/7.x/adventurer/svg?seed=Ivy',
    'https://api.dicebear.com/7.x/adventurer/svg?seed=Leo',
    'https://api.dicebear.com/7.x/adventurer/svg?seed=Nova'
  ];

  const fmtTime = (t) => {
    const d = new Date(t), now = new Date();
    const sameDay = d.toDateString() === now.toDateString();
    const yest = new Date(now); yest.setDate(yest.getDate() - 1);
    const isYest = d.toDateString() === yest.toDateString();
    const hm = `${String(d.getHours()).padStart(2,'0')}:${String(d.getMinutes()).padStart(2,'0')}`;
    if (sameDay) return hm;
    if (isYest) return '昨天 ' + hm;
    return `${d.getMonth()+1}/${d.getDate()} ${hm}`;
  };

  /* ---- 初始化头像选项 ---- */
  function initAvatarPicker() {
    const box = document.getElementById('avatar-options');
    box.innerHTML = AVATARS.map((a, i) =>
      `<img class="avatar-opt ${i === 0 ? 'selected' : ''}" data-avatar="${a}" src="${a}" alt="">`
    ).join('');
    box.querySelectorAll('.avatar-opt').forEach(el => {
      el.addEventListener('click', () => {
        box.querySelectorAll('.avatar-opt').forEach(x => x.classList.remove('selected'));
        el.classList.add('selected');
      });
    });
  }

  /* ---- 渲染会话列表 ---- */
  function renderSessions(filter = '') {
    if (window.__chatsSeg && window.__chatsSeg !== 'msg') return; // 群聊/朋友圈分段页由 app.js 渲染
    const list = document.getElementById('session-list');
    const data = Core.State.data;
    let sessions = Object.values(data.sessions);
    if (filter) {
      const f = filter.toLowerCase();
      sessions = sessions.filter(s =>
        (s.name || '').toLowerCase().includes(f) ||
        (data.messages[s.id] || []).some(m => (m.text || '').toLowerCase().includes(f))
      );
    }
    sessions.sort((a, b) => b.lastTime - a.lastTime);
    list.innerHTML = sessions.map(s => {
      const isMe = Core.State.user.username;
      const unread = s.unread ? `<span class="unread-badge">${s.unread > 99 ? '99+' : s.unread}</span>` : '';
      const avatar = s.type === 'group'
        ? (s.avatar || AVATARS[0])
        : (s.avatar || AVATARS[0]);
      return `
        <div class="session-item ${Core.State.currentChatId === s.id ? 'active' : ''}" data-sid="${s.id}">
          <div class="avatar-wrap">
            <img class="session-avatar" src="${avatar}" alt="">
            ${unread}
          </div>
          <div class="session-info">
            <div class="session-top">
              <span class="session-name">${s.name}</span>
              <span class="session-time">${s.lastTime ? fmtTime(s.lastTime) : ''}</span>
            </div>
            <div class="session-preview">${s.lastMsg || '暂无消息'}</div>
          </div>
        </div>`;
    }).join('');

    list.querySelectorAll('.session-item').forEach(el => {
      el.addEventListener('click', () => openChat(el.dataset.sid));
    });
  }

  /* ---- 私聊头部状态：只显示在线状态 + 心情（openChat 与 typing 恢复共用） ---- */
  function peerStatusHtml() {
    const pool = (Core.State.data.peerStatusPool || []).map(x => x.text).filter(Boolean);
    const builtin = ['在线', '学习中', '工作中', '摸鱼中', '睡觉中', '吃饭中', '运动中', '逛街中', '发呆中', '想你了'];
    const status = pool.length ? pool[Math.floor(Math.random() * pool.length)]
      : (Core.Probability.roll('activeStatus') ? builtin[Math.floor(Math.random() * builtin.length)] : '离线');
    const online = status !== '离线';
    // TA 此刻的心情：优先自定义心情意图库，库空用内置（与 messaging.js 内置列表一致）
    let moodHtml = '';
    try {
      const moodPool = (Core.State.data.peerMoodPool || []).map(x => x.text).filter(Boolean);
      const MOOD_BUILTIN = [
        '😊 心情不错', '😌 放松中', '🥰 有点想你', '😤 有点小情绪', '🤔 在认真思考', '😴 有点困',
        '🥳 超开心', '😢 有点难过', '🤗 想关心你', '😏 有个小坏主意', '🥺 求抱抱', '😎 状态满分'
      ];
      const mood = moodPool.length ? moodPool[Math.floor(Math.random() * moodPool.length)]
        : MOOD_BUILTIN[Math.floor(Math.random() * MOOD_BUILTIN.length)];
      moodHtml = ` <span class="peer-mood" title="TA 此刻的心情">${escapeHtml(mood)}</span>`;
    } catch (e) {}
    return `<span class="dot-online" style="${online ? '' : 'background:#ccc'}"></span> ${escapeHtml(status)}${moodHtml}`;
  }

  /* ---- 对方正在输入 ---- */

  function openChat(sid) {
    Core.State.currentChatId = sid;
    Core.State.clearUnread(sid);
    document.querySelector('.app')?.classList.add('show-chat');
    document.getElementById('chat-empty').classList.add('hidden');
    document.getElementById('chat-window').classList.remove('hidden');
    const s = Core.State.data.sessions[sid];
    // T20 会话级模式
    s.mode = s.mode || 'online';
    // T22 酒馆模式
    const cw = document.getElementById('chat-window');
    cw.classList.toggle('tavern-mode', !!s.tavern);
    // 酒馆横幅（酒馆模式开启时才显示）
    let bannerEl = cw.querySelector('.tavern-banner');
    if (s.tavern) {
      if (!bannerEl) {
        bannerEl = document.createElement('div');
        bannerEl.className = 'tavern-banner';
        const actChar = typeof Features8 !== 'undefined' && Features8.getActiveCharacter ? Features8.getActiveCharacter() : null;
        const bannerName = actChar ? actChar.name : (s.name || '对话角色');
        const bannerDesc = actChar ? (actChar.description || actChar.personality || '') : '欢迎来到酒馆 · 线下叙述模式推荐开启';
        bannerEl.innerHTML = `<img class="tavern-avatar" src="${s.avatar || AVATARS[0]}" alt=""><div class="tavern-info"><div class="tavern-name">${escapeHtml(bannerName)}</div><div class="tavern-desc">${escapeHtml(String(bannerDesc || '').slice(0, 64))}</div></div>`;
        cw.insertBefore(bannerEl, cw.querySelector('.chat-header'));
      }
    } else if (bannerEl) {
      bannerEl.remove();
    }
    document.getElementById('chat-name').textContent = s.name;
    document.getElementById('chat-avatar').src = s.avatar || AVATARS[0];
    // 聊天头部：状态 + 模式切换标签（标签必须写进同一次 innerHTML，否则会被覆盖丢失）
    const modeTag = (s.mode === 'offline' ? '📖 线下叙述' : '💬 线上') + ' · 点击切换';
    document.getElementById('chat-status').innerHTML =
      (s.type === 'group'
        ? `<span class="dot-online"></span> ${s.members.length} 位成员`
        : peerStatusHtml())
      + ` <span id="chat-mode-tag" class="chat-mode-chip" data-mode-toggle title="线上/线下模式">${modeTag}</span>`;
    renderMessages(sid);
    // 应用界面美化主题（背景图等）
    if (typeof Features8 !== 'undefined' && Features8.applyUiTheme) Features8.applyUiTheme();
    // 通知对方已读
    if (s.type === 'private') {
      const peer = sid.split('__').find(x => x !== Core.State.user.username);
      Core.Sync.send('read', { from: Core.State.user.username, to: peer });
    }
    Messaging.markRead(sid);
    renderSessions(document.getElementById('session-search').value);
    document.getElementById('message-input').focus();
  }

  /* ---- 渲染消息 ---- */
  function renderMessages(sid) {
    const box = document.getElementById('messages');
    const msgs = Core.State.getMessages(sid);
    const me = Core.State.user.username;
    box.innerHTML = msgs.map(m => renderBubble(m, me)).join('');
    box.scrollTop = box.scrollHeight;

    // 绑定操作
    box.querySelectorAll('.msg-row').forEach(row => {
      const mid = row.dataset.mid;
      row.querySelectorAll('[data-action]').forEach(btn => {
        btn.addEventListener('click', (e) => {
          e.stopPropagation();
          const act = btn.dataset.action;
          if (act === 'recall') Messaging.recallMessage(sid, mid);
          if (act === 'quote') Features7.startQuote(sid, mid);
          if (act === 'copy') {
            const m = msgs.find(x => x.id === mid);
            navigator.clipboard.writeText(m.text || '');
            Core.Toast.show('已复制', 'success');
          }
          if (act === 'aiintent') {
            const m = msgs.find(x => x.id === mid);
            if (typeof Features8 !== 'undefined' && Features8.openIntentReading) {
              Features8.openIntentReading({ peerName: Core.State.data.sessions[sid]?.name || m.from, text: m.text || '', mood: m.mood || '' });
            } else {
              Core.Toast.show('AI 功能加载中…', 'error');
            }
          }
          // T19 识图按钮（手动）
          if (act === 'vision') {
            if (typeof Messaging !== 'undefined' && Messaging.visionReply) Messaging.visionReply(sid, mid);
            // 按钮点完即消失
            const btn = row.querySelector('[data-action="vision"]');
            if (btn) btn.remove();
          }
          // 占卜卡片：聊聊这个占卜
          if (act === 'fortchat') {
            if (typeof Features15 !== 'undefined' && Features15.fortuneChat) Features15.fortuneChat(sid, mid);
          }
        });
      });
      // 日记/信件等卡片点开看全文
      row.querySelectorAll('.msg-card[data-detail]').forEach(card => {
        card.addEventListener('click', () => {
          const m = msgs.find(x => x.id === mid);
          if (m && m.detail) Features7.openDetail(m.detail);
        });
      });
      // 头像/昵称提议卡：同意 / 拒绝（分开）
      row.querySelectorAll('[data-prop]').forEach(btn => {
        btn.addEventListener('click', (e) => {
          e.stopPropagation();
          Features7.respondProposal(sid, mid, btn.dataset.prop === 'accept');
        });
      });
      // 点餐卡：接单 / 婉拒
      row.querySelectorAll('[data-fo]').forEach(btn => {
        btn.addEventListener('click', (e) => {
          e.stopPropagation();
          Features4.respondFoodOrder(sid, mid, btn.dataset.fo === 'accept');
        });
      });
      // 图片点击放大
      row.querySelectorAll('.msg-img').forEach(im => {
        im.addEventListener('click', () => Features7.openImage(im.dataset.src || im.src));
      });
    });

    // 语音播放
    box.querySelectorAll('.voice-card').forEach(vc => {
      vc.querySelector('i').addEventListener('click', () => {
        const audio = new Audio(vc.dataset.src);
        audio.play();
      });
    });

    // 红包
    box.querySelectorAll('.redpacket-card').forEach(rp => {
      rp.addEventListener('click', () => Features.openRedPacket(rp.dataset.rpid));
    });

    // 点击撤回消息展开/收起原文
    box.querySelectorAll('[data-recalled]').forEach(el => {
      el.style.cursor = 'pointer';
      el.addEventListener('click', () => {
        const orig = el.querySelector('.recalled-orig');
        const expanded = el.dataset.expanded === '1';
        orig.style.display = expanded ? 'none' : 'inline';
        el.dataset.expanded = expanded ? '0' : '1';
      });
    });

    // 投票
    box.querySelectorAll('.poll-opt').forEach(btn => {
      btn.addEventListener('click', () => {
        Features.votePoll(sid, btn.dataset.poll, Number(btn.dataset.opt));
      });
    });

    // 邀请卡片（对方主动邀请：接受/婉拒）
    box.querySelectorAll('.msg-row').forEach(row => {
      row.querySelectorAll('[data-inv]').forEach(btn => {
        btn.addEventListener('click', (e) => {
          e.stopPropagation();
          Features4.respondInvite(sid, row.dataset.mid, btn.dataset.inv === 'accept');
        });
      });
    });
  }

  function renderBubble(m, me) {
    const isMe = m.from === me;
    const side = isMe ? 'me' : 'other';
    const avatar = isMe
      ? (Core.State.user.avatar || AVATARS[0])
      : (Core.State.data.contacts.find(c => c.username === m.from)?.avatar ||
         Core.Auth.getUser(m.from)?.avatar || AVATARS[0]);
    const fromName = !isMe ? (Core.Auth.getUser(m.from)?.nickname || m.from) : '';

    let content = '';
    if (m.recalled) {
      const orig = m.type === 'text'
        ? escapeHtml(m.text || '')
        : (m.type === 'image' ? '[图片]' : m.type === 'voice' ? '[语音]' : m.type === 'file' ? '[文件]' : `[${m.type || '消息'}]`);
      return `<div class="recalled" data-recalled="${m.id}" data-expanded="0" title="点击查看原文">
        <span class="recalled-text">${isMe ? '你' : fromName} 撤回了一条消息</span>
        <span class="recalled-orig" style="display:none">原文：${orig}</span>
      </div>`;
    }
    // T20 叙述体气泡：TA 的线下回复变成旁白段落样式
    const narrated = !!m.narrated;
    switch (m.type) {
      case 'text':
        content = escapeHtml(m.text).replace(/@(\S+)/g, '<span style="color:var(--c-accent-deep);font-weight:500">@$1</span>');
        break;
      case 'image':
        content = `
          <div class="img-with-vision">
            <img class="msg-img" src="${m.url}" data-src="${m.url}" alt="图片" style="cursor:zoom-in">
            ${m.visionReplied ? '' : `<button type="button" class="vision-btn" data-action="vision"><i class="fas fa-eye"></i> 识图</button>`}
          </div>`;
        break;
      case 'file':
        content = `<a href="${m.url}" download="${m.name}" target="_blank" style="text-decoration:none;color:inherit">
          <div class="file-card"><i class="fas fa-file"></i>
          <div class="file-info"><div class="file-name">${m.name}</div><div class="file-size">${formatSize(m.size)}</div></div></div></a>`;
        break;
      case 'voice':
        content = `<div class="voice-card" data-src="${m.url}"><i class="fas fa-play-circle"></i>
          <div class="voice-wave">${Array.from({length: 14}).map(() => '<span></span>').join('')}</div>
          <span class="voice-duration">${m.duration}"</span></div>`;
        break;
      case 'redpacket':
        content = `<div class="redpacket-card" data-rpid="${m.rpid}"><i class="fas fa-gift"></i>
          <div class="rp-info"><div class="rp-title">${m.title || '红包'}</div><div class="rp-desc">点击领取</div></div></div>`;
        break;
      case 'question':
        content = `<div style="padding:10px 12px;background:rgba(143,163,196,.12);border-radius:10px">
          <i class="fas fa-question-circle" style="color:var(--c-accent-deep)"></i>
          <strong style="margin-left:6px">${escapeHtml(m.question)}</strong>
          ${m.answer ? `<div style="margin-top:6px;color:var(--c-text-soft)">${escapeHtml(m.answer)}</div>` : ''}
        </div>`;
        break;
      case 'poll': {
        const total = (m.options || []).reduce((n, o) => n + (o.voters || []).length, 0);
        const myVote = (m.options || []).findIndex(o => (o.voters || []).includes(me));
        content = `<div class="poll-card">
          <div class="poll-q"><i class="fas fa-square-poll-vertical"></i> ${escapeHtml(m.question)}</div>
          <div class="poll-opts">
            ${(m.options || []).map((o, i) => {
              const cnt = (o.voters || []).length;
              const pct = total ? Math.round(cnt / total * 100) : 0;
              const picked = o.voters.includes(me);
              return `<button class="poll-opt ${picked ? 'picked' : ''}" data-poll="${m.id}" data-opt="${i}">
                <span class="poll-opt-text">${String.fromCharCode(65 + i)}. ${escapeHtml(o.text)}${picked ? ' <i class="fas fa-check"></i>' : ''}</span>
                <span class="poll-bar"><span class="poll-bar-fill" style="width:${pct}%"></span></span>
                <span class="poll-cnt">${cnt}票 · ${pct}%</span>
              </button>`;
            }).join('')}
          </div>
          <div class="poll-foot">${total} 人参与${myVote >= 0 ? ' · 已投给 ' + String.fromCharCode(65 + myVote) : ' · 点击选项投票'}</div>
        </div>`;
        break;
      }
      case 'card':
        content = `<div class="msg-card ${m.detail ? 'openable' : ''}" ${m.detail ? 'data-detail="1"' : ''}>
          ${m.cardIcon ? `<i class="fas ${m.cardIcon} msg-card-icon"></i>` : ''}
          ${m.cardTitle ? `<div class="msg-card-title">${escapeHtml(m.cardTitle)}</div>` : ''}
          ${(m.lines || []).map(l => `<div class="msg-card-line">${escapeHtml(l)}</div>`).join('')}
          ${m.detail ? '<div class="msg-card-more"><i class="fas fa-book-open"></i> 点击查看全文</div>' : ''}
        </div>`;
        break;
      case 'link': {
        const p = m.platform || { icon: 'fa-link', name: '链接', color: '#8fa3c4' };
        content = `<a class="msg-link-card" href="${escapeHtml(m.url)}" target="_blank" rel="noopener">
          <span class="msg-link-icon" style="background:${p.color}"><i class="fas ${p.icon}"></i></span>
          <span class="msg-link-main">
            <span class="msg-link-title">${escapeHtml(m.title || p.name + '链接')}</span>
            <span class="msg-link-host">${escapeHtml(m.host || m.url)}</span>
          </span>
          <i class="fas fa-arrow-up-right-from-square msg-link-go"></i>
        </a>`;
        break;
      }
      case 'proposal': {
        const isAvatar = m.propKind === 'avatar';
        const foot = m.propStatus === 'accepted'
          ? '<div class="invite-foot ok"><i class="fas fa-check"></i> 你已同意，资料已更新</div>'
          : m.propStatus === 'rejected'
            ? '<div class="invite-foot no"><i class="fas fa-xmark"></i> 你已拒绝</div>'
            : `<div class="invite-actions">
                <button class="invite-btn accept" data-prop="accept"><i class="fas fa-check"></i> 同意</button>
                <button class="invite-btn reject" data-prop="reject">拒绝</button>
              </div>`;
        const preview = isAvatar
          ? `<img class="prop-avatar-img" src="${m.propValue}" alt="头像">`
          : `<div class="prop-nick-text">${escapeHtml(m.propValue || '')}</div>`;
        content = `<div class="msg-card proposal-card">
          ${m.cardIcon ? `<i class="fas ${m.cardIcon} msg-card-icon"></i>` : ''}
          ${m.cardTitle ? `<div class="msg-card-title">${escapeHtml(m.cardTitle)}</div>` : ''}
          <div class="prop-preview ${isAvatar ? 'is-avatar' : 'is-nick'}">${preview}</div>
          ${(m.lines || []).map(l => `<div class="msg-card-line">${escapeHtml(l)}</div>`).join('')}
          ${foot}
        </div>`;
        break;
      }
      case 'foodOrder': {
        const mine = isMe;
        const foot = m.orderStatus === 'accepted'
          ? `<div class="invite-foot ok"><i class="fas fa-check"></i> ${mine ? 'TA 已接单' : '你已接单'}</div>`
          : m.orderStatus === 'rejected'
            ? `<div class="invite-foot no"><i class="fas fa-xmark"></i> ${mine ? 'TA 婉拒了' : '你已婉拒'}</div>`
            : mine
              ? '<div class="invite-foot wait"><i class="far fa-clock"></i> 等待TA接单…</div>'
              : `<div class="invite-actions">
                  <button class="invite-btn accept" data-fo="accept"><i class="fas fa-utensils"></i> 接单</button>
                  <button class="invite-btn reject" data-fo="reject">婉拒</button>
                </div>`;
        content = `<div class="msg-card food-card">
          ${m.cardIcon ? `<i class="fas ${m.cardIcon} msg-card-icon"></i>` : ''}
          ${m.cardTitle ? `<div class="msg-card-title">${escapeHtml(m.cardTitle)}</div>` : ''}
          <div class="food-dish">🍽️ ${escapeHtml(m.dish || '')}</div>
          ${(m.lines || []).slice(1).map(l => `<div class="msg-card-line">${escapeHtml(l)}</div>`).join('')}
          ${foot}
        </div>`;
        break;
      }
      case 'invite': {
        const st = m.invStatus;
        const foot = st === 'accepted'
          ? '<div class="invite-foot ok"><i class="fas fa-check"></i> 已接受邀请</div>'
          : st === 'rejected'
            ? '<div class="invite-foot no"><i class="fas fa-xmark"></i> 已婉拒</div>'
            : `<div class="invite-actions">
                <button class="invite-btn accept" data-inv="accept"><i class="fas fa-check"></i> 接受</button>
                <button class="invite-btn reject" data-inv="reject">婉拒</button>
              </div>`;
        content = `<div class="msg-card invite-card">
          ${m.cardIcon ? `<i class="fas ${m.cardIcon} msg-card-icon"></i>` : ''}
          ${m.cardTitle ? `<div class="msg-card-title">${escapeHtml(m.cardTitle)}</div>` : ''}
          ${(m.lines || []).map(l => `<div class="msg-card-line">${escapeHtml(l)}</div>`).join('')}
          ${foot}
        </div>`;
        break;
      }
      case 'fortune': {
        content = `<div class="msg-card fortune-card">
          ${m.cardIcon ? `<i class="fas ${m.cardIcon} msg-card-icon"></i>` : ''}
          ${m.cardTitle ? `<div class="msg-card-title">${escapeHtml(m.cardTitle)}</div>` : ''}
          ${m.fortKind ? `<div class="msg-card-line">🔮 ${escapeHtml(m.fortKind)}${m.question ? ` · 问：${escapeHtml(m.question)}` : ''}</div>` : ''}
          <div class="f15-fortune-cards">${(m.fortCards || []).map(c => `<span class="f15-fortune-chip">${escapeHtml(c)}</span>`).join('')}</div>
          ${m.fortReading ? `<div class="f15-fortune-reading">${escapeHtml(String(m.fortReading).slice(0, 90))}</div>` : ''}
          <div class="invite-actions"><button class="invite-btn accept" data-action="fortchat"><i class="fas fa-comments"></i> 聊聊这个占卜</button></div>
        </div>`;
        break;
      }
      case 'system':
        return `<div class="recalled">${m.text}</div>`;
      default:
        content = `[${m.type}]`;
    }

    const statusHtml = isMe && m.type === 'text' ? `
      <span class="msg-status">
        ${m.status === 'sending' ? '<i class="far fa-clock sending"></i>' : ''}
        ${m.status === 'sent' ? '<i class="fas fa-check sent"></i>' : ''}
        ${m.status === 'read' ? '<i class="fas fa-check-double read"></i>' : ''}
      </span>` : '';

    const actions = `
      <div class="msg-actions">
        <button data-action="quote"><i class="fas fa-reply"></i> 引用</button>
        <button data-action="copy"><i class="fas fa-copy"></i> 复制</button>
        ${!isMe && m.type === 'text' ? '<button data-action="aiintent"><i class="fas fa-wand-magic-sparkles"></i> 解读意图</button>' : ''}
        ${isMe ? '<button data-action="recall"><i class="fas fa-undo"></i> 撤回</button>' : ''}
      </div>`;

    const quoteHtml = m.quote ? Features7.quoteHtml(m.quote) : '';

    // 心情状态意图标签（仅对方 text 消息）
    const moodHtml = (!isMe && m.mood && m.type === 'text')
      ? `<div class="msg-mood"><i class="fas fa-face-smile"></i> ${escapeHtml(m.mood)}</div>`
      : '';

    return `
      <div class="msg-row ${side}${narrated ? ' narrated-row' : ''}" data-mid="${m.id}">
        <img class="avatar" src="${avatar}" alt="">
        <div class="bubble-wrap">
          ${!isMe && fromName ? `<div style="font-size:11px;color:var(--c-text-soft);margin-bottom:2px">${fromName}</div>` : ''}
          <div class="bubble${narrated ? ' narrated-bubble' : ''}">${quoteHtml}${content}</div>${moodHtml}
          <div class="msg-meta">${fmtTime(m.time)} ${statusHtml}</div>
          ${actions}
        </div>
      </div>`;
  }

  function escapeHtml(s) {
    const d = document.createElement('div');
    d.textContent = s || '';
    return d.innerHTML;
  }

  function formatSize(bytes) {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1048576) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / 1048576).toFixed(1) + ' MB';
  }

  /* ---- 正在输入（计数器支持多条并发，配对调用 show/hide） ---- */
  let typingCnt = 0, typingTimer = null;
  function showTyping(from, typing) {
    const el = document.getElementById('typing-indicator');
    if (!el) return;
    if (typing) {
      typingCnt++;
      const name = Core.Auth.getUser(from)?.nickname
        || (Core.State.data.contacts || []).find(c => c.username === from)?.nickname || from;
      el.innerHTML = `<span style="margin-right:6px;color:var(--c-text-soft)">${name} 正在输入</span><span></span><span></span><span></span>`;
      el.classList.add('show');
      // 兜底 10s 自动隐藏，防配对遗漏卡死
      clearTimeout(typingTimer);
      typingTimer = setTimeout(() => { typingCnt = 0; el.classList.remove('show'); }, 10000);
    } else {
      typingCnt = Math.max(0, typingCnt - 1);
      if (typingCnt === 0) { clearTimeout(typingTimer); el.classList.remove('show'); }
    }
  }

  /* ---- 模态框 ---- */
  function modal(opts) {
    opts = opts || {};
    // 小手机桥接：手机壳打开时，功能弹窗优先渲染为手机内全屏页（opts.raw=true 可跳过）
    if (!opts.raw && typeof Features8 !== 'undefined' && Features8.bridgePhoneModal) {
      const bridged = Features8.bridgePhoneModal(opts);
      if (bridged) return bridged;
    }
    const { title, body, footer, size = '', onClose } = opts;
    const root = document.getElementById('modal-root');
    const overlay = document.createElement('div');
    overlay.className = 'modal-overlay';
    overlay.innerHTML = `
      <div class="modal ${size}">
        <div class="modal-header">
          <div class="modal-title">${title}</div>
          <button class="modal-close"><i class="fas fa-times"></i></button>
        </div>
        <div class="modal-body">${body}</div>
        ${footer ? `<div class="modal-footer">${footer}</div>` : ''}
      </div>`;
    root.appendChild(overlay);
    overlay.querySelector('.modal-close').addEventListener('click', () => close());
    overlay.addEventListener('click', (e) => { if (e.target === overlay) close(); });
    function close() { overlay.remove(); onClose && onClose(); }
    return { overlay, close };
  }

  /* ---- 刷新 ---- */
  function refresh() {
    if (!Core.State.user) return;
    renderSessions(document.getElementById('session-search')?.value || '');
    if (Core.State.currentChatId) renderMessages(Core.State.currentChatId);
  }

  return { AVATARS, initAvatarPicker, renderSessions, openChat, renderMessages, showTyping, modal, refresh, fmtTime, escapeHtml };
})();
