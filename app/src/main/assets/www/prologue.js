// The local Russian dialogue track is the clock for both the animation and captions.
function createPrologue(audio, onFinish) {
  const panel = document.getElementById('introModal');
  const canvas = document.getElementById('storyCanvas');
  const ctx = canvas.getContext('2d', { alpha: false });
  const speaker = document.getElementById('storySpeaker');
  const line = document.getElementById('storyLine');
  const progress = document.getElementById('storyTime');
  const pause = document.getElementById('storyPause');
  const ink = '#17132b';
  const voice = document.getElementById('storyVoice');
  const duration = 21.9;
  const script = [
    [0, '', ''],
    [0.6, 'Сабир', 'Помнишь уговор? Проигравший шлифует весь этаж.'],
    [3.7, 'Нурик', 'Синяя семёрка. УНО! Ну что, крыть нечем?'],
    [6.8, 'Сабир', 'Семёрка на семёрку. Всё, Нурик. Я вышел!'],
    [9.6, 'Нурик', 'Да у меня же плюс четыре оставалось!'],
    [12.1, 'Сабир', 'А теперь у тебя носок. Начни с коридора!'],
    [14.9, 'Нурик', 'Шлифовать, говоришь? Ну, держись!'],
    [17.2, '', ''],
    [18.5, 'Сабир', 'Я же сказал этаж… Ты весь мир отшлифовал!']
  ];
  const effects = [
    [4.75, 'cardFlip'], [5.26, 'mark'], [7.6, 'cardFlip'], [8.14, 'hit'],
    [9.95, 'quizBad'], [13.15, 'dash'], [14.1, 'buy'], [15.9, 'helicopter'],
    [16.8, 'phaseShift'], [17.65, 'legendary'], [18.25, 'levelUp']
  ];
  const melody = [165, 247, 330, 392, 370, 247, 294, 247, 147, 220, 294, 370, 330, 247, 220, 196];
  let playing = false;
  let paused = false;
  let appPaused = false;
  let voiced = false;
  let stalled = 0;
  let time = 0;
  let cue = 0;
  let caption = 0;
  let beat = 0;

  function ramp(start, end) {
    return Math.max(0, Math.min(1, (time - start) / (end - start)));
  }

  function ease(start, end) {
    const t = ramp(start, end);
    return t * t * (3 - 2 * t);
  }

  function path(shape, fill, width = 0, stroke = ink) {
    const p = new Path2D(shape);
    if (fill) { ctx.fillStyle = fill; ctx.fill(p); }
    if (width) { ctx.lineWidth = width; ctx.strokeStyle = stroke; ctx.stroke(p); }
  }

  function oval(x, y, rx, ry, fill, width = 0) {
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
    ctx.fillStyle = fill;
    ctx.fill();
    if (width) { ctx.lineWidth = width; ctx.strokeStyle = ink; ctx.stroke(); }
  }

  function box(x, y, w, h, color, radius = 0) {
    ctx.fillStyle = color;
    if (!radius) { ctx.fillRect(x, y, w, h); return; }
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, radius);
    ctx.fill();
  }

  function label(text, x, y, size, color) {
    ctx.fillStyle = color;
    ctx.font = '900 ' + size + 'px Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(text, x, y);
  }

  function gradient(y, height, top, bottom) {
    const paint = ctx.createLinearGradient(0, y, 0, y + height);
    paint.addColorStop(0, top);
    paint.addColorStop(1, bottom);
    return paint;
  }

  function glow(x, y, size, color) {
    const light = ctx.createRadialGradient(x, y, 0, x, y, size);
    light.addColorStop(0, color);
    light.addColorStop(1, 'transparent');
    box(x - size, y - size, 2 * size, 2 * size, light);
  }

  function dorm() {
    box(-1100, -1100, 2200, 2200, gradient(-420, 710, '#17142f', '#855077'));
    box(-1100, -32, 2200, 300, '#272849');
    box(-1100, -41, 2200, 9, '#161b34');
    // Night skyline through the high corridor window.
    box(-322, -396, 451, 387, '#15162b', 8);
    box(-307, -381, 421, 352, gradient(-381, 342, '#171e54', '#ef8392'));
    oval(-150, -293, 36, 36, '#ffe9be');
    glow(-150, -293, 112, '#ffe6ad66');
    for (let i = 0; i < 10; i++) {
      const x = -306 + i * 42;
      const y = -140 - (i * 43) % 97;
      box(x, y, 41, -y - 30, '#383966');
      for (let j = 0; j < 5; j++) {
        if (j % 3 !== i % 3) box(x + 7, y + 9 + j * 19, 9, 8, '#ffb575');
        box(x + 23, y + 9 + j * 19, 9, 8, '#141f45');
      }
    }
    for (let i = 0; i < 54; i++) {
      const x = -295 + (i * 125) % 390 + Math.sin(i + time) * 9;
      const y = -375 + (i * 83 + time * (8 + i % 17)) % 340;
      oval(x, y, 1 + i % 2, 1 + i % 2, '#fff8efac');
    }
    for (const x of [-215, -62, 70]) box(x, -385, 11, 365, '#1d2043');
    box(-317, -253, 440, 12, '#24274e');
    box(-336, -24, 480, 15, '#ab7890');
    // Sabir's room, warm spill from under the door.
    box(154, -350, 227, 433, ink, 5);
    box(165, -339, 205, 411, gradient(-336, 407, '#985042', '#66354b'));
    box(179, -323, 177, 367, '#5b303f');
    box(183, -318, 169, 356, '#7b4151');
    box(221, -276, 87, 50, ink, 7);
    box(224, -273, 81, 44, '#efa85a', 5);
    label('321', 265, -240, 32, '#482939');
    oval(332, -50, 10, 10, '#ffc362', 3);
    box(164, 64, 207, 7, '#ffd392');
    for (const x of [-536, 423]) {
      box(x, -288, 103, 371, '#282643', 5);
      box(x + 5, -280, 93, 350, '#393353');
      for (let i = 0; i < 4; i++) box(x + 23, -253 + i * 11, 55, 5, '#14162b');
    }
    ctx.save();
    ctx.translate(0, -550);
    ctx.rotate(0.026 * Math.sin(time * 1.8));
    box(-3, -470, 6, 782, ink);
    ctx.translate(0, 306);
    path('M-65 0 Q-58-54-16-56 L-13-72 H13 L16-56 Q58-54 65 0Z', '#2d2541', 5);
    oval(0, 0, 64, 12, '#ffd284', 4);
    oval(0, 2, 18, 14, '#fffacc');
    glow(0, 0, 185, '#ffbe5c96');
    path('M-61 0 L-360 480 H360 L61 0Z', gradient(0, 485, '#ffd36e40', '#ffec9e03'));
    ctx.restore();
    for (let i = 0; i < 36; i++) {
      oval(Math.sin(i * 103 + time * .19) * 310, (i * 71 - time * 10) % 415 - 285, 1.5, 1.5, '#fff3b48c');
    }
  }

  function card(x, y, angle, scale, face, color) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    ctx.scale(scale, scale);
    box(-32, -45, 64, 90, ink, 7);
    box(-30, -43, 60, 86, '#fff3d4', 6);
    box(-26, -39, 52, 78, color, 4);
    ctx.save();
    ctx.rotate(0.48);
    oval(0, 0, 20, 33, face ? '#fff1d2' : '#f55338');
    ctx.restore();
    if (face) {
      label(face, 0, 11, 30, color);
      label(face, -16, -24, 13, '#fff');
      ctx.rotate(Math.PI);
      label(face, -16, -24, 13, '#fff');
    } else {
      ctx.rotate(-0.2);
      label('УНО', 0, 6, 18, '#ffe08a');
    }
    ctx.restore();
  }

  function table() {
    oval(0, 259, 621, 193, '#271728', 7);
    oval(0, 229, 621, 173, gradient(65, 338, '#db8354', '#633143'), 6);
    for (let i = 0; i < 9; i++) {
      const y = 81 + i * 34;
      const w = 616 * Math.sqrt(1 - ((y - 229) / 173) ** 2);
      box(-w, y, 2 * w, 2, '#4e173954');
      box(-w, y + 2, 2 * w, 1, '#ffe6bf54');
    }
    oval(0, 169, 259, 96, '#5e283f88');
    oval(0, 158, 255, 91, '#eab576', 4);
    oval(0, 158, 246, 84, gradient(60, 170, '#28615f', '#14334b'), 3);
    oval(39, 150, 70, 27, '#13102e82');
    for (let j = 0; j < 5; j++) card(66, 144 - j * 3, 0.13, .86, '', '#27243f');
    card(-34, 138, -.16, .86, '2', '#246bcb');
    // Enamel mug and its steam.
    oval(-294, 177, 57, 14, '#30193675');
    oval(-331, 140, 21, 21, '#d6dbe2', 4);
    oval(-331, 140, 12, 12, '#ab5649', 3);
    box(-325, 103, 72, 76, ink, 13);
    box(-321, 107, 64, 68, '#a6c5dc', 10);
    box(-309, 115, 49, 56, '#fdead0', 9);
    oval(-289, 106, 34, 10, '#fff6db', 3);
    oval(-289, 109, 29, 6, '#512336');
    for (let i = 0; i < 3; i++) {
      const wave = Math.sin(time * 2 + i) * 9;
      const x = -301 + 12 * i;
      path('M' + x + ' 90 q' + wave + ' -14 0 -29 t0 -29', null, 3, '#ffe1cc69');
    }
    card(265, 263, .52, 1.25, '', ink);
    card(331, 252, .81, 1.25, '', ink);
    card(-193, 312, -.44, 1.3, '', ink);
  }

  // Both players face inward. A shoulder and a bent sleeve follow the card hand.
  function actor(sabir, handX, handY, throwAmount) {
    const speaking = script[caption][1] === (sabir ? 'Сабир' : 'Нурик');
    const shirt = sabir ? '#ffb333' : '#19b9e8';
    const shade = sabir ? '#ce5828' : '#2056ac';
    const skin = '#ffbd83';
    const shock = sabir ? ease(16.1, 17) : ease(8, 8.55) - ease(12.4, 13);
    const bob = Math.sin(time * 3 + (sabir ? 0 : 1)) * 3;
    ctx.save();
    ctx.translate(sabir ? 168 : -168, -56);
    if (sabir) ctx.scale(-1, 1);
    // Hood, collar, folds and drawstrings.
    path('M-108 162 Q-116 76-61 58 Q-94 24-64 19 Q0 3 65 34 Q84 48 59 65 Q100 73 107 164Z', shade, 6);
    path('M-73 159 Q-66 74-43 60 L42 47 Q94 63 94 163Z', shirt, 4);
    path('M-59 40 Q-75 64 6 96 L65 52 L56 35Z', shade, 4);
    path('M-22 41 V68 L10 82 L37 62 V37Z', '#d97556', 4);
    path('M-5 96 L-11 138 M27 91 L32 124', null, 4, '#fff3cb');
    ctx.save();
    ctx.translate(9 + throwAmount * 15 - shock * 14, bob - shock * 13);
    ctx.rotate(.04 + .14 * throwAmount - .14 * shock + (speaking ? Math.sin(time * 10) * .026 : 0));
    // Hair, three-quarter face, ear and chin.
    path('M-68 5 Q-100-61-49-91 Q-14-115 34-88 L77-93 L68-73 Q100-67 70-32 L49 25Z', sabir ? '#201c30' : '#242b4c', 6);
    path('M-55-39 Q-14-81 54-57 Q74-34 70 4 Q87 15 71 22 Q69 67 21 70 Q-37 70-56 26 Q-84 30-85 0 Q-83-19-60-10Z', skin, 5);
    path('M-54-29 Q-34 8-29 28 Q-11 66 40 64 Q-26 82-55 22 Q-75 28-81 5 Q-78-11-62-4 L-47 4Z', '#e3845b');
    path('M-72 4 Q-65-5-59 13 M42-7 L49 9 L42 11', null, 3.5, '#a74539');
    path('M-67-18 Q-90-58-53-81 L-30-102 L-31-85 Q6-119 29-91 L68-102 L60-86 L89-89 Q88-49 57-43 L23-48 L35-37 Q0-36-17-52 L-43-30 L-49-3 L-58-3Z', sabir ? '#241b31' : '#242b4c', 5);
    path('M-67-47 Q-51-73-28-70 L-15-82 L-18-70 Q23-95 54-78 Q20-80 5-64 L-27-62Z', sabir ? '#523042' : '#434e7e');
    path('M32-90 L68-102 L60-86 L86-88 Q85-72 73-64', null, 3, '#ffd07d');
    if (sabir) {
      box(-44, -30, 121, 10, ink, 3);
      path('M-31-30 L24-28 L19 5 Q-6 15-24 2Z M35-28 L78-31 L73 0 Q60 11 42 5Z', '#121428', 5);
      const flash = ease(6.7, 7.35) - ease(7.36, 7.88);
      path('M-26-26 L9-24 L-17-2 L-22-3Z M43-24 L69-26 L48 1Z', flash > .52 ? '#ffdf90' : '#384163');
      path('M-20-19 L-6-19 M48-19 L59-19', null, 3, '#fff3b7');
    } else {
      const blink = Math.cos(time * 2.56) > .984;
      for (const x of [-6, 51]) {
        const look = time > 9.5 && time < 12 ? 2 : 6;
        oval(x, -9, 15, blink ? 1 : 16 + shock * 3, '#fff8db', 3.5);
        if (!blink) {
          oval(x + look, -7, 7, 10, ink);
          oval(x + look + 2, -11, 2.7, 3, '#fff');
        }
      }
      ctx.translate(0, -6 * shock);
      path(shock > .4 ? 'M-25-32 Q-11-42 6-37 M38-37 Q50-41 62-34' : 'M-25-35 L9-28 M37-28 L63-35', null, 6);
      ctx.translate(0, 6 * shock);
      if (shock > .5) path('M-36-6 Q-48 12-36 11 Q-26 11-36-6Z', '#68edff', 2);
    }
    const mouth = speaking ? 4 + Math.sin(time * 25) * 3 + Math.sin(time * 16) * 2 : 0;
    ctx.translate(24, 34);
    if (shock > .6) {
      oval(5, 0, 10, 5 + mouth, '#682039', 3);
    } else {
      ctx.scale(1, .6 + mouth * .1);
      path('M-23-8 Q-9 0 20-7 Q5 20-14 8Z', '#66223c', 4);
      path('M-18-4 Q-4 0 14-4 Q1 7-14 0Z', '#fff6db');
    }
    ctx.restore();

    const hx = handX, hy = handY;
    ctx.lineCap = 'round';
    const arm = 'M-74 115 Q-96 198 ' + hx + ' ' + hy;
    path(arm, null, 58, ink);
    path(arm, null, 48, shade);
    path(arm, null, 29, shirt);
    oval(hx, hy, 26, 22, skin, 4);
    ctx.restore();
  }

  function sock(x, y, angle, scale) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    ctx.scale(scale, scale);
    path('M-27-62 H27 V11 L64 24 Q91 37 75 58 Q67 72 42 66 L-10 49 Q-35 42-27 4Z', '#ecf6dd', 5);
    path('M-25-32 H25 V-21 H-25Z M-25-14 H25 V-6 H-25Z M61 25 Q39 38 47 65 Q74 71 79 48 Q82 34 61 25Z', '#24a6dc');
    path('M-26 7 Q2 9-4 48 Q-34 46-26 7Z', '#2778af', 3);
    box(-34, -72, 68, 34, ink, 6);
    box(-30, -68, 60, 26, '#28c6dc', 5);
    for (let i = -22; i < 30; i += 9) box(i, -65, 3, 21, '#2084b8');
    ctx.restore();
  }

  function action() {
    const blue = ease(4.7, 5.26);
    const gold = ease(7.55, 8.14);
    const toss = ramp(13.13, 14.1);
    const sweep = ease(15.85, 16.97);
    const lift = ease(9.58, 10.1) - ease(11.9, 12.38);
    const reach = Math.sin(blue * Math.PI) + Math.sin(gold * Math.PI);
    const leftX = -113 + 68 * Math.sin(blue * Math.PI) + 85 * lift + 205 * sweep;
    const leftY = 58 - 49 * lift - 38 * Math.sin(toss * Math.PI / 2) + 112 * sweep;
    const rightX = 113 - 64 * Math.sin(gold * Math.PI) - 48 * Math.sin(toss * Math.PI);
    const rightY = 58 - Math.sin(toss * Math.PI) * 85;
    actor(false, leftX + 168, leftY + 56, Math.sin(blue * Math.PI) + sweep);
    actor(true, 168 - rightX, rightY + 56, Math.sin(gold * Math.PI));
    table();
    // Cards travel independently after leaving the hand. The table hides the lower torso.
    const flip = Math.sin(blue * Math.PI);
    if (time < 12.4) card(leftX - 30, leftY - 30, -.27, .7 + lift * .67, '+4', '#292238');
    card(-102 + blue * 72, 30 + blue * 108 - flip * 95, .15 + flip, .78 + .55 * flip, '7', '#1670ce');
    const slam = Math.sin(gold * Math.PI);
    card(113 - gold * 137, 33 + gold * 100 - slam * 100, -.15 - slam * .82, .82 + .74 * slam, '7', '#d88413');
    if (time >= 12.35) {
      const arc = Math.sin(toss * Math.PI);
      const x = 119 - toss * 218 + sweep * 210;
      const y = 16 - 178 * arc + sweep * 110;
      if (sweep > 0) {
        for (let i = 0; i < 5; i++) {
          const trail = ['#197ad4', '#24e5ff', '#fffde3', '#ffe559', '#ff8844'][i];
          path('M-160 131 Q-40 220 ' + x + ' ' + (y + i * 10), null, 17 - i, trail);
        }
      }
      sock(x, y, -.2 + toss * 6.7 + sweep * .74, .82 + .29 * arc + sweep * .18);
    }
    if (time < 16.95) {
      oval(leftX - 16, leftY + reach * 2, 19, 13, '#ffbd83', 3);
      oval(rightX + 16, rightY, 19, 13, '#ffbd83', 3);
    }
  }

  function polishWave() {
    const burst = ramp(16.77, 18.42);
    if (!burst) return;
    ctx.save();
    ctx.translate(68, 116);
    ctx.globalAlpha = 1 - burst;
    for (let i = 0; i < 20; i++) {
      ctx.rotate(Math.PI / 10);
      path('M0 0 L-80 -960 L80 -960Z', i % 2 ? '#fdec80' : '#63f9ee');
    }
    ctx.restore();
    glow(68, 116, 720 * burst, '#fff6ae93');
    const radius = 1050 * burst;
    for (let i = 0; i < 14 && burst < 1; i++) {
      const angle = 2 * Math.PI * i / 14 + burst;
      card(68 + radius * Math.cos(angle), 116 + radius * Math.sin(angle), angle + burst * 4, .45 + burst, String(i % 9), i % 2 ? '#c55038' : '#187bad');
    }
    for (let i = 0; i < 46; i++) {
      const size = (4 + Math.sin(i + time * 5) * 4) * burst;
      ctx.save();
      ctx.translate((i * 179) % 970 - 485, (i * 117) % 770 - 330 - (time - 17) * 14);
      ctx.scale(size, size);
      path('M0-2 Q0 0 1.5 0 Q0 0 0 2 Q0 0-1.5 0 Q0 0 0-2Z', '#ffffca');
      ctx.restore();
    }
  }

  function draw() {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    const density = Math.min(2, window.devicePixelRatio || 1);
    const targetW = Math.round(w * density), targetH = Math.round(h * density);
    if (!targetW || !targetH) return;
    if (canvas.width !== targetW || canvas.height !== targetH) {
      canvas.width = targetW;
      canvas.height = targetH;
    }
    ctx.setTransform(density, 0, 0, density, 0, 0);
    ctx.lineJoin = ctx.lineCap = 'round';
    box(0, 0, w, h, '#17142f');
    const base = Math.min(w / 624, h / 544);
    const impact = Math.sin(time * 110) * 7 * (1 - ramp(8.13, 8.44)) * (time >= 8.13);
    let zoom = .94 + .12 * ease(0, 3.6), focusX = 0, focusY = 0;
    if (time >= 3.64 && time < 5.85) {
      zoom = 1.53 - .28 * ease(4.65, 5.35);
      focusX = -138 + 100 * ease(4.65, 5.35);
      focusY = -32 + 73 * ease(4.65, 5.35);
    } else if (time >= 6.35 && time < 9.55) {
      zoom = 1.54 + .22 * ease(7.5, 8.13);
      focusX = 146 - 152 * ease(7.55, 8.14);
      focusY = -43 + 148 * ease(7.55, 8.14);
    } else if (time >= 9.55 && time < 12.05) {
      zoom = 1.6 + .14 * ease(9.55, 11.9);
      focusX = -147;
      focusY = -46;
    } else if (time >= 12.05) {
      zoom = 1.25 - .25 * ease(12.12, 13.4) + .47 * ease(14.86, 16.8) - .5 * ease(16.8, 18.5);
      focusX = 64 - 125 * ease(12.45, 14.7) + 61 * ease(15, 16.98);
      focusY = -30 + 92 * ease(15, 16.98) - 62 * ease(17, 18.45);
    }
    ctx.save();
    ctx.translate(w / 2 + impact, h * .47);
    ctx.scale(base * zoom, base * zoom);
    ctx.translate(-focusX, -focusY);
    dorm();
    action();
    polishWave();
    ctx.restore();
    box(0, 0, w, h * .29, gradient(0, h * .29, '#0f0b22d9', '#0f0b2200'));
    box(0, h * .67, w, h * .33, gradient(h * .67, h * .33, '#0f0b2200', '#0f0b22fa'));
    if (time < 3.7) {
      ctx.save();
      ctx.globalAlpha = 1 - ease(3.2, 3.65);
      const size = Math.min(w / 18, h / 21, 44);
      const top = w < h ? h * .24 : h * .17;
      ctx.shadowColor = '#161020';
      ctx.shadowBlur = 9;
      label('ОБЩАГА   /   3 ЭТАЖ', w / 2, top - size * 1.25, size * .5, '#ffcf7e');
      label('ПОСЛЕДНЯЯ КАРТА', w / 2, top, size, '#fff3d4');
      ctx.restore();
    }
    box(0, 0, w, h, 'rgba(13,10,28,' + ease(duration - .63, duration) + ')');
    progress.style.transform = 'scaleX(' + time / duration + ')';
  }

  function showCaption() {
    const [, name, words] = script[caption];
    speaker.textContent = name;
    speaker.style.color = name === 'Нурик' ? '#65e6ff' : '#ffcf7f';
    line.textContent = words;
  }

  function useGameClock() {
    voiced = false;
    voice.pause();
    audio.duckForDialogue(false);
  }

  function syncVoice() {
    if (!playing || !voiced) return;
    if (paused || appPaused || document.hidden) {
      voice.pause();
      return;
    }
    if (voice.ended || !voice.paused) return;
    stalled = 0;
    voice.play().catch(error => {
      if (!playing || !voiced || error.name === 'AbortError') return;
      if (error.name === 'NotAllowedError') {
        // Browsers may require a tap even though Android WebView allows autoplay.
        togglePause(true);
        line.textContent = 'Нажми ▶, чтобы продолжить со звуком';
      } else {
        useGameClock();
      }
    });
  }

  function setAppPaused(value) {
    appPaused = value;
    syncVoice();
  }

  function tick(dt) {
    if (paused || appPaused || document.hidden) return;
    if (voiced) {
      if (voice.ended) { finish(); return; }
      stalled = voice.currentTime === time ? stalled + dt : 0;
      time = voice.currentTime;
      // Even if a device cannot decode the track, keep the subtitled scene playable.
      if (voice.error || stalled > 2) useGameClock();
    } else {
      time += dt;
    }
    if (time >= duration) { finish(); return; }
    while (caption + 1 < script.length && time >= script[caption + 1][0]) {
      caption++;
      showCaption();
    }
    if (cue < effects.length && time >= effects[cue][0]) {
      audio[effects[cue][1]]();
      cue++;
    }
    if (time >= beat * .38) {
      audio.storyNote(melody[beat % melody.length] * (time > 16.8 ? 2 : 1));
      beat = Math.floor(time / .38) + 1;
    }
    draw();
  }

  function togglePause(value) {
    paused = value;
    pause.textContent = paused ? '▶' : 'II';
    pause.setAttribute('aria-label', paused ? 'Продолжить' : 'Пауза');
    if (!paused) showCaption();
    syncVoice();
  }

  function start() {
    playing = true;
    time = cue = caption = beat = 0;
    voiced = audio.isEnabled();
    audio.duckForDialogue(voiced);
    if (voiced) voice.currentTime = 0;
    togglePause(false);
    panel.classList.add('open');
    draw();
  }

  function finish() {
    if (!playing) return;
    playing = false;
    useGameClock();
    panel.classList.remove('open');
    canvas.width = canvas.height = 1;
    onFinish();
  }

  pause.addEventListener('click', () => togglePause(!paused));
  document.addEventListener('visibilitychange', syncVoice);
  panel.addEventListener('pointerdown', audio.unlock);
  document.getElementById('startGameBtn').addEventListener('click', finish);
  window.addEventListener('resize', () => { if (playing) draw(); });
  return { start, finish, tick, setAppPaused, get playing() { return playing; } };
}
