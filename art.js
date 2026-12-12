/* Original procedural pixel scenes and 32×48 character animation. */
(function () {
  'use strict';
  const P = { ink: '#101c21', wall: '#3b4d50', wallLight: '#506363', floor: '#394647', seam: '#303c3f', wood: '#766853', woodDark: '#493e35', mint: '#a5c78b', blue: '#609999', red: '#a46355' };
  const rect = (c, x, y, w, h, color) => { c.fillStyle = color; c.fillRect(Math.round(x), Math.round(y), w, h); };
  function line(c, x, y, w, color) { rect(c, x, y, w, 1, color); }
  function text(c, str, x, y, color = '#b9c4b6', size = 10) { c.fillStyle = color; c.font = `${size}px monospace`; c.fillText(str, x, y); }
  function shadow(c, x, y, w, h) { rect(c, x + 6, y + 8, w, h, '#243136'); }
  function bed(c, x, y, alt = false) {
    shadow(c, x, y, 70, 105);
    rect(c, x, y, 70, 108, '#1a282d');
    rect(c, x + 4, y + 4, 62, 97, '#728283');
    rect(c, x + 7, y + 8, 56, 83, alt ? '#626f65' : '#597c7e');
    rect(c, x + 9, y + 27, 52, 67, alt ? '#6b766a' : '#52777a');
    for (let j = 31; j < 90; j += 10) line(c, x + 11, y + j, 49, alt ? '#788071' : '#638a89');
    rect(c, x + 14, y + 8, 41, 17, '#b1b4a0');
    rect(c, x + 17, y + 9, 36, 11, '#c9c8af');
    rect(c, x + 1, y - 6, 4, 119, '#627574');
    rect(c, x + 65, y - 6, 4, 119, '#627574');
    rect(c, x, y - 6, 70, 4, '#85928a');
    rect(c, x, y + 100, 70, 4, '#96a096');
    rect(c, x + 3, y + 105, 5, 10, '#223237');
    rect(c, x + 60, y + 105, 5, 10, '#223237');
    // Folded campus hoodie.
    rect(c, x + 40, y + 67, 17, 21, '#3e5153');
    rect(c, x + 43, y + 69, 11, 6, '#9ca891');
  }
  function desk(c, x, y, width = 94) {
    shadow(c, x, y, width, 34);
    rect(c, x + 4, y + 25, 5, 29, '#332f2b');
    rect(c, x + width - 10, y + 25, 5, 29, '#332f2b');
    rect(c, x, y + 9, width, 26, '#504536');
    rect(c, x, y, width, 24, '#8a795b');
    rect(c, x, y, width, 3, '#a39472');
    line(c, x + 3, y + 20, width - 6, '#6a5a44');
    rect(c, x + 12, y - 10, 28, 23, '#263238');
    rect(c, x + 15, y - 7, 22, 15, '#395055');
    rect(c, x + 9, y + 12, 36, 7, '#afb2a0');
    line(c, x + 12, y + 14, 27, '#6c7c76');
    rect(c, x + width - 29, y + 4, 12, 15, '#a87360');
    rect(c, x + width - 27, y + 1, 12, 13, '#bec1a5');
    line(c, x + width - 25, y + 5, 7, '#808d7d');
  }
  function cabinet(c, x, y) {
    shadow(c, x, y, 65, 84);
    rect(c, x, y, 65, 85, '#213337');
    rect(c, x + 3, y + 2, 59, 76, '#61716b');
    rect(c, x + 6, y + 6, 25, 67, '#718079');
    rect(c, x + 34, y + 6, 25, 67, '#53675f');
    for (let j = 13; j < 25; j += 4) { line(c, x + 10, y + j, 17, '#485f57'); line(c, x + 38, y + j, 17, '#3f534d'); }
    rect(c, x + 25, y + 36, 3, 8, '#b8bba2');
    rect(c, x + 37, y + 36, 3, 8, '#b8bba2');
    rect(c, x + 6, y + 80, 4, 8, '#15262a');
    rect(c, x + 56, y + 80, 4, 8, '#15262a');
    rect(c, x + 15, y - 11, 29, 11, '#9b8966');
    rect(c, x + 28, y - 11, 4, 10, '#b1ac8c');
  }
  function plant(c, x, y) {
    rect(c, x - 7, y, 15, 12, '#9b7360'); rect(c, x - 9, y - 2, 19, 4, '#c09873');
    rect(c, x, y - 22, 2, 22, '#4c775c');
    rect(c, x - 9, y - 18, 10, 7, '#70956b'); rect(c, x + 2, y - 26, 10, 7, '#547e60');
    rect(c, x - 5, y - 29, 6, 11, '#83a277'); rect(c, x + 3, y - 12, 10, 5, '#87a678');
  }
  function bottle(c, x, y) { rect(c, x + 2, y, 4, 3, '#b6cbbd'); rect(c, x, y + 3, 8, 13, '#78a5a2'); rect(c, x + 1, y + 7, 6, 5, '#ccd0b8'); }
  function floor(c, x, y, w, h, corridor = false) {
    rect(c, x, y, w, h, corridor ? '#343f43' : P.floor);
    for (let r = 0; r < h; r += 24) {
      for (let col = 0; col < w; col += 32) {
        rect(c, x + col, y + r, 31, 23, (r / 24 + col / 32) % 3 === 0 ? '#3d4a4a' : corridor ? '#374247' : '#404d4c');
        line(c, x + col + 1, y + r + 1, 28, '#455251');
        if ((col + r) % 5 === 0) { rect(c, x + col + 10, y + r + 10, 2, 1, '#56605b'); rect(c, x + col + 17, y + r + 16, 3, 1, '#2e3d3f'); }
      }
    }
  }
  const costumes = {
    engineer: { top: '#8ba579', dark: '#516a56', hair: '#24383b', height: 1, width: 1 },
    athlete: { top: '#ca8654', dark: '#805137', hair: '#433529', height: 1.12, width: 1.16 },
    medic: { top: '#d0c7a8', dark: '#8d9e94', hair: '#724f43', height: .94, width: .91 },
    scout: { top: '#8c87b1', dark: '#534f75', hair: '#30313d', height: 1.04, width: .91 },
    roommate: { top: '#a0b6b7', dark: '#677c89', hair: '#353d4c', height: .94, width: .93 },
    stranger: { top: '#b3a05f', dark: '#73653b', hair: '#513e2d', height: 1.06, width: 1.04 }
  };
  function tool(c, id, x, y) {
    if (id === 'pipe') { rect(c, x, y - 23, 3, 32, '#a4b9b3'); rect(c, x + 1, y - 23, 2, 26, '#d1d7bf'); rect(c, x - 1, y, 5, 6, '#4a655d'); }
    if (id === 'knife') { rect(c, x, y - 13, 3, 14, '#d5ddcd'); rect(c, x + 1, y - 16, 2, 5, '#e5e5cc'); rect(c, x - 1, y + 1, 5, 7, '#675342'); }
    if (id === 'bat') { rect(c, x - 2, y - 27, 7, 23, '#bf9561'); rect(c, x - 1, y - 27, 3, 20, '#e0ba7e'); rect(c, x, y - 4, 3, 15, '#95734b'); rect(c, x - 1, y + 2, 5, 7, '#d0c1a0'); }
    if (id === 'spear') { rect(c, x, y - 39, 3, 57, '#a28c66'); rect(c, x - 2, y - 40, 7, 7, '#bcc6b8'); rect(c, x, y - 48, 3, 9, '#e0d6b6'); rect(c, x - 2, y - 31, 7, 7, '#657c71'); }
  }
  function sprite(c, x, y, appearance = 'student', frame = 0, direction = 'down', wounded = false, equipped = null, scale = 1, character = 'engineer') {
    const p = costumes[character] || costumes.engineer;
    c.save(); c.translate(Math.round(x), Math.round(y)); c.scale(scale * p.width, scale * p.height);
    rect(c, -11, -2, 23, 5, '#1b2b2d');
    const stride = frame ? Math.sin(frame * Math.PI / 2) * 3 : 0;
    c.translate(0, frame ? -Math.abs(stride) / 2 : Math.sin(Date.now() / 700) > .4 ? -1 : 0);
    const shorts = character === 'athlete';
    rect(c, -7, -16, 6, 14 + stride, shorts ? '#bb9471' : '#2a3d4d'); rect(c, 2, -16, 6, 14 - stride, shorts ? '#cba481' : '#344b59');
    if (shorts) { rect(c, -8, -17, 17, 8, '#394a48'); rect(c, -8, -8, 7, 5, '#3c5553'); }
    rect(c, -8, -3 + stride, 8, 4, '#d2cfb6'); rect(c, 2, -3 - stride, 9, 4, '#bbc7b7');
    rect(c, -9, -30, 18, 18, p.dark); rect(c, -7, -29, 14, 15, p.top);
    rect(c, -12, -28 + stride, 4, 12, p.top); rect(c, 9, -28 - stride, 4, 12, p.dark);
    rect(c, -12, -17 + stride, 4, 5, '#c4987c'); rect(c, 9, -17 - stride, 4, 5, '#d0a88a');
    rect(c, -3, -33, 6, 5, '#bb8d71');
    if (character === 'medic') { rect(c, -9, -42, 18, 19, p.hair); rect(c, -11, -37, 4, 14, p.hair); }
    if (character === 'scout') { rect(c, -11, -44, 22, 17, p.dark); rect(c, 8, -37, 5, 20, p.hair); rect(c, 11, -25, 4, 12, p.hair); }
    rect(c, -7, -42, 15, 12, '#d0aa86'); rect(c, -5, -39, 13, 8, '#deb893');
    rect(c, -8, -44, 15, character === 'athlete' ? 3 : 5, p.hair); rect(c, -9, -41, 4, character === 'athlete' ? 4 : 9, p.hair);
    if (character === 'medic') { rect(c, -7, -44, 3, 10, p.hair); rect(c, 6, -42, 3, 12, p.hair); rect(c, 5, -41, 4, 2, '#c8b77f'); }
    if (character === 'roommate') { rect(c, -6, -47, 6, 4, p.hair); rect(c, 3, -46, 5, 4, p.hair); }
    if (character === 'stranger') { rect(c, -8, -46, 17, 7, '#7e8152'); rect(c, -13, -40, 23, 3, '#b6ab70'); }
    if (direction !== 'up') {
      const look = direction === 'left' ? -2 : direction === 'right' ? 2 : 0;
      rect(c, -4 + look, -36, 2, 2, '#273233'); rect(c, 3 + look, -36, 2, 2, '#273233');
      if (character === 'engineer') { rect(c, -6 + look, -38, 6, 5, '#526b60'); rect(c, 1 + look, -38, 6, 5, '#526b60'); rect(c, -5 + look, -37, 4, 3, '#a8c1af'); rect(c, 2 + look, -37, 4, 3, '#a8c1af'); }
      if (appearance === 'fierce') { line(c, -5 + look, -39, 4, '#423b34'); line(c, 2 + look, -39, 4, '#423b34'); }
      line(c, -1, -31, 4, '#9b6c56');
    } else rect(c, -7, -42, 14, 12, p.hair);
    if (character === 'engineer') { rect(c, -5, -28, 2, 15, '#d4cbac'); rect(c, 6, -24, 6, 11, '#897454'); rect(c, 7, -25, 1, 5, '#b6c6bc'); }
    if (character === 'athlete') { rect(c, -8, -30, 3, 17, '#e3cfab'); rect(c, 6, -30, 3, 17, '#e3cfab'); text(c, '7', -3, -19, '#f2e4bf', 9); }
    if (character === 'medic') { rect(c, -2, -29, 4, 16, '#f0d8bd'); rect(c, 5, -19, 9, 8, '#b7715e'); rect(c, 9, -18, 1, 5, '#f0d8bd'); line(c, 7, -16, 5, '#f0d8bd'); }
    if (character === 'scout') { rect(c, -4, -28, 3, 10, '#d6c4a8'); rect(c, -5, -23, 12, 8, '#293f45'); rect(c, -1, -22, 5, 5, '#8ea9a3'); rect(c, -10, -16, 8, 7, '#83735a'); }
    if (character === 'roommate') { for (let j = -28; j < -12; j += 5) line(c, -7, j, 14, '#b9c4bd'); rect(c, -13, -18, 8, 8, '#ac9978'); }
    if (character === 'stranger') { rect(c, -8, -31, 18, 6, '#af715b'); rect(c, -9, -25, 5, 11, '#af715b'); rect(c, 7, -23, 9, 14, '#4c6b68'); }
    if (direction === 'up') { rect(c, -7, -28, 14, 15, p.dark); rect(c, -5, -25, 10, 9, p.top); }
    if (wounded) { rect(c, -8, -23, 6, 4, '#ae6353'); rect(c, 4, -11, 3, 4, '#8e594f'); }
    if (equipped) tool(c, equipped, 14, -16 - stride);
    c.restore();
  }
  function zombie(c, x, y, type, t, hit = false, scale = 1.3) {
    c.save(); c.translate(Math.round(x), Math.round(y)); c.scale(scale, scale);
    const runner = type === 'runner', bob = Math.sin(t / (runner ? 180 : 430)) * 2;
    rect(c, -16, -1, 34, 4, '#16282a');
    c.translate(0, bob);
    rect(c, -9, -17, 6, 17, '#293b43'); rect(c, 5, -14, 6, 14, '#425256');
    rect(c, -13, -3, 10, 4, '#9b9983'); rect(c, 5, -1, 12, 4, '#6a766e');
    rect(c, -11, -35, 22, 23, hit ? '#d6b29a' : runner ? '#98704f' : '#647e7d');
    rect(c, -7, -31, 6, 17, '#8c9c87'); rect(c, 3, -27, 7, 15, '#31494b');
    rect(c, -17, -33, 7, 10, '#668774'); rect(c, -25, -27, 13, 5, '#8ca08a'); rect(c, -28, -28, 5, 8, '#a9b09a');
    rect(c, 11, -28, 7, 16, '#69816d'); rect(c, 12, -13, 6, 7, '#a4ae94');
    rect(c, -13, -47 + (runner ? 5 : 0), 18, 15, hit ? '#e2c4a2' : '#a7ad8b');
    rect(c, -14, -48 + (runner ? 5 : 0), 17, 5, '#394440');
    rect(c, -13, -39 + (runner ? 5 : 0), 3, 2, '#d6ba7b'); rect(c, -4, -37 + (runner ? 5 : 0), 4, 4, '#4b594b');
    if (runner) { rect(c, -15, -35, 11, 8, '#59646d'); rect(c, 7, -32, 10, 9, '#69777b'); rect(c, -10, -13, 8, 7, '#787e7b'); }
    else { rect(c, 7, -22, 4, 8, '#b7b59a'); rect(c, -3, -14, 5, 5, '#202f34'); }
    c.restore();
  }
  function dorm(c, s, t) {
    rect(c, 0, 0, 640, 400, '#142328');
    // Rain and campus silhouette beyond the window.
    rect(c, 244, 37, 148, 75, '#6b8b85');
    for (let i = 0; i < 9; i++) { const x = 244 + i * 18; rect(c, x, 64 - (i % 3) * 9, 15, 48, '#405f62'); for (let k = 0; k < 3; k++) rect(c, x + 4, 70 + k * 10, 3, 4, i === 5 ? '#9f9674' : '#779086'); }
    floor(c, 58, 110, 524, 240);
    rect(c, 47, 49, 546, 65, P.wall); rect(c, 47, 49, 546, 6, P.wallLight);
    rect(c, 47, 107, 546, 7, '#26393c');
    rect(c, 47, 49, 11, 308, '#52625e'); rect(c, 582, 49, 11, 308, '#33464a');
    rect(c, 47, 350, 546, 12, '#243639'); rect(c, 47, 350, 546, 3, '#66716a');
    // Blue-grey window, with slim curtains.
    rect(c, 236, 42, 164, 68, '#233c41'); rect(c, 244, 48, 148, 52, '#688983');
    for (let i = 0; i < 9; i++) { rect(c, 245 + i * 18, 75 - i % 3 * 8, 14, 25 + i % 3 * 8, '#425f61'); rect(c, 249 + i * 18, 80, 3, 5, '#96a28d'); }
    for (let i = 0; i < 15; i++) rect(c, 246 + (i * 37) % 145, 50 + ((t * .025 + i * 13) % 44), 1, 7, '#98b1a2');
    rect(c, 314, 48, 6, 54, '#adc1ad'); rect(c, 244, 73, 148, 3, '#8fa89c');
    rect(c, 234, 100, 168, 7, '#a9b4a0');
    rect(c, 228, 41, 15, 66, '#526e70'); rect(c, 393, 41, 16, 66, '#456669');
    for (let x of [230, 236, 396, 402]) rect(c, x, 43, 2, 60, '#70918b');
    // Soft stepped daylight, keeping the palette pixel based.
    c.globalAlpha = .08; for (let i = 0; i < 6; i++) rect(c, 239 - i * 5, 111 + i * 25, 166 + i * 12, 25, '#b5cdba'); c.globalAlpha = 1;
    bed(c, 75, 125); bed(c, 491, 125, true);
    cabinet(c, 163, 105);
    desk(c, 86, 289, 125); desk(c, 428, 290, 125);
    // Original desk chair, visible whether occupied or not.
    rect(c, 221, 277, 24, 6, '#8a7d61'); rect(c, 221, 283, 3, 21, '#5b6758');
    rect(c, 242, 283, 3, 21, '#5b6758'); rect(c, 221, 299, 24, 7, '#8a7d61');
    rect(c, 223, 305, 3, 9, '#46564f'); rect(c, 240, 305, 3, 9, '#46564f');
    plant(c, 268, 106); bottle(c, 369, 91);
    // Wall poster, timetable and shelf.
    rect(c, 104, 65, 49, 35, '#a7ad92'); rect(c, 109, 69, 39, 13, '#557b76');
    line(c, 111, 87, 31, '#6c7969'); line(c, 111, 92, 24, '#768470');
    rect(c, 449, 69, 47, 30, '#a6a58a'); for (let i = 0; i < 4; i++) line(c, 454, 75 + i * 5, 30 - i * 3, '#7c8973');
    rect(c, 508, 90, 53, 5, '#907b5d');
    for (let i = 0; i < 6; i++) rect(c, 512 + i * 6, 74 - i % 2 * 3, 5, 16 + i % 2 * 3, ['#769082', '#ae936e', '#8c6e62'][i % 3]);
    // Door, shoes and debris.
    rect(c, 283, 332, 74, 29, '#1a2b2e'); rect(c, 288, 335, 64, 21, '#6d6653');
    for (let i = 0; i < 4; i++) rect(c, 290 + i * 16, 336, 2, 19, '#857a5f');
    if (s.fortified) { rect(c, 279, 325, 83, 6, '#b39d70'); rect(c, 279, 335, 83, 5, '#806b4e'); rect(c, 291, 321, 5, 24, '#5b4b3a'); rect(c, 346, 321, 5, 24, '#5b4b3a'); }
    rect(c, 250, 322, 13, 7, '#838c7b'); rect(c, 266, 324, 10, 7, '#6d796e');
    rect(c, 232, 259, 12, 8, '#b0b09a'); line(c, 234, 262, 7, '#7f8c7d');
    rect(c, 389, 270, 9, 13, '#a59272'); rect(c, 387, 272, 12, 2, '#c0b795');
    // Red emergency light, backpack and transistor radio.
    rect(c, 63, 75, 14, 20, '#263b3e'); rect(c, 67, 80, 6, 9, Math.sin(t / 1000) > 0 ? '#bc8265' : '#856653');
    rect(c, 445, 276, 18, 13, '#2a3e40'); rect(c, 448, 279, 9, 7, '#718e78'); rect(c, 458, 272, 2, 10, '#abb4a1');
    rect(c, 461, 249, 23, 28, '#787a52'); rect(c, 465, 245, 15, 7, '#4a5e50'); rect(c, 464, 258, 18, 12, '#92966b');
    sprite(c, 527, 184, 'student', 0, 'down', false, null, .8, 'roommate');
    text(c, '404', 305, 381, '#6b827e', 12);
  }
  function corridor(c, s, t) {
    rect(c, 0, 0, 640, 400, '#142128');
    floor(c, 38, 151, 568, 160, true);
    rect(c, 28, 72, 588, 82, '#3e5052'); rect(c, 28, 72, 588, 5, '#6b7770');
    rect(c, 28, 140, 588, 14, '#2a3e43'); rect(c, 28, 309, 588, 17, '#26383e'); rect(c, 28, 309, 588, 4, '#68746a');
    for (const x of [85, 273, 463]) {
      rect(c, x - 6, 80, 73, 74, '#213237'); rect(c, x, 85, 60, 66, '#746f5d');
      rect(c, x + 4, 89, 51, 57, '#807965'); line(c, x + 6, 118, 46, '#615d50');
      rect(c, x + 47, 122, 5, 3, '#d0c7a5'); rect(c, x + 15, 94, 29, 13, '#283e41');
      text(c, x === 85 ? '404' : x === 273 ? (s.room || '403') : s.room === '402' ? '403' : '402', x + 20, 104, '#c6c9ae', 9);
      if (x === 273 && s.looted) { rect(c, x, 85, 44, 66, '#1b2b31'); rect(c, x + 38, 87, 14, 62, '#6c6754'); }
    }
    rect(c, 39, 214, 548, 3, '#60685c'); rect(c, 39, 217, 548, 1, '#25383d');
    // Fallen lockers and spilled papers.
    rect(c, 384, 264, 99, 39, '#22373b'); rect(c, 385, 256, 90, 39, '#5c6f68'); rect(c, 389, 258, 83, 5, '#8a9784');
    for (let i = 0; i < 5; i++) rect(c, 394 + i * 15, 267, 9, 2, '#354e4b');
    rect(c, 337, 285, 12, 8, '#a1aa91'); rect(c, 324, 271, 15, 10, '#778d7f');
    bottle(c, 240, 284);
    // Stairwell at the right, with silhouettes kept distant.
    rect(c, 563, 156, 43, 154, '#17282e'); for (let i = 0; i < 7; i++) rect(c, 567, 163 + i * 20, 36, 3, '#3e5255');
    rect(c, 561, 156, 3, 155, '#6e7d74');
    rect(c, 503, 79, 44, 17, '#355c4d'); text(c, 'EXIT', 509, 91, '#9dc49c');
    rect(c, 207, 85, 28, 40, '#9c9b80'); text(c, '!', 217, 108, '#795b47', 18);
    rect(c, 364, 90, 7, 16, '#b87356');
    c.globalAlpha = .04 + Math.sin(t / 800) * .015; rect(c, 350, 130, 40, 172, '#ffc69a'); c.globalAlpha = 1;
    if (s.encounter) sprite(c, 403, 219, 'fierce', 0, 'left', false, null, 1, 'stranger');
    if (s.threat && !s.combat && !s.encounter) zombie(c, 470, 225, s.threat, t, false, 1);
    if (!s.threat && s.clearedRooms.includes(s.room)) { rect(c, 430, 233, 40, 9, '#506967'); rect(c, 421, 232, 12, 9, '#8a947b'); }
    text(c, '4F / WEST WING', 42, 350, '#69817b', 10);
  }
  const spots = {
    dorm: [
      { id: 'cabinet', name: '储物柜', x: 196, y: 127, tx: 240, ty: 210 },
      { id: 'window', name: '窗边', x: 316, y: 104, tx: 320, ty: 155 },
      { id: 'roommate', name: '室友 · 林默', x: 531, y: 155, tx: 465, ty: 201 },
      { id: 'bed', name: '床铺', x: 109, y: 246, tx: 168, ty: 240 },
      { id: 'chair', name: '书桌旁的椅子', x: 235, y: 325, tx: 233, ty: 295 },
      { id: 'workbench', name: '工具桌', x: 155, y: 290, tx: 225, ty: 281 },
      { id: 'door', name: '房门', x: 320, y: 345, tx: 319, ty: 308 },
      { id: 'radio', name: '对讲机', x: 458, y: 288, tx: 413, ty: 271 }
    ],
    corridor: [
      { id: 'door', name: '返回 404', x: 115, y: 122, tx: 115, ty: 202 },
      { id: 'room', name: '搜索相邻房间', x: 304, y: 121, tx: 305, ty: 201 },
      { id: 'stairs', name: '楼梯间 · 危险', x: 570, y: 195, tx: 542, ty: 239 }
    ]
  };
  function lyingSprite(c, s, t) {
    const x = 109, breath = Math.sin(t / 950) > .2 ? 1 : 0;
    rect(c, x - 15, 133, 32, 20, '#d1cdb0');
    rect(c, x - 10, 137, 20, 17, '#26363a'); rect(c, x - 8, 142, 17, 13, '#d9b491');
    line(c, x - 5, 148, 4, '#5e5345'); line(c, x + 3, 148, 4, '#5e5345');
    if (s.character === 'engineer') { rect(c, 139, 139, 5, 3, '#7d9882'); rect(c, 145, 139, 5, 3, '#7d9882'); }
    if (s.character === 'scout') rect(c, x + 9, 140, 5, 29, costumes.scout.hair);
    if (s.character === 'medic') { rect(c, x - 11, 139, 4, 18, costumes.medic.hair); rect(c, x + 8, 139, 4, 18, costumes.medic.hair); }
    rect(c, x - 11, 155 + breath, 23, 24, costumes[s.character].top);
    rect(c, x - 14, 163 + breath, 5, 16, '#c99f7e'); rect(c, x + 10, 163 + breath, 5, 16, '#c99f7e');
    rect(c, x - 26, 178 + breath, 54, 43, '#638688'); line(c, x - 26, 178 + breath, 54, '#91a79d');
    for (let y = 188; y < 219; y += 10) line(c, x - 23, y, 48, '#759694');
    text(c, '·  ·  ·', 121, 130 - Math.round(Math.sin(t / 1000) * 2), '#c5d7b3', 10);
    if (s.equipped) tool(c, s.weapon, 151, 198);
  }
  function seatedSprite(c, s, t) {
    c.save(); c.beginPath(); c.rect(216, 252, 36, 38); c.clip();
    sprite(c, 233, 303, s.look, 0, 'down', s.hp < 75, null, 1, s.character); c.restore();
    rect(c, 225, 289, 8, 13, '#304958'); rect(c, 236, 289, 8, 13, '#3e5661');
    rect(c, 224, 301, 10, 4, '#bac4b2'); rect(c, 236, 301, 10, 4, '#bac4b2');
    const page = Math.sin(t / 1400) > 0 ? 1 : 0;
    rect(c, 221, 283, 25, 10, '#b6b89a'); line(c, 233, 283, 1, '#637a68');
    line(c, 224, 286 + page, 7, '#7c8a73'); line(c, 236, 286, 7, '#7c8a73');
  }
  const poseTargets = { lying: { x: 168, y: 240 }, sitting: { x: 233, y: 295 }, window: { x: 320, y: 155 } };
  class Scene {
    constructor(canvas, getState) {
      this.canvas = canvas; this.ctx = canvas.getContext('2d'); this.state = getState;
      this.actor = { x: 320, y: 247, dir: 'down', moving: false }; this.path = []; this.keys = {};
      this.lastEvent = 0; this.hitUntil = 0;
      this.scene = 'dorm'; this.flash = 0; this.lastTime = 0;
      this.pose = 'standing'; this.lastPosture = 'standing'; this.pendingPose = null;
      this.raf = requestAnimationFrame(t => this.frame(t));
    }
    passable(x, y) {
      if (this.scene === 'corridor') return x > 48 && x < 557 && y > 174 && y < 302 && !(x > 378 && x < 492 && y > 252);
      return x > 65 && x < 575 && y > 137 && y < 335 && !(
        (x < 154 && y < 245) || (x > 481 && y < 247) || (x > 154 && x < 232 && y < 201) ||
        (x < 216 && y > 282) || (x > 422 && y > 282));
    }
    go(x, y) {
      // A small grid path keeps the student from walking through furniture.
      const step = 8, start = [Math.round(this.actor.x / step), Math.round(this.actor.y / step)], end = [Math.round(x / step), Math.round(y / step)];
      const q = [start], seen = new Map([[start.join(','), null]]); let found = null;
      for (let i = 0; i < q.length && i < 4000; i++) {
        const p = q[i];
        if (Math.abs(p[0] - end[0]) + Math.abs(p[1] - end[1]) <= 1) { found = p; break; }
        for (const d of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const n = [p[0] + d[0], p[1] + d[1]], k = n.join(','); if (!seen.has(k) && this.passable(n[0] * step, n[1] * step)) { seen.set(k, p); q.push(n); } }
      }
      this.path = [];
      while (found && seen.get(found.join(','))) { this.path.unshift({ x: found[0] * step, y: found[1] * step }); found = seen.get(found.join(',')); }
    }
    frame(t) {
      const s = this.state(), c = this.ctx, dt = Math.min(40, t - (this.lastTime || t)); this.lastTime = t;
      if (s.location !== this.scene) { this.scene = s.location; this.actor.x = this.scene === 'dorm' ? 320 : 115; this.actor.y = this.scene === 'dorm' ? 280 : 220; this.path = []; this.pose = 'standing'; this.lastPosture = 'standing'; this.pendingPose = null; }
      if (s.posture !== this.lastPosture) {
        this.lastPosture = s.posture; this.pose = 'standing'; this.pendingPose = null;
        if (this.scene === 'dorm' && poseTargets[s.posture]) { const p = poseTargets[s.posture]; this.go(p.x, p.y); this.pendingPose = s.posture; }
      }
      const a = this.actor; let dx = 0, dy = 0;
      if (!s.dead && !s.combat && (this.pose === 'standing' || this.pendingPose)) {
        dx = s.posture === 'standing' ? (this.keys.d || this.keys.ArrowRight ? 1 : 0) - (this.keys.a || this.keys.ArrowLeft ? 1 : 0) : 0;
        dy = s.posture === 'standing' ? (this.keys.s || this.keys.ArrowDown ? 1 : 0) - (this.keys.w || this.keys.ArrowUp ? 1 : 0) : 0;
        if (dx || dy) this.path = [];
        else if (this.path.length) { const target = this.path[0]; const distance = Math.hypot(target.x - a.x, target.y - a.y); if (distance < 3) { a.x = target.x; a.y = target.y; this.path.shift(); } else { dx = (target.x - a.x) / distance; dy = (target.y - a.y) / distance; } }
        const len = Math.hypot(dx, dy) || 1, speed = dt * .13;
        if (this.passable(a.x + dx / len * speed, a.y)) a.x += dx / len * speed;
        if (this.passable(a.x, a.y + dy / len * speed)) a.y += dy / len * speed;
        if (dx) a.dir = dx > 0 ? 'right' : 'left'; else if (dy) a.dir = dy > 0 ? 'down' : 'up';
      }
      if (this.pendingPose && this.path.length === 0) { this.pose = this.pendingPose; this.pendingPose = null; }
      this.canvas.dataset.pose = this.pendingPose ? 'walking' : this.pose;
      a.moving = Boolean(dx || dy);
      c.imageSmoothingEnabled = false;
      if (this.scene === 'dorm') dorm(c, s, t); else corridor(c, s, t);
      if (s.combatEvent !== this.lastEvent) { this.lastEvent = s.combatEvent; this.hitUntil = t + 550; }
      this.canvas.dataset.combat = s.combat ? s.combat.enemy : 'none';
      this.canvas.dataset.avatar = s.character;
      const hit = this.hitUntil > t && s.lastCombat, inFight = s.combat || (hit && s.location === 'corridor');
      if (inFight) {
        this.path = []; this.keys = {};
        const distance = s.combat ? s.combat.distance : s.lastCombat.distance;
        const targetX = 205 + distance * 75, bounce = hit ? Math.sin((550 - (this.hitUntil - t)) / 550 * Math.PI) * 12 : 0;
        for (let i = 1; i <= 3; i++) { rect(c, 203 + i * 75, 267, 8, 3, i <= distance ? '#b8bb8a' : '#4e655e'); }
        const attacking = hit && ['strike', 'heavy', 'technique'].includes(s.lastCombat.id);
        sprite(c, 205 + (attacking ? bounce : 0), 252, s.look, 0, 'right', s.hp < 75, attacking ? null : s.weapon, 1.5, s.character);
        if (attacking) {
          c.save(); c.translate(225 + bounce, 224);
          c.rotate((s.weapon === 'spear' || s.weapon === 'knife' ? 1.5 : .4 + bounce / 9));
          c.scale(1.5, 1.5); tool(c, s.weapon, 0, 0); c.restore();
        }
        if (s.combat) {
          zombie(c, targetX + (hit && s.lastCombat.damage ? bounce : 0), 252, s.combat.enemy, t, Boolean(hit && s.lastCombat.damage), 1.5);
          rect(c, targetX - 24, 163, 48, 5, '#253d3b'); rect(c, targetX - 24, 163, 48 * s.combat.hp / window.DormEngine.ENEMIES[s.combat.enemy].hp, 5, '#c08763');
        }
        if (hit && s.lastCombat.damage) {
          c.globalAlpha = (this.hitUntil - t) / 550;
          line(c, 230, 214 - bounce, Math.max(20, targetX - 242), '#ecdbac'); line(c, targetX - 15, 201, 26, '#e0ba84');
          text(c, '-' + s.lastCombat.damage, targetX, 151 - bounce, '#e9cf9f', 18); c.globalAlpha = 1;
        }
        if (hit && s.lastCombat.received) text(c, '-' + s.lastCombat.received, 186, 157 - bounce, '#e4a08b', 18);
        if (s.combat) text(c, distance + ' STEPS / ' + window.DormEngine.WEAPONS[s.weapon].reach + ' REACH', 220, 294, '#c4c7a5', 11);
      }
      else if (this.pose === 'lying') lyingSprite(c, s, t);
      else if (this.pose === 'sitting') seatedSprite(c, s, t);
      else sprite(c, a.x, a.y, s.look, a.moving ? Math.floor(t / 130) % 4 : 0, this.pose === 'window' ? 'up' : a.dir, s.hp < 75, this.pose === 'window' ? null : s.equipped ? s.weapon : null, 1, s.character);
      if (this.path.length) { const p = this.path[this.path.length - 1]; rect(c, p.x - 4, p.y, 9, 1, '#a8bb8b'); rect(c, p.x, p.y - 4, 1, 9, '#a8bb8b'); }
      if (this.flash > t) { c.globalAlpha = .14 * ((this.flash - t) / 450); rect(c, 0, 0, 640, 400, '#cc6752'); c.globalAlpha = 1; }
      // Vignette and an original low-frequency dust pattern.
      const v = c.createRadialGradient(320, 200, 100, 320, 200, 370); v.addColorStop(0, 'transparent'); v.addColorStop(1, '#07171a99'); c.fillStyle = v; c.fillRect(0, 0, 640, 400);
      for (let i = 0; i < 12; i++) { c.globalAlpha = .13; rect(c, 80 + (i * 47 + t * .005) % 470, 140 + (i * 23 + t * .003) % 170, 1, 1, '#e5e3c1'); } c.globalAlpha = 1;
      this.raf = requestAnimationFrame(n => this.frame(n));
    }
  }
  window.DormArt = { Scene, sprite, dorm, spots, costumes };
})();
