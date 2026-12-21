/* Close-ups for the optional cabinet story, drawn directly from the save. */
(function () {
  'use strict';
  const $ = id => document.getElementById(id);
  const clues = {
    engineer: '柜门的合页改过。隔板后面刚好藏得下一张纸。',
    athlete: '你跑过这条送餐路线。上完四楼，最后一站就是 404。',
    medic: '你记得周禾总在早课前胃痛。医务室的老师嘱咐他按时吃早饭。',
    scout: '合照里，周禾一手提着早餐袋，另一只手比了个歪歪扭扭的四。'
  };
  const endings = {
    ledger: '旧账本上，连续几周的「404」旁边，都签着周禾的名字。',
    handle: '袋口很仔细地折了两道。那半包饼干是林默自己省下来的。'
  };

  function draw(s) {
    const b = s.breakfast, torn = b.ticket === 'torn';
    const c = $('stillLife').getContext('2d');
    const r = (x, y, w, h, color) => { c.fillStyle = color; c.fillRect(x, y, w, h); };
    const label = (str, x, y, size, color) => {
      c.font = 'bold ' + size + 'px monospace'; c.fillStyle = color; c.fillText(globalThis.DormLocale?.text(str)??str, x, y);
    };
    const ink = '#111f22', metal = '#55726b', brass = '#dda05d', cream = '#fff1bc';
    function packet(x, y, ghost = false) {
      c.save(); c.translate(x, y);
      if (ghost) {
        const glow = c.createRadialGradient(14, 20, 4, 14, 20, 36);
        glow.addColorStop(0, '#71eacd6b'); glow.addColorStop(1, '#71eacd00');
        r(-22, -16, 72, 72, glow);
        for (const [i, j] of [[-4, 5], [30, 23], [20, -6], [3, -9]]) {
          r(i, j - 2, 1, 5, cream); r(i - 2, j, 5, 1, cream);
        }
        c.globalAlpha = .38;
      }
      r(1, 2, 27, 39, ghost ? '#cdffdd' : ink);
      r(2, 3, 24, 36, ghost ? '#52ceb8' : '#b25638');
      r(3, 5, 19, 30, ghost ? '#6bdfcc' : '#e18a48');
      r(4, 6, 2, 26, cream); r(8, 6, 11, 1, cream);
      r(2, 10, 24, 9, cream); r(4, 12, 19, 4, '#934733');
      r(9, 21, 11, 12, '#864635'); r(7, 23, 15, 8, '#864635');
      r(9, 20, 11, 11, '#ffda80'); r(8, 22, 13, 7, '#ffd684');
      for (let i = 0; i < 5; i++) r(10 + (i * 3 % 8), 22 + (i * 5 % 7), 2, 2, '#ac6639');
      for (let i = 0; i < 26; i += 3) {
        r(i, 1, 2, 3, cream); r(i, 36, 2, 3, cream);
      }
      if (ghost) {
        c.globalAlpha = .93; c.strokeStyle = '#c6ffde'; c.setLineDash([3, 2]);
        c.strokeRect(1.5, 1.5, 25, 38);
      }
      c.restore();
    }
    function doorway() {
      r(0, 0, 240, 144, '#324347');
      for (let i = 0; i < 5; i++) r(0, i * 30, 240, 1, '#2a393a');
      r(37, 0, 165, 144, ink); r(42, 0, 155, 144, '#536965');
      r(48, 0, 144, 144, '#364c48'); r(55, 0, 129, 144, '#415855');
      for (let i = 0; i < 10; i++) r(56 + i * 13, 0, 1, 144, '#394c49');
      r(96, 12, 48, 23, ink); r(98, 14, 44, 18, '#d1bc82');
      label('403', 106, 28, 15, '#393633');
      r(164, 52, 12, 28, ink); r(166, 54, 8, 24, '#a0794d');
      r(145, 58, 27, 7, ink); r(146, 58, 26, 4, '#d8b16f');
      r(146, 58, 25, 1, cream);
    }
    function counter(y) {
      r(0, y, 240, 144 - y, '#533e32');
      for (let i = 0; i < 8; i++) r(0, y + 1 + 9 * i, 240, 7, '#735641');
      for (let i = 0; i < 32; i++) r(i * 79 % 240, y + (i * 31 % 63), 6 + i % 13, 1, '#907053');
    }
    if (b.home && !b.told) {
      doorway();
      r(148, 61, 2, 17, cream); r(159, 61, 2, 17, cream); r(149, 77, 12, 3, cream);
      r(148, 76, 14, 7, '#ba9f6c'); r(142, 82, 26, 9, '#dbb779');
      packet(141, 87); r(141, 88, 28, 6, '#c47a48'); r(141, 89, 28, 2, '#ffd098');
      window.DormArt.sprite(c, 67, 143, 'student', 0, 'right', false, null, 2, 'roommate');
    } else if (b.home) {
      doorway(); counter(52);
      r(31, 70, 177, 69, ink); r(29, 65, 177, 70, '#813e2d');
      for (const x of [34, 119]) {
        r(x, 62, 82, 68, '#b09562'); r(x, 59, 82, 68, '#e0c991');
        r(x + 3, 56, 77, 68, '#ead7ab'); r(x + 29, 62, 1, 58, '#bd8971');
        for (let i = 0; i < 5; i++) {
          const y = 70 + 11 * i; r(x + 6, y, 70, 1, '#b6a884');
          label('404', x + 10, y - 2, 7, '#654a38');
          for (let j = 0; j < 8; j++) r(x + 34 + j * 4, y - 5 + (j * 7 % 3), 3, 2, '#73503b');
        }
      }
      r(114, 60, 3, 75, '#ab5235'); r(172, 85, 16, 16, '#b45442'); r(175, 88, 10, 10, '#f2c886');
      r(209, 68, 5, 48, ink); r(210, 78, 2, 35, brass);
    } else if (b.found) {
      doorway();
      window.DormArt.sprite(c, 65, 144, 'fierce', 0, 'down', false, null, 2.6, 'stranger');
      r(39, 62, 52, 6, '#df8448'); r(76, 66, 10, 21, '#bd5d33');
      r(44, 76, 36, 38, ink); r(46, 77, 33, 35, '#ab6344'); r(49, 80, 27, 9, cream);
      label('404', 53, 88, 9, ink); r(41, 96, 9, 11, '#dba778'); r(76, 96, 9, 11, '#dba778');
      counter(115); r(97, 82, 137, 47, '#aa8156'); r(101, 87, 129, 39, '#362e25');
      const total = b.found + Number(torn);
      const step = Math.floor(128 / total);
      for (let i = 0; i < total; i++) {
        const x = 101 + i * step + Math.floor((step - 28) / 2);
        if (i < b.found) packet(x, 76);
        else {
          r(x, 90, 28, 22, '#594333'); r(x + 3, 97, 20, 14, cream);
          r(x + 5, 100, 14, 2, '#ab5440');
          for (let j = 0; j < 5; j++) r(x + 2 + j * 4, 108, 2, 3, '#594333');
        }
      }
      r(97, 111, 137, 22, '#b7814f'); r(97, 111, 137, 2, '#edbe7b');
      r(152, 111, 13, 22, '#dcb880'); label('403', 207, 127, 10, '#69442d');
    } else {
      r(0, 0, 240, 144, ink); r(16, 0, 208, 144, metal); r(25, 0, 190, 144, '#1a302e');
      for (let i = 0; i < 11; i++) r(29 + i * 17, 0, 1, 144, '#213937');
      for (const x of [2, 219]) {
        r(x, 0, 19, 144, '#344b48'); r(x + 2, 0, 2, 144, metal);
        for (let j = 14; j < 140; j += 16) r(x + 6, j, 9, 3, ink);
      }
      const light = c.createRadialGradient(120, 27, 8, 120, 27, 110);
      light.addColorStop(0, '#ffcf7366'); light.addColorStop(1, '#f3cb6d00');
      r(26, 0, 187, 106, light); r(76, 4, 88, 9, '#745943'); r(82, 9, 76, 4, cream);
      r(30, 88, 181, 11, '#917446'); r(25, 97, 190, 10, '#6e5139'); r(25, 96, 190, 3, '#ceaa66');
      for (let i = 0; i < Math.min(s.water, 6); i++) {
        const x = 39 + 19 * i;
        r(x + 4, 116, 7, 6, '#aebaa2'); r(x, 122, 15, 22, '#507a7a');
        r(x + 2, 124, 2, 16, '#a3c9b4'); r(x, 130, 15, 9, '#b4b890');
      }
      r(163, 120, 35, 24, '#9c7551'); r(177, 120, 6, 24, '#bfa26d');
      const ghost = b.ticket === 'open', n = s.food + Number(ghost);
      const start = 106 - (n - 1) * 21;
      for (let i = 0; i < n; i++) {
        const x = start + 42 * i;
        if (ghost && i === s.food) {
          r(x - 5, 89, 36, 18, '#ead6a2'); r(x + 1, 93, 22, 2, '#a46142');
          label('403', x + 5, 104, 8, '#815038');
        }
        packet(x, 51, i === s.food);
      }
      for (let i = 0; i < 26; i++) r(31 + i * 73 % 173, 16 + i * 17 % 30, 1, 1, '#f6d89490');
    }
    const vignette = c.createRadialGradient(120, 65, 46, 120, 65, 145);
    vignette.addColorStop(0, '#0b1c2000'); vignette.addColorStop(1, '#08181dde'); r(0, 0, 240, 144, vignette);
  }

  function render(s, esc, demo=false) {
    const b = s.breakfast, torn = b.ticket === 'torn', pending = b.ticket === 'open';
    const food = window.DormEngine.roomFood;
    const change = rush => food(s, rush, 'sealed') + ' → ' + food(s, rush, 'torn') + ' 份';
    const owner = b.home ? '林默' : demo ? esc(s.name) : '<span translate="no">'+esc(s.name)+'</span>';
    const stamp = b.home ? '待领' : b.redeemed ? '已签收' : torn ? '半票' : b.ticket === 'sealed' ? '封存' : '未领';
    const caption = b.home ? (b.told ? '404  ·  林默摊开的旧账本' : '403  ·  门把上的半包饼干')
      : b.found ? `403  ·  原箱实得 ${b.found} 包${torn ? '  /  空位 1 格' : '  /  整箱'}`
      : `404  ·  实存 ${s.food} 包${pending ? '  /  虚影 1 包，未入库' : ''}`;
    const item = b.home ? '明天半小时' : '早餐饼干　壹包';
    const desc = b.home ? '纸上没有日期，也没有签收的地方。' : '周禾代付，404，早八前送到';
    const message = b.home ? '隔板下的第二张领用单' : b.found ?
      (torn ? '两截票根的缺口严丝合缝。' : b.redeemed ? '404 已签收，周禾留存。' : '整票可向周禾出示。') :
      torn ? '403 普通搜索剩 ' + food(s) + ' 份，已扣预领。' : pending ? '取走后，403 的那一份就没了。' : '403 仍有整箱物资，整票可出示。';
    $('voucher').className = torn && !b.home ? 'torn' : '';
    $('voucher').innerHTML = `<header><strong>领用单</strong><span>№ ${b.home ? '002' : '001'}</span></header>
      <div class="voucher-row"><small>${b.home ? '借用人' : '领取人'}</small><b>${owner}</b></div>
      <div class="voucher-row"><small>项目</small><b>${item}</b></div>
      <div class="voucher-row"><small>来源</small><b>${b.home ? '未填写' : '403 室'}</b></div>
      <i>${stamp}</i><p>${message}</p><footer>${b.home ? '' : '背面　'}${desc}</footer>`;
    $('stillCaption').textContent = caption;
    $('stillLife').setAttribute('aria-label', caption);
    $('observation').textContent = b.home ? endings[b.told ? 'ledger' : 'handle'] :
      b.found ? `背包 · 食物 ${s.bag.food}　水 ${s.bag.water}　零件 ${s.bag.scrap}　绷带 ${s.bag.medicine}　 / 　健康 ${s.hp}` :
      pending ? '若预领，403 普通搜索 ' + change(false) + (s.traits.includes('impulsive') ? '，抢先搜索 ' + change(true) : '') + '。' :
      window.DormEngine.CHARACTERS[s.character].name + ' · ' + clues[s.character];
    draw(s);
  }
  window.Breakfast = { render };
})();
