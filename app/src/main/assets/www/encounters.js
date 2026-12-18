// The encounter camera and all motion are sampled at the current audio time.
// Keeping the drawings deterministic lets pause, resize and low frame rates share one timeline.
window.drawEncounter = (() => {
  const ink = '#16142c', cream = '#fff2d6', gold = '#ffcb52';
  const { sin, cos, PI } = Math;
  const cast = {
    nurik:      ['Нурик', '#20bcf2', '#1d539f', '#9bfcff'],
    tuz:        ['Шкаф Туза', '#9354e6', '#462278', '#ffd057'],
    dezhurny:   ['Общага  /  3 этаж', '#64925e', '#214442', '#f4cf77'],
    gulfara:    ['Школа', '#9f53cf', '#552471', '#ffc87b'],
    bathboss:   ['Банька', '#f07836', '#a53b23', '#ffe29c'],
    stairboss:  ['Лестница', '#647997', '#373650', '#fda859'],
    streetboss: ['Улица', '#0fb8a1', '#094c61', '#95ffc7'],
    hitboss:    ['Набережная', '#e93c60', '#842449', '#ffa478'],
    sabir:      ['Арена МК', '#ffb333', '#ce5828', '#ffdd71'],
    danil:      ['ЛАРП-арена', '#5474f6', '#2d399a', '#79f6fc'],
    tamasek:    ['Комната 320', '#a146dd', '#49257c', '#ec9eff'],
    murzik:     ['Комната 320', '#f87831', '#9b3227', '#ffbd50'],
    alsyn:      ['Комната 320', '#266796', '#112d54', '#40f7ff'],
    smith:      ['Шлифованный ад', '#53364b', '#271e33', '#ff933c'],
    seraph:     ['Носочный рай', '#fff4d8', '#788fd1', '#6eeaff'],
    brewer:     ['Пропитаево', '#a442ce', '#431a76', '#f897ff'],
    miller:     ['Талачево', '#e69735', '#773133', '#fff094']
  };
  const shapes = new Map();
  let c, t, id, speak, accent, detail, ready, charge, impact, burst;

  function ramp(a,b) { return Math.min(1, Math.max(0, (t-a)/(b-a))); }
  function ease(a,b) {
    const s = ramp(a,b);
    return s*s*(3-2*s);
  }
  function at(x,y,r=0,s=1) {
    c.save();
    c.translate(x,y);
    if (r) c.rotate(r);
    if (s !== 1) c.scale(s,s);
  }
  function path(d,fill,width=0,color=ink) {
    let p = shapes.get(d);
    if (!p) {
      p = new Path2D(d);
      shapes.set(d,p);
    }
    if (fill) { c.fillStyle=fill; c.fill(p); }
    if (width) { c.strokeStyle=color; c.lineWidth=width; c.stroke(p); }
  }
  function line(x,y,u,v,p,width) {
    c.beginPath(); c.moveTo(x,y); c.lineTo(u,v);
    c.lineWidth=width; c.strokeStyle=p; c.stroke();
  }
  function box(x,y,w,h,p) {
    c.fillStyle=p; c.fillRect(x,y,w,h);
  }
  function oval(x,y,rx,ry,p,width=0,color=ink) {
    c.beginPath(); c.ellipse(x,y,rx,ry,0,0,PI*2);
    if (p) { c.fillStyle=p; c.fill(); }
    if (width) { c.strokeStyle=color; c.lineWidth=width; c.stroke(); }
  }
  function text(str,x,y,size,color) {
    c.font='900 '+size+'px Arial, sans-serif';
    c.textAlign='center'; c.fillStyle=color; c.fillText(str,x,y);
  }
  function grad(y,b,a,z) {
    const g=c.createLinearGradient(0,y,0,b);
    g.addColorStop(0,a); g.addColorStop(1,z);
    return g;
  }
  function glow(x,y,r,p) {
    const g=c.createRadialGradient(x,y,0,x,y,r);
    g.addColorStop(0,p); g.addColorStop(1,p.slice(0,7)+'00');
    box(x-r,y-r,r*2,r*2,g);
  }
  function star(x,y,r,shade) {
    at(x,y,t*.32,r);
    path('M0-1Q.12-.12 .78 0Q.12 .12 0 1Q-.12 .12-.78 0Q-.12-.12 0-1',shade);
    c.restore();
  }

  // Backgrounds extend beyond both the wide and the close-up camera crops.
  function skyline(y,moon=1) {
    const mx=moon*172;
    glow(mx,y-210,126,'#ffc4985c');
    oval(mx,y-210,38,38,'#ffecbd');
    for(let i=0;i<30;i++) {
      const x=-849+i*58, h=54+(i*69)%124;
      box(x,y-h,59,h,i%2 ? '#373365' : '#262951');
      if(i%3===0) line(x+24,y-h-25,x+24,y-h,'#262951',4);
      for(let j=0;j<(detail?6:2);j++) {
        const col=j%3;
        box(x+9+col*15,y-h+11+Math.floor(j/3)*26,8,13,(i+j*2)%5<2?'#ffbf74':'#5f6197');
      }
    }
  }
  function floor(y,a,b) {
    box(-1800,y,3600,1500,grad(y,y+390,a,b));
    box(-1800,y,3600,4,'#0e122c88');
    for(let i=-9;i<=9;i++) line(i*85,y,i*380,950,'#140c2e55',3);
    for(let i=1;i<=6;i++) box(-1500,y+i*i*24,3000,3,'#140c2e55');
  }
  function door(x,y,n,base) {
    box(x-110,y-411,220,411,ink);
    box(x-100,y-401,200,401,grad(y-401,y,base,'#38213a'));
    box(x-88,y-386,176,348,'#22102a6b');
    box(x-83,y-381,166,338,'#ffffff0d');
    box(x-49,y-337,98,51,ink);
    box(x-46,y-334,92,45,gold);
    text(n,x,y-299,34,'#5b2a34');
    oval(x+69,y-153,11,11,gold,3);
    box(x-100,y-7,200,6,'#ffd989');
  }
  function wardrobe() {
    box(-1800,-1250,3600,1280,grad(-520,0,'#1c1732','#81465b'));
    for(let i=-9;i<=9;i++) box(90*i,-600,6,690,'#170c203f');
    floor(30,'#ae6055','#2a1c38');
    at(117,0);
    box(-158,-371,316,441,ink);
    box(-150,-363,300,423,grad(-320,70,'#462249','#f08d39'));
    for(const x of [-55,55]) {
      box(x-4,-365,8,420,'#33133864');
      for(let i=0;i<3;i++) {
        box(x-83,-240+i*110,166,10,'#7c3d3b');
        at(x-4,-291+i*110,-.18,.55);
        sock(i===0 ? gold : i===1 ? '#62f6dc' : '#ed6095');
        c.restore();
      }
    }
    glow(0,-115,290,'#ffd55672');
    const opened=ease(.03,.81);
    for(const dir of [-1,1]) {
      at(147*dir,-359); c.scale(-dir,1);
      const width=146-223*opened;
      c.beginPath(); c.moveTo(0,0); c.lineTo(width,-39*opened); c.lineTo(width,420+28*opened); c.lineTo(0,420); c.closePath();
      c.fillStyle='#9c4a34'; c.strokeStyle=ink; c.lineWidth=6; c.fill(); c.stroke();
      box(8*Math.sign(width),12,width*.8,397,'#613040');
      line(.17*width,30,.17*width,378,'#d47d47',4);
      oval(width*.79,225,10,10,gold,3);
      c.restore();
    }
    box(-174,-389,348,30,ink);
    box(-166,-384,332,12,'#dc8448');
    c.restore();
  }
  function classroom() {
    box(-1600,-1200,3200,1300,grad(-340,85,'#ae7369','#ffe49a'));
    box(-1600,-310,3200,330,'#5a877d');
    box(-326,-362,652,316,ink);
    box(-317,-353,634,297,'#915147');
    box(-301,-339,602,268,'#235256');
    box(-75,-71,130,6,'#ffdb85');
    at(-126,-190,-.085);
    path('M-110 44L-33-90L37 44Z M-33-90V44M-41 44V35H-33',null,4,'#cfedce');
    text('a² + b² = c²',-20,91,27,'#c8dcca');
    c.restore();
    text('5 + 2 = ?',126,-234,39,'#d7f0dc');
    line(32,-215,207,-219,'#d7f0dc',3);
    for(let i=0;i<6;i++) {
      box(375+i*18,-348,11,280,'#825336');
      box(-475+i*18,-348,11,280,'#825336');
    }
    floor(29,'#bf865f','#543b4a');
    oval(-7,-411,43,43,cream,6);
    line(-7,-411,-7,-442,ink,5);
    line(-7,-411,12,-402,ink,5);
  }
  function sauna() {
    box(-1600,-1400,3200,1600,grad(-445,60,'#462638','#f8994d'));
    for(let i=0;i<=14;i++){
      const y=45-i*48;
      box(-1500,y,3000,4,'#471e2b87');
      box(-1500,y+4,3000,2,'#ffdd9b44');
      for(let k=-2;k<=2;k++) oval(334*k+99*sin(i*7),y+18,21,5,'#471e2b44');
    }
    for(const x of [-345,295]) box(x,-710,45,816,'#422338');
    floor(14,'#dc8554','#48202f');
    for(const y of [-96,-24]) {
      box(-700,y,1400,64,'#80402e');
      box(-700,y,1400,23,'#d77b42');
      box(-700,y,1400,5,'#febb6d');
    }
    box(-102,-68,165,161,'#32273b');
    box(-89,-18,139,92,ink);
    box(-81,-9,123,74,'#c72f23');
    for(let i=0;i<9;i++) oval(-72+13*i,50,12,16+18*(1+sin(t*12+i)),i%2?gold:'#fe6f21');
    for(let i=0;i<10;i++) oval(-85+i*14,-72-i%3*11,27,17,i%3?'#675068':'#a16d67',3);
    glow(-29,21,200,'#ffac447c');
    for(let i=0;i<(detail?12:5);i++){
      const q=(t*.23+i*.153)%1;
      oval(-20+56*sin(t+i),-80-306*q,25+61*q,35+23*q,'#fff9ec1c');
    }
  }
  function stairwell() {
    box(-1600,-1400,3200,1600,grad(-432,48,'#292744','#6395a3'));
    box(-292,-443,352,418,ink);
    box(-283,-434,334,400,grad(-440,-40,'#464287','#ffac75'));
    oval(-188,-303,46,46,'#ffecb3');
    for(let i=1;i<=3;i++) box(-294+i*88,-437,7,400,'#353051');
    box(-288,-265,345,8,ink);
    text('3',208,-196,152,'#ffe9b970');
    for(let i=0;i<17;i++) {
      const x=i*51-369, y=i*34-424;
      box(x,y,53,602,'#313b60');
      box(x-6,y,60,8,'#f8bc6b');
      line(x+20,y,x+20,y-114,ink,5);
    }
    line(-430,-594,486,15,ink,14);
    line(-430,-599,486,10,'#cd6742',6);
    floor(75,'#8797ad','#313557');
  }
  function dormRoom() {
    const duty=id==='dezhurny';
    box(-1600,-1400,3200,1600,grad(-450,60,duty?'#101b38':'#150a27',duty?'#428284':'#5b2868'));
    for(let i=-3;i<=3;i++) {
      const n=(duty?316:320)+i;
      door(125+i*393,57,String(n),duty?'#5c526c':'#712861');
    }
    box(-1300,-400,2600,21,ink);
    floor(58,duty?'#527379':'#473067','#19162f');
    if (!duty) {
      for(let i=-3;i<=3;i++) {
        const x=126+i*216;
        line(x,-476,x+72,-424+15*(i%2),accent+'77',5);
        box(x-38,-429,74,8,accent);
        glow(x,-425,125,accent+'99');
      }
      glow(135,-150,297,accent+'72');
      for(let i=0;i<(detail?28:10);i++){
        const s=(t*.23+i*.271)%1;
        const x=113+sin(i*14)*222;
        line(x,116-s*530,x+4,105-s*530,accent+'a0',2+i%4);
      }
    }
  }

  function outdoors() {
    const river=id==='hitboss';
    box(-1800,-1400,3600,1640,grad(-480,60,river?'#643470':'#141a4f',river?'#ff8b67':'#e05892'));
    skyline(river?-135:-8,-1);
    if(river) {
      box(-1500,-137,3000,245,grad(-137,80,'#8e487b','#392452'));
      for(let i=0;i<38;i++) {
        const x=sin(i*3.2)*400+cos(i+t)*10;
        box(x,-132+i*6,42+sin(t+i)*20,3,'#fecb8788');
      }
      at(325-44*t,-98+sin(t*3)*4);
      path('M-80 0H82L57 21H-58Z',ink);
      path('M-60-6L-7-105V-6Z M0-72L54-6H0Z',cream,3);
      c.restore();
      for(let x=-680;x<730;x+=90) box(x,-80,10,160,ink);
      box(-1200,-88,2400,12,ink);
    } else {
      for(let i=-16;i<=16;i++) {
        line(i*48,-204,i*48+200,10,'#19183688',2);
        line(i*48,-204,i*48-200,10,'#19183688',2);
      }
      box(-1500,-209,3000,10,ink);
      for(const x of [-266,279]) {
        box(x,-351,10,400,ink);
        box(x-41,-351,90,25,ink);
        box(x-35,-346,78,15,cream);
        glow(x,-337,157,'#ffb96a7a');
      }
    }
    floor(river?51:20,river?'#c16969':'#4c4882','#171831');
    if(!river) oval(5,183,247,90,null,6,'#cfbcee77');
  }
  function arena() {
    const quiz=id==='danil';
    box(-1800,-1400,3600,1540,grad(-400,58,quiz?'#171744':'#38102e',quiz?'#325cb8':'#dd4852'));
    for(let i=-3;i<=3;i++) {
      at(219*i,-382,.44*sin(i+t));
      path('M-27 0L-147 478H147L27 0Z',grad(0,480,accent+'6b',accent+'05'));
      box(-38,-13,76,23,ink);
      box(-33,-9,66,14,cream);
      glow(0,0,85,accent+'77');
      c.restore();
    }
    if(quiz) {
      for(let i=-2;i<=2;i++) {
        const x=i*235;
        box(x-95,-293,190,154,ink);
        box(x-89,-287,178,142,'#2e2f73');
        text(i===0?'?':String(10+Math.floor(10.4-t)).padStart(2,'0'),x,-179,96,accent);
      }
    } else {
      for(let i=-12;i<=12;i++) {
        at(i*56,-227+24*sin(i+t),.25*sin(i+t),.8);
        card();
        c.restore();
      }
    }
    for(let i=0;i<(detail?52:24);i++) {
      const x=(i%26)*39-490, y=-52+43*Math.floor(i/26)+sin(t*5+i)*6;
      oval(x,y+17,21,34,ink);
      line(x+8,y+7,x+28,y-27,ink,8);
      line(x+28,y-27,x+32,y-49,i%4?accent:'#fc6090',4);
    }
    floor(52,quiz?'#536fc3':'#97446d','#181329');
    oval(0,143,289,82,null,5,accent);
  }
  function forge() {
    box(-1800,-1400,3600,1640,grad(-413,96,'#23112d','#ff4c11'));
    for(let i=-6;i<=6;i++){
      const x=146*i;
      at(x,-30);
      path('M-88 74L-75-168L-34-237L-15-455L35-275L52-204L80-157L100 82Z','#36162e');
      path('M-34-237L-25-128L-4-95L-13-45L5 0L-10-47L1-98L-19-138Z','#ff7731');
      c.restore();
      oval(x,38,77,52+28*sin(i+t*4),'#ff7014');
      oval(x,45,46,33+12*sin(i+t*7),gold);
    }
    floor(41,'#572639','#180f2b');
    for(let i=-3;i<=3;i++) {
      at(i*190,42, .24*i);
      path('M0 0L-23 45L0 76L-24 144L25 212L-42 370',null,7+impact*10,'#ee4015');
      path('M0 0L-23 45L0 76L-24 144L25 212L-42 370',null,2+impact*4,gold);
      c.restore();
    }
    for(let i=0;i<(detail?40:18);i++){
      const x=sin(i*12)*321+sin(t*3+i)*20, y=71-(i*149+t*(69+i*4))%575;
      line(x,y,x+2,y-5,accent,2+i%4);
    }
  }
  function heavens() {
    box(-1800,-1400,3600,2700,grad(-470,360,'#396bdd','#bdeff7'));
    glow(127,-190,370,'#fff6cabf');
    for(let i=-3;i<=3;i++) {
      const x=297*i-18;
      box(x-23,-287,46,420,'#a5caf9');
      box(x-14,-287,28,420,'#faf9f0');
      box(x-38,-310,76,29,cream);
      box(x-30,-281,60,9,gold);
    }
    for(let i=0;i<(detail?24:12);i++) {
      const x=((i*385+t*20)%1650)-825, y=-88+sin(i*1.6)*103;
      oval(x,y+24,184,77,'#bfdafa');
      oval(x,y,133,61,'#fdf6e9');
    }
    glow(36,20,293,'#fef4bdab');
    oval(0,223,670,186,grad(48,296,'#fffae8','#93c1ff'),12,gold);
    oval(0,174,257,64,null,4,'#568ee7');
    oval(0,174,281,73,null,3,'#568ee7');
  }

  function sock(color) {
    path('M-18-43H18V3L43 13C64 26 52 51 30 45L-4 34Q-18 29-18 13Z',cream,4);
    path('M-18-41H18V-22H-18Z M-18-16H18V-10H-18Z M-18 4Q4 6-4 32Q-18 29-18 4Z M42 14Q23 19 30 44C52 51 64 26 42 14',color,2);
  }
  function card() {
    path('M-28-38H28V38H-28Z',cream,4);
    box(-23,-33,46,66,'#da3148');
    at(0,0,.42); oval(0,0,17,29,cream); c.restore();
    text('7',0,11,32,'#d12541');
  }
  function ball(x,y) {
    at(x,y,-t*3);
    oval(0,0,31,31,cream,4);
    for(let i=0;i<5;i++){
      path('M0-29L9-21L-9-21Z M-8-9H8L0-2Z',ink);
      line(0,-8,0,-22,ink,2);
      c.rotate(PI*.4);
    }
    oval(0,0,11,11,ink);
    c.restore();
  }

  function face(who,talking,skin) {
    const sabir=who==='sabir', tuz=who==='tuz', smith=who==='smith', angel=who==='seraph';
    const hair=angel?'#fff7cd':who==='gulfara'?'#643551':who==='alsyn'?'#1e99bc':sabir?'#251d34':'#262843';
    if(who==='gulfara') {
      oval(-47,-61,34,34,hair,4);
      oval(-45,-8,32,63,hair,4);
    }
    oval(-3,-25,67,61,hair,5);
    path('M-51-35Q-8-66 44-50Q59-40 59 4Q75 16 59 19Q54 61 11 60Q-28 60-47 25Q-69 27-72 3Q-71-14-50-8Z',skin,5);
    path('M-46-27Q-30 47 28 55Q-11 71-46 21Q-68 24-68 0Q-63-7-53 2L-46 3Z','#90354055');
    path('M-61 5Q-54 1-52 11M32-3L38 8L33 10',null,3,'#74333b');
    if(who==='gulfara') {
      path('M-54-4Q-78-63-19-82Q50-95 61-28Q25-27 13-57Q8-34-32-26L-47-1Z',hair,4);
      oval(-49,23,6,9,gold,2);
    } else {
      path('M-56-15Q-75-48-43-67L-23-86L-25-71Q4-98 27-77L57-89L50-72L73-75Q71-43 50-37L21-40L31-30Q-3-31-16-45L-36-25L-41-3H-48Z',hair,5);
      path('M-55-41Q-43-61-26-58L-12-71L-14-59Q21-82 41-65Q18-66 4-55L-23-51Z','#ffffff33');
    }
    if(sabir) {
      box(-43,-26,109,8,ink);
      path('M-27-25L21-23L15 5Q-9 12-23 1Z M31-23L65-25L61 1Q49 12 36 4Z','#0e1020',4);
      path('M-23-21H5L-17-2Z M37-19L58-21L41 0Z',charge>.3?gold:'#52608a');
      line(-14,-16,-4,-16,cream,3); line(42,-16,52,-16,cream,3);
    } else if (who==='alsyn') {
      path('M-46-24L62-27L65 3L45 13L23 4L-3 15L-41 4Z','#11648c',5);
      line(-34,-8,56,-10,'#83fbff',6);
      glow(22,-6,57,'#49efffb0');
    } else {
      const blink=sin(t*2.7+(who==='nurik'?2:0))>.988;
      for(const x of [-7,41]) {
        const angry=smith||who==='tamasek';
        oval(x,-7,12,blink?1:13,angry?'#fff2a1':cream,3);
        if(!blink) {
          oval(x+4,-5,6,9,angry?'#da2533':ink);
          oval(x+6,-9,2,2,'#fff');
        }
        if(who==='gulfara'||who==='danil') oval(x,-7,19,17,'#5799ff38',4,who==='gulfara'?gold:ink);
      }
      if(who==='danil'||who==='gulfara') line(12,-10,22,-10,ink,4);
      const stern=tuz||angel?-2:3+charge*3;
      line(-22,-29-stern,7,-29+stern,ink,5);
      line(29,-29+stern,54,-29-stern,ink,5);
    }
    const mouth=talking?5+3*sin(t*24)+2*sin(t*14):0;
    at(20,29,.03);
    c.scale(1,.43+mouth*.125);
    path('M-18-7Q-2-2 17-8Q8 16-9 9Z','#7e2441',3);
    path('M-14-4Q-2 0 12-5Q3 4-12 1Z',cream);
    if(tuz) box(-1,-3,6,5,gold);
    c.restore();
    if(smith || who==='bathboss' || who==='dezhurny' || who==='miller') {
      path('M-45 16Q-15 29 1 43L30 44L51 25Q40 70 11 74L12 87L-18 64Q-44 53-45 16',hair,4);
      path('M-12 20Q2 6 16 15Q29 5 45 21Q28 24 16 19Q4 26-12 20Z',hair,2);
    }
    if(tuz) {
      path('M-59-52L-65-111L44-115L46-56Z','#312940',5);
      path('M-59-71L46-75V-55L-59-51Z','#8043b9',3);
      path('M-87-47Q-9-67 84-54L66-40Q-11-46-71-32Z','#252137',5);
      path('M-7-101C-9-94-30-89-20-79Q-15-75-10-82L-14-73H1L-4-82Q6-75 9-81C13-88-6-94-7-101Z',gold);
    } else if(who==='bathboss') {
      path('M-66-36Q-74-97-15-100Q48-101 70-41Q-4-52-66-36Z',cream,5);
      oval(-12,-107,10,11,null,5,cream);
      line(2,-95,17,-53,'#bf965f',3);
    } else if(who==='dezhurny'||who==='streetboss') {
      const street=who==='streetboss';
      path('M-63-38Q-76-88-14-93Q48-96 56-46Z',cast[who][1],5);
      path(street?'M-52-45L-96-31Q-96-16-50-24Z':'M-31-43Q22-53 81-43Q87-28-10-32Z',ink,4);
      star(16,-65,15,gold);
    } else if(who==='murzik'||smith) {
      for (const dir of [-1,1]) {
        at(40*dir,-62); c.scale(dir,1);
        if(smith) path('M-21-5Q13-13 25-48Q43-8 9 23Z',gold,5);
        else path('M-28-3L14-42L22 19Z','#ff9338',5);
        c.restore();
      }
      if(!smith) path('M-51 26L-22 16M-48 38L-20 27M52 22L74 28M51 31L69 40',null,3,gold);
    } else if(who==='hitboss'||who==='tamasek'||who==='stairboss') {
      path('M-60-52L61-60L61-43L-60-34Z',who==='stairboss'?gold:'#f74159',4);
      if(who!=='stairboss') path('M-59-47L-97-63L-69-44L-104-30L-58-34Z','#ea2647',3);
    } else if(who==='brewer') {
      path('M-65-43Q-78-113-7-114Q68-112 65-48Z','#f4e3fa',5);
      path('M-65-59Q21-83 65-59V-42Q0-60-65-38Z',accent,4);
      for (const x of [-10,40]) {
        oval(x,-56,19,21,'#534572',5);
        oval(x,-56,14,16,'#55e9ea',2);
        line(x-7,-50,x+4,-64,cream,3);
      }
    } else if(who==='miller') {
      path('M-63-51L-48-97Q-26-114 37-104L61-51Z','#ffc850',5);
      box(-55,-71,112,16,'#a43830');
      oval(5,-52,97,11,'#ffd978',5);
      line(-26,-55,-46,-100,'#b78129',3);
    } else if(angel) {
      const y=-111+5*sin(t*3);
      glow(0,y,76,'#ffc759b0'); oval(0,y,63,12,null,9,gold);
      oval(0,y-1,63,12,null,3,cream);
    }
  }

  function farmland() {
    const dye=id==='brewer';
    box(-1800,-1400,3600,1640,grad(-480,30,dye?'#230d51':'#428cca',dye?'#d85eaa':'#ffe6af'));
    const sun=dye?'#efccff':'#fffad4';
    glow(169,-282,198,sun+'7f');
    oval(169,-282,54,54,sun);
    for(let i=0;i<8;i++) {
      const x=-715+i*207;
      oval(x,8,212,90+53*sin(13*i),dye?'#592263':'#88a253');
      at(x,-90+56*sin(i));
      box(-55,-35,110,147,dye?'#3c194d':'#ba6550');
      path('M-66-34L0-85L66-34Z',dye?'#24173e':'#933335',3);
      box(-23,-19,44,28,gold);
      box(-2,-24,5,39,ink);
      c.restore();
    }
    floor(12,dye?'#8f5aa9':'#f3be67',dye?'#301341':'#835039');
    if(dye) {
      for(let i=-1;i<2;i++) {
        const x=i*319;
        at(x,14+i*i*39);
        path('M-112-120L-84 18Q0 68 84 18L112-120Z','#603448',7);
        for(let j=-2;j<3;j++) line(j*40,-111,j*34,26-4*j*j,ink,3);
        path('M-104-78Q0-38 104-78L102-60Q0-17-102-60Z','#9583a5',4);
        oval(0,-120,116,35,'#c389cf',6);
        oval(0,-117,104,27,'#c837ee',4);
        glow(0,-130,139,'#ed4aff83');
        for(let j=0;j<(detail?13:5);j++) {
          const s=(t*.33+j*.23)%1;
          oval(86*cos(j*20+s),-124-210*s,13-10*s,15-11*s,'#ed8aff99',2,'#ffb9ff');
        }
        c.restore();
      }
    } else {
      at(-49,-221);
      path('M-70 227L-43-36L0-90L43-36L70 227Z','#fff2c4',5);
      path('M-60-29L0-101L60-29Z','#b84544',4);
      box(-14,62,28,39,ink);
      c.rotate(t*.62+charge*.8);
      for(let i=0;i<4;i++) {
        path('M-8-30V-188H29V-57Z','#d58d44',5);
        for(let j=0;j<5;j++) box(1,-178+j*22,23,14,'#ffe9ba');
        line(-6,0,-6,-189,ink,8);
        c.rotate(PI/2);
      }
      oval(0,0,20,20,'#a34136',4);
      c.restore();
      for(let i=-27;i<=27;i++) {
        at(i*24,75,sin(i+t*2)*.12,.8+sin(i*41)*.37);
        line(0,0,0,-93,'#b3671a',4);
        path('M0-82Q-22-87-15-103Q-5-101 0-88Q2-105 15-111Q20-95 0-82M0-96Q-10-113 0-128Q9-115 0-96','#ffe792',2,'#b67522');
        c.restore();
      }
    }
  }

  function drawBackground() {
    switch(id) {
      case 'tuz': return wardrobe();
      case 'gulfara': return classroom();
      case 'bathboss': return sauna();
      case 'stairboss': return stairwell();
      case 'streetboss': case 'hitboss': return outdoors();
      case 'sabir': case 'danil': return arena();
      case 'smith': return forge();
      case 'seraph': return heavens();
      case 'brewer': case 'miller': return farmland();
      default: return dormRoom();
    }
  }

  // Arms and legs follow two connected segments. Hands carry their props up to release.
  function limb(x,y,jx,jy,ex,ey,width,main,shade) {
    c.beginPath(); c.moveTo(x,y); c.lineTo(jx,jy); c.lineTo(ex,ey);
    c.strokeStyle=ink; c.lineWidth=width+8; c.stroke();
    c.strokeStyle=shade; c.lineWidth=width; c.stroke();
    c.strokeStyle=main; c.lineWidth=width*.65; c.stroke();
  }
  function shoe(x,y,angle,shirt) {
    at(x,y,angle);
    path('M-20 1V-17H14L23-8Q49-7 45 12H-17Z',shirt,5);
    path('M-18 4H46V14H-19Z',cream,3);
    line(11,-8,17,-12,cream,3);
    c.restore();
  }
  function glove(skin) {
    oval(0,0,20,18,skin,4);
    path('M-12-7Q-4-22 8-11L7-6Q-3-7-6-2',skin,3);
  }
  function heldObject(who,x,y) {
    at(x,y,.10*sin(t*4));
    if(who==='nurik') {
      at(6,23,-.33-charge*.86,.86); sock('#20bfff'); c.restore();
    } else if (who==='tuz') {
      if(t<8.45) {
        glow(0,-39,83,'#ffdc5985');
        at(10,-46,-.24,1.1); sock(gold); c.restore();
      }
    } else if (who==='dezhurny') {
      c.rotate(-.16+.38*sin(t*2.7)+charge*.35);
      path('M-32-12H22L45-25H58V24H45L22 11H-32Z','#264960',4);
      box(49,-22,9,44,gold);
      path('M58-21L665-168V168L58 21Z','#ffeb9158');
      glow(64,0,91,'#ffef9fdc');
    } else if (who==='bathboss') {
      c.rotate(.54-.88*charge+1.26*impact);
      line(0,22,0,-81,'#75361e',14);
      for(let j=-2;j<=2;j++) {
        at(0,-29,j*.24);
        path('M0 0Q-7-28-14-35C-38-85-7-104 0-112Q39-80 17-44Z',j%2?'#46844c':'#84bd44',3);
        line(0,0,0,-91,'#375f36',3);
        c.restore();
      }
      line(14,-31,-14,-31,'#fee8af',6);
    } else if (who==='stairboss') {
      oval(0,7,28,29,null,17);
      oval(0,7,28,29,null,9,'#667698');
      oval(0,53,44,42,'#263458',5);
      oval(0,53,31,31,'#52668c',3);
      c.scale(-1,1);
      text('32',0,62,28,cream);
    } else if (who==='smith') {
      c.rotate(.44-.37*charge+1.45*impact);
      line(0,28,0,-102,ink,21);
      line(0,28,0,-102,'#b95d34',12);
      path('M-67-146H60L70-130V-80L53-70H-65Z','#443349',7);
      box(-53,-144,14,72,'#f86a2f');box(44,-144,13,72,'#f86a2f');
      path('M-5-141L17-112L-12-81L-23-111Z',gold,4);
      glow(0,-102,91,'#ff8b414a');
    } else if (who==='danil') {
      c.rotate(-.22);
      path('M-34-82H25L37-69V7H-34Z','#4fa9fb',5);
      box(-22,-72,47,63,'#3a3f86');
      c.scale(-1,1);
      text('?',2,-24,50,gold);
      line(-26,-6,32,-6,cream,3);
    } else if (who==='murzik') {
      for(let j=-1;j<2;j++) {
        at(10,j*9,j*.21);
        path('M0-7Q42-13 59 20Q25 2 0 7Z',cream,3);
        c.restore();
      }
    } else if(who==='brewer'){
      c.rotate(-.15+1.54*impact);
      path('M-12-65H12V-28L42 15Q53 36 29 36H-29Q-53 36-42 15L-12-28Z','#9ae3ff',5);
      path('M-31 6Q-12-12 30 4L40 19Q46 30 26 30H-28Q-43 30-38 18Z','#ba12f1');
      box(-17,-66,34,10,cream);
      oval(-13,15,7,5,'#ff8ffa');
    }
    c.restore();
  }

  // Paper and cards stay front-facing so the markings read correctly on the right.
  function paper() {
    if(id==='gulfara'){
      box(-37,-46,74,92,ink); box(-34,-43,68,86,cream);
      for(let i=0;i<5;i++) box(-28,3+i*8,54,1.5,'#83aacb');
      text('5+',5,-7,34,'#eb3853');
      oval(4,-17,25,20,null,2,'#eb3853');
    } else card();
  }
  function actor(who) {
    const hero=who==='nurik', talking=who===speak;
    const [,shirt,shade,trim]=cast[who];
    const skin=who==='smith'?'#d7764d':who==='seraph'?'#ffe5bc':'#ffbd83';
    const winged=who==='seraph', kick=who==='streetboss', cat=who==='murzik';
    const heavy=who==='tamasek'||who==='smith'||who==='stairboss';
    const strike=hero?0:impact, effort=hero?0:charge;
    const bob=sin(t*3+(hero?1:0))*3;
    const shock=hero?(ease(8.38,8.65)-ease(9.23,9.95)):0;
    const leap=cat?sin(PI*ramp(7.82,8.94))*98:0;
    const drift=winged?34+sin(t*3)*12:0;
    const x=hero?-141-shock*25:141+110*(1-ready)+effort*15-strike*(cat?105:26);
    const duck=heavy?strike*40:effort*11;
    const y=duck-leap-drift-7*shock;
    const scale=hero ? .91 : heavy ? 1.06 : 1;
    const feet=146/scale;
    oval(x,158,98,19,winged?'#7777ba55':'#180e356a');
    at(x,0,0,scale);
    if (!hero) c.scale(-1,1);
    if (winged){
      at(0,y,-.09*sin(t*4));
      for(const wing of [-1,1]){
        c.save(); c.scale(wing,1);
        for(let i=0;i<5;i++){
          at(28,-16,.18*i+.1*sin(t*3)-.19*charge,1-i*.11);
          path('M-16 0Q82-34 124-127Q189-28 33 12Z',cream,4,'#5988c6');
          c.restore();
        }
        c.restore();
      }
      c.restore();
    }
    const stepBack=shock*12;
    const inAir=leap+drift+stepBack;
    const leftFoot=-56-stepBack;
    limb(-23,52+y,-50-duck*.36,91+y*.6,leftFoot,feet-inAir,30,'#444871','#222343');
    shoe(leftFoot,feet-inAir,leap*.004,winged?gold:shade);
    const rightX=44+strike*(kick?81:5)-effort*(kick?45:0);
    const rightY=feet-inAir-strike*(kick?145:0);
    limb(21,52+y,49+strike*(kick?37:0)+duck*.2,91+y*.7-(kick?strike*77:0),rightX,rightY,30,'#484c7a','#222343');
    shoe(rightX,rightY,-.82*strike*(kick?1:0),winged?gold:shirt);
    at(0,y,.07+.22*strike-.16*effort-.24*shock);
    // Back sleeve and knuckles.
    const bx=73+12*sin(t*2), by=38+4*bob-shock*88-strike*28;
    limb(29,-10,64,16,bx,by,26,shirt,shade);
    at(bx,by,0,.8); glove(skin); c.restore();
    // Two-tone hoodie and emblem.
    path('M-49 61Q-61 7-44-19Q-67-36-44-50L39-48Q68-33 42-16Q63 10 54 62Z',shade,6);
    path('M-30 52Q-33-2-29-26L26-32Q51-14 48 53Z',shirt,3);
    path('M-40-28L9 4L43-31Z',shade,4);
    path('M-5 3L-9 33M21 0L27 25',null,4,cream);
    if(heavy || who==='alsyn') {
      path('M-40-21L-9 1L11-9L28 1L47-20L49 32L9 48L-38 34Z',shade,4);
      path('M10 0L34 16L10 37L-14 16Z',trim,2);
      path('M12 1L-2 17L10 19L6 36L24 15L13 14Z',ink);
    } else if (who==='tuz'||who==='brewer'||who==='miller') {
      path('M-23-18L-12 7H23L33-19H41L37 4L44 62H-31L-24 0L-32-15Z',shade,3);
      path('M-17 19H30L26 44H-13Z',shirt,3);
      star(5,30,11,trim);
    } else if(who==='dezhurny'){
      path('M-8 9L10 4L28 9L24 28L10 36L-4 28Z',gold,3);
    }
    at(5+3*sin(t*2)-shock*9,-96+bob-(talking?3*sin(13*t):0),-.06+.14*effort+.05*sin(3*t));
    face(who,talking,skin);
    if(shock>.4) path('M-42-10Q-64 23-45 21Q-31 19-42-10Z','#66ffff',2);
    c.restore();

    const gesture=hero?ease(3.69,4.52)-ease(5.78,6.45):ease(.71,1.58)-ease(2.94,3.55);
    let hx=54+gesture*32+strike*38+6*sin(3*t);
    let hy=20+bob*2-gesture*39-27*effort-24*strike;
    if(heavy) {
      hx=68+effort*13+strike*19;
      hy=15-109*effort+40*strike+bob;
    }
    if(who==='hitboss') {hx+=strike*11;hy+=51*effort-strike*74;}
    if(who==='tuz') hy-=strike*36;
    if(hero){hx+=shock*30;hy-=shock*45;}
    const elbowX=-39+Math.max(0,hx-40)*.74;
    const elbowY=50+Math.min(0,hy)*.6;
    limb(-38,-5,elbowX,elbowY,hx-10,hy+3,33,shirt,shade);
    at(hx,hy,.14-strike*.25,1+(heavy ? .22 : 0)+strike*(who==='hitboss' ? .65 : .12));
    if((who==='sabir'||who==='gulfara'||who==='miller') && t<8.45){
      at(13,-32,-.25);
      c.scale(-1,1); paper();
      c.restore();
    }
    heldObject(who,0,0);
    glove(who==='hitboss'?'#ff3e42':skin);
    c.restore();
    c.restore();
    c.restore();

    if (kick && t<8.45) {
      ball(34+13*effort-43*impact,123-105*impact);
    }
  }

  function debris(x,y){
    for(let i=0;i<(detail?36:14);i++){
      const a=i*2.4, speed=160+i%9*27;
      const dx=x+cos(a)*speed*burst, dy=y-(118+speed*.5)*burst+352*burst*burst;
      at(dx,dy,burst*(4+i%7),.6+sin(i)*.27);
      path('M-14-6L-1-18L19 0L5 12Z',i%2?accent:'#502844',3);
      c.restore();
    }
  }
  function flourish() {
    // At the impact beat each challenger releases a different prop or attack.
    const flight = ease(8.45,9.37);
    if(t<8.45) return;
    c.save();
    c.globalAlpha=1-ease(9.37,10.05);
    if(id==='tuz'||id==='gulfara'||id==='sabir'||id==='streetboss') {
      const sockShow=id==='tuz', kick=id==='streetboss';
      const x=(kick?-3:22)-flight*(sockShow?23:98);
      const y=(kick?18:-33)-sin(PI*flight)*111+flight*(sockShow?12:79);
      glow(x,y,153+flight*118,accent+'ad');
      for(let j=0;j<12;j++){
        const a=PI*j/6+t*2;
        star(x+cos(a)*(42+flight*175),y+sin(a)*(42+flight*175),4+flight*10,cream);
      }
      at(x,y,(kick?5:sockShow?-.68:.32)*flight,1+flight*(sockShow?1.6:2.86));
      if(kick) ball(0,0);
      else if(sockShow) sock(gold);
      else paper();
      c.restore();
    } else if(id==='tamasek'||id==='stairboss'||id==='smith') {
      at(26,136);
      for(let i=0;i<7;i++){
        c.rotate(PI*2/7);
        c.save();
        c.scale(.2+burst*1.65,.3+burst);
        path('M0 0L65-22L100 13L171 4L245 37',null,10,ink);
        path('M0 0L65-22L100 13L171 4L245 37',null,4,accent);
        c.restore();
      }
      c.restore();
      debris(26,126);
      oval(26,139,554*burst,194*burst,null,14*(1-burst)+.1,cream);
    } else if(id==='murzik') {
      for(let j=0;j<3;j++){
        at(j*63-47,5,.1*j,ramp(8.43+j*.046,8.68+j*.046)*1.3);
        path('M127-225Q33-133-145 152L1-16Z',accent,4);
        path('M127-225L-19-40L-145 152Z',cream);
        c.restore();
      }
    } else if(id==='alsyn'||id==='seraph'){
      const angel=id==='seraph';
      for(let i=0;i<4;i++){
        const p=ramp(8.45+i*.14,9.53+i*.14);
        if(!p) continue;
        const shade=angel?'#0c79f9':'#4cc7ff';
        const x=angel?0:59, y=angel?154:-24;
        const rx=24+p*338, ry=rx*(angel ? .26 : 1);
        oval(x,y,rx,ry,shade+'18',13,shade);
        oval(x,y,rx,ry,null,4,cream);
      }
    } else if(id==='danil') {
      for(let i=0;i<9;i++){
        const a=PI*2*i/9;
        at(10+cos(a)*burst*248,4+sin(a)*burst*212,sin(a)*.5,.45+flight*.9);
        oval(0,0,31,32,accent,5); text('?',0,17,50,ink);
        c.restore();
      }
    } else if(id==='dezhurny') {
      glow(140-flight*307,-76+flight*91,204,'#fffbc8cd');
    } else {
      const steam=id==='bathboss', wheat=id==='miller', dye=id==='brewer';
      for(let i=0;i<(detail?39:19);i++) {
        const a=2.4*i;
        const x=20+cos(a)*burst*266-146*burst, y=66-(271+176*sin(a))*burst+(dye?-104:264)*burst*burst;
        at(x,y,a+t,1+burst*.8);
        if(wheat) path('M0 10Q-16 0 0-19Q16 0 0 10','#ffdf77',2,'#9b4800');
        else if(steam) oval(0,0,26+burst*41,23+burst*42,'#fff0d343');
        else if(dye) {
          const r=11+i%6*3;
          oval(0,0,r,r,'#c434f485',2,'#ffd7fd');
          oval(-r/3,-r/3,r/5,r/3,cream);
        }
        else {
          oval(0,0,7+i%5,15+i%3,'#45c5fb',2,cream);
          oval(3,-4,2,4,cream);
        }
        c.restore();
      }
      if(wheat) {
        const x=20-249*burst, y=-29-128*sin(PI*burst)-70*burst;
        glow(x,y,126,'#ffec8097');
        at(x,y,-7*flight,1+2.32*sin(PI*burst));
        card();
        c.restore();
      }
    }
    c.restore();
  }

  return function drawEncounter(ctx,w,h,sceneId,time,duration,speaker,quality) {
    c=ctx; t=time; id=sceneId; speak=speaker; detail=quality>.7;
    const [title,,,tint]=cast[id];
    accent=tint;
    ready=ease(0,.69);
    charge=ease(7.05,8.05)-ease(8.07,8.45);
    impact=ease(8.09,8.45)-ease(8.79,9.57);
    burst=ramp(8.45,9.64);
    const shake=(1-ramp(8.45,8.79))*(t>=8.45?1:0);
    const base=Math.min(w/560,h/546);
    const bossShot=ease(.31,1.34)-ease(3.27,3.66)+ease(6.39,6.94)-ease(7.42,8.19);
    const answer=ease(3.60,3.97)-ease(6.09,6.56);
    // Keep headgear and the title clear of each other even on landscape screens.
    const tight=Math.min(1, w/h);
    const zoom=.94+.15*ready+(.64-.08*tight)*bossShot+.75*answer-.16*charge+.1*impact;
    const focusX=126*bossShot-128*answer;
    const focusY=-26-tight*(id==='seraph'?56:22)-67*bossShot-50*answer;
    c.save();
    c.lineJoin=c.lineCap='round';
    box(0,0,w,h,'#17142f');
    at(w*.5+sin(93*t)*shake*6,h*.47+sin(t*133)*shake*5,shake*.02,base*zoom);
    c.translate(-focusX,-focusY);
    drawBackground();
    if(id==='tamasek' && charge>0) {
      oval(-141,156,142-42*charge,58-22*charge,'#eb57ff52',7,accent);
      oval(-141,156,105-42*charge,37-15*charge,null,4,cream);
    }
    if(detail) {
      for(let j=0;j<27;j++) {
        const x=sin(72*j+t*.14)*384, y=161-(j*103+t*12)%600;
        oval(x,y,1.8,1.8,'#fffbc99c');
      }
    }
    actor('nurik');
    actor(id);
    flourish();
    c.restore();
    box(0,0,w,h*.28,grad(0,h*.28,'#0e0924d9','#0e092400'));
    box(0,h*.62,w,h*.38,grad(h*.62,h,'#0e092400','#0e0924f5'));
    const titleSize=Math.min(34,w/22,h/16);
    c.save();
    c.globalAlpha=1-ease(2.12,3);
    c.shadowColor=ink;
    c.shadowBlur=5;
    text(title.toUpperCase(),w*.5,h*(.235-.132*tight),titleSize,cream);
    c.restore();
    box(0,0,w,h,'rgba(15,9,38,'+(1-ease(0,.34)+ease(duration-.41,duration))+')');
    c.restore();
  };
})();

