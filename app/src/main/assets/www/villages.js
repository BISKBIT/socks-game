// Final chapter, unlocked from Paradise. The same saved hero returns on leaving Smakaevo.
const villages = (() => {
  const maps = [
    {
      id: 'propitaevo', name: 'Пропитаево', icon: '⚗️', unlockBoss: 'paradise', unlockCost: 475000,
      bossId: 'brewer', bossName: 'Варщик Пропитки', bossHp: 56500, bossReward: 20500, coinBase: 145,
      desc: 'У красильни вскипели чаны. Фиолетовые пузыри лопаются один за другим. Беги к сухому месту!',
      sockDrop: 'indigo'
    },
    {
      id: 'talachevo', name: 'Талачево', icon: '🌾', unlockBoss: 'propitaevo', unlockCost: 550000,
      bossId: 'miller', bossName: 'Мельник', bossHp: 63000, bossReward: 28000, coinBase: 157,
      desc: 'На мельнице поднялась буря. Встань между лопастями, а после второго взмаха бей в ответ.',
      sockDrop: 'harvest'
    },
    {
      id: 'smakaevo', name: 'Смакаево', icon: '🃏', unlockBoss: 'talachevo', unlockCost: 650000,
      bossId: 'double', bossName: 'Нурислам', bossHp: 72000, bossReward: 42000, coinBase: 176,
      desc: 'На площади тебя ждёт Нурислам. Но ведь Нурик — это ты… Здесь играешь за Нурика. Уклоняйся от красных карт!',
      sockDrop: 'joker'
    }
  ];
  const socks = [
    { name: 'Индиго', color: '#521a91', stripe: '#68ffe7', pattern: 'galaxy', trailFx: 'stars',
      critChance: .31, speedMult: 2.1, coinMult: 3.65, radiusBonus: 29, desc: 'Пропитаны ночным красителем. Усиливают блеск и критические удары.' },
    { name: 'Попутный ветер', color: '#057678', stripe: '#ffe172', pattern: 'adidas',
      dashBonus: .40, speedMult: 2.42, coinMult: 3, radiusBonus: 42, desc: 'Лёгкая вязка. Для быстрой шлифовки и длинных рывков.' },
    { name: 'Джокер', color: '#bd244b', stripe: '#fff2b0', pattern: 'sevens', trailFx: 'gold',
      critChance: .33, comboBonus: 1.4, speedMult: 2.3, coinMult: 3.85, radiusBonus: 38, desc: 'Семёрки наконец в одной паре. Усиливают комбо и критические удары.' }
  ];
  maps.forEach((m, i) => {
    m.optional = true;
    m.reqLevel = 14;
    m.drops = ['Носки «' + socks[i].name + '»'];
    Object.assign(socks[i], { id: m.sockDrop, reqLevel: 1, dropOnly: true, price: 0,
      dropHint: 'Победи босса на карте «' + m.name + '».' });
  });

  function isVillage(id) {
    return id === 'propitaevo' || id === 'talachevo' || id === 'smakaevo';
  }

  function build(world, player, npc) {
    const dye = world.mapId === 'propitaevo', wheat = world.mapId === 'talachevo';
    world.zones.push({
      x: 28, y: 28, w: 1504, h: 924,
      floor: dye ? '#202641' : wheat ? '#576132' : '#212643',
      label: dye ? 'КРАСИЛЬНЯ' : wheat ? 'ПШЕНИЧНЫЕ ПОЛЯ' : 'ВЕЧЕРНЯЯ ЯРМАРКА'
    }, {
      x: 28, y: 362, w: 1504, h: 256,
      floor: dye ? '#403359' : wheat ? '#93653e' : '#4b354e',
      label: dye ? 'КРАСИЛЬНЫЙ РЯД' : wheat ? 'МЕЛЬНИЧНЫЙ ТРАКТ' : 'ПЛОЩАДЬ ДВОЙНИКОВ'
    });
    function prop(kind, x, y, w, h) { world.walls.push({ kind, x, y, w, h }); }
    if (dye) {
      for (const x of [180, 640, 1160]) {
        prop('vat', x, 228, 108, 76);
        prop('vat', x + 120, 704, 108, 76);
      }
      npc('Красильщик', 335, 480, 'walk', '#2dd4bf', 4.8, 'brewer');
      npc('Мастер отжима', 560, 627, 'gladiator', '#9333ea', 5.2);
      npc('Химик', 870, 297, 'fishmage', '#0891b2', 5.5, 'brewer');
      npc('Сборщик красок', 1060, 743, 'gladiator', '#ef4899', 5.5);
      npc('Контролёр смены', 1370, 340, 'fishmage', '#818cf8', 5.6, 'brewer');
    } else if (wheat) {
      prop('mill', 172, 705, 112, 90);
      prop('mill', 890, 194, 112, 90);
      for (const x of [320, 670, 1220]) prop('hay', x, x === 320 ? 240 : 722, 98, 52);
      npc('Колосок', 350, 413, 'walk', '#c4a159', 5, 'miller');
      npc('Молотильщик', 550, 690, 'gladiator', '#b45309', 5.5);
      npc('Пекарь', 640, 280, 'fishmage', '#d97706', 5.8, 'miller');
      npc('Амбарный страж', 995, 655, 'gladiator', '#15803d', 6);
      npc('Ловец ветра', 1275, 245, 'fishmage', '#0369a1', 6, 'miller');
    } else {
      for (const x of [180, 630, 1100]) {
        prop('house', x, 220, 136, 77);
        prop('house', x + 110, 729, 136, 77);
      }
      npc('Фокусник', 385, 514, 'walk', '#b45309', 5.2);
      npc('Сборщик ставок', 585, 270, 'gladiator', '#be123c', 5.5);
      npc('Карточный шулер', 660, 705, 'fishmage', '#0d9488', 6);
      npc('Хранитель масок', 999, 340, 'gladiator', '#7c3aed', 6.2);
      npc('Дилер', 1100, 690, 'fishmage', '#c2410c', 6.1);
    }
    player.x = 168;
    player.y = 485;
  }

  // Warnings store the final hit geometry. No retargeting the player after a warning.
  const bladeLength = 275, bladeWidth = 37, bubbleRadius = 83;
  function tick(world, p, dt, hurt, audio) {
    const b = world.boss;
    const brew = b.id === 'brewer', mill = b.id === 'miller';
    if (!b.volley) {
      if (Math.hypot(p.x - b.x, p.y - b.y) > 650) return;
      b.pounceCd -= dt;
      if (b.pounceCd > 0) return;
      const fury = b.hp < b.maxHp * .5;
      const angle = Math.atan2(p.y - b.y, p.x - b.x);
      const duration = fury ? .91 : 1.16;
      const a = b.volley = {
        x: b.x, y: b.y, angle, duration, left: duration, fury,
        count: brew ? (fury ? 4 : 3) : (fury ? 2 : 1)
      };
      if (brew) {
        a.x = p.x;
        a.y = p.y;
      } else if (mill) {
        a.x = p.x - 115 * Math.cos(angle);
        a.y = p.y - 115 * Math.sin(angle);
      }
      b.speech = brew ? 'КИПИТ!' : mill ? 'СМЕНИЛСЯ ВЕТЕР!' : 'БЕРИ СЕМЬ!';
      b.speechTimer = duration;
      audio.blip();
      return;
    }
    const a = b.volley;
    const before = a.left;
    a.left -= dt;
    if (before > 0 && a.left <= 0) {
      const dx = p.x - a.x, dy = p.y - a.y;
      if (brew) {
        if (p.dashActive <= 0 && Math.hypot(dx, dy) <= bubbleRadius) hurt(108);
        audio.mark();
      } else if (mill) {
        const c = Math.cos(a.angle), s = Math.sin(a.angle);
        const x = Math.abs(dx * c + dy * s), y = Math.abs(dy * c - dx * s);
        if (p.dashActive <= 0 && Math.min(x, y) <= bladeWidth && Math.max(x, y) <= bladeLength) hurt(135);
        audio.dash();
      } else {
        for (let i = -3; i <= 3; i++) {
          const angle = a.angle + i * .285;
          const speed = a.fury ? 340 : 295;
          world.bossWaves.push({ x: a.x, y: a.y, r: 15, card: true, color: '#fb3758',
            vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed, dmg: 115, life: 3 });
        }
        audio.cardFlip();
      }
    }
    if (a.left > -.18) return;
    if (--a.count <= 0) {
      b.pounceCd = a.fury ? 1.52 : 2;
      b.volley = null;
    } else {
      if (brew) {
        a.x = p.x; a.y = p.y;
      } else {
        a.angle += mill ? Math.PI / 4 : Math.PI;
      }
      a.left = a.duration = brew ? .72 : .85;
    }
  }

  function oval(c, x, y, w, h, color) {
    c.fillStyle = color;
    c.beginPath(); c.ellipse(x, y, w, h, 0, 0, Math.PI * 2); c.fill();
  }
  function poly(c, color, ...points) {
    c.fillStyle = color;
    c.beginPath();
    for (let i = 0; i < points.length; i += 2) c.lineTo(points[i], points[i + 1]);
    c.closePath(); c.fill();
  }
  function card(c, x, y, angle) {
    c.save();
    c.translate(x, y);
    c.rotate(angle);
    c.fillStyle = '#fff9df';
    c.fillRect(-12, -16, 24, 32);
    c.fillStyle = '#dc1639';
    c.fillRect(-10, -14, 20, 28);
    c.fillStyle = '#fff5cb';
    c.font = '900 19px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillText('7', 0, 1);
    c.restore();
  }

  function warning(c, b) {
    const a = b.volley, t = 1 - Math.max(0, a.left) / a.duration;
    c.save();
    c.translate(a.x, a.y);
    c.lineWidth = 3;
    if (b.id === 'brewer') {
      oval(c, 0, 0, bubbleRadius, bubbleRadius, '#9d4edd80');
      c.strokeStyle = '#ffc4ff'; c.stroke();
      oval(c, 0, 0, t * bubbleRadius, t * bubbleRadius, a.left <= 0 ? '#ffaaffef' : '#e858fb8e');
      for (let i = 0; i < 6; i++) oval(c, 53 * Math.cos(i * 2.6), 53 * Math.sin(i * 2.6), t * 9, t * 9, '#fff0ffba');
    } else if (b.id === 'miller') {
      c.rotate(a.angle);
      for (let i = 0; i < 2; i++) {
        c.fillStyle = a.left <= 0 ? '#ffeb9cdd' : '#ffaf3170'; c.strokeStyle = '#ffefaf';
        c.fillRect(-bladeLength, -bladeWidth, 2 * bladeLength, 2 * bladeWidth);
        c.strokeRect(-bladeLength, -bladeWidth, 2 * bladeLength, 2 * bladeWidth);
        c.fillStyle = '#ffed90';
        c.fillRect(-bladeLength*t, -4, 2 * bladeLength*t, 8);
        c.rotate(Math.PI / 2);
      }
    } else {
      c.rotate(a.angle - .855);
      c.strokeStyle = '#ff9d90';
      for (let i = 0; i < 7; i++) {
        c.beginPath(); c.moveTo(0, 0); c.lineTo(720, 0); c.stroke();
        card(c, 44 + t * 75, 0, -Math.PI / 2);
        c.rotate(.285);
      }
    }
    c.restore();
  }

  function prop(c, w, t) {
    const x = w.x, y = w.y, width = w.w;
    c.save();
    c.translate(x, y);
    if (w.kind === 'vat') {
      c.fillStyle = '#71394c'; c.fillRect(0, 0, width, w.h);
      c.fillStyle = '#c0784e'; c.fillRect(6, 8, 92, 48);
      c.fillStyle = '#f7be76'; c.fillRect(0, 55, width, 6);
      for (let i = 0; i < 5; i++) {
        c.fillStyle = '#7d3945'; c.fillRect(10+i*20, 15, 5, 40);
      }
      oval(c, 54, 6, 57, 34, '#ffbe6e');
      oval(c, 54, 7, 51, 28, '#411943');
      oval(c, 54, 10, 48, 23, '#ad3dee');
      for (let i = 0; i < 8; i++) {
        const p = (t + i * .333) % 1;
        oval(c, 54 + 36 * Math.sin(i * 5), 14 - p * 61, 6 - p * 4, 6 - p * 4, '#ffd5fc');
      }
    } else if (w.kind === 'mill') {
      poly(c, '#fbe5b3', 0, 90, 12, -33, 99, -33, 112, 90);
      poly(c, '#c44731', -2, -33, 56, -92, 114, -33);
      c.fillStyle = '#7b4232'; c.fillRect(42, 43, 28, 47);
      c.translate(56, -24); c.rotate(.7*t);
      for (let i = 0; i < 4; i++) {
        c.fillStyle = '#66362a'; c.fillRect(-4, -105, 8, 108);
        c.fillStyle = '#ffeabb'; c.fillRect(1, -104, 22, 75);
        c.fillStyle = '#be794c';
        for (let j = 0; j < 5; j++) c.fillRect(0, -99+j*15, 23, 3);
        c.rotate(Math.PI / 2);
      }
      oval(c, 0, 0, 10, 10, '#ffc653');
    } else if (w.kind === 'hay') {
      c.fillStyle = '#c18025'; c.fillRect(0, 0, width, w.h);
      c.fillStyle = '#ffdf74'; c.fillRect(0, -8, width, 38);
      c.fillStyle = '#81522a';
      for (const i of [12, 72]) c.fillRect(i, -8, 8, 60);
    } else {
      c.fillStyle = '#a64b41'; c.fillRect(0, 0, width, w.h);
      c.fillStyle = '#743448'; c.fillRect(0, 53, width, 24);
      poly(c, '#3a2945', -10, 6, 18, -55, 118, -55, 146, 6);
      c.fillStyle = '#fcb363'; c.fillRect(-8, 0, 152, 5);
      c.fillStyle = '#42223c'; c.fillRect(52, 21, 32, 56);
      for (const i of [10, 95]) {
        c.fillStyle = '#ffed87'; c.fillRect(i, 20, 28, 27);
        c.fillStyle = '#86433a'; c.fillRect(i+12, 20, 4, 27); c.fillRect(i, 31, 28, 4);
      }
      card(c, 68, -26, -.12);
    }
    c.restore();
  }

  function draw(c, world, left, top, right, bottom, now, lite) {
    const dye = world.mapId === 'propitaevo', wheat = world.mapId === 'talachevo';
    const t = now * .001;
    c.save();
    for (const y of [362, 618]) {
      if (y + 60 < top || y - 60 > bottom) continue;
      c.fillStyle = dye ? '#bd7dba' : wheat ? '#d59751' : '#f9ba72';
      c.fillRect(28, y - 3, 1504, 6);
      for (let x = 70; x < 1532; x += 74) {
        if (x + 45 < left || x - 45 > right) continue;
        if (dye) {
          const side = y === 362 ? -1 : 1;
          c.fillStyle = '#9b58df'; c.fillRect(x - 25, y - 3, 50, 6);
          for (let i = 0; i < 3; i++) {
            c.fillStyle = ['#44d0d5','#d987ff','#ffbf86'][i];
            c.fillRect(x + i * 18 - 24, y, 10, 27 * side);
            c.fillRect(x + i * 18 - 24, y+21*side, 16, 7 * side);
          }
        } else if (wheat) {
          c.strokeStyle = '#eba83f'; c.lineWidth = 3;
          for (let i = 0; i < (lite ? 3 : 6); i++) {
            const row = y === 362 ? y - 10 : y + 56;
            const x0 = x - 30 + 13*i, lean = 6 * Math.sin(t+x0);
            c.beginPath(); c.moveTo(x0,row); c.lineTo(x0+lean,row-38); c.stroke();
            oval(c,x0+lean,row-35,3.8,10,'#ffe792');
          }
        } else {
          c.fillStyle = '#432034'; c.fillRect(x-2, y, 4, 24);
          oval(c, x, y+28, 9, 12, '#fb6458');
          oval(c, x, y+28, 4, 9, '#ffeb93');
        }
      }
    }
    if (!dye && !wheat) {
      for (let x = 158; x < 1510; x += 315) {
        if (x+85 < left || x-85 > right) continue;
        c.globalAlpha = .44;
        oval(c,x,490,82,82,'#a8714a');
        oval(c,x,490,77,77,'#203d4f');
        card(c,x-11,490,-.31);
        card(c,x+11,490,.31);
        c.globalAlpha = 1;
      }
    }
    for (const w of world.walls) {
      if (w.kind && w.x+w.w+80 >= left && w.x-80 <= right && w.y+w.h >= top && w.y-142 <= bottom) prop(c,w,t);
    }
    if (world.boss && world.boss.volley) warning(c,world.boss);
    c.restore();
  }

  function drawCostume(c, hat, r, bob) {
    c.save();
    c.translate(0, bob);
    c.scale(r / 30, r / 30);
    c.fillStyle = '#261a2a';
    if (hat === 'brewer') {
      c.fillRect(-19, -36, 38, 21);
      c.fillRect(-27, -31, 54, 6);
      for (const s of [-1,1]) oval(c, 10*s, -21, 7, 5, '#67fdeb');
      oval(c, 29, 0, 12, 12, '#9c3cec');
      c.fillStyle = '#ecb5ff'; c.fillRect(26,-17,6,9);
    } else if (hat === 'miller') {
      oval(c, 0, -32, 29, 7, '#aa6929');
      poly(c,'#f8cb68',-23,-34,-10,-49,10,-49,23,-34);
      c.fillStyle = '#cf4d30'; c.fillRect(-18,-39,36,6);
      c.fillStyle = '#b87747'; c.fillRect(26,-27,6,52);
      c.fillStyle = '#f9e3be'; c.fillRect(27,-31,20,19);
    } else {
      c.fillRect(-18,-23,36,5);
      for (const s of [-1,1]) c.fillRect(10*s-7,-23,14,10);
      c.fillRect(-18,-34,36,6);
      card(c, 32, 2, .22);
    }
    c.restore();
  }
  return { maps, socks, isVillage, build, tick, draw, drawCostume, card };
})();
