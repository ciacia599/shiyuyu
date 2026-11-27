/* ============ 私语 · 第四十二批扩展 (角色卡/模拟器/异世界/文游/论坛/学习文档导入) ============ */
const Features11 = (() => {

  const esc = (s) => UI.escapeHtml(String(s ?? ''));

  /* ==================== 数据惰性初始化 ==================== */
  const NETIZENS = ['晚风', '拾星子', '橘子海', 'Momo', '山间雾', '一杯冰美式', '路过蜻蜓', '白羊小羊', '深夜修勾', '半岛铁盒', '雾都夜话', '半颗糖'];

  function defaultBoards() {
    return [
      { id: 'bd1', name: '综合' }, { id: 'bd2', name: '情感' },
      { id: 'bd3', name: '日常' }, { id: 'bd4', name: '树洞' }
    ];
  }
  function defaultPosts() {
    const t = Date.now();
    const mk = (id, board, title, body, by, likes, replies, dt) => ({
      id, board, title, body, by, likes, hot: likes > 40, t: t - dt * 3600000,
      replies: replies.map((r, i) => ({ id: id + 'r' + i, by: r[0], text: r[1], t: t - (dt - i) * 3600000 }))
    });
    return [
      mk('fp1', 'bd2', '异地恋最后一个电话，我们都沉默了', '他说"要不就这样吧"的时候，我盯着天花板看了很久。其实早就知道会有这一天，只是没想到这么平静。', '晚风', 87, [['拾星子', '抱抱楼主，会过去的'], ['Momo', '沉默比争吵更让人难过'], ['橘子海', '三年异地路过，懂这种感觉']], 26),
      mk('fp2', 'bd3', '今天自己做的饭，成就感拉满', '第一次尝试可乐鸡翅，虽然有点糊但是味道意外不错！附图（想象它很好看）', '白羊小羊', 45, [['一杯冰美式', '可乐鸡翅永远的神'], ['深夜修勾', '糊一点才香！']], 8),
      mk('fp3', 'bd4', '树洞：工作压力好大，不敢和家里说', '连续加班一个月了，每天回家倒头就睡。爸妈打电话来还要装作很轻松的样子。', '山间雾', 63, [['雾都夜话', '辛苦了，注意身体'], ['半颗糖', '找个周末好好睡一觉吧'], ['路过蜻蜓', '摸摸头，你不是一个人']], 15),
      mk('fp4', 'bd1', '大家最近在追什么剧？求推荐', '剧荒了，什么类型都可以，最好是不用动脑子的下饭剧。', 'Momo', 32, [['半岛铁盒', '《甄嬛传》永远的神'], ['拾星子', '最近那个悬疑剧不错']], 5),
      mk('fp5', 'bd2', '和 Crush 对视了一眼，心跳到现在', '在图书馆，抬头的时候正好对上 TA 的视线，两个人都愣了一下然后各自低头。啊啊啊啊', '橘子海', 58, [['晚风', '青春啊——'], ['山间雾', '快去要联系方式！']], 3),
      mk('fp6', 'bd3', '养了三年的多肉终于开花了', '听说多肉开花很难得，赶紧拍照记录一下。三年了，像个老母亲一样欣慰。', '一杯冰美式', 29, [['白羊小羊', '接好运！'], ['深夜修勾', '我家那盆只会徒长']], 11),
      mk('fp7', 'bd4', '失眠夜聊：你们睡不着的时候都在想什么', '凌晨三点，盯着天花板数羊数到怀疑人生。', '雾都夜话', 41, [['晚风', '在想明天早餐吃什么'], ['Momo', '想一些很远的以后']], 19),
      mk('fp8', 'bd1', '新人报道！这个论坛氛围怎么样', '刚来的萌新，请大家多多关照～有什么版规需要注意的吗', '半岛铁盒', 12, [['拾星子', '欢迎欢迎！'], ['半颗糖', '树洞区很好哭，慎入']], 1)
    ];
  }

  function ed() {
    const d = Core.State.data;
    if (!d.charCards) d.charCards = [];           // {id,name,desc,personality,scenario,firstMes,mesExample,avatar,t}
    if (!d.simulators) d.simulators = [];         // {id,name,personality,bg,style,msgs:[{role,text,t}],t}
    if (!d.isekai) d.isekai = { worlds: [], runs: {} }; // worlds:[{id,name,bg,rule,myRole,taRole,tone,t}] runs:{wid:[{who,text,t}]}
    if (!d.textGames) d.textGames = [];           // {id,title,desc,start,nodes:[{id,title,text,opts:[{t,to}]}]}
    if (!d.textGameSaves) d.textGameSaves = {};   // {gameId:nodeId}
    if (!d.forum) d.forum = { boards: defaultBoards(), posts: defaultPosts() };
    return d;
  }

  /* ==================== 工具 ==================== */
  const hashStr = (s) => { let h = 0; for (let i = 0; i < String(s).length; i++) h = (h * 31 + String(s).charCodeAt(i)) >>> 0; return h; };
  const pick = (a) => a[Math.floor(Math.random() * a.length)];
  const pickN = (a, n) => { const c = [...a]; const r = []; while (r.length < n && c.length) r.push(c.splice(Math.floor(Math.random() * c.length), 1)[0]); return r; };
  const fmtT = (t) => { const m = new Date(t); return `${m.getMonth() + 1}-${m.getDate()} ${String(m.getHours()).padStart(2, '0')}:${String(m.getMinutes()).padStart(2, '0')}`; };
  const AVATARS = () => (UI.AVATARS && UI.AVATARS.length ? UI.AVATARS : ['']);

  /* 承载：手机内全屏 App 页优先（features8 视图栈），非手机模式兜底为弹窗 */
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

  /* 文件选择（文本） */
  function pickFileText(accept, cb) {
    const inp = document.createElement('input');
    inp.type = 'file'; inp.accept = accept; inp.style.display = 'none';
    document.body.appendChild(inp);
    inp.addEventListener('change', () => {
      const f = inp.files[0]; inp.remove();
      if (!f) return;
      const rd = new FileReader();
      rd.onload = () => cb(String(rd.result || ''), f.name || '导入文件');
      rd.onerror = () => Core.Toast.show('文件读取失败', 'error');
      rd.readAsText(f);
    });
    inp.click();
  }
  /* 文件选择（二进制，PDF 用） */
  function pickFileBuf(accept, cb) {
    const inp = document.createElement('input');
    inp.type = 'file'; inp.accept = accept; inp.style.display = 'none';
    document.body.appendChild(inp);
    inp.addEventListener('change', () => {
      const f = inp.files[0]; inp.remove();
      if (!f) return;
      const rd = new FileReader();
      rd.onload = () => cb(rd.result, f.name || '文档.pdf');
      rd.onerror = () => Core.Toast.show('文件读取失败', 'error');
      rd.readAsArrayBuffer(f);
    });
    inp.click();
  }
  function loadScript(src) {
    return new Promise((res, rej) => {
      const s = document.createElement('script');
      s.src = src; s.onload = res; s.onerror = () => rej(new Error('script load fail'));
      document.head.appendChild(s);
    });
  }
  async function extractPdfText(buf) {
    if (typeof window.pdfjsLib === 'undefined') {
      await loadScript('https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js');
      window.pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
    }
    const pdf = await window.pdfjsLib.getDocument({ data: buf }).promise;
    let out = '';
    for (let p = 1; p <= pdf.numPages; p++) {
      const page = await pdf.getPage(p);
      const tc = await page.getTextContent();
      out += tc.items.map(it => it.str).join('') + '\n';
    }
    return out;
  }
  function downloadJson(obj, filename) {
    const blob = new Blob([JSON.stringify(obj, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob); a.download = filename;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 3000);
  }

  /* ==================== 角色卡 ==================== */
  const CC_FIELDS = [
    { k: 'name', label: '名称', ph: '角色名（必填）', required: true },
    { k: 'desc', label: '描述', ph: '外貌 / 身份 / 一句话介绍', area: true },
    { k: 'personality', label: '性格', ph: '如：温柔内敛，熟悉后有点毒舌', area: true },
    { k: 'scenario', label: '背景 / 场景', ph: '世界观，以及你们相遇的场景', area: true },
    { k: 'firstMes', label: '开场白', ph: 'TA 对你说的第一句话', area: true },
    { k: 'mesExample', label: '示例对话', ph: '你：…\nTA：…', area: true }
  ];
  const CC_STEPS = [
    { name: '基础', fields: ['name', 'desc'] },
    { name: '性格', fields: ['personality'] },
    { name: '背景', fields: ['scenario'] },
    { name: '对话', fields: ['firstMes', 'mesExample'] }
  ];

  function mapCharJson(j) {
    const c = (j && typeof j === 'object' && j.data && typeof j.data === 'object') ? j.data : (j || {});
    return {
      name: c.name || '', desc: c.description || c.desc || '',
      personality: c.personality || '', scenario: c.scenario || '',
      firstMes: c.first_mes || c.firstMes || c.greeting || '',
      mesExample: c.mes_example || c.mesExample || ''
    };
  }

  function openCharCard() {
    const d = ed();
    mount({
      title: '🪪 角色卡', icon: 'fa-address-card',
      render: (overlay, api) => {
        overlay.innerHTML = `
        <div class="f2-chip-row" style="margin-bottom:10px">
          <button class="btn-primary" id="cc-new" style="flex:1"><i class="fas fa-wand-magic-sparkles"></i> 向导创建</button>
          <button class="btn-ghost" id="cc-import" style="flex:1"><i class="fas fa-file-import"></i> 导入文件</button>
        </div>
        <div id="cc-list"></div>`;
        const list = overlay.querySelector('#cc-list');
        function renderList() {
          list.innerHTML = d.charCards.length ? d.charCards.map(c => `
            <div class="f11-post" data-cc="${c.id}">
              <div style="display:flex;gap:10px;align-items:center">
                <img src="${esc(c.avatar || AVATARS()[0])}" style="width:44px;height:44px;border-radius:50%;object-fit:cover">
                <div style="flex:1;min-width:0">
                  <b>${esc(c.name)}</b>
                  <div style="font-size:12px;color:var(--c-text-soft);overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(c.desc || c.personality || '（暂无描述）')}</div>
                </div>
              </div>
              <div class="f11-meta">
                <span data-cc-edit="${c.id}" style="cursor:pointer;color:var(--c-accent-deep)"><i class="fas fa-pen"></i> 编辑</span>
                <span data-cc-exp="${c.id}" style="cursor:pointer;color:var(--c-accent-deep)"><i class="fas fa-file-export"></i> 导出</span>
                <span data-cc-del="${c.id}" style="cursor:pointer;color:var(--c-red,#ff453a)"><i class="fas fa-trash"></i> 删除</span>
              </div>
            </div>`).join('') : '<div class="f8-empty">还没有角色卡，点上方「向导创建」或「导入文件」开始吧</div>';
          list.querySelectorAll('[data-cc-edit]').forEach(b => b.addEventListener('click', (e) => {
            e.stopPropagation();
            const c = d.charCards.find(x => x.id === b.dataset.ccEdit);
            if (c) openCardEditor(c, renderList);
          }));
          list.querySelectorAll('[data-cc-exp]').forEach(b => b.addEventListener('click', (e) => {
            e.stopPropagation();
            const c = d.charCards.find(x => x.id === b.dataset.ccExp);
            if (c) downloadJson({ spec: 'chara_card_v2', data: { name: c.name, description: c.desc, personality: c.personality, scenario: c.scenario, first_mes: c.firstMes, mes_example: c.mesExample } }, (c.name || 'charcard') + '.json');
          }));
          list.querySelectorAll('[data-cc-del]').forEach(b => b.addEventListener('click', (e) => {
            e.stopPropagation();
            d.charCards = d.charCards.filter(x => x.id !== b.dataset.ccDel);
            Core.State.save(); renderList();
            Core.Toast.show('已删除', 'success');
          }));
        }
        overlay.querySelector('#cc-new').addEventListener('click', () => openCardWizard(renderList));
        overlay.querySelector('#cc-import').addEventListener('click', () => {
          pickFileText('.json,.txt', (text, fname) => {
            let card;
            try {
              card = mapCharJson(JSON.parse(text));
            } catch (e) {
              card = { name: fname.replace(/\.(json|txt)$/i, ''), desc: text.slice(0, 500), personality: '', scenario: '', firstMes: '', mesExample: '' };
            }
            if (!card.name) card.name = '未命名角色';
            Core.Toast.show('已解析，请逐项核对修改', 'success');
            openCardEditor({ ...card, avatar: AVATARS()[hashStr(card.name) % AVATARS().length] }, renderList, true);
          });
        });
        renderList();
      },
      onClose: () => { }
    });
  }

  /* 向导式创建：分步表单 */
  function openCardWizard(onDone) {
    const st = { step: 0, data: { name: '', desc: '', personality: '', scenario: '', firstMes: '', mesExample: '', avatar: AVATARS()[0] } };
    mount({
      title: '🪄 创建角色卡', icon: 'fa-wand-magic-sparkles',
      render: (overlay, api) => {
        function render() {
          const step = CC_STEPS[st.step];
          overlay.innerHTML = `
          <div class="f11-wizdots">${CC_STEPS.map((s, i) => `<span class="f11-wizdot ${i === st.step ? 'on' : ''}"></span>`).join('')}</div>
          <div style="text-align:center;font-weight:700;margin-bottom:8px">第 ${st.step + 1}/${CC_STEPS.length} 步 · ${step.name}</div>
          ${st.step === 0 ? `<label class="f2-label">头像</label>
            <div class="f11-avagrid">${AVATARS().slice(0, 8).map(a => `<img class="f11-ava ${st.data.avatar === a ? 'sel' : ''}" data-ava="${esc(a)}" src="${esc(a)}">`).join('')}</div>` : ''}
          ${step.fields.map(k => {
            const f = CC_FIELDS.find(x => x.k === k);
            return `<label class="f2-label">${f.label}${f.required ? ' *' : ''}</label>
              ${f.area ? `<textarea class="f2-input" data-f="${k}" rows="3" placeholder="${esc(f.ph)}">${esc(st.data[k])}</textarea>`
                : `<input type="text" class="f2-input" data-f="${k}" placeholder="${esc(f.ph)}" value="${esc(st.data[k])}">`}`;
          }).join('')}
          <div class="f2-chip-row" style="margin-top:12px">
            ${st.step > 0 ? '<button class="btn-ghost" id="wz-prev" style="flex:1">上一步</button>' : ''}
            <button class="btn-primary" id="wz-next" style="flex:1">${st.step === CC_STEPS.length - 1 ? '完成 ✔' : '下一步'}</button>
          </div>`;
          overlay.querySelectorAll('[data-f]').forEach(inp => inp.addEventListener('input', () => { st.data[inp.dataset.f] = inp.value; }));
          overlay.querySelectorAll('[data-ava]').forEach(img => img.addEventListener('click', () => {
            st.data.avatar = img.dataset.ava;
            overlay.querySelectorAll('.f11-ava').forEach(x => x.classList.toggle('sel', x === img));
          }));
          const prev = overlay.querySelector('#wz-prev');
          if (prev) prev.addEventListener('click', () => { st.step--; render(); });
          overlay.querySelector('#wz-next').addEventListener('click', () => {
            if (st.step === 0 && !st.data.name.trim()) { Core.Toast.show('请填写角色名称', 'error'); return; }
            if (st.step < CC_STEPS.length - 1) { st.step++; render(); return;
            }
            const d = ed();
            d.charCards.push({ id: Core.uid(), ...st.data, name: st.data.name.trim(), t: Date.now() });
            Core.State.save();
            Core.Toast.show(`角色卡「${st.data.name}」已创建 🪪`, 'success');
            api.back();
            if (typeof onDone === 'function') onDone();
          });
        }
        render();
      },
      onClose: () => { }
    });
  }

  /* 字段逐项编辑（新建=导入后补全 / 编辑已有卡） */
  function openCardEditor(card, onDone, isNew) {
    const data = { name: '', desc: '', personality: '', scenario: '', firstMes: '', mesExample: '', avatar: AVATARS()[0], ...card };
    mount({
      title: isNew ? '📥 导入核对' : '✏️ 编辑角色卡', icon: 'fa-pen',
      render: (overlay, api) => {
        overlay.innerHTML = `
        <p style="font-size:12px;color:var(--c-text-faint);margin:0 0 8px">逐项核对修改，未填的字段可留空。</p>
        <label class="f2-label">头像</label>
        <div class="f11-avagrid">${AVATARS().slice(0, 8).map(a => `<img class="f11-ava ${data.avatar === a ? 'sel' : ''}" data-ava="${esc(a)}" src="${esc(a)}">`).join('')}</div>
        ${CC_FIELDS.map(f => `<label class="f2-label">${f.label}${f.required ? ' *' : ''}</label>
          ${f.area ? `<textarea class="f2-input" data-f="${f.k}" rows="3" placeholder="${esc(f.ph)}">${esc(data[f.k])}</textarea>`
            : `<input type="text" class="f2-input" data-f="${f.k}" placeholder="${esc(f.ph)}" value="${esc(data[f.k])}">`}`).join('')}
        <button class="btn-primary" id="ce-save" style="width:100%;margin-top:10px">保存</button>`;
        overlay.querySelectorAll('[data-f]').forEach(inp => inp.addEventListener('input', () => { data[inp.dataset.f] = inp.value; }));
        overlay.querySelectorAll('[data-ava]').forEach(img => img.addEventListener('click', () => {
          data.avatar = img.dataset.ava;
          overlay.querySelectorAll('.f11-ava').forEach(x => x.classList.toggle('sel', x === img));
        }));
        overlay.querySelector('#ce-save').addEventListener('click', () => {
          if (!data.name.trim()) { Core.Toast.show('名称不能为空', 'error'); return; }
          const d = ed();
          if (isNew || !card.id) {
            d.charCards.push({ id: Core.uid(), ...data, name: data.name.trim(), t: Date.now() });
          } else {
            const c = d.charCards.find(x => x.id === card.id);
            if (c) Object.assign(c, data, { name: data.name.trim() });
          }
          Core.State.save();
          Core.Toast.show('已保存 🪪', 'success');
          api.back();
          if (typeof onDone === 'function') onDone();
        });
      },
      onClose: () => { }
    });
  }

  /* ==================== 模拟器（人设 → 对话扮演） ==================== */
  const SIM_NAMES = ['江晚', '沈星回', '陆则明', '苏念', '顾一野', '林小满', '周叙', '温乔', '许呦', '陈最'];
  const SIM_PERS = ['温柔体贴，说话轻声细语', '傲娇毒舌，口嫌体正直', '高冷寡言，但是行动派', '活泼元气，自来熟话很多', '沉稳可靠，年上感满满', '黏人爱撒娇，占有欲有点强'];
  const SIM_BGS = ['青梅竹马，从小一起长大', '大学同桌，最近才慢慢熟起来', '楼上邻居，电梯里经常遇见', '网友奔现，同城见过两次', '公司前辈，一直很照顾你', '咖啡店老板，记得你的口味'];
  const SIM_STYLES = ['句尾爱带"呀/呢"，语气软软的', '简短直接，偶尔毒舌一句', '文绉绉的，喜欢引用歌词', '爱用反问，喜欢逗你', '表情符号狂魔'];

  const SIM_POOLS = {
    tsundere: ['哼，才、才不是特意等你的消息呢。', '你这个人真是的……算了，陪你聊会儿吧。', '笨蛋，这种事还要问我吗？……我当然愿意啊。', '别以为我对你好就是喜欢你，我只是闲的！', '你今天怎么样？……随便问问而已，别多想。'],
    cold: ['嗯。', '说重点。', '知道了。你吃饭了吗？', '……（沉默了一会儿）我在。', '不用谢。下次小心点。'],
    genki: ['哇啊啊你终于来啦！我等你好久了！', '今天也元气满满！你呢你呢？', '哈哈哈哈笑死我了，然后呢然后呢？', '一起加油吧！冲鸭！', '我刚刚看到一只超可爱的猫！拍给你看（想象）'],
    gentle: ['嗯，我在听，你慢慢说。', '辛苦啦，过来，抱抱你。', '不管你做什么决定，我都支持你。', '今天过得还好吗？别太累了。', '有你在身边，就很安心。'],
    clingy: ['你去哪了嘛……我好想你。', '不许不理我，你是我的。', '再陪我一会儿嘛，就一会儿。', '你刚才在跟谁聊天？……没、没什么。', '抱抱……充电中，请勿打扰。'],
    calm: ['别急，慢慢来，事情总会解决的。', '我在。说吧，我听着。', '做得不错，比上次进步了。', '累了就靠一会儿，我守着。', '按时吃饭，别让我担心。']
  };
  function simPoolOf(p) {
    if (/傲娇|毒舌/.test(p)) return SIM_POOLS.tsundere;
    if (/高冷|寡言|冷/.test(p)) return SIM_POOLS.cold;
    if (/活泼|元气|自来熟/.test(p)) return SIM_POOLS.genki;
    if (/黏|撒娇|占有/.test(p)) return SIM_POOLS.clingy;
    if (/沉稳|可靠|年上/.test(p)) return SIM_POOLS.calm;
    return SIM_POOLS.gentle;
  }
  function simReply(sim, userText) {
    const pool = simPoolOf(sim.personality || '');
    if (userText && Math.random() < 0.3) {
      const q = userText.length > 18 ? userText.slice(0, 18) + '…' : userText;
      return pick([`你说「${q}」……让我想想。${pick(pool)}`, `「${q}」？嗯，${pick(pool)}`]);
    }
    return pick(pool);
  }

  function openSimulator() {
    const d = ed();
    mount({
      title: '🧬 模拟器', icon: 'fa-user-astronaut',
      render: (overlay, api) => {
        overlay.innerHTML = `
        <div class="f2-chip-row" style="margin-bottom:10px">
          <button class="btn-primary" id="sm-new" style="flex:1"><i class="fas fa-plus"></i> 自定义人设</button>
          <button class="btn-ghost" id="sm-rand" style="flex:1"><i class="fas fa-shuffle"></i> 随机生成</button>
        </div>
        <div id="sm-list"></div>`;
        const list = overlay.querySelector('#sm-list');
        function renderList() {
          list.innerHTML = d.simulators.length ? d.simulators.map(s => `
            <div class="f11-post">
              <div style="display:flex;justify-content:space-between;align-items:center">
                <b>${esc(s.name)}</b>
                <span style="font-size:11px;color:var(--c-text-faint)">${s.msgs.length} 条对话</span>
              </div>
              <div style="font-size:12px;color:var(--c-text-soft);margin-top:2px">${esc(s.personality)} · ${esc(s.bg)}</div>
              <div class="f11-meta">
                <span data-sm-chat="${s.id}" style="cursor:pointer;color:var(--c-accent-deep)"><i class="fas fa-comments"></i> 进入对话</span>
                <span data-sm-del="${s.id}" style="cursor:pointer;color:var(--c-red,#ff453a)"><i class="fas fa-trash"></i> 删除</span>
              </div>
            </div>`).join('') : '<div class="f8-empty">还没有人设，自定义一个或随机生成吧</div>';
          list.querySelectorAll('[data-sm-chat]').forEach(b => b.addEventListener('click', () => {
            const s = d.simulators.find(x => x.id === b.dataset.smChat);
            if (s) openSimChat(s);
          }));
          list.querySelectorAll('[data-sm-del]').forEach(b => b.addEventListener('click', () => {
            d.simulators = d.simulators.filter(x => x.id !== b.dataset.smDel);
            Core.State.save(); renderList();
          }));
        }
        overlay.querySelector('#sm-new').addEventListener('click', () => openSimForm(null, renderList));
        overlay.querySelector('#sm-rand').addEventListener('click', () => {
          openSimForm({
            name: pick(SIM_NAMES), personality: pick(SIM_PERS), bg: pick(SIM_BGS), style: pick(SIM_STYLES)
          }, renderList);
        });
        renderList();
      },
      onClose: () => { }
    });
  }

  function openSimForm(preset, onDone) {
    const data = preset || { name: '', personality: '', bg: '', style: '' };
    mount({
      title: preset ? '🎲 随机人设' : '🧬 自定义人设', icon: 'fa-user-astronaut',
      render: (overlay, api) => {
        overlay.innerHTML = `
        <label class="f2-label">姓名 *</label>
        <input type="text" id="sf-name" class="f2-input" value="${esc(data.name)}" placeholder="TA 的名字">
        <label class="f2-label">性格</label>
        <input type="text" id="sf-per" class="f2-input" value="${esc(data.personality)}" placeholder="如：傲娇毒舌，口嫌体正直">
        <label class="f2-label">背景关系</label>
        <input type="text" id="sf-bg" class="f2-input" value="${esc(data.bg)}" placeholder="如：青梅竹马">
        <label class="f2-label">说话风格</label>
        <input type="text" id="sf-style" class="f2-input" value="${esc(data.style)}" placeholder="如：句尾爱带语气词">
        <button class="btn-primary" id="sf-save" style="width:100%;margin-top:10px">保存并开始对话</button>`;
        overlay.querySelector('#sf-save').addEventListener('click', () => {
          const name = overlay.querySelector('#sf-name').value.trim();
          if (!name) { Core.Toast.show('请填写姓名', 'error'); return; }
          const d = ed();
          const sim = {
            id: Core.uid(), name,
            personality: overlay.querySelector('#sf-per').value.trim() || '温柔体贴',
            bg: overlay.querySelector('#sf-bg').value.trim() || '朋友',
            style: overlay.querySelector('#sf-style').value.trim(),
            msgs: [], t: Date.now()
          };
          d.simulators.unshift(sim);
          Core.State.save();
          Core.Toast.show(`人设「${name}」已生成`, 'success');
          api.back();
          if (typeof onDone === 'function') onDone();
          openSimChat(sim);
        });
      },
      onClose: () => { }
    });
  }

  /* 通用 RP 对话窗（模拟器/异世界共用渲染） */
  function renderRpChat(overlay, st) {
    const box = overlay.querySelector('.f11-chat');
    box.innerHTML = st.log.map(m => {
      if (m.who === 'narr') return `<div class="f11-msg narr">${esc(m.text)}</div>`;
      if (m.who === 'me') return `<div class="f11-msg me">${esc(m.text)}</div>`;
      return `<div class="f11-msg ta">${esc(m.text)}</div>`;
    }).join('');
    box.scrollTop = box.scrollHeight;
  }
  function bindRpInput(overlay, st) {
    const inp = overlay.querySelector('#rp-inp');
    const send = () => {
      const text = inp.value.trim();
      if (!text) return;
      inp.value = '';
      st.log.push({ who: 'me', text, t: Date.now() });
      Core.State.save();
      renderRpChat(overlay, st);
      if (st.timer) clearTimeout(st.timer);
      st.timer = setTimeout(() => {
        st.log.push({ who: st.who, text: st.replyFn(text), t: Date.now() });
        Core.State.save();
        renderRpChat(overlay, st);
      }, 700 + Math.random() * 900);
    };
    overlay.querySelector('#rp-send').addEventListener('click', send);
    inp.addEventListener('keydown', (e) => { if (e.key === 'Enter') send(); });
  }

  function openSimChat(sim) {
    const st = {
      log: sim.msgs, who: 'ta', timer: null,
      replyFn: (text) => simReply(sim, text)
    };
    mount({
      title: `💬 ${sim.name}`, icon: 'fa-comments',
      render: (overlay, api) => {
        overlay.innerHTML = `
        <div style="font-size:11px;color:var(--c-text-faint);margin-bottom:6px">${esc(sim.personality)} · ${esc(sim.bg)}${sim.style ? ' · ' + esc(sim.style) : ''}</div>
        <div class="f11-chat" style="min-height:200px;max-height:46vh;overflow-y:auto"></div>
        <div class="f11-inputbar">
          <input type="text" id="rp-inp" class="f2-input" placeholder="对 ${esc(sim.name)} 说点什么…">
          <button class="btn-primary" id="rp-send"><i class="fas fa-paper-plane"></i></button>
        </div>`;
        if (!sim.msgs.length) {
          sim.msgs.push({ who: 'ta', text: `（${sim.bg}）${pick(SIM_POOLS.gentle)}`, t: Date.now() });
          Core.State.save();
        }
        renderRpChat(overlay, st);
        bindRpInput(overlay, st);
      },
      onClose: () => { if (st.timer) clearTimeout(st.timer); }
    });
  }

  /* ==================== 异世界 ==================== */
  const ISK_TONES = ['史诗', '轻松', '悬疑', '治愈'];
  const ISK_NARR = {
    '史诗': ['风掠过荒原，{ta}勒住缰绳回头看你：「跟紧了，前面就是{place}。」', '{ta}拔剑出鞘，寒光映着眉眼：「别怕，有我在。」', '古老的钟声回荡，{ta}低声念起咒文，光芒将你们笼罩。'],
    '轻松': ['{ta}叼着一根草茎，笑嘻嘻地朝你招手：「快来快来，这边有好玩的！」', '{ta}翻遍了整个背包，最后掏出一颗糖递给你：「喏，最后一颗，给你。」', '阳光正好，{ta}躺在草地上打了个滚：「今天不赶路啦！」'],
    '悬疑': ['走廊尽头的灯闪了两下。{ta}拉住你的手腕，压低声音：「别出声，有人在跟着我们。」', '{ta}盯着那扇虚掩的门看了很久：「你听到了吗？里面……有呼吸声。」', '雾气越来越浓，{ta}的背影若隐若现：「抓紧我，千万别走散。」'],
    '治愈': ['{ta}把热茶塞进你手里，指尖不经意碰到你的手背：「暖暖身子。」', '夕阳把{ta}的侧脸染成暖色：「你看，今天的云很好看。」', '{ta}轻轻拍了拍你的头：「累了就靠一会儿吧，我守着。」']
  };
  function iskOpening(w) {
    return `【${w.name}】${w.bg ? w.bg + '。' : ''}你睁开眼，发现自己正身处陌生的世界。身份：${w.myRole || '旅人'}。${w.taRole ? '身旁，' + w.taRole + '正看着你。' : ''}${w.rule ? '（规则：' + w.rule + '）' : ''}`;
  }
  function iskReply(w, text) {
    const pool = ISK_NARR[w.tone] || ISK_TONES.reduce((acc, k) => acc.concat(ISK_NARR[k]), []);
    const ta = w.taRole || 'TA';
    const line = pick(pool).replace(/\{ta\}/g, ta).replace(/\{place\}/g, pick(['边境小镇', '迷雾森林', '王城', '海港', '雪原驿站']));
    if (text && Math.random() < 0.35) {
      const q = text.length > 16 ? text.slice(0, 16) + '…' : text;
      return `${ta}听到你说的「${q}」，脚步顿了顿。${line}`;
    }
    return line;
  }

  function openIsekai() {
    const d = ed();
    mount({
      title: '🌀 异世界', icon: 'fa-hat-wizard',
      render: (overlay, api) => {
        overlay.innerHTML = `
        <div class="f2-chip-row" style="margin-bottom:10px">
          <button class="btn-primary" id="iw-new" style="flex:1"><i class="fas fa-plus"></i> 设定世界</button>
          <button class="btn-ghost" id="iw-import" style="flex:1"><i class="fas fa-file-import"></i> 导入文件</button>
        </div>
        <div id="iw-list"></div>`;
        const list = overlay.querySelector('#iw-list');
        function renderList() {
          list.innerHTML = d.isekai.worlds.length ? d.isekai.worlds.map(w => {
            const log = d.isekai.runs[w.id] || [];
            return `
            <div class="f11-post">
              <div style="display:flex;justify-content:space-between;align-items:center">
                <b>🌀 ${esc(w.name)}</b>
                <span class="f10-cat">${esc(w.tone)}</span>
              </div>
              <div style="font-size:12px;color:var(--c-text-soft);margin-top:2px;max-height:34px;overflow:hidden">${esc(w.bg || '（未填写背景）')}</div>
              <div class="f11-meta">
                <span data-iw-go="${w.id}" style="cursor:pointer;color:var(--c-accent-deep)"><i class="fas fa-door-open"></i> 进入世界${log.length ? `（${log.length}条）` : ''}</span>
                <span data-iw-edit="${w.id}" style="cursor:pointer;color:var(--c-accent-deep)"><i class="fas fa-pen"></i> 编辑</span>
                <span data-iw-del="${w.id}" style="cursor:pointer;color:var(--c-red,#ff453a)"><i class="fas fa-trash"></i> 删除</span>
              </div>
            </div>`;
          }).join('') : '<div class="f8-empty">还没有世界，设定一个属于你的异世界吧</div>';
          list.querySelectorAll('[data-iw-go]').forEach(b => b.addEventListener('click', () => {
            const w = d.isekai.worlds.find(x => x.id === b.dataset.iwGo);
            if (w) openIsekaiRun(w);
          }));
          list.querySelectorAll('[data-iw-edit]').forEach(b => b.addEventListener('click', () => {
            const w = d.isekai.worlds.find(x => x.id === b.dataset.iwEdit);
            if (w) openIsekaiForm(w, renderList);
          }));
          list.querySelectorAll('[data-iw-del]').forEach(b => b.addEventListener('click', () => {
            d.isekai.worlds = d.isekai.worlds.filter(x => x.id !== b.dataset.iwDel);
            delete d.isekai.runs[b.dataset.iwDel];
            Core.State.save(); renderList();
          }));
        }
        overlay.querySelector('#iw-new').addEventListener('click', () => openIsekaiForm(null, renderList));
        overlay.querySelector('#iw-import').addEventListener('click', () => {
          pickFileText('.json,.txt', (text, fname) => {
            let w;
            try {
              const j = JSON.parse(text);
              w = {
                name: j.name || fname.replace(/\.(json|txt)$/i, ''),
                bg: j.bg || j.background || j.desc || '',
                rule: j.rule || j.rules || '', myRole: j.myRole || j.me || '',
                taRole: j.taRole || j.ta || '', tone: ISK_TONES.includes(j.tone) ? j.tone : '史诗'
              };
            } catch (e) {
              w = { name: fname.replace(/\.(json|txt)$/i, ''), bg: text.slice(0, 600), rule: '', myRole: '', taRole: '', tone: '史诗' };
            }
            openIsekaiForm(w, renderList);
          });
        });
        renderList();
      },
      onClose: () => { }
    });
  }

  function openIsekaiForm(world, onDone) {
    const data = world || { name: '', bg: '', rule: '', myRole: '', taRole: '', tone: '史诗' };
    const isNew = !world || !world.id;
    mount({
      title: isNew ? '🌀 设定世界' : '✏️ 编辑世界', icon: 'fa-hat-wizard',
      render: (overlay, api) => {
        overlay.innerHTML = `
        <label class="f2-label">世界名称 *</label>
        <input type="text" id="if-name" class="f2-input" value="${esc(data.name)}" placeholder="如：艾泽兰大陆">
        <label class="f2-label">世界背景</label>
        <textarea id="if-bg" class="f2-input" rows="3" placeholder="这个世界的设定、历史、氛围…">${esc(data.bg)}</textarea>
        <label class="f2-label">规则</label>
        <input type="text" id="if-rule" class="f2-input" value="${esc(data.rule)}" placeholder="如：不能使用魔法 / 月圆之夜会变身">
        <label class="f2-label">我的身份</label>
        <input type="text" id="if-me" class="f2-input" value="${esc(data.myRole)}" placeholder="如：穿越而来的旅人">
        <label class="f2-label">TA 的身份</label>
        <input type="text" id="if-ta" class="f2-input" value="${esc(data.taRole)}" placeholder="如：王国骑士团团长">
        <label class="f2-label">叙述语气</label>
        <div class="f2-chip-row">${ISK_TONES.map(t => `<button class="f2-chip selectable ${data.tone === t ? 'selected' : ''}" data-tone="${t}">${t}</button>`).join('')}</div>
        <button class="btn-primary" id="if-save" style="width:100%;margin-top:10px">保存世界</button>`;
        let tone = data.tone;
        overlay.querySelectorAll('[data-tone]').forEach(b => b.addEventListener('click', () => {
          tone = b.dataset.tone;
          overlay.querySelectorAll('[data-tone]').forEach(x => x.classList.toggle('selected', x === b));
        }));
        overlay.querySelector('#if-save').addEventListener('click', () => {
          const name = overlay.querySelector('#if-name').value.trim();
          if (!name) { Core.Toast.show('请填写世界名称', 'error'); return; }
          const d = ed();
          const w = {
            id: isNew ? Core.uid() : world.id, name,
            bg: overlay.querySelector('#if-bg').value.trim(),
            rule: overlay.querySelector('#if-rule').value.trim(),
            myRole: overlay.querySelector('#if-me').value.trim(),
            taRole: overlay.querySelector('#if-ta').value.trim(),
            tone, t: Date.now()
          };
          if (isNew) d.isekai.worlds.unshift(w);
          else Object.assign(d.isekai.worlds.find(x => x.id === w.id) || {}, w);
          Core.State.save();
          Core.Toast.show(`世界「${name}」已保存`, 'success');
          api.back();
          if (typeof onDone === 'function') onDone();
        });
      },
      onClose: () => { }
    });
  }

  function openIsekaiRun(w) {
    const d = ed();
    if (!d.isekai.runs[w.id]) d.isekai.runs[w.id] = [];
    const log = d.isekai.runs[w.id];
    const st = {
      log, who: 'narr', timer: null,
      replyFn: (text) => iskReply(w, text)
    };
    mount({
      title: `🌀 ${w.name}`, icon: 'fa-hat-wizard',
      render: (overlay, api) => {
        overlay.innerHTML = `
        <div style="font-size:11px;color:var(--c-text-faint);margin-bottom:6px">${esc(w.tone)} · 我：${esc(w.myRole || '旅人')} · TA：${esc(w.taRole || '？？？')}</div>
        <div class="f11-chat" style="min-height:200px;max-height:46vh;overflow-y:auto"></div>
        <div class="f11-inputbar">
          <input type="text" id="rp-inp" class="f2-input" placeholder="行动 / 对话…">
          <button class="btn-primary" id="rp-send"><i class="fas fa-paper-plane"></i></button>
        </div>`;
        if (!log.length) {
          log.push({ who: 'narr', text: iskOpening(w), t: Date.now() });
          Core.State.save();
        }
        renderRpChat(overlay, st);
        bindRpInput(overlay, st);
      },
      onClose: () => { if (st.timer) clearTimeout(st.timer); }
    });
  }

  /* ==================== 文游（文字冒险） ==================== */
  function sampleGame() {
    return {
      id: 'tg-sample', title: '深夜便利店', desc: '午夜的便利店里，似乎没有简单的客人。',
      start: 'n1',
      nodes: [
        { id: 'n1', title: '午夜', text: '加班结束已是凌晨。你推开便利店的门，风铃轻响。收银台后没有人，只有加热柜的灯光亮着。', opts: [{ t: '走向收银台', to: 'n2' }, { t: '先去货架拿饭团', to: 'n3' }] },
        { id: 'n2', title: '收银台', text: '台面上放着一张便签：「稍等，在补货。——店员」。旁边有一杯还冒着热气的关东煮。', opts: [{ t: '等店员回来', to: 'n4' }, { t: '留下字条和钱离开', to: 'end1' }] },
        { id: 'n3', title: '货架', text: '最后一个金枪鱼饭团。你伸手的瞬间，另一只手也搭了上来——是个抱着猫的男生/女生。', opts: [{ t: '让给 TA', to: 'n4' }, { t: '猜拳决定', to: 'n4' }] },
        { id: 'n4', title: '相遇', text: '你们聊了起来。原来 TA 也刚下班，每天都这个时间来。「其实我一直想找个一起吃夜宵的人。」TA 说。', opts: [{ t: '交换联系方式', to: 'end2' }, { t: '说再见', to: 'end1' }] },
        { id: 'end1', title: '结局 · 日常', text: '你走出便利店，夜风很凉，但手里是暖的。明天，故事也许还会继续。（完）', opts: [] },
        { id: 'end2', title: '结局 · 微光', text: '手机通讯录里多了一个名字。午夜的便利店，从此有了期待。（完）', opts: [] }
      ]
    };
  }

  function openTextGame() {
    const d = ed();
    mount({
      title: '🎲 文游', icon: 'fa-dice-d20',
      render: (overlay, api) => {
        overlay.innerHTML = `
        <div class="f2-chip-row" style="margin-bottom:10px">
          <button class="btn-primary" id="tg-new" style="flex:1"><i class="fas fa-plus"></i> 自定义剧情</button>
          <button class="btn-ghost" id="tg-import" style="flex:1"><i class="fas fa-file-import"></i> 导入文件</button>
        </div>
        <div id="tg-list"></div>`;
        const list = overlay.querySelector('#tg-list');
        function ensureSample() {
          if (!d.textGames.find(g => g.id === 'tg-sample')) {
            d.textGames.push(sampleGame());
            Core.State.save();
          }
        }
        function renderList() {
          ensureSample();
          list.innerHTML = d.textGames.map(g => {
            const save = d.textGameSaves[g.id];
            const cur = save ? (g.nodes.find(n => n.id === save) || {}).title : null;
            return `
            <div class="f11-post">
              <div style="display:flex;justify-content:space-between;align-items:center">
                <b>🎲 ${esc(g.title)}</b>
                <span style="font-size:11px;color:var(--c-text-faint)">${g.nodes.length} 节点</span>
              </div>
              <div style="font-size:12px;color:var(--c-text-soft);margin-top:2px">${esc(g.desc || '')}</div>
              <div class="f11-meta">
                <span data-tg-play="${g.id}" style="cursor:pointer;color:var(--c-accent-deep)"><i class="fas fa-play"></i> ${cur ? '继续（' + esc(cur) + '）' : '开始'}</span>
                ${save ? `<span data-tg-restart="${g.id}" style="cursor:pointer;color:var(--c-accent-deep)"><i class="fas fa-rotate-left"></i> 重开</span>` : ''}
                <span data-tg-edit="${g.id}" style="cursor:pointer;color:var(--c-accent-deep)"><i class="fas fa-pen"></i> 编辑</span>
                <span data-tg-del="${g.id}" style="cursor:pointer;color:var(--c-red,#ff453a)"><i class="fas fa-trash"></i> 删除</span>
              </div>
            </div>`;
          }).join('');
          list.querySelectorAll('[data-tg-play]').forEach(b => b.addEventListener('click', () => {
            const g = d.textGames.find(x => x.id === b.dataset.tgPlay);
            if (g) openGamePlay(g);
          }));
          list.querySelectorAll('[data-tg-restart]').forEach(b => b.addEventListener('click', () => {
            delete d.textGameSaves[b.dataset.tgRestart];
            Core.State.save(); renderList();
          }));
          list.querySelectorAll('[data-tg-edit]').forEach(b => b.addEventListener('click', () => {
            const g = d.textGames.find(x => x.id === b.dataset.tgEdit);
            if (g) openGameEditor(g, renderList);
          }));
          list.querySelectorAll('[data-tg-del]').forEach(b => b.addEventListener('click', () => {
            d.textGames = d.textGames.filter(x => x.id !== b.dataset.tgDel);
            delete d.textGameSaves[b.dataset.tgDel];
            Core.State.save(); renderList();
          }));
        }
        overlay.querySelector('#tg-new').addEventListener('click', () => {
          const g = { id: Core.uid(), title: '新故事', desc: '', start: '', nodes: [{ id: 'n1', title: '开始', text: '故事从这里开始…', opts: [] }], t: Date.now() };
          g.start = 'n1';
          d.textGames.unshift(g);
          Core.State.save();
          openGameEditor(g, renderList);
        });
        overlay.querySelector('#tg-import').addEventListener('click', () => {
          pickFileText('.json', (text, fname) => {
            try {
              const j = JSON.parse(text);
              if (!j.nodes || !Array.isArray(j.nodes) || !j.nodes.length) throw new Error('bad');
              j.nodes.forEach(n => { n.id = String(n.id); n.opts = (n.opts || []).map(o => ({ t: String(o.t || o.text || '继续'), to: String(o.to || '') })); });
              const g = {
                id: Core.uid(), title: j.title || fname.replace(/\.json$/i, ''),
                desc: j.desc || '', start: String(j.start || j.nodes[0].id),
                nodes: j.nodes, t: Date.now()
              };
              d.textGames.unshift(g);
              Core.State.save();
              renderList();
              Core.Toast.show(`已导入「${g.title}」（${g.nodes.length} 节点）`, 'success');
            } catch (e) {
              Core.Toast.show('导入失败：需要 {title, start, nodes:[{id,title,text,opts:[{t,to}]}]} 格式 JSON', 'error');
            }
          });
        });
        renderList();
      },
      onClose: () => { }
    });
  }

  function openGamePlay(g) {
    const d = ed();
    mount({
      title: `🎲 ${g.title}`, icon: 'fa-dice-d20',
      render: (overlay, api) => {
        function nodeOf(id) { return g.nodes.find(n => n.id === id); }
        function render() {
          const curId = d.textGameSaves[g.id] || g.start;
          const n = nodeOf(curId) || nodeOf(g.start) || g.nodes[0];
          d.textGameSaves[g.id] = n.id;
          Core.State.save();
          overlay.innerHTML = `
          <div class="f10-cat" style="display:inline-block;margin-bottom:6px">${esc(n.title || '')}</div>
          <div class="f11-msg narr" style="border-left-width:3px">${esc(n.text)}</div>
          <div style="display:flex;flex-direction:column;gap:8px;margin-top:12px">
            ${n.opts.length ? n.opts.map((o, i) => `<button class="f10-opt" data-opt="${i}" style="text-align:center">${esc(o.t)}</button>`).join('')
              : `<div class="f8-empty">—— 故事结束 ——</div><button class="btn-primary" id="gp-again">再玩一次</button>`}
          </div>`;
          overlay.querySelectorAll('[data-opt]').forEach(b => b.addEventListener('click', () => {
            const o = n.opts[Number(b.dataset.opt)];
            if (o && nodeOf(o.to)) {
              d.textGameSaves[g.id] = o.to;
            } else if (o) {
              delete d.textGameSaves[g.id];
              Core.Toast.show('选项指向的节点不存在，已回到开头', 'error');
            }
            Core.State.save(); render();
          }));
          const again = overlay.querySelector('#gp-again');
          if (again) again.addEventListener('click', () => { d.textGameSaves[g.id] = g.start; Core.State.save(); render(); });
        }
        render();
      },
      onClose: () => { }
    });
  }

  function openGameEditor(g, onDone) {
    const d = ed();
    const st = { cur: g.start };
    mount({
      title: `✏️ 编辑 · ${g.title}`, icon: 'fa-pen',
      render: (overlay, api) => {
        function nodeOf(id) { return g.nodes.find(n => n.id === id); }
        function render() {
          const n = nodeOf(st.cur) || g.nodes[0];
          st.cur = n.id;
          overlay.innerHTML = `
          <label class="f2-label">故事标题</label>
          <input type="text" id="ge-title" class="f2-input" value="${esc(g.title)}">
          <label class="f2-label">选择节点（${g.nodes.length}）</label>
          <div class="f2-chip-row" style="align-items:center">
            <select id="ge-sel" class="f2-input" style="flex:1">${g.nodes.map(x => `<option value="${esc(x.id)}" ${x.id === st.cur ? 'selected' : ''}>${esc(x.title || x.id)}${x.id === g.start ? '（起始）' : ''}</option>`).join('')}</select>
            <button class="btn-ghost" id="ge-addnode">＋节点</button>
          </div>
          <label class="f2-label">节点标题</label>
          <input type="text" id="ge-ntitle" class="f2-input" value="${esc(n.title || '')}">
          <label class="f2-label">正文</label>
          <textarea id="ge-ntext" class="f2-input" rows="4">${esc(n.text || '')}</textarea>
          <label class="f2-label">选项（留空目标=结局）</label>
          <div id="ge-opts"></div>
          <button class="btn-ghost" id="ge-addopt" style="width:100%;margin:6px 0">＋ 添加选项</button>
          <div class="f2-chip-row" style="margin-top:8px">
            <button class="btn-ghost" id="ge-start" style="flex:1">${n.id === g.start ? '✔ 已是起始节点' : '设为起始'}</button>
            <button class="btn-ghost" id="ge-delnode" style="flex:1;color:var(--c-red,#ff453a)" ${g.nodes.length <= 1 ? 'disabled' : ''}>删除节点</button>
          </div>
          <button class="btn-primary" id="ge-save" style="width:100%;margin-top:10px">保存故事</button>`;

          const optsBox = overlay.querySelector('#ge-opts');
          function renderOpts() {
            optsBox.innerHTML = n.opts.map((o, i) => `
              <div style="display:flex;gap:6px;margin-bottom:6px">
                <input type="text" class="f2-input" data-opt-t="${i}" value="${esc(o.t)}" placeholder="选项文字" style="flex:2">
                <select class="f2-input" data-opt-to="${i}" style="flex:1">
                  <option value="">（结局）</option>
                  ${g.nodes.filter(x => x.id !== n.id).map(x => `<option value="${esc(x.id)}" ${o.to === x.id ? 'selected' : ''}>${esc(x.title || x.id)}</option>`).join('')}
                </select>
                <button class="btn-ghost" data-opt-del="${i}" style="padding:6px 10px">✕</button>
              </div>`).join('') || '<p style="font-size:12px;color:var(--c-text-faint)">无选项 = 结局节点</p>';
            optsBox.querySelectorAll('[data-opt-t]').forEach(inp => inp.addEventListener('input', () => { n.opts[Number(inp.dataset.optT)].t = inp.value; }));
            optsBox.querySelectorAll('[data-opt-to]').forEach(sel => sel.addEventListener('change', () => { n.opts[Number(sel.dataset.optTo)].to = sel.value; }));
            optsBox.querySelectorAll('[data-opt-del]').forEach(b => b.addEventListener('click', () => { n.opts.splice(Number(b.dataset.optDel), 1); renderOpts(); }));
          }
          renderOpts();

          overlay.querySelector('#ge-title').addEventListener('input', (e) => { g.title = e.target.value; });
          overlay.querySelector('#ge-ntitle').addEventListener('input', (e) => { n.title = e.target.value; });
          overlay.querySelector('#ge-ntext').addEventListener('input', (e) => { n.text = e.target.value; });
          overlay.querySelector('#ge-sel').addEventListener('change', (e) => { st.cur = e.target.value; render(); });
          overlay.querySelector('#ge-addnode').addEventListener('click', () => {
            const id = 'n' + (Math.max(...g.nodes.map(x => parseInt(String(x.id).replace(/\D/g, '')) || 0)) + 1);
            g.nodes.push({ id, title: '新节点 ' + id, text: '', opts: [] });
            st.cur = id; render();
          });
          overlay.querySelector('#ge-addopt').addEventListener('click', () => { n.opts.push({ t: '继续', to: '' }); renderOpts(); });
          overlay.querySelector('#ge-start').addEventListener('click', () => { g.start = n.id; render(); });
          overlay.querySelector('#ge-delnode').addEventListener('click', () => {
            if (g.nodes.length <= 1) return;
            g.nodes = g.nodes.filter(x => x.id !== n.id);
            g.nodes.forEach(x => { x.opts = x.opts.filter(o => o.to !== n.id); });
            if (g.start === n.id) g.start = g.nodes[0].id;
            st.cur = g.nodes[0].id; render();
          });
          overlay.querySelector('#ge-save').addEventListener('click', () => {
            Core.State.save();
            Core.Toast.show('故事已保存 🎲', 'success');
            api.back();
            if (typeof onDone === 'function') onDone();
          });
        }
        render();
      },
      onClose: () => { }
    });
  }

  /* ==================== 论坛 ==================== */
  function openForum() {
    const d = ed();
    const st = { board: 'bd1' };
    mount({
      title: '💬 论坛', icon: 'fa-comments',
      render: (overlay, api) => {
        overlay.innerHTML = `
        <div class="f8-tabs" id="fm-tabs"></div>
        <div class="f2-chip-row" style="margin:8px 0">
          <button class="btn-primary" id="fm-new" style="flex:1"><i class="fas fa-pen-to-square"></i> 发帖</button>
          <button class="btn-ghost" id="fm-addbd"><i class="fas fa-plus"></i> 版块</button>
          <button class="btn-ghost" id="fm-import"><i class="fas fa-file-import"></i> 导入</button>
        </div>
        <div id="fm-list"></div>`;
        const tabs = overlay.querySelector('#fm-tabs');
        const list = overlay.querySelector('#fm-list');
        function renderTabs() {
          tabs.innerHTML = d.forum.boards.map(b => `<button class="f8-tab ${st.board === b.id ? 'selected' : ''}" data-bd="${b.id}">${esc(b.name)}</button>`).join('');
          tabs.querySelectorAll('[data-bd]').forEach(b => b.addEventListener('click', () => { st.board = b.dataset.bd; renderTabs(); renderList(); }));
        }
        function renderList() {
          const posts = d.forum.posts.filter(p => p.board === st.board).sort((a, b) => b.t - a.t);
          list.innerHTML = posts.length ? posts.map(p => `
            <div class="f11-post" data-post="${p.id}">
              <div style="display:flex;justify-content:space-between;align-items:center;gap:8px">
                <b style="flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${p.hot ? '🔥 ' : ''}${esc(p.title)}</b>
                <span style="font-size:11px;color:var(--c-text-faint);flex-shrink:0">${esc(p.by)}</span>
              </div>
              <div class="f11-meta">
                <span><i class="fas fa-heart" style="color:#ff6482"></i> ${p.likes}</span>
                <span><i class="fas fa-comment"></i> ${p.replies.length}</span>
                <span>${fmtT(p.t)}</span>
              </div>
            </div>`).join('') : '<div class="f8-empty">这个版块还没有帖子，来发第一帖吧</div>';
          list.querySelectorAll('[data-post]').forEach(el => el.addEventListener('click', () => {
            const p = d.forum.posts.find(x => x.id === el.dataset.post);
            if (p) openForumPost(p, renderList);
          }));
        }
        overlay.querySelector('#fm-new').addEventListener('click', () => {
          mount({
            title: '📝 发帖', icon: 'fa-pen-to-square',
            render: (ov2, api2) => {
              ov2.innerHTML = `
              <label class="f2-label">版块</label>
              <select id="np-bd" class="f2-input">${d.forum.boards.map(b => `<option value="${b.id}" ${b.id === st.board ? 'selected' : ''}>${esc(b.name)}</option>`).join('')}</select>
              <label class="f2-label">标题 *</label>
              <input type="text" id="np-title" class="f2-input" placeholder="一句话标题">
              <label class="f2-label">正文</label>
              <textarea id="np-body" class="f2-input" rows="5" placeholder="想说的话…"></textarea>
              <button class="btn-primary" id="np-save" style="width:100%;margin-top:10px">发布</button>`;
              ov2.querySelector('#np-save').addEventListener('click', () => {
                const title = ov2.querySelector('#np-title').value.trim();
                if (!title) { Core.Toast.show('请填写标题', 'error'); return; }
                d.forum.posts.unshift({
                  id: Core.uid(), board: ov2.querySelector('#np-bd').value, title,
                  body: ov2.querySelector('#np-body').value.trim(),
                  by: Core.State.user.nickname || Core.State.user.username || '我',
                  likes: 0, hot: false, replies: [], t: Date.now()
                });
                Core.State.save();
                Core.Toast.show('发布成功 📝', 'success');
                api2.back();
                renderList();
              });
            },
            onClose: () => { }
          });
        });
        overlay.querySelector('#fm-addbd').addEventListener('click', () => {
          mount({
            title: '🗂 版块管理', icon: 'fa-folder',
            render: (ov2, api2) => {
              function rr() {
                ov2.innerHTML = `
                ${d.forum.boards.map(b => `<div class="f10-item"><b style="flex:1">${esc(b.name)}</b>
                  <span data-bdr="${b.id}" style="cursor:pointer;color:var(--c-accent-deep);font-size:12px">改名</span>
                  <span data-bdd="${b.id}" style="cursor:pointer;color:var(--c-red,#ff453a);font-size:12px;margin-left:8px">删除</span></div>`).join('')}
                <div style="display:flex;gap:8px;margin-top:8px">
                  <input type="text" id="nb-name" class="f2-input" placeholder="新版块名" style="flex:1">
                  <button class="btn-primary" id="nb-add">添加</button>
                </div>`;
                ov2.querySelectorAll('[data-bdr]').forEach(b => b.addEventListener('click', () => {
                  const bd = d.forum.boards.find(x => x.id === b.dataset.bdr);
                  const nv = prompt('新版块名', bd.name);
                  if (nv && nv.trim()) { bd.name = nv.trim(); Core.State.save(); rr(); }
                }));
                ov2.querySelectorAll('[data-bdd]').forEach(b => b.addEventListener('click', () => {
                  if (d.forum.boards.length <= 1) { Core.Toast.show('至少保留一个版块', 'error'); return; }
                  const bid = b.dataset.bdd;
                  d.forum.boards = d.forum.boards.filter(x => x.id !== bid);
                  d.forum.posts = d.forum.posts.filter(p => p.board !== bid);
                  if (st.board === bid) st.board = d.forum.boards[0].id;
                  Core.State.save(); rr();
                }));
                ov2.querySelector('#nb-add').addEventListener('click', () => {
                  const nv = ov2.querySelector('#nb-name').value.trim();
                  if (!nv) return;
                  d.forum.boards.push({ id: Core.uid(), name: nv });
                  Core.State.save(); rr();
                });
              }
              rr();
            },
            onClose: () => { renderTabs(); renderList(); }
          });
        });
        overlay.querySelector('#fm-import').addEventListener('click', () => {
          pickFileText('.json', (text) => {
            try {
              const j = JSON.parse(text);
              const posts = Array.isArray(j) ? j : (j.posts || []);
              const boards = Array.isArray(j) ? [] : (j.boards || []);
              if (!posts.length && !boards.length) throw new Error('bad');
              boards.forEach(b => {
                if (!d.forum.boards.find(x => x.name === b.name)) d.forum.boards.push({ id: b.id || Core.uid(), name: b.name || '新版块' });
              });
              let n = 0;
              posts.forEach(p => {
                let bid = p.board;
                if (!d.forum.boards.find(x => x.id === bid)) {
                  const byName = d.forum.boards.find(x => x.name === p.boardName);
                  bid = byName ? byName.id : d.forum.boards[0].id;
                }
                d.forum.posts.unshift({
                  id: Core.uid(), board: bid, title: String(p.title || '无题').slice(0, 60),
                  body: String(p.body || p.text || ''), by: String(p.by || pick(NETIZENS)),
                  likes: Number(p.likes) || 0, hot: !!p.hot, t: Number(p.t) || Date.now(),
                  replies: (p.replies || []).map(r => ({ id: Core.uid(), by: String(r.by || pick(NETIZENS)), text: String(r.text || ''), t: Number(r.t) || Date.now() }))
                });
                n++;
              });
              Core.State.save();
              renderTabs(); renderList();
              Core.Toast.show(`已导入 ${n} 个帖子`, 'success');
            } catch (e) {
              Core.Toast.show('导入失败：需要 {boards:[], posts:[]} 格式 JSON', 'error');
            }
          });
        });
        renderTabs(); renderList();
      },
      onClose: () => { }
    });
  }

  function openForumPost(p, onBack) {
    const d = ed();
    mount({
      title: p.title.length > 10 ? p.title.slice(0, 10) + '…' : p.title, icon: 'fa-comment',
      render: (overlay, api) => {
        function render() {
          overlay.innerHTML = `
          <div class="f11-post" style="cursor:default">
            <b style="font-size:16px">${p.hot ? '🔥 ' : ''}${esc(p.title)}</b>
            <div style="font-size:13px;line-height:1.7;margin-top:8px;white-space:pre-wrap">${esc(p.body || '（无正文）')}</div>
            <div class="f11-meta">
              <span>${esc(p.by)}</span><span>${fmtT(p.t)}</span>
              <span id="pt-like" style="cursor:pointer;color:var(--c-accent-deep)"><i class="fas fa-heart"></i> 赞 ${p.likes}</span>
            </div>
          </div>
          <div class="f10-sect">回复（${p.replies.length}）</div>
          <div id="pt-replies">${p.replies.map(r => `
            <div class="f11-reply"><b style="font-size:12px;color:var(--c-accent-deep)">${esc(r.by)}</b> ${esc(r.text)}
              <div style="font-size:10px;color:var(--c-text-faint);margin-top:2px">${fmtT(r.t)}</div></div>`).join('') || '<p style="font-size:12px;color:var(--c-text-faint)">还没有回复</p>'}</div>
          <div class="f11-inputbar" style="margin-top:10px">
            <input type="text" id="pt-inp" class="f2-input" placeholder="写下你的回复…">
            <button class="btn-primary" id="pt-send"><i class="fas fa-paper-plane"></i></button>
          </div>`;
          overlay.querySelector('#pt-like').addEventListener('click', () => {
            p.likes++;
            p.hot = p.likes > 40;
            Core.State.save(); render();
            if (typeof onBack === 'function') onBack();
          });
          const send = () => {
            const inp = overlay.querySelector('#pt-inp');
            const text = inp.value.trim();
            if (!text) return;
            p.replies.push({ id: Core.uid(), by: Core.State.user.nickname || '我', text, t: Date.now() });
            Core.State.save(); render();
            if (typeof onBack === 'function') onBack();
          };
          overlay.querySelector('#pt-send').addEventListener('click', send);
          overlay.querySelector('#pt-inp').addEventListener('keydown', (e) => { if (e.key === 'Enter') send(); });
        }
        render();
      },
      onClose: () => { if (typeof onBack === 'function') onBack(); }
    });
  }

  /* ==================== 学习文档导入（PDF / TXT / 粘贴） ==================== */
  function chunkText(text, size) {
    const clean = String(text || '').replace(/\s+/g, ' ').trim();
    const chunks = [];
    for (let i = 0; i < clean.length && chunks.length < 30; i += size) {
      chunks.push(clean.slice(i, i + size));
    }
    return chunks.filter(c => c.length > 10);
  }

  function openDocImport() {
    const st = { chunks: [], name: '' };
    mount({
      title: '📄 导入文档', icon: 'fa-file-pdf',
      render: (overlay, api) => {
        function renderHome() {
          overlay.innerHTML = `
          <div style="text-align:center;padding:14px 8px">
            <i class="fas fa-file-pdf" style="font-size:38px;color:var(--c-accent-deep)"></i>
            <p style="font-size:13px;color:var(--c-text-soft);line-height:1.8;margin:10px 0">
              导入 PDF / TXT 文档，自动切片生成学习卡片。<br>也支持直接粘贴文本。
            </p>
            <button class="btn-primary" id="di-pdf" style="width:100%;margin-bottom:8px"><i class="fas fa-file-pdf"></i> 选择 PDF 文件</button>
            <button class="btn-ghost" id="di-txt" style="width:100%;margin-bottom:8px"><i class="fas fa-file-lines"></i> 选择 TXT 文件</button>
            <textarea id="di-paste" class="f2-input" rows="4" placeholder="或直接粘贴文本到这里…"></textarea>
            <button class="btn-ghost" id="di-parse" style="width:100%;margin-top:8px">解析粘贴的文本</button>
          </div>`;
          overlay.querySelector('#di-pdf').addEventListener('click', () => {
            pickFileBuf('.pdf', (buf, fname) => {
              st.name = fname.replace(/\.pdf$/i, '');
              Core.Toast.show('PDF 解析中…', 'info');
              extractPdfText(buf).then(text => {
                st.chunks = chunkText(text, 140);
                if (!st.chunks.length) { Core.Toast.show('没有解析到文字（可能是扫描件），请改用粘贴文本', 'error'); return; }
                renderChunks();
              }).catch(() => Core.Toast.show('PDF 解析失败，可改用粘贴文本', 'error'));
            });
          });
          overlay.querySelector('#di-txt').addEventListener('click', () => {
            pickFileText('.txt,.md', (text, fname) => {
              st.name = fname.replace(/\.(txt|md)$/i, '');
              st.chunks = chunkText(text, 140);
              if (!st.chunks.length) { Core.Toast.show('文本太短，无法切片', 'error'); return; }
              renderChunks();
            });
          });
          overlay.querySelector('#di-parse').addEventListener('click', () => {
            const text = overlay.querySelector('#di-paste').value.trim();
            if (!text) { Core.Toast.show('先粘贴一些文本', 'error'); return; }
            st.name = st.name || '粘贴文本';
            st.chunks = chunkText(text, 140);
            if (!st.chunks.length) { Core.Toast.show('文本太短，无法切片', 'error'); return; }
            renderChunks();
          });
        }
        function renderChunks() {
          overlay.innerHTML = `
          <label class="f2-label">卡片分类名</label>
          <input type="text" id="di-cat" class="f2-input" value="${esc(st.name || '导入文档')}">
          <div class="f10-sect">切片预览（${st.chunks.length} 张卡，最多 30 张）</div>
          <div style="max-height:38vh;overflow-y:auto;scrollbar-width:none">
            ${st.chunks.map((c, i) => `<div class="f11-chunk"><b style="flex-shrink:0">${i + 1}.</b><span>${esc(c.slice(0, 90))}${c.length > 90 ? '…' : ''}</span></div>`).join('')}
          </div>
          <button class="btn-primary" id="di-save" style="width:100%;margin-top:10px">导入为学习卡片</button>
          <button class="btn-ghost" id="di-back" style="width:100%;margin-top:6px">重新选择</button>`;
          overlay.querySelector('#di-save').addEventListener('click', () => {
            const cat = overlay.querySelector('#di-cat').value.trim() || '导入文档';
            const d = Core.State.data;
            d.study = d.study || { custom: [], mastered: [] };
            st.chunks.forEach(c => {
              d.study.custom.push({ id: Core.uid(), cat, f: c.slice(0, 24) + (c.length > 24 ? '…' : ''), b: c });
            });
            Core.State.save();
            Core.Toast.show(`已导入 ${st.chunks.length} 张卡片到「${cat}」📇`, 'success');
            api.back();
          });
          overlay.querySelector('#di-back').addEventListener('click', renderHome);
        }
        renderHome();
      },
      onClose: () => { }
    });
  }

  function init() { /* 无全局绑定，入口均来自主屏 App / 空间 */ }

  return { init, openCharCard, openSimulator, openIsekai, openTextGame, openForum, openDocImport };
})();
