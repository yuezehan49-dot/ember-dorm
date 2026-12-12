(function () {
  'use strict';
  const E = window.DormEngine, A = window.DormArt, $ = id => document.getElementById(id);
  const KEY = 'ember-dorm-save-v1';
  const esc = value => String(value).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  let saved = null;
  try { saved = E.hydrate(localStorage.getItem(KEY)); } catch (_) {}
  let state = saved || E.create(), context = 'surroundings', choice = { character: 'engineer', look: 'student', traits: ['calm', 'helpful'], weapon: 'pipe' };
  let muted = true, labels = true, started = false, audioContext, toastTimer, modalRestore;
  const scene = new A.Scene($('scene'), () => state);
  const contextNames = { surroundings: '房间里的日常', all: '所有交互', cabinet: '储物柜', workbench: '工具桌', window: '窗边的雨', roommate: '室友林默', bed: '自己的床', chair: '书桌旁的椅子', door: '房门', radio: '校园频道', room: '相邻房间', stairs: '楼梯间', pause: '待一会儿' };
  const poseNames = { standing: '站在房间里', lying: '躺在床上', sitting: '坐在椅子上', window: '靠在窗边' };
  const iconPaths = { food: '<path d="M4 7h16v13H4zM6 7V4h12v3M8 11h8M8 15h5"/>', water: '<path d="M8 3h8v4l2 3v11H6V10l2-3zM7 14h10M9 3V1h6v2"/>', scrap: '<path d="M9 3h6l1 4 4 2v6l-4 2-1 4H9l-1-4-4-2V9l4-2z"/><path d="M9 9h6v6H9z"/>', medicine: '<path d="M8 2h8v6h6v8h-6v6H8v-6H2V8h6z"/>' };
  function icon(type) { return `<svg class="icon" viewBox="0 0 24 24" aria-hidden="true">${iconPaths[type]}</svg>`; }
  function clock(value) { return `${String(Math.floor(value)).padStart(2, '0')}:${value % 1 ? '30' : '00'}`; }
  function toast(message) { $('toast').textContent = message; $('toast').classList.add('show'); clearTimeout(toastTimer); toastTimer = setTimeout(() => $('toast').classList.remove('show'), 3200); }
  function sound(kind = 'click') {
    if (muted) return;
    try {
      audioContext ||= new (window.AudioContext || window.webkitAudioContext)(); audioContext.resume();
      const osc = audioContext.createOscillator(), gain = audioContext.createGain(), now = audioContext.currentTime;
      const f = kind === 'hurt' ? 95 : kind === 'good' ? 380 : 210;
      osc.type = kind === 'hurt' ? 'sawtooth' : 'triangle'; osc.frequency.setValueAtTime(f, now); osc.frequency.exponentialRampToValueAtTime(f * (kind === 'good' ? 1.6 : .55), now + .14);
      gain.gain.setValueAtTime(.045, now); gain.gain.exponentialRampToValueAtTime(.001, now + .18);
      osc.connect(gain); gain.connect(audioContext.destination); osc.start(); osc.stop(now + .2);
    } catch (_) { muted = true; $('soundBtn').textContent = '音效不可用'; }
  }
  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(state)); saved = state; $('saveStatus').textContent = `已自动保存 · 第 ${state.day} 天 ${clock(state.hour)}`; }
    catch (_) { $('saveStatus').textContent = '浏览器不允许存档；本次仍可完整试玩'; }
  }
  function stat(label, value, extra = '') { return `<div class="stat ${extra} ${value < 30 ? 'low' : ''}"><div class="stat-top"><span>${label}</span><strong>${value} <span style="color:#75897d">/ 100</span></strong></div><div class="bar"><i style="width:${value}%"></i></div></div>`; }
  
  function render() {
    $('identity').innerHTML = `<h2>${esc(state.name)}</h2><p>${E.CHARACTERS[state.character].name} / ${state.dead ? '生存结束' : state.look === 'student' ? '学生气' : '凶相'}</p>${state.traits.map(t => `<span class="trait-tag">${E.TRAITS[t]}</span>`).join('')}`;
    const pc = $('portrait').getContext('2d'); pc.clearRect(0, 0, 96, 100); pc.fillStyle = '#253835'; pc.fillRect(0, 0, 96, 100); A.sprite(pc, 47, 98, state.look, 0, 'down', state.hp < 75, null, 1.8, state.character);
    $('vitals').innerHTML = stat('健康', state.hp) + stat('体力', state.energy, 'energy');
    $('supplies').innerHTML = [['food', '食物'], ['water', '饮水'], ['scrap', '零件'], ['medicine', '绷带']].map(([key, label]) => `<div class="supply-item">${icon(key)}<strong>${state.counted ? state[key] : '?'}</strong><span>${label}</span></div>`).join('');
    $('supplyHint').textContent = state.counted ? `食物 ${state.food} 天 / 饮水 ${state.water} 天 · 每晚各消耗 1` : '尚未清点 · 去储物柜看看';
    const w = E.WEAPONS[state.weapon];
    $('equipment').innerHTML = '<div><strong>' + (state.equipped ? w.name + (state.upgraded ? ' · 加固' : '') : '还没有拿起工具') + '</strong><p>' + w.tag + ' · 射程 ' + w.reach + ' 步</p><p>耐久 ' + state.durability + '/100 · 普攻 ' + (w.damage + (state.upgraded ? 4 : 0)) + ' 伤害</p><div class="bar"><i style="width:' + (state.equipped ? state.durability : 0) + '%"></i></div><button data-ui="weapons">武器手册</button></div>';
    $('characterPerk').textContent = E.CHARACTERS[state.character].perk;
    const enemy = !state.encounter && state.threat && E.ENEMIES[state.threat];
    $('combatPanel').hidden = !enemy;
    $('combatPanel').innerHTML = enemy ? '<div class="combat-heading"><strong>' + enemy.name + '</strong><span>' + (state.combat ? state.combat.hp + ' / ' + enemy.hp + ' 健康' : '走廊远端') + '</span></div><p>' + enemy.detail + '</p>' + (state.combat ? '<div class="bar"><i style="width:' + state.combat.hp / enemy.hp * 100 + '%"></i></div><div class="combat-facts"><span>距离 <b>' + state.combat.distance + ' 步</b></span><span>武器射程 <b>' + w.reach + ' 步</b></span><span>下一步 <b>' + E.intentText(state.combat) + '</b></span></div><p>每次行动后敌人才会回应。噪音达到 60 后，反击伤害 +4。</p>' : '<p>可以交战、借柜子绕行，也可以直接搜索或回到房间。响动太大时，它可能截住归路。</p><button data-action="fight" data-testid="threat-fight">迎战</button> <button data-action="sneakPast" data-testid="threat-sneak">绕开它</button>') : '';
    $('sceneWrap').classList.toggle('in-combat', Boolean(state.combat));
    $('presentStatus').innerHTML = `<strong>${state.location === 'corridor' ? '站在走廊里' : poseNames[state.posture]}</strong><p>${state.posture === 'lying' ? '被窝有些潮，身体慢慢暖起来。' : state.posture === 'sitting' ? '旧椅子、摊开的书，和窗外的雨。' : state.posture === 'window' ? '雨滴顺着玻璃往下滑。' : '想做什么，由你决定。'}</p>`;
    $('day').textContent = `DAY ${String(state.day).padStart(2, '0')}`; $('clock').textContent = clock(state.hour);
    $('chapterText').textContent = state.dead ? '生存记录 / 未能归来' : '四号楼 / 自由生存';
    $('locationLabel').textContent = state.location === 'dorm' ? '四号楼 · 404 宿舍' : '四号楼 · 西侧走廊';
    $('sceneCaption').textContent = state.location === 'dorm' ? state.fortified ? '门挡还在，你可以稍微松一口气。' : '熟悉的房间，陌生的早晨。' : state.combat ? '观察动作，选择自己的出手时机。' : state.encounter ? '有人挡住了回家的路。' : '脚步放轻。每一次响动，都有人在听。';
    $('sceneStatus').textContent = state.location === 'dorm' ? poseNames[state.posture] : `噪音 ${state.noise} / 100`;
    $('sceneStatus').className = `scene-status ${state.noise >= 45 ? 'danger' : ''}`;
    $('hotspots').innerHTML = A.spots[state.location].map(p => `<button class="hotspot ${context === p.id ? 'active' : ''} ${p.id === 'stairs' ? 'danger' : ''}" style="left:${p.x / 6.4}%;top:${p.y / 4}%" data-spot="${p.id}" aria-label="${p.name}">${p.name}</button>`).join('');
    $('doorVisual').className = `door-visual ${state.fortified ? 'fortified' : ''} ${state.door < 30 ? 'damaged' : ''}`;
    $('baseStats').innerHTML = `<div class="base-line"><span>门防</span><strong class="${state.door > 35 ? 'green' : ''}">${state.door} / 100</strong></div><div class="bar"><i style="width:${state.door}%;background:${state.door < 30 ? 'var(--red)' : 'var(--green)'}"></i></div><div class="base-line"><span>房门状态</span><strong>${state.fortified ? '已加固' : '尚未加固'}</strong></div><div class="base-line"><span>协助 / 情报</span><strong>${state.support} / ${state.info}</strong></div>${state.location === 'corridor' ? `<div class="base-line"><span>随身战利品</span><strong>${Object.values(state.bag).reduce((a, b) => a + b, 0)} 件</strong></div>` : ''}`;

    $('routePanel').innerHTML = `<h2><span>${state.route ? E.ROUTES[state.route] : '其他幸存者'}</span><small>PEOPLE</small></h2><p>${state.route ? state.route === 'solo' ? '物资和责任都留在自己手里。' : state.route === 'students' ? '学生们共享值守，也有自己的配额与分歧。' : '保安守在西门，轮班和补给都是这里的规矩。' : state.contacted ? '频道里留下了联系方式。可以回应，也可以继续过自己的日子。' : '对讲机偶尔传出电流声，还没有调到清楚的频道。'}</p>${state.contacted ? '<button data-ui="routes">联系 / 查看关系</button>' : ''}<button data-ui="summary">翻看生存记录</button>`;

    $('journal').innerHTML = state.log.slice(0, 16).map(l => `<article class="entry ${esc(l.kind || '')}"><time>DAY ${String(l.day).padStart(2, '0')} / ${clock(l.hour)}</time><p>${esc(l.text)}</p></article>`).join('');
    $('narrative').textContent = state.notice;
    renderActions();
  }
  function renderActions() {
    const spots = A.spots[state.location];
    $('contextTabs').hidden = Boolean(state.combat);
    $('allActions').hidden = Boolean(state.combat);
    $('contextTabs').innerHTML = spots.map(p => `<button data-spot="${p.id}" aria-pressed="${context === p.id}">${p.name}</button>`).join('') + `<button data-spot="pause" aria-pressed="${context === 'pause'}">待一会儿</button>`;
    const list = state.combat || state.encounter ? E.actions(state) : ['surroundings', 'pause'].includes(context) ? E.actions(state).filter(a => ['wait', 'standUp'].includes(a.id)) : E.actions(state, context);
    $('eventTitle').textContent = state.dead ? '你没能等到下一个早晨' : state.combat ? '与' + E.ENEMIES[state.combat.enemy].name + '对峙' : state.encounter ? '归途上的陌生人' : contextNames[context] || '身边的东西';
    $('eventEyebrow').textContent = state.dead ? '生存结束' : state.combat ? '战斗 · 自由选择 / 第 ' + (state.combat.turn + 1) + ' 回合' : state.encounter ? '遭遇' : '自由交互';
    $('allActions').textContent = context === 'all' ? '看看周围' : '全部交互';
    $('contextNote').textContent = state.location === 'corridor' ? `背包：${state.bag.food} 食物 / ${state.bag.water} 水 / ${state.bag.scrap} 零件 / ${state.bag.medicine} 绷带${state.looted && !Object.values(state.bag).some(n => n > 0) ? ' · 房间已经搜过，物资不会刷新' : ''}` : state.posture === 'lying' ? '正在床上躺着。可以继续等，也可以起床；移动键会让你先起身。' : state.posture === 'sitting' ? '正在椅子上坐着。可以翻书、等待，或随时起身。' : context === 'surroundings' ? '点击场景中的物件，或选择上方位置，看看那里能做什么。' : '时间只在选择耗时的行动或等待时推进。';
    $('actions').innerHTML = state.dead ? '<button class="primary" data-ui="new">重新开始</button><button data-ui="summary">翻看生存记录</button>' : list.length ? list.map((a, i) => `<button class="action shortcut ${a.danger ? 'danger' : ''}" aria-label="${esc(a.label)}" data-action="${a.id}" data-testid="action-${a.id}" data-key="${i < 9 ? i + 1 : ''}" ${a.disabled || performance.now() < (scene.actionLock || 0) ? 'disabled' : ''}>${a.trait ? `<span class="tag">${a.trait}</span>` : ''}<span class="action-title">${a.label}</span><span class="action-meta">${a.detail}</span>${a.disabled ? `<span class="disabled-text">${a.disabled}</span>` : ''}</button>`).join('') : '<p class="footnote">这里暂时很安静。你可以留在这里，也可以看看别的地方。</p>';
  }
  function selectSpot(id) {
    if (state.combat) { toast('对峙中请使用攻击、防守或撤离动作'); return; }
    const poseGroup = { lying: 'bed', sitting: 'chair', window: 'window' }[state.posture];
    if (poseGroup && id !== poseGroup && id !== 'pause' && !state.dead) {
      const result = E.apply(state, 'standUp'); if (result.ok) { state = result.state; save(); }
    }
    context = id;
    const p = A.spots[state.location].find(p => p.id === id);
    if (p && state.posture === 'standing') scene.go(p.tx, p.ty);
    render(); sound();
  }
  function openModal(eyebrow, content, buttons = []) {
    modalRestore = document.activeElement;
    $('modalEyebrow').textContent = eyebrow; $('modalContent').innerHTML = content; $('modalActions').replaceChildren();
    for (const b of buttons) { const node = document.createElement('button'); node.textContent = b.label; node.className = b.primary ? 'primary' : ''; node.onclick = () => { closeModal(); b.run?.(); }; $('modalActions').append(node); }
    scene.keys = {};
    if (!$('modal').open) $('modal').showModal();
  }
  function closeModal() { $('modal').close(); if (modalRestore?.isConnected) modalRestore.focus(); }
  $('closeModal').onclick = closeModal;
  function act(id, confirmed = false) {
    if (id === 'routes') { showRoutes(); return; }
    const a = E.actions(state).find(x => x.id === id);
    if (!a || a.disabled) { toast(a?.disabled || '现在无法这样做'); return; }
    if (a.danger && !confirmed) {
      let warning = a.detail;
      if (id === 'sleep') warning = `${a.detail}。当前门防 ${state.door}，食物 ${state.food}，水 ${state.water}。${state.hour >= 8 ? '这一觉会跨过午夜。' : ''}`;
      if (id === 'depart' && !state.equipped) warning = '你还没有拿到工具。空手出门会直接结束这次生存。先去工具桌拿取。';
      openModal('做决定之前', `<h2 id="modalTitle">${a.label}</h2><p class="warning">${esc(warning)}</p><p>世界只在你选择行动时推进。你可以停下来，再想一想。</p>`, [{ label: '再准备一下' }, { label: id === 'sleep' ? '安排守夜' : '承担风险，继续', primary: true, run: () => act(id, true) }]); return;
    }
    if (['strike', 'heavy', 'technique', 'push', 'advance', 'guard', 'fieldHeal'].includes(id) && performance.now() < (scene.actionLock || 0)) return;
    const before = state, result = E.apply(state, id);
    if (!result.ok) { toast(result.reason); return; }
    state = result.state;
    if (before.combat) scene.actionLock = performance.now() + 350;
    if (id === 'standUp') scene.path = [];
    if (before.hp > state.hp) { scene.flash = performance.now() + 450; sound('hurt'); } else sound('good');
    if (before.location !== state.location) context = state.location === 'corridor' ? 'room' : 'surroundings';
    else if (state.posture === 'standing') { const p = A.spots[state.location].find(p => p.id === a.group); if (p) scene.go(p.tx, p.ty); }
    if (['lieDown', 'sleep'].includes(id)) context = 'bed';
    if (['sitDown', 'readBook'].includes(id)) context = 'chair';
    if (id === 'watchRain') context = 'window';
    save(); render();
    if (before.combat) setTimeout(renderActions, 370);
    if (state.dead) showSummary();
  }
  function showWeapons() {
    openModal('随身手册 / 校园里的工具', '<h2 id="modalTitle">顺手，比锋利更重要。</h2><p>数值为未加固的武器；加固后每次攻击伤害 +4。护具感染者抵消 4 点伤害，利器连刺可以绕过护具。</p><div class="weapon-manual">' + Object.entries(E.WEAPONS).map(([id, w]) => '<article class="weapon-entry"><h3>' + w.name + (id === state.weapon ? ' · 当前' : '') + '</h3><p>' + w.description + '</p><dl><div><dt>射程 / 格挡减伤</dt><dd>' + w.reach + ' 步 / ' + w.block + '</dd></div><div><dt>普攻 / 重击 / 专属伤害</dt><dd>' + w.damage + ' / ' + w.heavy + ' / ' + w.techDamage + '</dd></div><div><dt>普攻：体力 / 噪音 / 耐久</dt><dd>' + w.energy + ' / ' + w.noise + ' / ' + w.wear + '</dd></div><div><dt>重击：体力 / 噪音 / 耐久</dt><dd>' + (w.energy + 6) + ' / ' + (w.noise + 8) + ' / ' + (w.wear + 4) + '</dd></div><div><dt>' + w.tech + '：体力 / 噪音 / 耐久</dt><dd>' + w.techEnergy + ' / ' + w.techNoise + ' / ' + w.techWear + '</dd></div></dl><p class="tech-note">' + (w.stun ? '专属动作让敌人失衡，跳过一次反击。' : '') + (w.knockback ? '把敌人推到 ' + w.knockback + ' 步外。' : '') + '</p></article>').join('') + '</div>', [{ label: '合上手册', primary: true }]);
  }
  function showRoutes() {
    if (!state.contacted || state.location !== 'dorm') { toast('在宿舍的校园频道里，可以听到联系方式'); return; }
    const descriptions = {
      solo: '自己做主，物资全部留下。独自值守会消耗门防和体力。',
      students: `学生组成的松散互助网络。每日配额：1 食物。${state.look === 'student' ? '你的学生气让对方更容易信任你。' : '你的凶相让对方提高了入伙要求。'}`,
      security: '几名留下来的校园保安。每日配额：1 水 + 1 零件，还要轮班值守。'
    };
    openModal('幸存者 / 来往与约定', `<h2 id="modalTitle">一个人，还是一群人</h2><p>电流声的另一头，也有人守着自己的房间。你可以和他们来往，也可以暂时不作回应。</p><div class="route-cards">${Object.entries(E.ROUTES).map(([key, name]) => {
      const fee = E.entryCost(state, key), exit = state.route && state.route !== 'solo' && state.route !== key ? 1 : 0;
      const enough = state.food >= fee.food + exit && state.water >= fee.water && state.scrap >= fee.scrap;
      return `<article class="route-card ${state.route === key ? 'current' : ''}"><div><h3>${name}</h3><p>${descriptions[key]}</p><p class="route-cost">${key === 'solo' ? '无需入伙配额' : `入伙：${fee.food} 食物 / ${fee.water} 水 / ${fee.scrap} 零件`}${exit ? '；退出旧组织另扣 1 食物、10 门防，留下追讨记录' : ''}${state.route && key !== 'solo' && state.route !== key ? '；晚加入需过观察期' : ''}</p></div><button data-route="${key}" ${state.route === key || !enough ? 'disabled' : ''}>${state.route === key ? '当前路线' : !enough ? '物资不足' : '选择这条路'}</button></article>`;
    }).join('')}</div>${state.debt ? `<p class="warning">追讨记录：${state.debt} 次。离开过的组织不会轻易忘记你。</p>` : ''}`, [{ label: '先回去准备' }]);
  }
  function showSummary() {
    openModal('生存记录', `<h2 id="modalTitle">${state.dead ? '灯还亮着，你没有回来。' : '这些日子，留下了什么。'}</h2><p>${esc(state.notice)}</p><div class="summary-stats"><div><strong>${state.nights}</strong><span>过去的夜晚</span></div><div><strong>${state.trips}</strong><span>走出房门</span></div><div><strong>${state.hp}</strong><span>剩余健康</span></div></div><p>目前与幸存者的关系：${E.ROUTES[state.route] || '尚未作出约定'}。亲手击退的感染者：${state.kills}。</p><p>${state.dead ? '手记停在这里。你可以看看现场，也可以开始另一个人的故事。' : '这只是你留下的记录。下一段时间怎么过，仍由你决定。'}</p>`, state.dead ? [{ label: '查看现场' }, { label: '重新开始', primary: true, run: showCreation }] : [{ label: '合上手记', primary: true }]);
  }
  function showCreation() {
    $('game').inert = true; $('continueBtn').hidden = !saved; scene.keys = {};
    if (!$('creation').open) $('creation').showModal();
    $('creation').focus({ preventScroll: true }); $('creation').scrollTop = 0; drawSplash();
  }
  function drawSplash() {
    const c = $('splash').getContext('2d'); c.imageSmoothingEnabled = false;
    A.dorm(c, { ...state, fortified: false }, 2000); A.sprite(c, 320, 245, choice.look, 0, 'down', false, choice.weapon, 1.5, choice.character);
  }
  function updateChoices() {
    for (const b of document.querySelectorAll('[data-character]')) { const on = b.dataset.character === choice.character; b.classList.toggle('selected', on); b.setAttribute('aria-pressed', on); }
    $('characterDescription').textContent = E.CHARACTERS[choice.character].detail + '。' + E.CHARACTERS[choice.character].perk + '。';
    for (const canvas of document.querySelectorAll('[data-character-art]')) { const c = canvas.getContext('2d'); c.clearRect(0, 0, 64, 84); A.sprite(c, 30, 80, 'student', 0, 'down', false, null, 1.5, canvas.dataset.characterArt); }
    const w = E.WEAPONS[choice.weapon]; $('weaponDescription').textContent = w.description + ' 专属动作：' + w.tech + '。';
    for (const b of document.querySelectorAll('[data-look]')) { const on = b.dataset.look === choice.look; b.classList.toggle('selected', on); b.setAttribute('aria-pressed', on); }
    for (const b of document.querySelectorAll('[data-trait]')) { const on = choice.traits.includes(b.dataset.trait); b.classList.toggle('selected', on); b.setAttribute('aria-pressed', on); }
    for (const b of document.querySelectorAll('[data-weapon]')) { const on = b.dataset.weapon === choice.weapon; b.classList.toggle('selected', on); b.setAttribute('aria-pressed', on); }
    $('traitCount').textContent = `选 2 项 · 已选 ${choice.traits.length} / 2`;
    $('startBtn').disabled = choice.traits.length !== 2;
    $('creationMessage').textContent = choice.traits.length === 2 ? `${choice.traits.map(t => E.TRAITS[t]).join(' + ')}：你的性格会打开不同的行动选项。` : '再选一个性格标签。要替换时，先取消一个已选标签。';
    drawSplash();
  }
  $('creatorForm').addEventListener('submit', event => {
    event.preventDefault(); if (choice.traits.length !== 2) return;
    state = E.create({ ...choice, name: $('nameInput').value }); context = 'surroundings'; started = true;
    scene.actor = { x: 320, y: 247, dir: 'down' }; scene.path = []; scene.keys = {};
    $('creation').close(); $('game').inert = false; save(); render(); sound('good'); $('scene').focus();
  });
  $('continueBtn').onclick = () => { if (!saved) return; state = saved; context = { lying: 'bed', sitting: 'chair', window: 'window' }[state.posture] || 'surroundings'; started = true; $('creation').close(); $('game').inert = false; render(); $('saveStatus').textContent = `已恢复存档 · 第 ${state.day} 天 ${clock(state.hour)}`; };
  $('creation').addEventListener('cancel', event => { event.preventDefault(); if (started) { $('creation').close(); $('game').inert = false; } });
  $('allActions').onclick = () => { context = context === 'all' ? 'surroundings' : 'all'; render(); };
  $('labelsBtn').onclick = () => { labels = !labels; $('hotspots').classList.toggle('off', !labels); $('labelsBtn').textContent = `标记：${labels ? '开' : '关'}`; $('labelsBtn').setAttribute('aria-pressed', labels); };
  $('soundBtn').onclick = () => { muted = !muted; $('soundBtn').textContent = `音效：${muted ? '关' : '开'}`; $('soundBtn').setAttribute('aria-pressed', !muted); sound(); };
  $('newBtn').onclick = () => { if (!started) return; openModal('重新开始', '<h2 id="modalTitle">写一份新的生存记录？</h2><p>开始新的角色后，会覆盖当前浏览器里的存档。进入创建界面后，仍可选择继续旧记录。</p>', [{ label: '留在这里' }, { label: '创建新角色', primary: true, run: showCreation }]); };

  $('helpBtn').onclick = () => openModal('操作说明', '<h2 id="modalTitle">怎么度过今天，由你决定。</h2><ul><li>点击床、椅子、窗边等物件，再选择交互。WASD / 方向键移动，E 与最近物件交互，数字键选择当前动作。</li><li>上床后会一直躺着；可以等半小时或睡到早上八点。椅子可以坐下看书，窗边可以看雨，室友可以聊天。</li><li>点击其他物件或按移动键，会先起身。没有任务清单、指定顺序或自动通关弹窗。</li><li>时间只随耗时行动前进。跨过午夜会消耗食物、饮水，并结算门外冲击；等待也会让世界继续。</li><li>感染者有不同外形与行为。迎战后可普通攻击、全力一击、使用武器专属动作、推开、防守喘息或撤离。攻击需要在射程内；高噪音会激怒敌人。战斗中 WASD 不会改变战斗距离，请使用战斗动作。</li><li>武器手册列出伤害、射程、体力、噪音与耐久。工具桌可以修理、加固，或花零件改制另一把武器。</li><li>随时可以出门，危险会保留。相邻两间屋子的补给有限，搜过不会刷新；出门次数不受限制。</li><li>收听校园频道后可以自由联系组织，也可以一直独自生活。</li></ul><p>进度与躺卧、坐姿都会自动保存，旧版存档也可以继续。</p>', [{ label: '回到房间', primary: true }]);

  $('aboutBtn').onclick = () => openModal('关于 / 原创试玩', '<h2 id="modalTitle">余烬宿舍</h2><p>一个关于据点、补给和人与人之间选择的校园末日原型。代码、角色和室内像素场景为本项目原创，使用浏览器 Canvas 绘制。</p><p>玩法与架构参考 <a href="https://github.com/CleverRaven/Cataclysm-DDA" target="_blank" rel="noopener noreferrer">Cataclysm: Dark Days Ahead</a> 的行动耗时、工具差异和声音吸引威胁的设计。没有复制其源码或图块。</p><p>制作范围：宿舍日常交互、持续的时间与补给、本层走廊和两间相邻房间，以及自由选择的幸存者关系。</p>', [{ label: '回到宿舍', primary: true }]);
  document.addEventListener('click', event => {
    const button = event.target.closest('button'); if (!button) return;
    if (button.dataset.character) { choice.character = button.dataset.character; updateChoices(); sound(); }
    if (button.dataset.look) { choice.look = button.dataset.look; updateChoices(); sound(); }
    if (button.dataset.weapon) { choice.weapon = button.dataset.weapon; updateChoices(); sound(); }
    if (button.dataset.trait) { const t = button.dataset.trait; if (choice.traits.includes(t)) choice.traits = choice.traits.filter(v => v !== t); else if (choice.traits.length < 2) choice.traits.push(t); else { toast('先取消一个已选性格，再选择新标签'); return; } updateChoices(); sound(); }
    if (button.dataset.spot && !state.dead) selectSpot(button.dataset.spot);
    if (button.dataset.action) act(button.dataset.action);
    if (button.dataset.route) {
      const result = E.apply(state, 'chooseRoute', button.dataset.route);
      if (!result.ok) toast(result.reason); else { state = result.state; closeModal(); context = 'radio'; save(); render(); sound('good'); }
    }
    if (button.dataset.ui === 'weapons') showWeapons();
    if (button.dataset.ui === 'routes') showRoutes();
    if (button.dataset.ui === 'summary') showSummary();
    if (button.dataset.ui === 'new') showCreation();
  });
  document.addEventListener('keydown', event => {
    if (!started || $('creation').open || $('modal').open || /INPUT|TEXTAREA/.test(event.target.tagName)) return;
    const key = event.key.length === 1 ? event.key.toLowerCase() : event.key;
    if (state.combat && ['w', 'a', 's', 'd', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'e'].includes(key)) return;
    if (['w', 'a', 's', 'd', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(key)) { event.preventDefault(); if (state.posture !== 'standing' && !state.dead) { const result = E.apply(state, 'standUp'); if (result.ok) { state = result.state; save(); render(); } } scene.keys[key] = true; }
    if (key === 'e' && !event.repeat && !state.dead) { const p = [...A.spots[state.location]].sort((a, b) => Math.hypot(a.tx - scene.actor.x, a.ty - scene.actor.y) - Math.hypot(b.tx - scene.actor.x, b.ty - scene.actor.y))[0]; selectSpot(p.id); }
    if (/^[1-9]$/.test(key) && !event.repeat) { const button = $('actions').querySelectorAll('[data-action]')[Number(key) - 1]; if (button && !button.disabled) button.click(); }
  });
  document.addEventListener('keyup', event => { delete scene.keys[event.key.length === 1 ? event.key.toLowerCase() : event.key]; });
  window.addEventListener('blur', () => { scene.keys = {}; });
  document.addEventListener('visibilitychange', () => { if (document.hidden) scene.keys = {}; });
  updateChoices(); render(); showCreation();
})();
