/* ============ 私语 · 消息模块 ============ */
const Messaging = (() => {
  let typingTimer = null;
  const pick = (a) => a[Math.floor(Math.random() * a.length)];

  /* ---- T20 线下模式：TA 回复转为小说式叙述体 ---- */
  const NARR_ACTS = ['他抬起头', '他放下手机', '他轻笑一声', '他顿了顿', '他看过来', '他揉了揉你的头发', '他凑近了些'];
  function narratizeText(text) {
    return `*${pick(NARR_ACTS)}，轻声开口。「${text}」*`;
  }

  /* ---- T19 聊天识图：根据图片 URL 中的关键词生成识别描述 ---- */
  function visionKeywords(url) {
    try {
      const u = new URL(url, location.href);
      const p = u.searchParams && u.searchParams.get('prompt');
      if (p) return decodeURIComponent(p);
    } catch (e) { }
    return '';
  }
  function visionDescribe(url) {
    const kw = visionKeywords(url);
    const THEME = [
      ['天空|日落|晚霞|云|黄昏|天台', '（盯着图看了一会儿）这片天空的颜色好温柔，像把黄昏揉碎了洒上去的。'],
      ['海|浪|沙滩|日出|海边', '（把图片放大看了半天）是海边吧！隔着屏幕都闻到海风的味道了。'],
      ['猫|狗|宠物|兔|柴', '（眼睛一下子亮了）这个小家伙也太可爱了吧！它看镜头的样子好乖。'],
      ['饭|早餐|料理|食|菜|蛋糕|奶茶|咖啡|汽水|夜宵', '（看饿了……）这个看起来好好吃！拍得也很有食欲，下次带我去吃。'],
      ['雨|巷|路灯|夜|便利店', '（安静地看了几秒）这张好有氛围感，像电影里的一个镜头。'],
      ['花|植物|树|叶子|草|阳台', '（凑近看了看）拍得好清新，这个绿看着就很治愈。']
    ];
    for (const [re, desc] of THEME) {
      try { if (new RegExp(re).test(kw)) return desc; } catch (e) { }
    }
    return pick([
      '（点开图片认真看了看）这张构图不错诶，你拍的？',
      '（看了好一会儿）颜色和光影都很舒服，收藏了！',
      '（放大看了看细节）哇，这个瞬间抓得真好。',
      '（看完图片）很好看！讲讲拍这张时候的故事？'
    ]);
  }
  /* 识图回复：auto = 图片发出后自动触发；手动按钮复用同一入口 */
  function visionReply(sid, msgId) {
    const s = Core.State.data.sessions[sid];
    const m = Core.State.getMessages(sid).find(x => x.id === msgId);
    if (!s || !m || m.type !== 'image' || m.visionReplied) return;
    const peer = s.type === 'private' ? s.members.find(x => x !== Core.State.user.username) : null;
    if (!peer) return;
    m.visionReplied = true;
    Core.State.save();
    setTimeout(() => {
      Core.State.addMessage(sid, {
        id: Core.uid(), from: peer, to: Core.State.user.username, type: 'text',
        text: visionDescribe(m.url), time: Core.now(), status: 'delivered', vision: true
      });
      if (Core.State.currentChatId === sid) UI.renderMessages(sid);
      UI.renderSessions(document.getElementById('session-search')?.value || '');
    }, 700 + Math.random() * 1000);
  }

  function init() {
    const input = document.getElementById('message-input');
    const sendBtn = document.getElementById('btn-send');

    // 自适应高度
    input.addEventListener('input', () => {
      input.style.height = 'auto';
      input.style.height = Math.min(input.scrollHeight, 120) + 'px';
    });

    // 回车发送
    input.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        send();
      }
    });

    sendBtn.addEventListener('click', send);

    // 正在输入
    input.addEventListener('input', () => {
      const sid = Core.State.currentChatId;
      if (!sid) return;
      const s = Core.State.data.sessions[sid];
      if (s.type === 'private') {
        const peer = sid.split('__').find(x => x !== Core.State.user.username);
        Core.Sync.send('typing', { from: Core.State.user.username, to: peer, typing: true });
        clearTimeout(typingTimer);
        typingTimer = setTimeout(() => {
          Core.Sync.send('typing', { from: Core.State.user.username, to: peer, typing: false });
        }, 2000);
      }
    });
  }

  function send() {
    const input = document.getElementById('message-input');
    const text = input.value.trim();
    if (!text) return;
    const sid = Core.State.currentChatId;
    if (!sid) return;

    const s = Core.State.data.sessions[sid];
    const msg = {
      id: Core.uid(),
      from: Core.State.user.username,
      to: s.type === 'group' ? sid : s.members.find(x => x !== Core.State.user.username),
      type: 'text',
      text,
      time: Core.now(),
      status: 'sending'
    };
    // 引用回复（若回复条处于激活状态）
    if (typeof Features7 !== 'undefined') { const q = Features7.takeQuote(); if (q) msg.quote = q; }
    // TA 好奇提问的自动回显：没手动引用时，我的回复自动带上 TA 最近一个未回答的问题
    let askMsg = null;
    if (!msg.quote && s.type === 'private') {
      const msgs = Core.State.getMessages(sid);
      askMsg = [...msgs].reverse().find(x => x.from !== Core.State.user.username && x.ask && !x.recalled) || null;
      if (askMsg) {
        const name = Core.Auth.getUser(askMsg.from)?.nickname
          || (Core.State.data.contacts || []).find(c => c.username === askMsg.from)?.nickname || askMsg.from;
        msg.quote = { mid: askMsg.id, from: askMsg.from, name, type: 'text', text: askMsg.text || '', url: '' };
      }
    }

    Core.State.addMessage(sid, msg);
    // 问题已被回答，清除标记，避免后续回复继续引用
    if (askMsg) Core.State.updateMessage(sid, askMsg.id, { ask: 0 });
    input.value = '';
    input.style.height = 'auto';
    UI.renderMessages(sid);
    UI.renderSessions(document.getElementById('session-search').value);

    // 发送动效
    const btn = document.getElementById('btn-send');
    btn.classList.add('sending');
    setTimeout(() => btn.classList.remove('sending'), 400);

    // 模拟发送 -> 已送达
    setTimeout(() => {
      msg.status = 'sent';
      Core.State.updateMessage(sid, msg.id, { status: 'sent' });
      UI.renderMessages(sid);

      // 跨标签页发送给对方
      if (s.type === 'private') {
        Core.Sync.send('message', {
          from: msg.from, to: msg.to, type: msg.type, text: msg.text, time: msg.time, quote: msg.quote
        });
      }

      // 模拟自动回复 (基于概率)
      if (s.type === 'private' && Core.Probability.roll('autoReply')) {
        simulateReply(sid, msg.to);
      }
    }, 300);
  }

  /* 模拟对方回复（演示用） */
  function simulateReply(sid, peer) {
    const delay = Core.Probability.replyDelayMs();
    const showTyping = Core.Probability.roll('typingShow');

    if (showTyping) {
      setTimeout(() => UI.showTyping(peer, true), delay * 0.3);
    }

    setTimeout(() => {
      UI.showTyping(peer, false);
      // 用户要求：对方回复完全使用「我添加的字卡」内容；没有可用字卡时才用兜底短句
      let reply;
      const cards = Features5.cardRepliesFor ? Features5.cardRepliesFor(peer) : [];
      if (cards.length) {
        reply = cards[Math.floor(Math.random() * cards.length)];
      } else {
        const replies = [
          '嗯嗯，我在听～', '好的呀', '哈哈哈有意思', '真的吗？', '我也这么觉得',
          '抱抱你 🤗', '今天过得怎么样？', '想你了', '早点休息哦', '收到！',
          '哇塞！', '这个想法不错', '我有点不懂，能再说一遍吗？', '好嘞～'
        ];
        reply = replies[Math.floor(Math.random() * replies.length)];
        // 成年模式：无字卡兜底时 45% 概率用亲密回复
        if (typeof Features8 !== 'undefined' && Features8.isAdult && Features8.isAdult() && Math.random() < 0.45) {
          reply = Features8.adultPick();
        }
      }

      // 组词造句：频率开启时，把 2~4 个字卡/短句用连接词拼成一句
      const d0 = Core.State.data;
      const mwProb = (d0.peerFreq?.mergeWords || 'off') === 'off' ? 0
        : (typeof Features4 !== 'undefined' && Features4.freqProb) ? Features4.freqProb(d0.peerFreq.mergeWords) : 0;
      if (mwProb > 0 && Math.random() < mwProb && cards.length >= 2) {
        const MERGE_CONNECTORS = ['，而且', '，然后', '，接着', '，另外', '，顺便说', '，对了', '，还有', '，同时'];
        const n = Math.min(cards.length, 2 + Math.floor(Math.random() * 3)); // 2~4 张
        const picked = [];
        const pool = [...cards];
        for (let i = 0; i < n; i++) {
          const idx = Math.floor(Math.random() * pool.length);
          picked.push(pool.splice(idx, 1)[0]);
        }
        // 清理句尾标点，用连接词拼接
        const parts = picked.map(s => s.replace(/[。！？!?~～\s]+$/, '').trim()).filter(Boolean);
        if (parts.length >= 2) {
          let merged = parts[0];
          for (let i = 1; i < parts.length; i++) {
            merged += MERGE_CONNECTORS[Math.floor(Math.random() * MERGE_CONNECTORS.length)] + parts[i];
          }
          reply = merged + ['～', '！', '。', '呢', '呀', '哦'][Math.floor(Math.random() * 6)];
        }
      }

      // 发送回复的闭包（统一处理心情/已读/渲染/主动触发）
      const sendReply = (text) => {
        // T20：线下模式 → 叙述体
        const sess = Core.State.data.sessions[sid];
        const finalText = (sess && sess.mode === 'offline') ? narratizeText(text) : text;
        const msg = {
          id: Core.uid(),
          from: peer,
          to: Core.State.user.username,
          type: 'text',
          text: finalText,
          time: Core.now(),
          status: 'delivered',
          narrated: (sess && sess.mode === 'offline') || false
        };
        // 心情状态意图检测：从自定义库挑选（库空用内置），写入 m.mood
        const d = Core.State.data;
        const moodPool = (d.peerMoodPool || []).map(x => x.text).filter(Boolean);
        const MOOD_BUILTIN = [
          '😊 心情不错，想和你分享', '😌 放松中，随便聊聊', '🥰 有点想你', '😤 有点小情绪，想吐槽',
          '🤔 在认真思考', '😴 有点困但想陪你', '🥳 今天超开心', '😢 有点难过想被安慰',
          '🤗 想关心你', '😏 有个小坏主意', '🥺 求安慰求抱抱', '😎 状态满分'
        ];
        // 成年模式：心情意图追加腻歪标签
        if (typeof Features8 !== 'undefined' && Features8.isAdult && Features8.isAdult()) {
          MOOD_BUILTIN.push('🥵 有点上头，想你', '😈 想对你使坏', '💋 想亲你一口', '🔥 今晚特别想你');
        }
        if (Math.random() < 0.75) {
          msg.mood = moodPool.length ? moodPool[Math.floor(Math.random() * moodPool.length)]
            : MOOD_BUILTIN[Math.floor(Math.random() * MOOD_BUILTIN.length)];
        }
        Core.State.addMessage(sid, msg);
        if (Core.State.currentChatId === sid) {
          msg.status = 'read';
          Core.State.updateMessage(sid, msg.id, { status: 'read' });
        }
        UI.renderMessages(sid);
        UI.renderSessions(document.getElementById('session-search').value);
        // TA 主动撤回：按「TA 撤回消息」频率，发出后 3~10 秒撤回（原文保留，点击可查看）
        const recallRaw = d.peerFreq?.peerRecall || 'off';
        const recallProb = (typeof Features4 !== 'undefined' && Features4.freqProb) ? Features4.freqProb(recallRaw) : 0;
        if (recallProb > 0 && Math.random() < recallProb) {
          setTimeout(() => {
            const still = Core.State.getMessages(sid).find(x => x.id === msg.id);
            if (still && !still.recalled) {
              still.recalled = true;
              Core.State.save();
              if (Core.State.currentChatId === sid) {
                UI.renderMessages(sid);
                UI.renderSessions(document.getElementById('session-search').value);
              }
            }
          }, 3000 + Math.random() * 7000);
        }
        Features4.peerProactiveTrigger(sid, peer);
        if (Core.Probability.roll('readReceipt')) {
          Core.Sync.send('read', { from: Core.State.user.username, to: peer });
        }
      };

      // 世界书：有活跃角色 + AI 已配置 → 用角色设定生成角色化回复
      const activeChar = typeof Features8 !== 'undefined' && Features8.getActiveCharacter ? Features8.getActiveCharacter() : null;
      const aiCfg = Core.State.data.aiCfg || {};
      if (activeChar && aiCfg.url && aiCfg.key && typeof Features8 !== 'undefined' && Features8.aiChat) {
        const msgs = Core.State.getMessages(sid).slice(-6);
        const aiMessages = [{ role: 'system', content: Features8.worldBookSystemPrompt() }];
        msgs.forEach(m => {
          const role = m.from === Core.State.user.username ? 'user' : 'assistant';
          aiMessages.push({ role, content: m.text || '' });
        });
        Features8.aiChat(aiMessages).then(sendReply).catch(() => sendReply(reply));
      } else {
        sendReply(reply);
      }
    }, delay);
  }

  /* 标记当前会话消息为已读 */
  function markRead(sid) {
    const msgs = Core.State.getMessages(sid);
    msgs.forEach(m => {
      if (m.to === Core.State.user.username && m.status !== 'read') {
        m.status = 'read';
      }
    });
    Core.State.save();
    UI.renderMessages(sid);
  }

  /* 批量更新状态 */
  function markMessagesStatus(sid, status) {
    const msgs = Core.State.getMessages(sid);
    msgs.forEach(m => {
      if (m.from === Core.State.user.username) m.status = status;
    });
    Core.State.save();
    if (Core.State.currentChatId === sid) UI.renderMessages(sid);
  }

  /* 撤回消息 (2分钟内) */
  function recallMessage(sid, msgId) {
    const msgs = Core.State.getMessages(sid);
    const m = msgs.find(x => x.id === msgId);
    if (!m) return;
    if (Core.now() - m.time > 120000) {
      Core.Toast.show('只能撤回2分钟内的消息', 'error');
      return;
    }
    m.recalled = true;
    Core.State.save();
    UI.renderMessages(sid);
    Core.Toast.show('已撤回', 'success');
  }

  /* 发送任意类型消息 */
  function sendMessage(payload) {
    const sid = Core.State.currentChatId;
    if (!sid) return null;
    const s = Core.State.data.sessions[sid];
    const msg = {
      id: Core.uid(),
      from: Core.State.user.username,
      to: s.type === 'group' ? sid : s.members.find(x => x !== Core.State.user.username),
      time: Core.now(),
      status: 'sent',
      ...payload
    };
    // 图片/表情包/颜文字/卡片等也支持带引用
    if (!msg.quote && typeof Features7 !== 'undefined') { const q = Features7.takeQuote(); if (q) msg.quote = q; }
    // 链接卡片归一化（调用方未带平台信息时自动识别）
    if (msg.type === 'link' && msg.url) {
      if (!msg.platform && typeof Features7 !== 'undefined' && Features7.detectPlatform) {
        msg.platform = Features7.detectPlatform(msg.url);
      }
      if (!msg.host) { try { msg.host = new URL(msg.url).hostname.replace(/^www\./, ''); } catch (e) { msg.host = msg.url; } }
      if (!msg.title) msg.title = (msg.platform && msg.platform.name ? msg.platform.name : '网页') + '分享';
    }
    Core.State.addMessage(sid, msg);
    UI.renderMessages(sid);
    UI.renderSessions(document.getElementById('session-search').value);
    // T19：图片消息 → TA 自动识图回复（手动按钮走 Messaging.visionReply）
    if (msg.type === 'image' && s.type === 'private') {
      setTimeout(() => visionReply(sid, msg.id), 1600 + Math.random() * 2400);
    }
    // 跨标签页同步（私聊）
    if (s.type === 'private') Core.Sync.send('message', msg);
    return msg;
  }

  return { init, send, recallMessage, markRead, markMessagesStatus, sendMessage, simulateReply, visionReply, narratizeText };
})();
