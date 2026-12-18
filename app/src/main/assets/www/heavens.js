// Bonus worlds beyond the seven main maps. All attack state belongs to the current boss.
const heavens = (() => {
  const turn = Math.PI * 2;
  const halfLane = 68;
  const radius = 97;
  const offset = 155;

  function build(world, player, addNpc) {
    const hell = world.mapId === 'inferno';
    world.zones.push(
      { x: 28, y: 28, w: 1504, h: 924, label: hell ? 'КУЗНИЦА ПЕКЛА' : 'ОБЛАЧНЫЙ ХРАМ', floor: hell ? '#351729' : '#599ac4' },
      { x: 28, y: 365, w: 1504, h: 250, label: hell ? 'МОСТ ИЗ ОБСИДИАНА' : 'НЕБЕСНЫЙ ПУТЬ', floor: hell ? '#271425' : '#9bc4da' }
    );
    // Keep an open east–west path for battle, with room to dodge on either side.
    for (const x of [300, 740, 1180]) {
      for (const y of [195, 735]) {
        world.walls.push({ x, y, w: 82, h: 50, altar: true });
      }
    }
    if (hell) {
      addNpc('Угольный бес', 365, 490, 'gladiator', '#be123c', 4.1, 'smith');
      addNpc('Плавильщик', 530, 240, 'fishmage', '#f97316', 4.6, 'smith');
      addNpc('Молотобоец', 750, 655, 'gladiator', '#cf4750', 4.7, 'smith');
      addNpc('Пепельный страж', 985, 325, 'gladiator', '#ce572d', 4.9, 'smith');
      addNpc('Огненный бес', 1350, 750, 'fishmage', '#f43f5e', 4.8, 'smith');
    } else {
      addNpc('Смотритель облаков', 390, 350, 'fishmage', '#6366f1', 4.7, 'seraph');
      addNpc('Вестник зари', 570, 670, 'gladiator', '#0284c7', 4.8, 'seraph');
      addNpc('Хранитель врат', 780, 470, 'gladiator', '#ca8a04', 5.2, 'seraph');
      addNpc('Певчий', 980, 220, 'fishmage', '#8b5cf6', 5.1, 'seraph');
      addNpc('Архангел', 1130, 690, 'gladiator', '#2563eb', 5.3, 'seraph');
    }
    player.x = 165;
    player.y = 490;
  }

  function tick(b, player, dt, hurtPlayer, audio) {
    const smith = b.id === 'smith';
    const a = b.strike;
    if (!a) {
      if (Math.hypot(player.x - b.x, player.y - b.y) > 640) return;
      b.pounceCd -= dt;
      if (b.pounceCd > 0) return;
      const fury = b.hp <= b.maxHp / 2;
      // Record the target once. The warning area never follows a dodging player.
      const delay = fury ? .93 : 1.18;
      b.strike = { x: player.x, y: player.y, delay, left: delay, fury };
      b.speech = smith ? (fury ? 'КРЕСТ ОГНЯ!' : 'УДАР МОЛОТА!') : (fury ? 'ТРИ ЛУЧА!' : 'ЛУЧ СВЕТА!');
      b.speechTimer = delay;
      audio.blip();
      return;
    }
    const wasCharging = a.left > 0;
    a.left -= dt;
    if (wasCharging && a.left <= 0) {
      const dx = Math.abs(player.x - a.x);
      const dy = Math.abs(player.y - a.y);
      const hit = smith
        ? dy <= halfLane || (a.fury && dx <= halfLane)
        : Math.hypot(dx, dy) <= radius || (a.fury && Math.hypot(dx - offset, dy) <= radius);
      if (hit && player.dashActive <= 0) hurtPlayer(smith ? 105 : 125, false);
      audio.bossHit();
    }
    if (a.left < -.24) {
      b.pounceCd = a.fury ? 1.65 : 2.45;
      b.strike = null;
    }
  }

  function circle(c, x, y, r, color) {
    c.beginPath();
    c.arc(x, y, r, 0, turn);
    c.fillStyle = color;
    c.fill();
  }

  function drawStrike(c, b) {
    const a = b.strike;
    const charge = 1 - Math.max(0, a.left) / a.delay;
    c.lineWidth = 3;
    if (b.id === 'smith') {
      c.translate(a.x, a.y);
      for (let i = 0; i < (a.fury ? 2 : 1); i++) {
        c.fillStyle = a.left <= 0 ? '#f97316ce' : '#f973165c';
        c.strokeStyle = '#ffc465';
        c.fillRect(-1560, -halfLane, 3120, halfLane * 2);
        c.strokeRect(-1560, -halfLane, 3120, halfLane * 2);
        c.beginPath();
        c.moveTo(-1560, 0);
        for (let x = -1520; x <= 1560; x += 40) c.lineTo(x, 15 * Math.sin(x * .51));
        c.strokeStyle = '#fffbcd';
        c.lineWidth = 2 + 9 * charge;
        c.stroke();
        c.rotate(Math.PI / 2);
        c.lineWidth = 3;
      }
    } else {
      const count = a.fury ? 1 : 0;
      for (let i = -count; i <= count; i++) {
        const x = a.x + i * offset;
        circle(c, x, a.y, radius, '#075985bb');
        c.strokeStyle = '#cffafe';
        c.stroke();
        circle(c, x, a.y, charge * radius, a.left <= 0 ? '#e0faffee' : '#22d3ee88');
        c.strokeStyle = '#67e8f9';
        c.stroke();
      }
    }
  }

  function drawAltar(c, x, y, hell) {
    c.fillStyle = hell ? '#6d2636' : '#f1f5f9';
    c.fillRect(x, y, 82, 50);
    c.fillStyle = hell ? '#fc7b2f' : '#d49729';
    c.fillRect(x, y + 6, 82, 5);
    c.fillRect(x, y + 36, 82, 7);
    if (hell) {
      c.fillStyle = '#fb531e';
      c.beginPath();
      c.moveTo(x + 10, y);
      c.lineTo(x + 15, y - 43);
      c.lineTo(x + 29, y - 23);
      c.lineTo(x + 46, y - 68);
      c.lineTo(x + 58, y - 22);
      c.lineTo(x + 71, y - 42);
      c.lineTo(x + 73, y);
      c.fill();
      circle(c, x + 42, y - 15, 16, '#fde047');
    } else {
      c.fillStyle = '#fef9eb';
      c.fillRect(x + 18, y - 67, 46, 67);
      c.fillStyle = '#c4dfec';
      for (let i = 26; i <= 56; i += 13) c.fillRect(x + i, y - 67, 6, 67);
      c.fillStyle = '#fde68a';
      c.fillRect(x + 9, y - 75, 64, 13);
      c.strokeStyle = '#fff1a3';
      c.lineWidth = 4;
      c.beginPath();
      c.ellipse(x + 41, y - 89, 27, 8, 0, 0, turn);
      c.stroke();
    }
  }

  // Inlaid socks mark the path across the arena. Keep them faint behind attack warnings.
  function drawInlay(c, x, hell) {
    c.save();
    c.translate(x, 490);
    c.fillStyle = hell ? '#d34a263d' : '#fef9eb54';
    c.strokeStyle = hell ? '#ffae3654' : '#fff3ce88';
    c.lineWidth = 3;
    c.beginPath();
    for (const side of [-1, 1]) {
      c.moveTo(40 * side, 12);
      if (hell) {
        c.lineTo(32 * side, -18);
        c.lineTo(54 * side, -4);
        c.lineTo(67 * side, -46);
        c.quadraticCurveTo(98 * side, 16, 40 * side, 30);
      } else {
        c.lineTo(38 * side, -10);
        c.quadraticCurveTo(74 * side, -17, 100 * side, -38);
        c.quadraticCurveTo(89 * side, -9, 73 * side, -4);
        c.lineTo(85 * side, -6);
        c.quadraticCurveTo(72 * side, 21, 40 * side, 26);
      }
      c.closePath();
    }
    c.fill(); c.stroke();
    c.rotate(.22);
    c.beginPath();
    c.moveTo(-10, -38);
    c.lineTo(23, -38);
    c.lineTo(23, 15);
    c.quadraticCurveTo(23, 32, 6, 32);
    c.lineTo(-16, 32);
    c.arc(-16, 18, 14, Math.PI / 2, Math.PI * 1.5);
    c.lineTo(-10, 4);
    c.closePath();
    c.fill(); c.stroke();
    c.fillRect(-10, -30, 33, 6);
    c.restore();
  }

  function draw(c, world, left, top, right, bottom) {
    const hell = world.mapId === 'inferno';
    c.save();
    if (top < 540 && bottom > 440) {
      for (let x = 210; x < 1532; x += 285) {
        if (x + 100 >= left && x - 100 <= right) drawInlay(c, x, hell);
      }
    }
    // Gold inlay on marble or lava seams between slabs. Draw only visible sections.
    for (const y of [365, 615]) {
      if (y + 60 < top || y - 60 > bottom) continue;
      c.fillStyle = hell ? '#ba341c' : '#fff3ce';
      c.fillRect(28, y - 6, 1504, 12);
      c.fillStyle = hell ? '#ffae36' : '#dda235';
      c.fillRect(28, y - 2, 1504, 4);
      for (let x = 70; x < 1532; x += 95) {
        if (x + 45 < left || x - 45 > right) continue;
        c.beginPath();
        c.moveTo(x - 15, y); c.lineTo(x, y - 15);
        c.lineTo(x + 15, y); c.lineTo(x, y + 15);
        c.fill();
        if (hell) {
          c.strokeStyle = '#d34a26';
          c.lineWidth = 3;
          c.beginPath(); c.moveTo(x, y - 8);
          const dir = y === 365 ? -1 : 1;
          c.lineTo(x + 25, y + dir * 22);
          c.lineTo(x + 11, y + dir * 29);
          c.lineTo(x + 38, y + dir * 57);
          c.stroke();
        }
      }
    }
    for (const y of [78, 898]) {
      if (y + 62 < top || y - 62 > bottom) continue;
      for (let x = 90; x < 1530; x += 140) {
        if (x + 85 < left || x - 85 > right) continue;
        if (hell) {
          circle(c, x, y, 39, '#711b28');
          circle(c, x, y, 28, '#ea491c');
          circle(c, x - 7, y - 8, 14, '#ffb52e');
          circle(c, x + 45, y + 24, 4, '#ffb52e');
        } else {
          circle(c, x - 39, y + 6, 31, '#d6f1fb');
          circle(c, x + 37, y + 1, 34, '#d6f1fb');
          circle(c, x, y - 9, 43, '#f4fcff');
        }
      }
    }
    for (const w of world.walls) {
      if (w.altar && w.x + w.w >= left && w.x <= right && w.y + w.h >= top && w.y - 100 <= bottom) {
        drawAltar(c, w.x, w.y, hell);
      }
    }
    if (world.boss && world.boss.strike) drawStrike(c, world.boss);
    c.restore();
  }

  function drawHeadgear(c, id, r, bob) {
    c.save();
    c.translate(0, bob);
    c.scale(r / 30, r / 30);
    c.lineWidth = 2;
    c.strokeStyle = '#25142b';
    if (id === 'smith') {
      c.fillStyle = '#4d1726';
      for (const side of [-1, 1]) {
        c.beginPath();
        c.moveTo(6 * side, -32);
        c.quadraticCurveTo(25 * side, -37, 26 * side, -51);
        c.quadraticCurveTo(36 * side, -24, 14 * side, -21);
        c.fill(); c.stroke();
      }
      c.rotate(.52);
      c.fillStyle = '#85452b'; c.fillRect(29, -39, 7, 40);
      c.fillStyle = '#381926'; c.fillRect(14, -52, 37, 21); c.strokeRect(14, -52, 37, 21);
      c.fillStyle = '#f97316'; c.fillRect(17, -49, 5, 15); c.fillRect(43, -49, 5, 15);
      c.fillStyle = '#ffcc51'; c.fillRect(28, -45, 9, 8);
    } else {
      c.fillStyle = '#fff9df';
      c.strokeStyle = '#4e86ad';
      for (const side of [-1, 1]) {
        for (let i = 2; i >= 0; i--) {
          c.beginPath();
          c.moveTo(18 * side, -6);
          c.lineTo((56 - i * 4) * side, i * 14 - 35);
          c.quadraticCurveTo((48 - i * 5) * side, i * 14 - 8, 19 * side, i * 8 + 4);
          c.fill(); c.stroke();
        }
        c.fillStyle = '#fbbf24'; c.fillRect(12 * side - 6, 14, 12, 12);
        c.fillStyle = '#fff9df';
      }
      c.strokeStyle = '#facc15'; c.lineWidth = 5;
      c.beginPath(); c.ellipse(0, -43, 21, 6, 0, 0, turn); c.stroke();
      c.strokeStyle = '#ffffed'; c.lineWidth = 2; c.stroke();
    }
    c.restore();
  }

  return { build, tick, draw, drawHeadgear };
})();
