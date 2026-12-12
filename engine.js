/* 余烬宿舍 — original deterministic survival rules. No third-party runtime. */
(function (root) {
  'use strict';
  const TRAITS = { calm: '冷静', impulsive: '冲动', selfish: '利己', helpful: '互助' };
  const ROUTES = { solo: '独自行动', students: '学生自救会', security: '残留保安' };
  const CHARACTERS = {
    engineer: { name: '工科生', detail: '圆框眼镜、绿色工装与工具挎包', perk: '修理体力只耗 2；加固武器只需 1 零件' },
    athlete: { name: '校队生', detail: '高个、橙色球衣、护膝与运动鞋', perk: '推开敌人只耗 4 体力，并造成 6 点伤害' },
    medic: { name: '护理生', detail: '短发、米白开衫、红色急救腰包', perk: '包扎恢复 44 健康；战斗中可快速包扎' },
    scout: { name: '摄影社学生', detail: '兜帽、长马尾、相机与斜挎包', perk: '绕行只耗 2 体力；撤离近身敌人不受伤' }
  };
  const WEAPONS = {
    pipe: { name: '床架钢管', tag: '钝击 / 撬门', damage: 22, heavy: 38, reach: 1, energy: 8, noise: 14, wear: 4, block: 8, tech: '横扫逼退', techDamage: 16, techEnergy: 12, techNoise: 22, techWear: 6, knockback: 2, stun: 1, description: '握持稳定，能挡住大半冲击。横扫把敌人推远，撬门声却很大。' },
    knife: { name: '缠柄利器', tag: '切割 / 安静', damage: 18, heavy: 28, reach: 1, energy: 5, noise: 4, wear: 3, block: 3, tech: '贴身连刺', techDamage: 34, techEnergy: 10, techNoise: 8, techWear: 7, knockback: 0, stun: 0, description: '轻快省力，连刺可绕过护具。必须近身，格挡能力很弱。' },
    bat: { name: '训练球棒', tag: '钝击 / 击倒', damage: 26, heavy: 44, reach: 1, energy: 10, noise: 18, wear: 5, block: 6, tech: '蓄力击倒', techDamage: 34, techEnergy: 15, techNoise: 26, techWear: 8, knockback: 0, stun: 1, description: '宽阔的挥击与沉重的击倒。体力和耐久消耗都较高。' },
    spear: { name: '拖把短矛', tag: '长柄 / 控距', damage: 20, heavy: 32, reach: 2, energy: 9, noise: 10, wear: 4, block: 5, tech: '撑杆推刺', techDamage: 18, techEnergy: 12, techNoise: 15, techWear: 6, knockback: 3, stun: 0, description: '用拖把杆固定的尖头，可隔两步突刺。撑杆推刺能拉开距离。' }
  };
  const ENEMIES = {
    walker: { name: '蹒跚感染者', hp: 62, damage: 12, armor: 0, speed: 1, detail: '破损校服、歪斜肩膀；行动迟缓，抬起双臂时会猛扑。' },
    runner: { name: '护具感染者', hp: 80, damage: 15, armor: 4, speed: 2, detail: '残破运动服、护肩与低伏的身体；移动快，护具抵消 4 点伤害。' }
  };
  const intent = c => c.turn % 3 === 1 ? 'lunge' : c.turn % 3 === 2 ? 'recover' : 'claw';
  const intentText = c => ({ claw: '逼近 / 抓挠', lunge: '蓄势猛扑 · 伤害 +6', recover: '失衡喘息 · 不反击' })[intent(c)];
  const clamp = (n, lo = 0, hi = 100) => Math.min(hi, Math.max(lo, n));
  function create(options = {}) {
    const traits = [...new Set(options.traits || ['calm', 'helpful'])].filter(t => TRAITS[t]);
    if (traits.length !== 2) throw new Error('请选择两个性格标签');
    return {
      version: 3, name: String(options.name || '林晚').trim().slice(0, 12) || '林晚',
      look: options.look === 'fierce' ? 'fierce' : 'student', traits,
      weapon: Object.hasOwn(WEAPONS, options.weapon) ? options.weapon : 'pipe',
      character: Object.hasOwn(CHARACTERS, options.character) ? options.character : 'engineer',
      upgraded: false, threat: null, combat: null, clearedRooms: [], kills: 0, combatEvent: 0, lastCombat: null,
      day: 1, hour: 8, nights: 0, hp: 100, energy: 85, door: 35, noise: 0,
      food: 3, water: 4, scrap: 3, medicine: 1, durability: 100, equipped: false,
      counted: false, fortified: false, observed: false, talked: false, support: 0,
      info: 0, location: 'dorm', trips: 0, returns: 0, looted: false, peeked: false,
      posture: 'standing', contacted: false, searchedRooms: [], room: '403',
      bag: { food: 0, water: 0, scrap: 0, medicine: 0 }, encounter: false,
      route: null, routeSteps: 0, switches: 0, late: false, debt: 0,
      rested: false, repaired: false, cycle: false, stash: false, dead: false,
      completed: false, notice: '雨水敲着窗玻璃，手机没有信号。林默蜷在床角，门外偶尔传来脚步声。你坐起身，熟悉的宿舍仍在眼前。',
      log: [{ day: 1, hour: 8, text: '停电后的第一天。404 宿舍，仍然安全。', kind: 'story' }]
    };
  }
  const has = (s, t) => s.traits.includes(t);
  function note(s, text, kind = 'story') {
    s.notice = text;
    s.log.unshift({ day: s.day, hour: s.hour, text, kind });
    s.log = s.log.slice(0, 70);
  }
  function cost(s, hours = 0.5, energy = 4) {
    s.energy = clamp(s.energy - energy);
    let remaining = hours;
    while (remaining > 0 && s.hp > 0) {
      const step = Math.min(remaining, 24 - s.hour);
      s.hour += step; remaining -= step;
      if (s.hour >= 24) {
        s.hour = 0; s.day++; s.nights++;
        let lack = 0;
        for (const key of ['food', 'water']) { if (s[key] >= 1) s[key]--; else lack++; }
        const impact = Math.max(8, (s.nights === 1 ? 32 : 26) - s.support * 5);
        s.door -= impact; s.noise = 0;
        if (lack) hurt(s, 25 * lack); else s.hp = clamp(s.hp + 5);
        const breached = s.door <= 0;
        if (breached) { hurt(s, 70); s.door = 5; }
        note(s, `午夜。${lack ? '补给不足，饥渴损伤了身体。' : '一天过去，消耗 1 食物和 1 水。'}门外的撞击消耗 ${impact} 门防。${breached ? '门挡被撞开，你负伤把它重新顶住。' : '撞击声终于停了。'}`, lack || breached ? 'danger' : 'story');
      }
    }
    if (energy > 0 && s.energy === 0) s.hp -= 10;
  }
  function hurt(s, amount) { s.hp = clamp(s.hp - amount); }
  function wear(s, amount) { s.durability = clamp(s.durability - amount); }
  function finish(s) {
    for (const key of ['hp', 'energy', 'door', 'noise', 'durability']) s[key] = clamp(s[key]);
    for (const key of ['food', 'water', 'scrap', 'medicine']) s[key] = Math.max(0, s[key]);
    if (s.hp <= 0 && !s.dead) { s.dead = true; note(s, '你没能回到那盏应急灯下面。这里的每一个决定，都有代价。', 'danger'); }
    if (s.completed && s.cycle) s.milestone = true;
  }
  function entryCost(s, route) {
    if (route === 'solo') return { food: 0, water: 0, scrap: 0 };
    const late = s.route !== null || s.late;
    if (route === 'students') return { food: (s.look === 'student' ? 1 : 2) + (s.stash ? 1 : 0) + (late ? 1 : 0), water: s.look === 'fierce' ? 1 : 0, scrap: 0 };
    return { food: 1 + (late ? 1 : 0), water: s.look === 'fierce' ? 1 : 0, scrap: 1 };
  }
  const afford = (s, c) => Object.entries(c).every(([key, n]) => s[key] >= n);
  function pay(s, c) { for (const key in c) s[key] -= c[key]; }
  function combatActions(s) {
    const c = s.combat, w = WEAPONS[s.weapon], bonus = s.upgraded ? 4 : 0;
    const attack = (id, label, damage, energy, noise, wear) => ({ id, label, group: 'combat',
      detail: '伤害 ' + (damage + bonus) + ' · 体力 −' + energy + ' · 噪音 +' + noise + ' · 耐久 −' + wear,
      disabled: c.distance > w.reach ? '距离 ' + c.distance + ' 步，射程 ' + w.reach + ' 步' : s.durability < wear ? '耐久不足；可以推开或撤离' : s.energy < energy ? '体力不足；可以防守喘息' : '' });
    return [
      attack('strike', s.weapon === 'spear' ? '直刺' : s.weapon === 'knife' ? '短刺' : '挥击', w.damage, w.energy, w.noise, w.wear),
      attack('heavy', '全力一击', w.heavy, w.energy + 6, w.noise + 8, w.wear + 4),
      attack('technique', w.tech, w.techDamage, w.techEnergy, w.techNoise, w.techWear),
      { id: 'advance', label: '谨慎靠近', detail: '缩短 1 步 · 体力 −2；敌人随后行动', group: 'combat', disabled: c.distance <= 1 ? '已经贴近' : s.energy < 2 ? '体力不足' : '' },
      { id: 'guard', label: '防守并喘息', detail: '体力 +9；减伤 ' + (s.durability > 0 ? w.block : 0) + '，不消耗耐久', group: 'combat' },
      { id: 'push', label: '推开并后撤', detail: '敌人退到 3 步并失衡一回合 · 体力 −' + (s.character === 'athlete' ? 4 : 8), group: 'combat', disabled: s.energy < (s.character === 'athlete' ? 4 : 8) ? '体力不足' : c.distance > 1 ? '只有贴近时才能推开' : '' },
      ...(s.character === 'medic' ? [{ id: 'fieldHeal', label: '快速压迫包扎', detail: '健康 +24 · 绷带 −1；敌人随后行动', group: 'combat', disabled: s.medicine < 1 ? '没有绷带' : s.hp >= 100 ? '没有伤口' : '' }] : []),
      { id: 'flee', label: '撤回 404', detail: c.distance === 1 && s.character !== 'scout' ? '健康 −8；保留背包，脱离战斗' : '保留背包，安全脱离战斗', group: 'combat' }
    ];
  }
  function resolveCombat(s, id) {
    const c = s.combat, w = WEAPONS[s.weapon], enemy = ENEMIES[c.enemy];
    let damage = 0, received = 0, message = '', energy = 0, noise = 0, wearCost = 0, stagger = false;
    if (['strike', 'heavy', 'technique'].includes(id)) {
      damage = id === 'heavy' ? w.heavy : id === 'technique' ? w.techDamage : w.damage;
      damage = Math.max(1, damage + (s.upgraded ? 4 : 0) - (id === 'technique' && s.weapon === 'knife' ? 0 : enemy.armor));
      energy = id === 'heavy' ? w.energy + 6 : id === 'technique' ? w.techEnergy : w.energy;
      noise = id === 'heavy' ? w.noise + 8 : id === 'technique' ? w.techNoise : w.noise;
      wearCost = id === 'heavy' ? w.wear + 4 : id === 'technique' ? w.techWear : w.wear;
      if (id === 'technique') { if (w.knockback) c.distance = w.knockback; stagger = Boolean(w.stun); }
      message = w.name + '命中，造成 ' + damage + ' 点伤害。';
    } else if (id === 'advance') { c.distance--; energy = 2; message = '你向前挪了一步。'; }
    else if (id === 'guard') { s.energy = clamp(s.energy + 9); message = '你稳住呼吸，抬起工具保护自己。'; }
    else if (id === 'push') { c.distance = 3; stagger = true; energy = s.character === 'athlete' ? 4 : 8; damage = s.character === 'athlete' ? 6 : 0; message = '你推开它，退到三步之外。'; }
    else if (id === 'fieldHeal') { s.medicine--; s.hp = clamp(s.hp + 24); message = '你压住伤口，健康 +24。'; }
    c.hp = Math.max(0, c.hp - damage); s.energy = clamp(s.energy - energy); wear(s, wearCost); s.noise += noise;
    s.combatEvent++; s.lastCombat = { id, damage, received: 0, enemy: c.enemy, distance: c.distance };
    if (c.hp <= 0) {
      s.kills++; s.clearedRooms.push(s.room); s.bag.scrap++; s.combat = null; s.threat = null;
      note(s, message + enemy.name + '倒下了。你从散落物里捡到 1 个零件。这一段暂时安静了，搜不搜索由你决定。', 'good'); return;
    }
    if (stagger) message += '它失去平衡，这回合无法反击。';
    else if (intent(c) === 'recover') message += '它正在喘息，没有反击。';
    else {
      if (c.distance > 1) { c.distance = Math.max(1, c.distance - enemy.speed); message += '它逼近到 ' + c.distance + ' 步。'; }
      else {
        received = Math.max(0, enemy.damage + (intent(c) === 'lunge' ? 6 : 0) + (s.noise >= 60 ? 4 : 0) - (id === 'guard' && s.durability > 0 ? w.block : 0));
        hurt(s, received); message += '它的反击造成 ' + received + ' 点伤害。';
      }
    }
    c.turn++; s.lastCombat.received = received;
    note(s, message + (s.noise >= 60 ? '响动让它更加狂躁。' : ''), received ? 'danger' : 'story');
  }
  function actions(s, context = 'all') {
    if (s.dead) return [];
    if (s.combat) return combatActions(s);
    const a = [];
    const add = (id, label, detail, group, disabled = '', danger = false, trait = '') => {
      if (context === 'all' || context === group || s.encounter) a.push({ id, label, detail, group, disabled, danger, trait });
    };
    if (s.encounter) {
      if (s.look === 'fierce') add('intimidate', '压低声音，逼他让路', '凶相：保住全部物资；噪音 +8', 'encounter', '', false, '外貌 · 凶相');
      else add('negotiate', '递出学生证，谈一笔交换', '学生气：交出 1 瓶水，换来西侧情报', 'encounter', s.bag.water < 1 ? '背包里没有水' : '', false, '外貌 · 学生气');
      if (has(s, 'helpful')) add('helpStranger', '分一份食物，互相照应', '食物 −1；健康 +6，情报 +1', 'encounter', s.bag.food < 1 ? '没有食物可分享' : '', false, '互助');
      if (has(s, 'selfish')) add('hideLoot', '藏起战利品，假装一无所获', '多留 2 份食物；被自救会记下，入伙配额 +1', 'encounter', '', false, '利己');
      add('backAway', '绕开他，沿墙撤离', '健康 −8，体力 −8；保住战利品', 'encounter');
      return a;
    }
    if (s.location === 'corridor') {
      if (s.threat) {
        add('fight', '迎向' + ENEMIES[s.threat].name, '进入回合战斗；从 3 步外开始，随时可以撤回宿舍', 'room');
        add('sneakPast', '借柜子遮挡，绕到另一侧', '避开这次战斗 · 体力 −' + (s.character === 'scout' ? 2 : 6) + '；下次出门仍可能遇见它', 'room', s.energy < (s.character === 'scout' ? 2 : 6) ? '体力不足' : '');
      }
      add('wait', '站在走廊等半小时', '时间 +30 分钟；体力 −2', 'pause');
      if (!s.peeked && has(s, 'calm')) add('peek', '先听门后的动静', '预判风险；本次搜索受伤减少，+30 分钟', 'room', '', false, '冷静');
      if (!s.looted) {
        const broken = s.durability <= 0 ? '工具已损坏，先回宿舍修理' : '';
        if (s.weapon === 'pipe') add('pry', '用钢管撬开房门', `食物 +${s.room === '403' ? 3 : 2} / 水 +2 / 零件 +2；高噪音、耐久 −35`, 'room', broken);
        else if (s.weapon === 'knife') add('quiet', '割开纱窗，从侧窗进入', `食物 +${s.room === '403' ? 3 : 2} / 水 +2 / 零件 +2；低噪音、耐久 −25`, 'room', broken);
        if (['bat', 'spear'].includes(s.weapon)) add('forceEntry', '用工具拨开侧窗挡板', '食物 / 水 / 零件；噪音 +24、耐久 −20', 'room', broken);
        if (has(s, 'impulsive')) add('rushLoot', '抢在脚步声之前冲进去', '额外食物 +1；健康 −24，耐久 −40', 'room', broken, true, '冲动');
      }
      const carried = Object.values(s.bag).some(n => n > 0);
      add('return', carried ? '带上战利品，返回 404' : '回到 404 宿舍', carried ? '物资入库；本次噪音将带来撤离风险' : '推开熟悉的那扇门', 'door');
      add('stairs', '强行走下楼梯', '楼下有成群感染者。当前装备无法对抗', 'stairs', '', true);
      return a;
    }
    if (s.posture !== 'standing') add('standUp', s.posture === 'lying' ? '掀开被子，起床' : s.posture === 'sitting' ? '放下书，站起来' : '离开窗边', '随时起身，回到房间里活动', s.posture === 'lying' ? 'bed' : s.posture === 'sitting' ? 'chair' : 'window');
    if (s.posture !== 'lying') add('lieDown', '上床躺下', '钻进被窝；保持躺着，直到你起身', 'bed');
    if (s.posture !== 'sitting') add('sitDown', '拉开椅子坐下', '在自己的书桌前坐一会', 'chair');
    const waitLabel = s.posture === 'lying' ? '躺着等半小时' : s.posture === 'sitting' ? '坐着等半小时' : s.posture === 'window' ? '在窗边等半小时' : '静静待半小时';
    add('wait', waitLabel, `时间 +30 分钟；体力 +${s.posture === 'lying' ? 8 : s.posture === 'sitting' ? 5 : 2}`, s.posture === 'lying' ? 'bed' : s.posture === 'sitting' ? 'chair' : s.posture === 'window' ? 'window' : 'pause');
    add('readBook', '翻一会儿桌上的书', '坐着看书 1 小时；体力 +10', 'chair');
    add('watchRain', '靠在窗边看雨', '时间 +30 分钟；体力 +3，留在窗边', 'window');
    add('chat', '和林默随便聊聊', '不谈计划，只聊聊从前；+30 分钟', 'roommate');
    add('listenRadio', '调到校园频道听一会', '时间 +30 分钟；可以听到其他幸存者的声音', 'radio');
    add('eat', '拆一包食物慢慢吃', '食物 −1；体力 +18、健康 +3；+30 分钟', 'cabinet', !s.counted ? '储物柜还没有清点' : s.food < 1 ? '没有食物了' : '');
    if (!s.counted) add('inventory', '清点储物柜', '看看柜子里还剩多少食物、饮水和日用品', 'cabinet');
    if (!s.equipped) add('equip', '拿上' + WEAPONS[s.weapon].name, '第一件工具；+30 分钟', 'workbench');
    if (!s.fortified) add('fortify', '把书桌抵在门后', '门防 +50；零件 −1，耗时 1 小时', 'door', !s.counted ? '先清点储物柜' : s.scrap < 1 ? '需要 1 个零件' : '');
    if (s.fortified && s.door < 80) add('mendDoor', '补牢松动的门挡', '门防 +30；零件 −1', 'door', s.scrap < 1 ? '需要 1 个零件' : '');
    if (!s.observed) add('observe', '从门缝观察走廊', '情报 +1；确认脚步声与侧窗位置', 'window');
    if (!s.talked) {
      add('talk', '问问室友林默的情况', '情报 +1，获得值守帮助；+30 分钟', 'roommate');
      if (has(s, 'helpful')) add('share', '和林默分一份食物', '食物 −1；协助 +2、绷带 +1、情报 +2', 'roommate', !s.counted ? '先清点储物柜' : s.food < 1 ? '需要 1 份食物' : '', false, '互助');
    }
    if (s.equipped && s.durability < 100) add('repair', '修理手中的工具', '耐久恢复至 100；零件 −1，体力 −' + (s.character === 'engineer' ? 2 : 5) + '，耗时 1 小时', 'workbench', s.scrap < 1 ? '需要 1 个零件' : '');
    if (s.equipped) for (const [key, w] of Object.entries(WEAPONS)) {
      if (key !== s.weapon) add('craft_' + key, '改制成' + w.name, '拆下当前工具，消耗 2 零件；新工具耐久 100、未加固，耗时 1 小时', 'workbench', s.scrap < 2 ? '需要 2 个零件' : '');
    }
    if (s.equipped && !s.upgraded) add('upgrade', '缠紧握柄，加固接头', '全部攻击伤害 +4；零件 −' + (s.character === 'engineer' ? 1 : 2) + '，耗时 1 小时', 'workbench', s.scrap < (s.character === 'engineer' ? 1 : 2) ? '零件不足' : '');
    if (s.hp < 100) add('heal', '清洗伤口并包扎', '健康 +' + (s.character === 'medic' ? 44 : 32) + '；绷带 −1', 'bed', s.medicine < 1 ? '没有绷带' : '');
    add('rest', '喝点水，靠床休整', '健康 +16 / 体力 +30；水 −1，耗时 2 小时', 'bed', !s.counted ? '先清点补给' : s.water < 1 ? '需要 1 瓶水' : '');
    add('sleep', '躺下睡到早上八点', `睡眠 ${s.hour < 8 ? 8 - s.hour : 32 - s.hour} 小时；体力 +30。跨午夜消耗补给并结算门外冲击`, 'bed', '', true);
    add('depart', '推门去走廊', s.nights < 2 ? '外面脚步密集；可能重伤，空手出门可能死亡' : s.searchedRooms.length >= 2 ? '本层两间屋子的物资已搜过，仍可以出去走走' : '看看本层的相邻房间', 'door', '', s.nights < 2 || !s.equipped || s.durability === 0);
    if (s.contacted) {
      if (s.route === null) add('routes', '和频道里的幸存者联系', '可以独行、加入自救会或保安，也可以暂不回应', 'radio');
      else {
        if (s.routeSteps === 0) {
          if (s.route === 'solo') add('soloStep', '独自守住西侧缺口', '所有补给归自己；门防 −20，体力 −20', 'radio', '', true);
          if (s.route === 'students') {
            add('studentStep', '交配额，参加物资分配', '食物 −1；值守庇护 +15 门防，分配不公损失 1 水', 'radio', s.food < 1 ? '每日配额需要 1 份食物' : '');
            if (has(s, 'helpful')) add('mediate', '公开配额，调解争执', '食物 −1；保住饮水，额外获得 1 卷绷带', 'radio', s.food < 1 ? '每日配额需要 1 份食物' : '', false, '互助');
          }
          if (s.route === 'security') add('securityStep', '交配额，轮值西门', '水 −1 / 零件 −1；门防 +25，工具耐久 −15', 'radio', s.water < 1 || s.scrap < 1 ? '需要 1 瓶水和 1 个零件' : '');
        }
        add('routes', '重新考虑自己的路线', s.route === 'solo' ? '晚加入需额外交物资，并进入观察期' : '退出损失 1 食物和 10 门防，并被记下一笔', 'radio');
      }
    }
    return a;
  }
  function apply(state, id, payload) {
    const s = JSON.parse(JSON.stringify(state));
    if (s.dead) return { state, ok: false, reason: '本次生存已结束' };
    if (id === 'chooseRoute') {
      if (s.location !== 'dorm' || !s.contacted || !ROUTES[payload]) return { state, ok: false, reason: '还没听到校园频道里的联系方式' };
      if (s.route === payload) return { state, ok: false, reason: '你已经在这条路线上' };
      const fee = entryCost(s, payload);
      const exitFood = s.route && s.route !== 'solo' ? 1 : 0;
      if (!afford(s, { ...fee, food: fee.food + exitFood })) return { state, ok: false, reason: '补给不足，暂时无法承担入伙或退出代价' };
      if (s.route) {
        s.switches++;
        s.late = true;
        if (s.route !== 'solo') { s.food--; s.door -= 10; s.debt++; s.support = Math.max(0, s.support - 1); }
      }
      pay(s, fee);
      s.route = payload; s.routeSteps = 0;
      if (payload === 'solo') note(s, '你关掉了对讲机。物资都归自己，但走廊两头的门，不可能永远由一个人守住。', 'choice');
      else {
        s.support++; s.door += 10;
        const probation = s.late || s.look === 'fierce';
        note(s, `你加入了${ROUTES[payload]}，交出 ${fee.food} 食物、${fee.water} 水、${fee.scrap} 零件。${probation ? '对方要求先过观察期，今晚不能免值守。' : '学生证让对方放下戒心，为你安排了轮班。'}${exitFood ? '旧组织收走最后一份配额，并记下了你的离开。' : ''}`, 'choice');
      }
      finish(s); return { state: s, ok: true };
    }
    const allowed = actions(s).find(a => a.id === id);
    if (!allowed || allowed.disabled) return { state, ok: false, reason: allowed?.disabled || '当前无法进行这个行动' };
    if (id === 'routes') return { state, ok: true, modal: 'routes' };
    if (!['lieDown', 'sitDown', 'standUp', 'wait', 'readBook', 'watchRain', 'sleep', 'heal', 'rest'].includes(id)) s.posture = 'standing';
    if (s.combat && id !== 'flee') { resolveCombat(s, id); finish(s); return { state: s, ok: true }; }
    if (id.startsWith('craft_')) {
      s.scrap -= 2; s.weapon = id.slice(6); s.durability = 100; s.upgraded = false;
      cost(s, 1, 6); note(s, '拆下旧工具上的绑带和接头，你用房间里的材料改制出' + WEAPONS[s.weapon].name + '。' + WEAPONS[s.weapon].description, 'good');
      finish(s); return { state: s, ok: true };
    }
    switch (id) {
      case 'fight': s.combat = { enemy: s.threat, hp: ENEMIES[s.threat].hp, distance: 3, turn: 0 }; note(s, '你握紧' + WEAPONS[s.weapon].name + '，与' + ENEMIES[s.threat].name + '对峙。观察距离和它的动作，再决定靠近、攻击或撤离。'); break;
      case 'sneakPast': cost(s, .5, s.character === 'scout' ? 2 : 6); s.threat = null; note(s, '你借倒下的柜子挡住身影，绕开了它。它还留在这层楼，但没有追过来。'); break;
      case 'upgrade': s.scrap -= s.character === 'engineer' ? 1 : 2; s.upgraded = true; cost(s, 1, 4); note(s, '你用胶带与零件加固握柄和接头。工具更趁手了，全部攻击伤害 +4。', 'good'); break;
      case 'lieDown': s.posture = 'lying'; note(s, `你爬上自己的床，${s.equipped ? '把工具放在床边，' : ''}拉过有些潮的薄被。雨声隔着窗帘传来。你可以就这样躺着。`); break;
      case 'sitDown': s.posture = 'sitting'; note(s, '椅子轻轻响了一声。你坐到桌前，电脑早已熄灭，摊开的书还停在昨天那一页。'); break;
      case 'standUp': s.posture = 'standing'; note(s, '你撑起身，重新站在房间里。'); break;
      case 'wait': {
        const gain = s.posture === 'lying' ? 8 : s.posture === 'sitting' ? 5 : 2;
        cost(s, 0.5, s.location === 'corridor' ? 2 : 0);
        if (s.location === 'dorm' && s.hp > 0) s.energy += gain;
        note(s, s.hp <= 0 ? '等待中，门外的危险与饥渴终于压垮了你。' : s.posture === 'lying' ? '半小时过去。你仍躺在被窝里，盯着床板上的一道旧划痕。身体慢慢放松下来。' : s.posture === 'sitting' ? '你没有起身。半小时里，雨声和椅脚偶尔的轻响填满了房间。' : '你安静地待了半小时。远处的声音时近时远。'); break;
      }
      case 'readBook': s.posture = 'sitting'; cost(s, 1, 0); if (s.hp > 0) s.energy += 10; note(s, '你坐在椅子上翻书。有些句子读了好几遍也没记住，但这一小时没有那么难熬。'); break;
      case 'watchRain': s.posture = 'window'; cost(s, 0.5, 0); if (s.hp > 0) s.energy += 3; note(s, '你靠在窗边。雨滴沿玻璃滑落，楼下有一把被风吹翻的伞。你没有急着离开。'); break;
      case 'chat': cost(s, 0.5, 0); note(s, ['林默提起食堂难吃的面条，说着说着笑了一下。屋里短暂地像从前一样。', '“停电前，我还在赶论文。”林默低声说。你们沉默了一会儿，听着窗外的雨。', '你们聊到以前总是响错时间的闹钟。林默靠在床边，声音比刚才轻松了一些。'][(s.day + Math.floor(s.hour)) % 3]); break;
      case 'listenRadio': if (!s.contacted) s.info++; s.contacted = true; cost(s, 0.5, 0); note(s, '电流声中传来两个频道：东翼的学生自救会，西门的残留保安。他们留下了联系方式。你没有立刻作出承诺。', 'info'); break;
      case 'eat': s.food--; cost(s, 0.5, 0); if (s.hp > 0) { s.energy += 18; s.hp += 3; } note(s, '你慢慢吃完一份食物，把空包装折好。胃里暖了一点。食物 −1，体力 +18。', 'good'); break;
      case 'inventory': s.counted = true; cost(s, 1, 3); note(s, `柜子里剩下 ${s.food} 份食物、${s.water} 瓶水、${s.scrap} 个修理零件和 ${s.medicine} 卷绷带。你记下了这些数量。`, 'good'); break;
      case 'equip': s.equipped = true; cost(s); note(s, '拿起' + WEAPONS[s.weapon].name + '。' + WEAPONS[s.weapon].description, 'good'); break;
      case 'fortify': s.scrap--; s.door += 50; s.fortified = true; cost(s, 1, 10); note(s, '书桌卡住门把，床架顶住门板。门防 +50。现在有了一道真正的屏障。', 'good'); break;
      case 'mendDoor': s.scrap--; s.door += 30; cost(s, 1, 8); note(s, '重新楔紧门挡。门防 +30，零件 −1。', 'good'); break;
      case 'observe': s.observed = true; s.info++; cost(s); note(s, '楼梯下有拖行声。403 房门锁着，但连通阳台的纱窗可以割开。等两晚，游荡者会逐渐散开。', 'info'); break;
      case 'talk': s.talked = true; s.support++; s.info++; cost(s); note(s, '林默说：自救会在东翼，几名保安守着西门。“我帮你盯门，你别一个人冲下去。”', 'info'); break;
      case 'share': s.talked = true; s.food--; s.medicine++; s.support += 2; s.info += 2; cost(s); note(s, '你把饼干分成两半。林默拿出一卷绷带，答应帮忙守夜，还画出了侧窗的位置。互助让今晚的冲击减少。', 'good'); break;
      case 'repair': s.scrap--; s.durability = 100; s.repaired = s.returns > 0 || s.repaired; cost(s, 1, s.character === 'engineer' ? 2 : 5); note(s, '重新固定接缝，修好手中的工具。耐久恢复至 100。带出去的装备，又能信任一次。', 'good'); break;
      case 'heal': s.medicine--; s.hp += s.character === 'medic' ? 44 : 32; cost(s, 0.5, 0); note(s, '消毒、压住伤口，再缠紧绷带。健康 +' + (s.character === 'medic' ? 44 : 32) + '。', 'good'); break;
      case 'rest': s.water--; cost(s, 2, 0); if (s.hp > 0) { s.hp += 16; s.energy += 30; } s.rested = s.returns > 0 || s.rested; note(s, '在床边喝掉一瓶水，慢慢休整了两小时。健康 +16，体力 +30。窗外的天依旧是灰色的。', 'good'); break;
      case 'sleep': {
        s.posture = 'lying'; cost(s, s.hour < 8 ? 8 - s.hour : 32 - s.hour, 0);
        if (s.hp > 0) { s.energy += 30; s.rested = s.returns > 0 || s.rested; }
        note(s, s.hp > 0 ? '你醒来时已是早上八点，仍躺在自己的床上。薄被下的身体暖了一些，窗外的雨还在下。' : '你没能从这一次睡眠中醒来。', s.hp > 0 ? 'story' : 'danger');
        break;
      }
      case 'depart': {
        if (!s.equipped) { s.hp = 0; note(s, '你空手推开门。门后的身影扑来，你连挡住它的东西都没有。空手外探失败。', 'danger'); s.dead = true; break; }
        if (s.durability <= 0) { hurt(s, 45); note(s, '损坏的工具在门边脱手。你负伤退回宿舍；先修理，再出门。', 'danger'); break; }
        if (s.energy < 15) { hurt(s, 20); note(s, '双腿发软，你没能走到走廊尽头。退回宿舍休整后再试。', 'danger'); break; }
        if (s.nights < 2) hurt(s, 55);
        s.location = 'corridor'; s.posture = 'standing'; s.trips++; s.room = ['403', '402'].find(r => !s.searchedRooms.includes(r)) || '403'; s.looted = s.searchedRooms.includes(s.room); s.peeked = false; s.noise = 0;
        s.bag = { food: 0, water: 0, scrap: 0, medicine: 0 };
        s.combat = null; s.threat = s.clearedRooms.includes(s.room) ? null : s.room === '403' ? 'walker' : 'runner';
        if (s.returns > 0 && s.rested && s.repaired) s.cycle = true;
        cost(s, 0.5, 8);
        note(s, s.nights < 2 ? '你撞上尚未散去的游荡者，肩膀被撕开一道伤口。健康 −55。门就在身后。' : s.looted ? '你再次来到走廊。搜过的房间里只剩空柜子和散落的纸张。' : `你轻轻带上 404 的门。${s.room} 的房间里，或许还有留下来的补给。`, s.nights < 2 ? 'danger' : 'story');
        break;
      }
      case 'peek': s.peeked = true; s.info++; cost(s, 0.5, 2); note(s, '你听出拖行声来自楼梯，而不是房间。钢管会制造 48 噪音，利器只产生 12；先观察能减少这次受伤。', 'info'); break;
      case 'pry': case 'quiet': case 'forceEntry': case 'rushLoot': {
        const rush = id === 'rushLoot', quiet = id === 'quiet';
        const damage = rush ? 24 : Math.max(0, (quiet ? 10 : 14) - (s.peeked ? 8 : 0) - (s.support ? 3 : 0));
        hurt(s, damage); wear(s, rush ? 40 : quiet ? 25 : id === 'forceEntry' ? 20 : 35);
        s.noise += rush ? 58 : quiet ? 12 : id === 'forceEntry' ? 24 : 48;
        s.bag = { food: (s.room === '403' ? 3 : 2) + (rush ? 1 : 0), water: 2, scrap: s.bag.scrap + 2, medicine: 1 };
        s.searchedRooms.push(s.room); s.looted = true; s.encounter = s.searchedRooms.length === 1; cost(s, 1, 12);
        note(s, `${quiet ? '纱窗悄无声息地裂开，你侧身钻进房间。' : rush ? '你抢先冲进房间，把最后一包饼干塞进背包。' : id === 'forceEntry' ? '你拨开侧窗的挡板，翻过窗框。' : '门锁在钢管下崩开，撞击声传遍走廊。'}找到 ${s.bag.food} 食物、2 水、2 零件和 1 绷带；健康 −${damage}。${s.encounter ? '转身时，一个陌生学生挡住了归路。' : '背包已经装满，可以回家了。'}`, damage > 15 ? 'danger' : 'good');
        break;
      }
      case 'intimidate': s.encounter = false; s.noise += 8; cost(s, 0.5, 3); note(s, '你抬起头，盯着他的眼睛。他看了看你的脸，往旁边退了一步。凶相让你保住了全部补给。', 'choice'); break;
      case 'negotiate': s.bag.water--; s.encounter = false; s.info++; cost(s, 0.5, 2); note(s, '“我也是这里的学生。”一张学生证、一瓶水，换来一句提醒：保安在西侧招人，但必须值夜。', 'choice'); break;
      case 'helpStranger': s.bag.food--; s.hp += 6; s.info++; s.encounter = false; cost(s, 0.5, 0); note(s, '你分出一份食物。他替你包好渗血的肩头，还告诉你自救会的敲门暗号。', 'choice'); break;
      case 'hideLoot': s.bag.food += 2; s.stash = true; s.encounter = false; cost(s, 0.5, 3); note(s, '你把另两包饼干藏进外套，摊开空手。他没有追问，但自救会的人似乎看见了。', 'choice'); break;
      case 'backAway': s.encounter = false; hurt(s, 8); cost(s, 0.5, 8); note(s, '你从倒下的柜子后绕过去。碎玻璃划伤小腿，但背包还在。健康 −8。', 'danger'); break;
      case 'flee':
      case 'return': {
        const fleeing = id === 'flee';
        const escapeDamage = fleeing && s.combat.distance === 1 && s.character !== 'scout' ? 8 : 0;
        hurt(s, escapeDamage); s.combat = null;
        const carried = Object.values(s.bag).some(n => n > 0);
        const ambush = !fleeing && s.threat && s.noise >= 45 ? 12 : 0;
        s.threat = null;
        hurt(s, ambush); s.location = 'dorm'; cost(s, 0.5, 5);
        const report = `${s.bag.food} 食物、${s.bag.water} 水、${s.bag.scrap} 零件、${s.bag.medicine} 绷带`;
        for (const key in s.bag) s[key] += s.bag[key];
        s.bag = { food: 0, water: 0, scrap: 0, medicine: 0 };
        if (carried) { s.returns++; s.info++; s.counted = true; s.contacted = true; }
        s.noise = 0;
        note(s, fleeing ? '你退回 404，关上房门，背包里的东西都在。' + (escapeDamage ? '撤离时被抓伤，健康 −8。' : '这次没有被追上。') : carried ? `你回到 404，入库：${report}。${ambush ? '破门声引来的游荡者堵住归路，健康再 −12。' : '没有东西跟过来。'}熟悉的床、书桌和窗帘，让你稍微放松了一点。` : '你回到了宿舍。门轻轻合上，房间里的东西仍在原处。', 'good');
        break;
      }
      case 'stairs': s.hp = 0; s.dead = true; note(s, '楼梯间的应急灯下，密密麻麻的身影转过头来。你没有足够的装备，也没有退路。强行下楼失败。', 'danger'); break;
      case 'soloStep': s.door -= 20; cost(s, 2, 20); hurt(s, 5); s.water++; s.routeSteps++; s.completed = true; note(s, '你一个人堵住西侧缺口，捡回 1 瓶水，门防 −20、健康 −5。守住一个房间尚且勉强，整层楼需要更多双手。独行路线的第一步完成。', 'choice'); break;
      case 'studentStep': case 'mediate': s.food--; s.door += 15; s.hp += 8; s.routeSteps++; s.completed = true; if (id === 'mediate') s.medicine++; else s.water = Math.max(0, s.water - 1); cost(s, 1, 5); note(s, id === 'mediate' ? '你公开了配额清单，平息了“谁多拿一瓶水”的争执。交出 1 食物，获得值守庇护和 1 卷绷带。互助改变了这场内斗。' : '你交出 1 食物换来值守庇护，却在分配中少拿了 1 瓶水。有人低声说：下次得站对人。自救会的第一步完成。', 'choice'); break;
      case 'securityStep': s.water--; s.scrap--; s.door += 25; wear(s, 15); cost(s, 2, 15); s.routeSteps++; s.completed = true; note(s, '你交出 1 水和 1 零件，在西门值完第一班。门防 +25，工具耐久 −15。庇护确实存在，但这里不接受临时反悔。保安路线的第一步完成。', 'choice'); break;
    }
    finish(s);
    return { state: s, ok: true };
  }
  function hydrate(raw) {
    try {
      const s = typeof raw === 'string' ? JSON.parse(raw) : JSON.parse(JSON.stringify(raw));
      if (!s || ![1, 2, 3].includes(s.version) || !['student', 'fierce'].includes(s.look) || !Object.hasOwn(WEAPONS, s.weapon)) return null;
      if (s.version === 1) {
        s.version = 2; s.posture = 'standing'; s.contacted = s.returns > 0 || s.route !== null;
        s.searchedRooms = ['403', '402'].slice(0, Math.min(2, s.returns + (s.location === 'corridor' && s.looted ? 1 : 0)));
        s.room = s.trips > 1 ? '402' : '403';
      }
      if (s.version === 2) {
        s.version = 3; s.character = 'engineer'; s.upgraded = false; s.threat = null; s.combat = null; s.clearedRooms = []; s.kills = 0; s.combatEvent = 0; s.lastCombat = null;
      }
      if (!Object.hasOwn(CHARACTERS, s.character) || typeof s.upgraded !== 'boolean' || !Number.isInteger(s.kills) || s.kills < 0 || !Number.isInteger(s.combatEvent) || s.combatEvent < 0) return null;
      if (!Array.isArray(s.clearedRooms) || s.clearedRooms.some(r => !['403', '402'].includes(r)) || new Set(s.clearedRooms).size !== s.clearedRooms.length) return null;
      if (s.threat !== null && (!Object.hasOwn(ENEMIES, s.threat) || s.location !== 'corridor')) return null;
      if (s.combat !== null && (!s.combat || s.location !== 'corridor' || s.encounter || s.threat !== s.combat.enemy || !Object.hasOwn(ENEMIES, s.combat.enemy) || !Number.isFinite(s.combat.hp) || s.combat.hp <= 0 || s.combat.hp > ENEMIES[s.combat.enemy].hp || ![1, 2, 3].includes(s.combat.distance) || !Number.isInteger(s.combat.turn) || s.combat.turn < 0)) return null;
      if (s.lastCombat !== null && (!s.lastCombat || typeof s.lastCombat.id !== 'string' || !Number.isFinite(s.lastCombat.damage) || !Number.isFinite(s.lastCombat.received) || !Object.hasOwn(ENEMIES, s.lastCombat.enemy) || ![1, 2, 3].includes(s.lastCombat.distance))) return null;
      if (!['standing', 'lying', 'sitting', 'window'].includes(s.posture) || typeof s.contacted !== 'boolean') return null;
      if (!['403', '402'].includes(s.room) || !Array.isArray(s.searchedRooms) || s.searchedRooms.some(r => !['403', '402'].includes(r)) || new Set(s.searchedRooms).size !== s.searchedRooms.length) return null;
      if (s.location === 'corridor' && s.posture !== 'standing') return null;
      if (!Array.isArray(s.traits) || new Set(s.traits).size !== 2 || s.traits.some(t => !TRAITS[t])) return null;
      if (!['dorm', 'corridor'].includes(s.location) || (s.route !== null && !ROUTES[s.route])) return null;
      for (const key of ['day', 'hour', 'nights', 'hp', 'energy', 'door', 'noise', 'food', 'water', 'scrap', 'medicine', 'durability', 'support', 'info', 'trips', 'returns', 'routeSteps', 'switches', 'debt']) if (!Number.isFinite(s[key]) || s[key] < 0) return null;
      for (const key of ['counted', 'fortified', 'observed', 'talked', 'equipped', 'looted', 'peeked', 'encounter', 'rested', 'repaired', 'cycle', 'stash', 'dead', 'completed', 'late']) if (typeof s[key] !== 'boolean') return null;
      if (!s.bag || ['food', 'water', 'scrap', 'medicine'].some(k => !Number.isFinite(s.bag[k]) || s.bag[k] < 0)) return null;
      if (!Array.isArray(s.log) || s.log.some(l => typeof l.text !== 'string' || !Number.isFinite(l.day) || !Number.isFinite(l.hour))) return null;
      if (typeof s.name !== 'string' || s.name.length > 12 || typeof s.notice !== 'string' || s.hour >= 24 || s.returns > s.trips) return null;
      return JSON.parse(JSON.stringify(s));
    } catch (_) { return null; }
  }
  const api = { create, apply, actions, entryCost, hydrate, TRAITS, ROUTES, CHARACTERS, WEAPONS, ENEMIES, intentText };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.DormEngine = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
