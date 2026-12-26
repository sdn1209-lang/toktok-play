(() => {
  // ============================================================
  // Prefs & State
  // ============================================================
  const prefs = {
    getItem(k){ try { return localStorage.getItem(k); } catch { return null; } },
    setItem(k,v){ try { localStorage.setItem(k,v); } catch {} }
  };
  let babyName = (prefs.getItem('baby_phone_name') || '').trim() || '우리 아기';
  let soundOn = prefs.getItem('iel_sound') !== '0';
  let dualLang = prefs.getItem('iel_lang') !== 'ko';
  let isLocked = prefs.getItem('garden-locked') === '1';
  let currentApp = null;

  const $ = (id) => document.getElementById(id);
  const $$ = (sel, root=document) => Array.from(root.querySelectorAll(sel));
  const rnd = (a) => a[Math.floor(Math.random()*a.length)];

  // ============================================================
  // Words / voice ids
  // ============================================================
  const WORD = {
    rabbit:['토끼','Rabbit'], puppy:['강아지','Puppy'], kitty:['고양이','Kitty'], bear:['아기 곰','Bear'], duck:['오리','Duck'],
    elephant:['코끼리','Elephant'], lion:['사자','Lion'], frog:['개구리','Frog'], cow:['소','Cow'], pig:['돼지','Pig'],
    bed:['침대','Bed'], clock:['시계','Clock'], toothbrush:['칫솔','Toothbrush'], soap:['비누','Soap'], milk:['우유','Milk'],
    car:['자동차','Car'], bus:['버스','Bus'], fire:['소방차','Fire Truck'], police:['경찰차','Police Car'], plane:['비행기','Airplane'],
    sun:['해','Sun'], cloud:['구름','Cloud'], rain:['비','Rain'], rainbow:['무지개','Rainbow'], apple:['사과','Apple']
  };
  const V = { PRAISE:'w092', SUPER:'w093', BLOW:'w094', COOL:'w095', RED:'w096', GREEN:'w097', CLEAN:'w098', BELT:'w099', KNOCK:'w100', LIGHTON:'w101', NIGHT:'w102', BEEP:'w103', POP:'w104' };
  const PEEKV = { rabbit:'w081', puppy:'w082', kitty:'w083', bear:'w084', duck:'w085' };
  const PEEK_ANIMALS = ['rabbit','puppy','kitty','bear','duck'];

  const GALLERIES = {
    animals: {
      title: '동물원',
      items: [
        { img: 'tiles/rabbit.webp', ko: '토끼', en: 'Rabbit', p: '깡충깡충!', bg: '#FFF5CC' },
        { img: 'tiles/puppy.webp', ko: '강아지', en: 'Puppy', p: '멍멍! 반가워요', bg: '#FFE6CE' },
        { img: 'tiles/kitty.webp', ko: '고양이', en: 'Kitty', p: '야옹야옹~', bg: '#DCF7E8' },
        { img: 'tiles/bear.webp', ko: '아기 곰', en: 'Bear', p: '어흥! 포근해요', bg: '#D6EEFF' },
        { img: 'tiles/duck.webp', ko: '오리', en: 'Duck', p: '꽥꽥 헤엄쳐요', bg: '#D6F6F2' },
        { img: 'tiles/cow.webp', ko: '소', en: 'Cow', p: '음메~', bg: '#E3F5DA' },
        { img: 'tiles/pig.webp', ko: '돼지', en: 'Pig', p: '꿀꿀꿀!', bg: '#FFDCE5' },
        { img: 'tiles/lion.webp', ko: '사자', en: 'Lion', p: '어흥! 멋져요', bg: '#FFE4B8' },
        { img: 'tiles/elephant.webp', ko: '코끼리', en: 'Elephant', p: '뿌우~ 긴 코!', bg: '#DEE8F7' },
        { img: 'tiles/frog.webp', ko: '개구리', en: 'Frog', p: '개굴개굴 점프!', bg: '#CFF2D2' }
      ]
    },
    vehicles: {
      title: '탈것 · 밖',
      items: [
        { img: 'tiles/car.webp', ko: '자동차', en: 'Car', p: '부릉부릉 빵빵!', bg: '#D4ECFF' },
        { img: 'tiles/bus.webp', ko: '버스', en: 'Bus', p: '부우~ 출발해요', bg: '#FFF0A8' },
        { img: 'tiles/police-car.webp', ko: '경찰차', en: 'Police Car', p: '삐뽀삐뽀!', bg: '#D8E7FF' },
        { img: 'tiles/fire-truck.webp', ko: '소방차', en: 'Fire Truck', p: '애앵~ 불 꺼요', bg: '#FFD1CA' },
        { img: 'tiles/train.webp', ko: '기차', en: 'Train', p: '칙칙폭폭!', bg: '#DCE6FF' },
        { img: 'tiles/airplane.webp', ko: '비행기', en: 'Airplane', p: '슝~ 하늘을 날아요', bg: '#CEF0FF' },
        { img: 'tiles/boat.webp', ko: '배', en: 'Boat', p: '뿌뿌~ 바다 위로', bg: '#CCF2ED' },
        { img: 'tiles/flower.webp', ko: '꽃', en: 'Flower', p: '향긋해요', bg: '#FFDDE8' }
      ]
    },
    food: {
      title: '과일 · 간식',
      items: [
        { img: 'tiles/apple.webp', ko: '사과', en: 'Apple', p: '아삭아삭 달콤해', bg: '#FFF1D4' },
        { img: 'tiles/banana.webp', ko: '바나나', en: 'Banana', p: '노란 바나나!', bg: '#FFF3B0' },
        { img: 'tiles/strawberry.webp', ko: '딸기', en: 'Strawberry', p: '새콤달콤', bg: '#FFD0DC' },
        { img: 'tiles/grape.webp', ko: '포도', en: 'Grape', p: '동글동글 포도', bg: '#E6D4FF' },
        { img: 'tiles/watermelon.webp', ko: '수박', en: 'Watermelon', p: '시원해요!', bg: '#D2F5D7' },
        { img: 'tiles/orange.webp', ko: '귤', en: 'Orange', p: '달달한 귤', bg: '#FFDFBA' },
        { img: 'tiles/bread.webp', ko: '빵', en: 'Bread', p: '폭신폭신!', bg: '#FFECCC' },
        { img: 'tiles/ice-cream.webp', ko: '아이스크림', en: 'Ice Cream', p: '시원해~', bg: '#FFE3F0' }
      ]
    },
    homeitems: {
      title: '생활 낱말',
      items: [
        { img: 'tiles/milk.webp', ko: '우유', en: 'Milk', p: '꿀꺽꿀꺽!', bg: '#FFEAF0' },
        { img: 'tiles/rice.webp', ko: '밥', en: 'Rice', p: '냠냠 튼튼!', bg: '#FFEFCC' },
        { img: 'tiles/spoon.webp', ko: '숟가락', en: 'Spoon', p: '쏙 떠서 냠냠', bg: '#E7ECF5' },
        { img: 'tiles/toothbrush.webp', ko: '칫솔', en: 'Toothbrush', p: '치카치카', bg: '#D2F7F0' },
        { img: 'tiles/soap.webp', ko: '비누', en: 'Soap', p: '보글보글!', bg: '#FFE2F2' },
        { img: 'tiles/shoes.webp', ko: '신발', en: 'Shoes', p: '또각또각', bg: '#FFE3C2' },
        { img: 'tiles/bed.webp', ko: '침대', en: 'Bed', p: '코~ 잘 자요', bg: '#E5DAFF' },
        { img: 'tiles/clock.webp', ko: '시계', en: 'Clock', p: '째깍째깍', bg: '#FFF0B8' }
      ]
    },
    numbers: {
      title: '123 숫자 놀이',
      items: [
        { img: 'tiles/n1.webp', ko: '하나', en: 'One', p: '1개', bg: '#FFE3DE' },
        { img: 'tiles/n2.webp', ko: '둘', en: 'Two', p: '2개', bg: '#FFF2B8' },
        { img: 'tiles/n3.webp', ko: '셋', en: 'Three', p: '3개', bg: '#FFD8E6' },
        { img: 'tiles/n4.webp', ko: '넷', en: 'Four', p: '4개', bg: '#D4ECFF' },
        { img: 'tiles/n5.webp', ko: '다섯', en: 'Five', p: '5개', bg: '#FFF4C2' },
        { img: 'tiles/n6.webp', ko: '여섯', en: 'Six', p: '6개', bg: '#FFE0EC' },
        { img: 'tiles/n7.webp', ko: '일곱', en: 'Seven', p: '7개', bg: '#D6F3FF' },
        { img: 'tiles/n8.webp', ko: '여덟', en: 'Eight', p: '8개', bg: '#FFF2B0' },
        { img: 'tiles/n9.webp', ko: '아홉', en: 'Nine', p: '9개', bg: '#E5D6FF' },
        { img: 'tiles/n10.webp', ko: '열', en: 'Ten', p: '10개', bg: '#D1F5DB' }
      ]
    },
    body: {
      title: '내 몸',
      items: [
        { img: 'tiles/eyes.webp', ko: '눈', en: 'Eyes', p: '깜빡깜빡!', bg: '#DCEFFF' },
        { img: 'tiles/nose.webp', ko: '코', en: 'Nose', p: '킁킁 냄새!', bg: '#FFE3CE' },
        { img: 'tiles/mouth.webp', ko: '입', en: 'Mouth', p: '아~ 냠냠', bg: '#FFD0D9' },
        { img: 'tiles/ears.webp', ko: '귀', en: 'Ears', p: '쫑긋 소리!', bg: '#FFECD0' },
        { img: 'tiles/hand.webp', ko: '손', en: 'Hand', p: '짝짝짝 박수!', bg: '#FFF2BD' },
        { img: 'tiles/foot.webp', ko: '발', en: 'Foot', p: '쿵쿵 걸어요', bg: '#FFE0C9' },
        { img: 'tiles/heart.webp', ko: '하트', en: 'Heart', p: '사랑해요!', bg: '#FFD0DA' }
      ]
    },
    weather: {
      title: '날씨',
      items: [
        { img: 'tiles/sun.webp', ko: '해', en: 'Sun', p: '반짝반짝 따뜻해요', bg: '#FFF2A8' },
        { img: 'tiles/cloud.webp', ko: '구름', en: 'Cloud', p: '몽실몽실', bg: '#E2F3FF' },
        { img: 'tiles/rain.webp', ko: '비', en: 'Rain', p: '톡톡 주룩주룩', bg: '#CDE6FF' },
        { img: 'tiles/snow.webp', ko: '눈', en: 'Snow', p: '사르르 내려요', bg: '#ECF5FF' },
        { img: 'tiles/rainbow.webp', ko: '무지개', en: 'Rainbow', p: '알록달록 예뻐요', bg: '#FFEBF3' },
        { img: 'tiles/moon.webp', ko: '달', en: 'Moon', p: '잘 자요~', bg: '#DFDAFF' }
      ]
    },
    album: {
      title: '우리 앨범',
      items: [
        { img: 'tiles/rabbit.webp', ko: '토끼', en: 'Rabbit', p: '안녕!', bg: '#FFF5CC' },
        { img: 'tiles/puppy.webp', ko: '강아지', en: 'Puppy', p: '멍멍!', bg: '#FFE6CE' },
        { img: 'tiles/kitty.webp', ko: '고양이', en: 'Kitty', p: '야옹!', bg: '#DCF7E8' },
        { img: 'tiles/bear.webp', ko: '아기 곰', en: 'Bear', p: '안아 줄게!', bg: '#D6EEFF' },
        { img: 'tiles/duck.webp', ko: '오리', en: 'Duck', p: '꽥꽥!', bg: '#D6F6F2' },
        { img: 'tiles/car.webp', ko: '자동차', en: 'Car', p: '부릉부릉!', bg: '#D4ECFF' },
        { img: 'tiles/apple.webp', ko: '사과', en: 'Apple', p: '아삭아삭!', bg: '#FFF1D4' },
        { img: 'tiles/milk.webp', ko: '우유', en: 'Milk', p: '꿀꺽꿀꺽!', bg: '#FFEAF0' }
      ]
    },
    safety: {
      title: '안전 놀이',
      items: [
        { img: 'tiles/safety-hot.webp', ko: '뜨거워요', en: "Hot! Don't touch", p: '만지지 않아요!', bg: '#FFE6CC', mission: 'hot', go: '후~ 불어서 식혀요' },
        { img: 'tiles/safety-traffic.webp', ko: '빨간불 멈춰요', en: 'Red light, stop!', p: '초록불에 손잡고 건너요', bg: '#D8F5E3', mission: 'crosswalk', go: '길 건너기 놀이' },
        { img: 'tiles/safety-outlet.webp', ko: '위험해요', en: 'Danger! No, no', p: '콘센트·가위·약은 안 돼요!', bg: '#FFF2BD', sfx: 'buzz' },
        { img: 'tiles/soap.webp', ko: '손 씻기', en: 'Wash your hands', p: '비누로 보글보글!', bg: '#E6F7FF', mission: 'wash', go: '손 씻기 놀이' },
        { img: 'tiles/safety-seatbelt.webp', ko: '안전벨트', en: 'Buckle up!', p: '차 탈 땐 딸깍!', bg: '#D4ECFF', mission: 'seatbelt', go: '딸깍! 안전벨트 놀이' },
        { img: 'tiles/safety-safe.webp', ko: '어른을 불러요', en: 'Call a grown-up!', p: '위험할 땐 엄마·아빠!', bg: '#FFD9DC', sfx: 'chime' }
      ]
    }
  };

  const CALLERS = [
    { img: 'tiles/rabbit.webp', ko: '토끼', en: 'Rabbit' },
    { img: 'tiles/puppy.webp', ko: '강아지', en: 'Puppy' },
    { img: 'tiles/kitty.webp', ko: '고양이', en: 'Kitty' },
    { img: 'tiles/bear.webp', ko: '아기 곰', en: 'Bear' }
  ];
  const DIAL_KEYS = [['1','One'],['2','Two'],['3','Three'],['4','Four'],['5','Five'],['6','Six'],['7','Seven'],['8','Eight'],['9','Nine'],['*','Star'],['0','Zero'],['#','Hash']];
  const NUM_WORDS_KO = { '0':'영','1':'일','2':'이','3':'삼','4':'사','5':'오','6':'육','7':'칠','8':'팔','9':'구','*':'별','#':'샵' };
  const XYLO = [
    { n:'도', f:261.63, c:'#FF9E94' }, { n:'레', f:293.66, c:'#FFC08A' },
    { n:'미', f:329.63, c:'#FFE680' }, { n:'파', f:349.23, c:'#A3E6B5' },
    { n:'솔', f:392.00, c:'#99D6FA' }, { n:'라', f:440.00, c:'#B5BAFF' },
    { n:'시', f:493.88, c:'#E2B3FF' }, { n:'도!', f:523.25, c:'#FFB3D1' }
  ];
  const COLORS = [
    { name:'빨강', en:'Red · 딸기', bg:'#FF968A' }, { name:'주황', en:'Orange · 귤', bg:'#FFB978' },
    { name:'노랑', en:'Yellow · 바나나', bg:'#FFE270' }, { name:'초록', en:'Green · 개구리', bg:'#8DE0AA' },
    { name:'파랑', en:'Blue · 하늘', bg:'#88CEF7' }, { name:'보라', en:'Purple · 포도', bg:'#CCB0F7' },
    { name:'분홍', en:'Pink · 꽃', bg:'#FFA9C8' }
  ];
  const SONGS = [
    { key:'twinkle', seg:[0.0, 30.9], icon:'sun', name:'반짝반짝 작은별', bg:'#FFF0A8' },
    { key:'butterfly', seg:[31.35, 35.186], icon:'flower', name:'나비야', bg:'#FFD8E8' },
    { key:'bear', seg:[66.986, 27.082], icon:'bear', name:'곰 세 마리', bg:'#FFE4C2' },
    { key:'birthday', seg:[94.518, 15.364], icon:'music', name:'생일 축하해요', bg:'#D4F2E0' }
  ];
  const CRAYONS = ['#E64B3C','#FF922B','#FCC419','#40C057','#228BE6','#9C36B5','#F06595','#433226'];

  // ============================================================
  // Audio engine (WebAudio SFX)
  // ============================================================
  let audioCtx = null, noiseBuf = null;
  function getAudio(){
    if (!soundOn) return null;
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      if (!audioCtx) audioCtx = new AC();
      if (audioCtx.state === 'suspended') audioCtx.resume();
      return audioCtx;
    } catch { return null; }
  }
  function tone(freq, dur=0.2, type='triangle', vol=0.22, slide=null, when=0){
    const ctx = getAudio(); if (!ctx) return;
    try {
      const t0 = ctx.currentTime + when;
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.type = type; o.frequency.setValueAtTime(freq, t0);
      if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(20, slide), t0 + dur);
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.linearRampToValueAtTime(vol, t0 + 0.015);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      o.connect(g); g.connect(ctx.destination);
      o.start(t0); o.stop(t0 + dur + 0.03);
    } catch {}
  }
  function noise(dur=0.4, f0=900, f1=400, vol=0.2, when=0, q=1){
    const ctx = getAudio(); if (!ctx) return;
    try {
      if (!noiseBuf) {
        const len = ctx.sampleRate * 2;
        noiseBuf = ctx.createBuffer(1, len, ctx.sampleRate);
        const d = noiseBuf.getChannelData(0);
        for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
      }
      const t0 = ctx.currentTime + when;
      const src = ctx.createBufferSource(); src.buffer = noiseBuf; src.loop = true;
      const flt = ctx.createBiquadFilter(); flt.type = 'bandpass'; flt.Q.value = q;
      flt.frequency.setValueAtTime(f0, t0);
      flt.frequency.exponentialRampToValueAtTime(Math.max(40, f1), t0 + dur);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.linearRampToValueAtTime(vol, t0 + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      src.connect(flt); flt.connect(g); g.connect(ctx.destination);
      src.start(t0); src.stop(t0 + dur + 0.05);
    } catch {}
  }
  const sfx = {
    pop(){ tone(360, 0.12, 'sine', 0.24, 780); },
    chime(){ tone(523.25, 0.12, 'triangle', 0.18); tone(659.25, 0.14, 'triangle', 0.18, null, 0.07); tone(783.99, 0.2, 'triangle', 0.2, null, 0.14); },
    tada(){ [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => tone(f, 0.22, 'triangle', 0.2, null, i * 0.09)); },
    dingdong(){ tone(784, 0.2, 'sine', 0.2); tone(587.3, 0.28, 'sine', 0.2, null, 0.16); },
    click(){ tone(1500, 0.03, 'square', 0.12); tone(950, 0.05, 'square', 0.08, null, 0.03); },
    tick(){ tone(1250, 0.04, 'square', 0.12); },
    tock(){ tone(880, 0.05, 'square', 0.12); },
    knock(){ [0, 0.17, 0.34].forEach(t => { tone(150, 0.09, 'sine', 0.32, 90, t); noise(0.06, 500, 200, 0.15, t); }); },
    honk(){ [0, 0.22].forEach(t => { tone(392, 0.16, 'square', 0.11, null, t); tone(494, 0.16, 'square', 0.08, null, t); }); },
    siren(){
      const ctx = getAudio(); if (!ctx) return;
      try {
        const t0 = ctx.currentTime;
        const o = ctx.createOscillator(), g = ctx.createGain();
        o.type = 'sawtooth';
        g.gain.setValueAtTime(0.0001, t0); g.gain.linearRampToValueAtTime(0.07, t0 + 0.03);
        g.gain.setValueAtTime(0.07, t0 + 1.3); g.gain.exponentialRampToValueAtTime(0.0001, t0 + 1.5);
        o.frequency.setValueAtTime(640, t0);
        for (let i = 0; i < 8; i++) o.frequency.linearRampToValueAtTime(i % 2 ? 640 : 940, t0 + 0.16 * (i + 1));
        o.connect(g); g.connect(ctx.destination); o.start(t0); o.stop(t0 + 1.55);
      } catch {}
    },
    whoosh(){ noise(0.9, 300, 1500, 0.2, 0, 0.8); },
    buzz(){ tone(160, 0.18, 'square', 0.14); tone(160, 0.18, 'square', 0.14, null, 0.2); },
    low(){ tone(200, 0.15, 'sine', 0.16, 140); },
    lullaby(){ tone(392, 0.3, 'sine', 0.2); tone(329.6, 0.4, 'sine', 0.18, null, 0.26); },
    bark(){ [0, 0.16].forEach(t => { tone(250, 0.11, 'square', 0.16, 170, t); noise(0.05, 600, 300, 0.1, t); }); },
    meow(){ tone(720, 0.32, 'sawtooth', 0.1, 430); },
    quack(){ [0, 0.14].forEach(t => tone(380, 0.11, 'sawtooth', 0.13, 250, t)); },
    trumpet(){ tone(170, 0.5, 'sawtooth', 0.14, 330); },
    roar(){ noise(0.6, 220, 80, 0.3, 0, 0.7); tone(120, 0.5, 'sawtooth', 0.13, 65); },
    growl(){ [0, 0.2].forEach(t => tone(120, 0.2, 'sawtooth', 0.13, 85, t)); },
    croak(){ [0, 0.12, 0.24].forEach(t => tone(190, 0.08, 'square', 0.13, 140, t)); },
    hop(){ tone(420, 0.1, 'sine', 0.2, 760); },
    blow(){ noise(0.55, 1100, 300, 0.24, 0, 0.6); },
    cool(){ noise(0.35, 2400, 1200, 0.12, 0, 1.5); },
    gulp(){ [0, 0.12].forEach(t => tone(240, 0.09, 'sine', 0.22, 140, t)); },
    bubbleUp(){ tone(320, 0.12, 'sine', 0.18, 900); },
    thud(){ tone(110, 0.16, 'sine', 0.3, 60); noise(0.08, 300, 120, 0.15); },
    popBig(){ noise(0.09, 2200, 500, 0.32); tone(230, 0.13, 'sine', 0.3, 55); },
    balloonPitch(level){ const f = [330, 440, 554, 698][Math.max(0, level - 1)] || 330; tone(f, 0.2, 'triangle', 0.24, f * 1.03); },
    note(name){ const f = { 도:261.63, 레:293.66, 미:329.63, 파:349.23, 솔:392, 라:440, 시:493.88 }[name] || 523.25; tone(f, 0.4, 'triangle', 0.26); },
    snap(){ tone(1850, 0.03, 'square', 0.15); tone(760, 0.07, 'triangle', 0.24, null, 0.02); tone(1380, 0.04, 'square', 0.10, null, 0.07); },
    splash(){ noise(0.7, 2600, 900, 0.18, 0, 0.9); }
  };

  // ============================================================
  // Voice sprite engine — WebAudio buffers (PRIMARY) + <audio> fallback
  // ------------------------------------------------------------
  // Android WebView often ignores/fails `audio.currentTime = start` on a big
  // MP3 sprite (missing byte-range / seek snaps back to 0), which made every
  // item play the very first sound. So every sprite is fetched once, decoded
  // into an AudioBuffer (PCM in memory) and played with
  // AudioBufferSourceNode.start(0, offset, duration) — sample accurate.
  // Only if fetch/decode/AudioContext is unavailable do we fall back to the
  // <audio> element (waiting for loadedmetadata + seeked before play()).
  // ============================================================
  function ensureCtx(){
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      if (!audioCtx) audioCtx = new AC();
      return audioCtx;
    } catch { return null; }
  }
  const SPRITE_URL = { ko: 'voice-ko.mp3', both: 'voice-both.mp3', songs: 'songs.mp3' };
  const spriteBuffers = { ko: null, both: null, songs: null };
  const spriteLoading = {};
  const audioLog = [];
  window.__toktokAudioLog = audioLog;

  function fetchArrayBuffer(url){
    return new Promise((resolve, reject) => {
      let done = false;
      const ok = (ab) => { if (!done) { done = true; resolve(ab); } };
      const bad = (e) => { if (!done) { done = true; reject(e || new Error('fetch failed')); } };
      const tryXhr = () => {
        try {
          const xhr = new XMLHttpRequest();
          xhr.open('GET', url, true); xhr.responseType = 'arraybuffer';
          xhr.onload = () => { if ((xhr.status === 200 || xhr.status === 0) && xhr.response && xhr.response.byteLength > 0) ok(xhr.response); else bad(new Error('xhr ' + xhr.status)); };
          xhr.onerror = () => bad(new Error('xhr error'));
          xhr.send();
        } catch (e) { bad(e); }
      };
      try {
        fetch(url).then(r => { if (!r.ok) throw new Error('http ' + r.status); return r.arrayBuffer(); }).then(ok).catch(tryXhr);
      } catch (e) { tryXhr(); }
    });
  }
  function loadSprite(name){
    if (spriteBuffers[name]) return Promise.resolve(spriteBuffers[name]);
    if (spriteLoading[name]) return spriteLoading[name];
    const ctx = ensureCtx();
    if (!ctx) return Promise.reject(new Error('no AudioContext'));
    spriteLoading[name] = fetchArrayBuffer(SPRITE_URL[name])
      .then(ab => new Promise((res, rej) => {
        let settled = false;
        const ok = (b) => { if (!settled) { settled = true; res(b); } };
        const no = (e) => { if (!settled) { settled = true; rej(e || new Error('decode error')); } };
        try {
          const p = ctx.decodeAudioData(ab, ok, no);
          if (p && p.then) p.then(ok).catch(no);
        } catch (e) { no(e); }
      }))
      .then(buf => { spriteBuffers[name] = buf; return buf; })
      .catch(err => { spriteLoading[name] = null; throw err; });
    return spriteLoading[name];
  }
  function preloadSprites(){
    ['ko', 'both', 'songs'].forEach(n => { loadSprite(n).catch(() => {}); });
  }
  // Warm the AudioContext + buffers on the very first touch/click.
  window.addEventListener('pointerdown', function unlockAudio(){
    try { const ctx = ensureCtx(); if (ctx && ctx.state === 'suspended') ctx.resume(); } catch {}
    preloadSprites();
  }, { passive: true });

  let playback = 0, stopTimer = null, queueTimers = [], activeVoiceSrc = null;
  const fallbackAudio = {};
  function fallbackEl(name){
    if (!fallbackAudio[name]) {
      const a = new Audio(SPRITE_URL[name]);
      a.preload = 'auto'; a.setAttribute('playsinline', '');
      fallbackAudio[name] = a;
    }
    return fallbackAudio[name];
  }
  const mode = () => dualLang ? 'both' : 'ko';
  function stopVoiceSrc(){
    if (activeVoiceSrc) { try { activeVoiceSrc.onended = null; activeVoiceSrc.stop(); } catch {} activeVoiceSrc = null; }
  }
  function stopSpeech(){
    playback++;
    clearTimeout(stopTimer);
    queueTimers.forEach(clearTimeout); queueTimers = [];
    stopVoiceSrc();
    Object.keys(fallbackAudio).forEach(k => { if (k !== 'songs') { try { fallbackAudio[k].pause(); } catch {} } });
  }
  // Last-resort <audio> playback: wait for metadata → seek → seeked → play.
  function fallbackPlay(name, start, dur, token){
    const a = fallbackEl(name);
    const check = () => (name === 'songs' ? true : token === playback);
    try { a.pause(); } catch {}
    const seekPlay = () => {
      if (!check()) return;
      const playNow = () => {
        if (!check()) return;
        try {
          const pr = a.play();
          if (pr && pr.then) pr.then(() => {
            clearTimeout(stopTimer);
            stopTimer = setTimeout(() => { try { a.pause(); } catch {} }, (dur + 0.08) * 1000);
          }).catch(() => {});
        } catch {}
      };
      try { a.currentTime = start; } catch {}
      if (Math.abs(a.currentTime - start) < 0.08) { playNow(); return; }
      const onSeeked = () => { a.removeEventListener('seeked', onSeeked); playNow(); };
      a.addEventListener('seeked', onSeeked);
    };
    if (a.readyState >= 1) seekPlay();
    else {
      const onMeta = () => { a.removeEventListener('loadedmetadata', onMeta); seekPlay(); };
      a.addEventListener('loadedmetadata', onMeta);
      try { a.load(); } catch {}
    }
  }
  function playSeg(m, start, dur, token){
    if (token !== playback) return;
    const ctx = getAudio();
    if (audioLog.length > 120) audioLog.shift();
    audioLog.push({ name: m, start: Math.round(start * 1000) / 1000, dur: Math.round(dur * 1000) / 1000, via: ctx ? 'webAudio' : 'audioEl', t: Date.now() });
    if (ctx) {
      try { if (ctx.state === 'suspended') ctx.resume(); } catch {}
      loadSprite(m).then(buf => {
        if (token !== playback) return;
        try {
          stopVoiceSrc();
          const src = ctx.createBufferSource();
          src.buffer = buf; src.connect(ctx.destination);
          activeVoiceSrc = src;
          src.onended = () => { if (activeVoiceSrc === src) activeVoiceSrc = null; };
          const off = Math.max(0, Math.min(start, Math.max(0, buf.duration - 0.02)));
          const len = Math.max(0.02, Math.min(dur + 0.06, Math.max(0.02, buf.duration - off)));
          src.start(0, off, len);
        } catch { fallbackPlay(m, start, dur, token); }
      }).catch(() => fallbackPlay(m, start, dur, token));
    } else {
      fallbackPlay(m, start, dur, token);
    }
  }
  function sayIds(ids, opts = {}){
    stopSpeech();
    if (!soundOn) return;
    if (!ids || !ids.length) return;
    const m = opts.mode || mode();
    const token = playback;
    let t = opts.delay || 0;
    ids.forEach((id) => {
      const seg = voiceSprites && voiceSprites[m] && voiceSprites[m][id];
      if (!seg) return;
      const [start, dur] = seg;
      const tm = setTimeout(() => { if (token === playback) playSeg(m, start, dur, token); }, t * 1000);
      queueTimers.push(tm);
      t += dur + 0.14;
    });
  }
  function speakItem(ko, en){
    if (!soundOn) return;
    const id = voiceFiles[ko + '|' + en];
    if (!id) { toast('이 낱말의 소리를 준비 중이에요.'); return; }
    sayIds([id]);
  }
  function speakItemWithPhrase(ko, en, phrase){
    if (!soundOn) return;
    const id = voiceFiles[ko + '|' + en];
    const pSeg = phrase && (typeof phraseSprites !== 'undefined') && phraseSprites[phrase];
    if (!id && !pSeg) return;
    stopSpeech();
    const token = playback;
    const m = dualLang ? 'both' : 'ko';
    let t = 0;
    if (id) {
      const seg = voiceSprites && voiceSprites[m] && voiceSprites[m][id];
      if (seg) {
        const [start, dur] = seg;
        playSeg(m, start, dur, token);
        t += dur + 0.16;
      }
    }
    if (pSeg) {
      const [pStart, pDur] = pSeg;
      const tm = setTimeout(() => { if (token === playback) playSeg('ko', pStart, pDur, token); }, t * 1000);
      queueTimers.push(tm);
    }
  }
  function sayPhrase(phrase){
    if (!soundOn || !phrase) return;
    const pSeg = (typeof phraseSprites !== 'undefined') && phraseSprites[phrase];
    if (!pSeg) return;
    stopSpeech();
    const token = playback;
    playSeg('ko', pSeg[0], pSeg[1], token);
  }
  function sayWord(key){ const w = WORD[key]; if (w) speakItem(w[0], w[1]); }
  document.addEventListener('visibilitychange', () => { if (document.hidden) stopSpeech(); });

  // ============================================================
  // FX: particles, confetti, toast
  // ============================================================
  const fxLayer = $('fx-layer');
  const FX_COLORS = ['#FF6B6B','#FFD24C','#7FDDA4','#7CCBF7','#B9A2FF','#FF9FC2','#FFAE5C'];
  function burst(x, y, n = 7, custom = null){
    const pool = custom ? [custom] : ['✦','●','✧','★'];
    for (let i = 0; i < n; i++) {
      const s = document.createElement('span');
      s.className = 'fx-piece';
      s.textContent = pool[Math.floor(Math.random() * pool.length)];
      const a = (Math.PI * 2 * i) / n + Math.random() * 0.4;
      const d = 50 + Math.random() * 80;
      s.style.left = (x - 14) + 'px';
      s.style.top = (y - 14) + 'px';
      s.style.setProperty('--dx', Math.cos(a) * d + 'px');
      s.style.setProperty('--dy', Math.sin(a) * d - 16 + 'px');
      s.style.setProperty('--rot', (Math.random() - 0.5) * 180 + 'deg');
      fxLayer.appendChild(s);
      setTimeout(() => s.remove(), 820);
    }
  }
  function confetti(n = 80){
    for (let i = 0; i < n; i++) {
      const d = document.createElement('i');
      d.className = 'confetti';
      d.style.left = (Math.random() * 100) + 'vw';
      d.style.background = FX_COLORS[i % FX_COLORS.length];
      d.style.animationDuration = (1.7 + Math.random() * 1.4) + 's';
      d.style.animationDelay = (Math.random() * 0.35) + 's';
      d.style.setProperty('--cr', (Math.random() * 720 - 360) + 'deg');
      d.style.borderRadius = Math.random() < 0.4 ? '50%' : '3px';
      fxLayer.appendChild(d);
      setTimeout(() => d.remove(), 3600);
    }
  }
  function confettiBurst(x, y, n = 36){
    for (let i = 0; i < n; i++) {
      const d = document.createElement('i');
      d.className = 'confetti burst';
      d.style.left = x + 'px'; d.style.top = y + 'px';
      d.style.background = FX_COLORS[i % FX_COLORS.length];
      const a = (Math.PI * 2 * i) / n + Math.random() * 0.5;
      const dist = 70 + Math.random() * 170;
      d.style.setProperty('--cx', Math.cos(a) * dist + 'px');
      d.style.setProperty('--cy', Math.sin(a) * dist + 40 + 'px');
      d.style.setProperty('--cr', (Math.random() * 720 - 360) + 'deg');
      d.style.animationDelay = (Math.random() * 0.1) + 's';
      fxLayer.appendChild(d);
      setTimeout(() => d.remove(), 1200);
    }
  }
  function celebrate(x, y){
    sfx.tada();
    confetti(80);
    confettiBurst(x || innerWidth / 2, y || innerHeight * 0.45, 36);
  }

  const toastEl = $('toast');
  let toastT = null;
  function toast(msg){
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    clearTimeout(toastT);
    toastT = setTimeout(() => toastEl.classList.remove('show'), 1900);
  }

  // ============================================================
  // Top bar / settings / lock
  // ============================================================
  const statusNameEl = $('status-name');
  function applyBabyName(){
    statusNameEl.textContent = `☀️ ${babyName}`;
    const inp = $('baby-name-input');
    if (inp) inp.value = babyName === '우리 아기' ? '' : babyName;
  }
  applyBabyName();

  const clockEl = $('clock-txt');
  function updateClock(){
    const d = new Date();
    clockEl.textContent = `${String(d.getHours()).padStart(2,'0')}:${String(d.getMinutes()).padStart(2,'0')}`;
  }
  updateClock(); setInterval(updateClock, 20000);

  const btnLang = $('btn-lang'), btnLockTop = $('btn-lock-top'), btnGuide = $('btn-guide'), btnSoundTop = $('btn-sound-top'), modalLockBtn = $('modal-lock-btn');
  // Android APK(WebView) mode: native screen-pinning bridge provided by MainActivity.java
  const NATIVE = !!(window.ToktokAndroid && window.ToktokAndroid.startLockTask);
  function nativeStartPin(){ if (NATIVE) { try { window.ToktokAndroid.startLockTask(); } catch {} } }
  function nativeStopPin(){ if (NATIVE) { try { window.ToktokAndroid.stopLockTask(); } catch {} } }
  function syncToggles(){
    btnLang.textContent = dualLang ? '한/EN' : '한글만';
    btnLang.classList.toggle('on', dualLang);
    btnLockTop.textContent = isLocked ? '🔒 잠금됨' : (NATIVE ? '🔒 아기 잠금' : '🔓 잠금');
    btnLockTop.classList.toggle('on', isLocked);
    btnSoundTop.textContent = soundOn ? '🔊' : '🔇';
    btnSoundTop.classList.toggle('on', soundOn);
    if (modalLockBtn) modalLockBtn.textContent = isLocked ? '🔓 잠금 끄기' : '🔒 잠금 켜기';
    $$('[data-sound-btn]').forEach(b => b.textContent = soundOn ? '🔊' : '🔇');
  }
  if (NATIVE) {
    if (btnGuide) btnGuide.textContent = '설정'; // keep the status bar from overflowing on phones
    const pinBtn0 = $('btn-pin'); if (pinBtn0) pinBtn0.style.display = '';
    const pinNote0 = $('guide-pin-note'); if (pinNote0) pinNote0.style.display = '';
  }
  syncToggles();

  // Pill with optional 3-sec hold (anti-baby-tap)
  function setupPill(el, opts){
    const { ms = 3000, canTap = () => true, onTap, onHold, hint = '3초 동안 꾹 눌러 주세요' } = opts;
    let start = 0, raf = null, timer = null, done = false;
    const clear = () => { if (raf) cancelAnimationFrame(raf); raf = null; clearTimeout(timer); timer = null; el.classList.remove('holding'); el.style.removeProperty('--hp'); start = 0; };
    const step = () => { const p = Math.min(1, (performance.now() - start) / ms); el.style.setProperty('--hp', p); if (p < 1) raf = requestAnimationFrame(step); };
    el.addEventListener('pointerdown', (e) => {
      if (!e.isPrimary) return;
      e.preventDefault();
      done = false; start = performance.now();
      if (canTap()) return;
      el.classList.add('holding'); raf = requestAnimationFrame(step);
      timer = setTimeout(() => { if (!done) { done = true; clear(); if (onHold) onHold(); } }, ms);
    });
    const finish = () => {
      if (!start) return;
      if (done) { clear(); return; }
      const capped = performance.now() - start;
      clear();
      if (canTap()) { if (onTap) onTap(); }
      else { toast(hint); tone(220, 0.08, 'sine', 0.12); }
    };
    el.addEventListener('pointerup', finish);
    el.addEventListener('pointercancel', () => { if (!done) clear(); });
    el.addEventListener('pointerleave', () => { if (start && !done) clear(); });
  }

  setupPill(btnGuide, {
    canTap: () => false,
    onHold: () => {
      if (isLocked) { toast('잠금을 먼저 풀어 주세요 (잠금 3초 꾹)'); return; }
      applyBabyName(); $('guide-modal').classList.add('show'); sfx.pop();
    },
    hint: '부모 설정은 3초 동안 꾹 누르세요'
  });
  setupPill(btnLockTop, {
    canTap: () => !isLocked,
    onTap: () => {
      isLocked = true; prefs.setItem('garden-locked', '1'); syncToggles();
      tone(320, 0.14, 'triangle', 0.2);
      if (NATIVE) { nativeStartPin(); toast('🔒 아기 잠금! 화면 고정 중 — 해제는 3초 꾹'); }
      else toast('🔒 잠금! 해제는 3초 꾹 누르세요');
    },
    onHold: () => {
      isLocked = false; prefs.setItem('garden-locked', '0'); syncToggles();
      tone(560, 0.14, 'triangle', 0.2);
      if (NATIVE) nativeStopPin();
      toast('🔓 잠금이 풀렸어요');
    },
    hint: '3초 동안 꾹 누르면 잠금이 풀려요'
  });
  const toggleLang = () => {
    dualLang = !dualLang; prefs.setItem('iel_lang', dualLang ? 'dual' : 'ko'); syncToggles(); sfx.pop();
    toast(dualLang ? '한글 + 영어 같이 읽어줘요' : '한글만 읽어줘요');
  };
  setupPill(btnLang, { canTap: () => !isLocked, onTap: toggleLang, onHold: toggleLang, hint: '잠금 중 — 3초 꾹 누르면 바뀌어요' });
  const toggleSoundTop = () => {
    soundOn = !soundOn; stopSpeech(); prefs.setItem('iel_sound', soundOn ? '1' : '0'); syncToggles(); if (soundOn) sfx.pop();
  };
  setupPill(btnSoundTop, { canTap: () => !isLocked, onTap: toggleSoundTop, onHold: toggleSoundTop, hint: '잠금 중 — 3초 꾹 누르면 바뀌어요' });

  $$('[data-sound-btn]').forEach(b => b.addEventListener('click', () => {
    soundOn = !soundOn; stopSpeech(); prefs.setItem('iel_sound', soundOn ? '1' : '0'); syncToggles(); if (soundOn) sfx.pop();
  }));

  const guideModal = $('guide-modal');
  $('btn-save-name').addEventListener('click', () => {
    const val = ($('baby-name-input').value || '').trim();
    babyName = val || '우리 아기';
    prefs.setItem('baby_phone_name', babyName);
    applyBabyName();
    const firstMsg = chatLog && chatLog.querySelector('.msg-row .msg-bubble');
    if (firstMsg) firstMsg.textContent = `안녕 ${babyName}! 아래 그림 눌러 봐요 😊`;
    sfx.pop(); toast(`이름 '${babyName}' 저장됐어요!`);
  });
  $('test-voice').addEventListener('click', () => {
    if (!soundOn) { soundOn = true; prefs.setItem('iel_sound', '1'); syncToggles(); }
    speakItem('사과', 'Apple');
  });
  if (modalLockBtn) modalLockBtn.addEventListener('click', () => {
    isLocked = !isLocked; prefs.setItem('garden-locked', isLocked ? '1' : '0'); syncToggles();
    if (isLocked) {
      guideModal.classList.remove('show');
      if (NATIVE) { nativeStartPin(); toast('🔒 아기 잠금! 화면 고정 중 — 해제는 3초 꾹'); }
      else toast('🔒 잠금! 해제는 3초 꾹 누르세요');
    } else nativeStopPin();
  });
  const pinBtn = $('btn-pin');
  if (pinBtn) pinBtn.addEventListener('click', () => {
    isLocked = true; prefs.setItem('garden-locked', '1'); syncToggles();
    guideModal.classList.remove('show');
    nativeStartPin();
    toast('🔒 아기 잠금! 화면 고정 중 — 해제는 3초 꾹');
  });
  $('btn-close-guide').addEventListener('click', () => guideModal.classList.remove('show'));

  // Native screen-pinning state sync (APK only): if pinning ends outside the app, reflect it
  if (NATIVE) {
    let wasPinned = false;
    setInterval(() => {
      let pinned = false;
      try { pinned = !!window.ToktokAndroid.isLockTaskActive(); } catch {}
      if (wasPinned && !pinned) toast('화면 고정이 풀렸어요 — 잠금을 풀려면 3초 꾹 누르세요');
      wasPinned = pinned;
      if (pinned && !isLocked) { isLocked = true; prefs.setItem('garden-locked', '1'); syncToggles(); }
    }, 1500);
  }

  // ============================================================
  // Home paging
  // ============================================================
  const scroller = $('pages-scroller');
  scroller.addEventListener('scroll', () => {
    const page = Math.round(scroller.scrollLeft / scroller.clientWidth);
    $('dot-0').classList.toggle('active', page === 0);
    $('dot-1').classList.toggle('active', page === 1);
  });
  for (let i = 0; i < 2; i++) $('dot-' + i).onclick = () => scroller.scrollTo({ left: i * scroller.clientWidth, behavior: 'smooth' });

  // ============================================================
  // Navigation
  // ============================================================
  const desktop = $('home-desktop');
  let replyTimer = null, playingTimer = null;
  let bubblesOn = false, bRaf = null, activeBubbles = [];

  function closeAllApps(){
    stopSpeech();
    if (typeof stopSong === 'function') stopSong();
    clearInterval(playingTimer); clearTimeout(replyTimer);
    $$('.subapp').forEach(a => a.classList.remove('active'));
    desktop.inert = false;
    bubblesOn = false; if (bRaf) cancelAnimationFrame(bRaf);
    const dov = $('danger-overlay'); if (dov) dov.classList.remove('show');
    if (callOverlay) { callOverlay.classList.remove('show', 'emg-fire', 'emg-police'); }
    if (typeof clearEmgGuide === 'function' && emgGuide) clearEmgGuide();
    if (emgCallTimers) { emgCallTimers.forEach(clearTimeout); emgCallTimers = []; }
    hotDown = false; hotLast = null;
    washScrubbing = false; washLastPt = null;
    beltDragging = false;
    if (foState !== 'tree') foReset();
    currentApp = null;
    try { window.speechSynthesis && window.speechSynthesis.cancel && window.speechSynthesis.cancel(); } catch {}
  }

  function openApp(k){
    if (!k) return;
    const el = $('app-' + k); if (!el) return;
    closeAllApps();
    desktop.inert = true;
    el.classList.add('active');
    currentApp = k;
    if (k === 'forest') foReset();
    if (k === 'hot') { hotReset(); sayIds(['w086']); }
    if (k === 'crosswalk') { cwReset(); sayIds(['w087']); }
    if (k === 'wash') { washReset(); sayIds(['w089']); }
    if (k === 'seatbelt') { beltReset(); sayIds(['w090']); }
    if (k === 'phone') { dialed = ''; phoneDisp.textContent = '누구를 부를까?'; clearEmgGuide(); callOverlay.classList.remove('emg-fire', 'emg-police'); }
    if (k === 'balloon') balloonReset();
    if (k === 'bubbles') startBubbles();
    if (k === 'paint') requestAnimationFrame(resizeCanvas);
    if (k === 'color') speakItem(COLORS[cIdx].name, COLORS[cIdx].en.split(' · ')[0]);
  }

  $$('[data-open]').forEach(btn => btn.addEventListener('click', () => {
    const k = btn.dataset.open;
    sfx.chime();
    if (GALLERIES[k]) return openGallery(k);
    openApp(k);
  }));

  // In-app Home button (⌂): always returns to toy phone home immediately.
  $$('[data-home]').forEach(btn => {
    btn.addEventListener('click', (e) => { e.preventDefault(); sfx.pop(); closeAllApps(); });
  });

  // ---- Back-button / history guard: Back never leaves the app ----
  let histArmed = false;
  function armHistory(){
    try { history.pushState({ phone: 1, t: Date.now() }, ''); histArmed = true; } catch {}
  }
  try { history.replaceState({ phone: 0 }, ''); } catch {}
  window.addEventListener('popstate', () => {
    if (currentApp) { closeAllApps(); armHistory(); }
    else { armHistory(); toast('여기는 놀이폰 홈이에요! 🏠'); tone(300, 0.08, 'sine', 0.12); }
  });
  armHistory();
  // Block double-tap zoom & pinch gestures / pull-to-refresh
  document.addEventListener('gesturestart', (e) => e.preventDefault());
  document.addEventListener('dblclick', (e) => e.preventDefault());
  document.addEventListener('touchmove', (e) => { if (e.touches.length > 1) e.preventDefault(); }, { passive: false });

  // ============================================================
  // 1. LIVING ROOM SCENE
  // ============================================================
  const livingScene = $('living-scene');
  let livNight = false;
  let livDoorOpen = false;
  function livToggle(){
    livNight = !livNight;
    livingScene.classList.toggle('night', livNight);
    if (livNight) { sfx.click(); sfx.lullaby(); sayIds([V.NIGHT]); }
    else { sfx.click(); sfx.dingdong(); sayIds([V.LIGHTON]); }
  }
  $('liv-window').addEventListener('click', (e) => { livToggle(); burst(e.clientX, e.clientY, 5, livNight ? '⭐' : '☀️'); });
  $('liv-switch').addEventListener('click', (e) => { livToggle(); burst(e.clientX, e.clientY, 5, livNight ? '⭐' : '💡'); });

  const LIV_SFX = {
    bed(){ sfx.lullaby(); },
    clock(){ sfx.tick(); setTimeout(() => sfx.tock(), 180); },
    toothbrush(){ sfx.tick(); setTimeout(() => sfx.tick(), 110); setTimeout(() => sfx.tick(), 220); },
    soap(){ sfx.bubbleUp(); },
    milk(){ sfx.gulp(); },
    puppy(){ sfx.bark(); }
  };
  $$('#living-scene [data-item]').forEach(el => {
    el.addEventListener('click', (e) => {
      const k = el.dataset.item; if (!WORD[k]) return;
      el.animate([
        { transform: 'scale(1)' }, { transform: 'scale(1.14) translateY(-12%)' }, { transform: 'scale(1)' }
      ], { duration: 420, easing: 'cubic-bezier(.34,1.56,.64,1)' });
      if (LIV_SFX[k]) LIV_SFX[k]();
      burst(e.clientX, e.clientY, k === 'soap' ? 6 : 5, k === 'soap' ? '🫧' : null);
      sayWord(k);
    });
  });
  const livDoor = $('liv-door'), livPeek = $('liv-peek');
  livDoor.addEventListener('click', (e) => {
    if (livDoorOpen) { livDoorOpen = false; livDoor.classList.remove('open'); sfx.pop(); return; }
    livDoorOpen = true;
    sfx.knock();
    livDoor.animate([
      { transform: 'translateX(0)' }, { transform: 'translateX(-4px)' }, { transform: 'translateX(4px)' }, { transform: 'translateX(0)' }
    ], { duration: 120, iterations: 3 });
    sayIds([V.KNOCK]);
    const m = mode();
    const durMs = ((voiceSprites[m] && voiceSprites[m][V.KNOCK]) ? voiceSprites[m][V.KNOCK][1] : 1.6) * 1000;
    setTimeout(() => {
      if (!livDoorOpen) return;
      let a = rnd(PEEK_ANIMALS); if (livPeek.dataset.a === a) a = rnd(PEEK_ANIMALS);
      livPeek.dataset.a = a; livPeek.src = `tiles/${a}.webp`;
      livDoor.classList.add('open');
      sfx.pop();
      sayIds([PEEKV[a]]);
      const r = livDoor.getBoundingClientRect();
      burst(r.left + r.width / 2, r.top + r.height * 0.45, 8, '❤️');
    }, Math.max(850, durMs - 220));
  });

  // ============================================================
  // 2. STREET SCENE
  // ============================================================
  const streetScene = $('street-scene');
  const VEH = {
    car:    { img: 'car',        word: 'car',    fx: 'honk',  ground: true,  w: 26, bottom: '12%' },
    bus:    { img: 'bus',        word: 'bus',    fx: 'honk',  ground: true,  w: 30, bottom: '11.5%' },
    fire:   { img: 'fire-truck', word: 'fire',   fx: 'siren', ground: true,  w: 32, bottom: '11%' },
    police: { img: 'police-car', word: 'police', fx: 'siren', ground: true,  w: 27, bottom: '12%' },
    plane:  { img: 'airplane',   word: 'plane',  fx: 'whoosh',ground: false, w: 28, bottom: '58%' }
  };
  // rain drops
  (function buildRain(){
    const box = $('st-rain');
    for (let i = 0; i < 26; i++) {
      const d = document.createElement('span');
      d.className = 'rdrop';
      d.style.left = (Math.random() * 100) + '%';
      d.style.animationDuration = (0.65 + Math.random() * 0.5) + 's';
      d.style.animationDelay = (-Math.random() * 1.5) + 's';
      d.style.opacity = 0.5 + Math.random() * 0.5;
      box.appendChild(d);
    }
  })();
  $$('.st-veh').forEach(btn => {
    btn.addEventListener('click', (e) => {
      const k = btn.dataset.veh, v = VEH[k]; if (!v) return;
      const img = document.createElement('img');
      img.src = `tiles/${v.img}.webp`; img.alt = WORD[v.word][0]; img.className = 'zoom-veh' + (v.ground ? '' : ' plane');
      img.style.width = v.w + '%';
      img.style.bottom = v.bottom;
      streetScene.appendChild(img);
      const W = streetScene.clientWidth;
      const frames = v.ground
        ? [ { transform: `translateX(${-0.45 * W}px)` }, { transform: `translateX(${1.18 * W}px)` } ]
        : [ { transform: `translateX(${-0.45 * W}px) translateY(0) rotate(-4deg)` }, { transform: `translateX(${0.55 * W}px) translateY(-6%) rotate(2deg)` }, { transform: `translateX(${1.22 * W}px) translateY(3%) rotate(-2deg)` } ];
      const anim = img.animate(frames, { duration: v.ground ? 2500 : 2800, easing: 'cubic-bezier(.3,.5,.5,1)' });
      anim.onfinish = () => img.remove();
      if (v.fx === 'honk') { sfx.honk(); setTimeout(() => sfx.honk(), 650); }
      else if (v.fx === 'siren') sfx.siren();
      else sfx.whoosh();
      sayIds([V.BEEP, voiceFiles[WORD[v.word][0] + '|' + WORD[v.word][1]]]);
      burst(e.clientX, e.clientY, 5);
    });
  });
  // Traffic light (street)
  let stLight = 0;
  const stLightBox = $('st-light');
  function setStLight(i, speak = true){
    stLight = i;
    stLightBox.querySelector('.red').classList.toggle('on', i === 0);
    stLightBox.querySelector('.yellow').classList.toggle('on', i === 1);
    stLightBox.querySelector('.green').classList.toggle('on', i === 2);
    if (!speak) return;
    if (i === 0) { sfx.low(); sayIds([V.RED]); }
    else if (i === 1) { sfx.tick(); setTimeout(() => sfx.tick(), 110); }
    else { sfx.chime(); sayIds([V.GREEN]); }
  }
  stLightBox.addEventListener('click', () => setStLight((stLight + 1) % 3));

  // Weather
  const WEATHER_INFO = {
    sun: ['sun', () => sfx.chime()],
    cloud: ['cloud', () => sfx.whoosh()],
    rain: ['rain', () => { noise(1.2, 1500, 900, 0.16, 0, 0.7); setTimeout(() => noise(1.0, 1400, 800, 0.12, 0, 0.7), 400); }],
    rainbow: ['rainbow', () => sfx.tada()]
  };
  function setWeather(w){
    if (!WEATHER_INFO[w]) return;
    streetScene.classList.remove('w-cloud', 'w-rain', 'w-rainbow');
    if (w !== 'sun') streetScene.classList.add('w-' + w);
    $$('.wbtn').forEach(b => b.classList.toggle('on', b.dataset.w === w));
    const [wordKey, fxFn] = WEATHER_INFO[w];
    fxFn();
    sayWord(wordKey);
  }
  $$('.wbtn').forEach(b => b.addEventListener('click', (e) => { setWeather(b.dataset.w); burst(e.clientX, e.clientY, 5); }));

  // ============================================================
  // 3. FOREST SCENE — tap tree → apples drop → drag an apple to a mouth
  // ============================================================
  const forestScene = $('forest-scene');
  const foTree = $('fo-tree');
  const foApples = $$('.fo-apple');
  const foDots = $$('.fo-dot');
  const foAnimals = $$('.fo-animal');
  let foState = 'tree', foGot = 0, foResetTimer = null;
  const ANIMAL_PHRASE = { rabbit:'깡충깡충!', bear:'어흥! 포근해요', elephant:'뿌우~ 긴 코!', lion:'어흥! 멋져요', frog:'개굴개굴 점프!', duck:'꽥꽥 헤엄쳐요' };
  const ANIMAL_SFX = { rabbit(){ sfx.hop(); }, bear(){ sfx.growl(); }, elephant(){ sfx.trumpet(); }, lion(){ sfx.roar(); }, frog(){ sfx.croak(); setTimeout(() => sfx.hop(), 200); }, duck(){ sfx.quack(); } };
  function foReset(){
    clearTimeout(foResetTimer);
    foState = 'tree'; foGot = 0;
    forestScene.classList.remove('dropped', 'hide-cue');
    foTree.classList.add('hint');
    foApples.forEach(a => {
      a.classList.remove('got', 'dragging', 'glow');
      a.style.cssText = '';
    });
    foAnimals.forEach(an => an.classList.remove('hover', 'chomp', 'jump', 'wiggle'));
    $$('.fo-crunch', forestScene).forEach(c => c.remove());
    foDots.forEach(d => d.classList.remove('on'));
  }
  foTree.addEventListener('click', () => {
    if (foState === 'tree') {
      foTree.classList.remove('shake'); void foTree.offsetWidth; foTree.classList.add('shake');
      sfx.thud(); sayWord('apple');
      setTimeout(() => {
        if (foState !== 'tree') return;
        foTree.classList.remove('hint');
        forestScene.classList.add('dropped'); foState = 'fallen';
        foApples.forEach(a => a.classList.add('glow'));
        sfx.hop(); setTimeout(() => sfx.thud(), 380); setTimeout(() => sfx.thud(), 500);
        toast('사과를 동물 입에 끌어다 줘 봐요! 🍎');
      }, 420);
    } else if (foState === 'done') {
      foReset();
    } else if (foState === 'fallen') {
      foTree.classList.remove('shake'); void foTree.offsetWidth; foTree.classList.add('shake');
      sfx.thud();
    }
  });
  function foAnimalAt(appleEl){
    const r = appleEl.getBoundingClientRect();
    const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
    let best = null, bestD = 1e9;
    foAnimals.forEach(an => {
      const a = an.getBoundingClientRect();
      const inside = cx > a.left - a.width * 0.2 && cx < a.right + a.width * 0.2 && cy > a.top - a.height * 0.15 && cy < a.bottom + a.height * 0.2;
      if (!inside) return;
      const d = Math.hypot(cx - (a.left + a.width / 2), cy - (a.top + a.height * 0.45));
      if (d < bestD) { bestD = d; best = an; }
    });
    return best;
  }
  function foFeed(appleEl, animalEl){
    const k = animalEl.dataset.animal;
    appleEl.classList.add('got');
    appleEl.classList.remove('dragging', 'glow');
    appleEl.style.cssText = '';
    foGot++;
    if (foDots[foGot - 1]) foDots[foGot - 1].classList.add('on');
    const r = animalEl.getBoundingClientRect();
    animalEl.classList.remove('jump', 'wiggle', 'chomp'); void animalEl.offsetWidth; animalEl.classList.add('chomp');
    if (ANIMAL_SFX[k] && k !== 'elephant' && k !== 'lion' && k !== 'bear') ANIMAL_SFX[k]();
    sfx.gulp();
    burst(r.left + r.width / 2, r.top + r.height * 0.42, 8, '❤️');
    burst(r.left + r.width / 2, r.top + r.height * 0.3, 5, '🍎');
    const c = document.createElement('div');
    c.className = 'fo-crunch';
    c.textContent = rnd(['아삭아삭!', '냠냠! 아삭!', '맛있어! 아삭!']);
    c.style.left = Math.max(4, Math.min(innerWidth - 110, r.left + r.width / 2 - 42)) + 'px';
    c.style.top = Math.max(60, r.top - 6) + 'px';
    forestScene.appendChild(c);
    setTimeout(() => c.remove(), 1000);
    if (foGot >= 3) {
      foState = 'done';
      sayIds([V.PRAISE, V.SUPER], { delay: 0.25 });
      confetti(70);
      setTimeout(() => { sfx.tada(); confettiBurst(r.left + r.width / 2, r.top + r.height * 0.4, 30); }, 260);
      foResetTimer = setTimeout(foReset, 4200);
    } else {
      sayIds([V.PRAISE]);
    }
  }
  foApples.forEach(a => {
    a.addEventListener('pointerdown', (e) => {
      if (foState !== 'fallen' || a.classList.contains('got')) return;
      e.preventDefault();
      const r = a.getBoundingClientRect();
      const sr = forestScene.getBoundingClientRect();
      a.classList.add('dragging');
      a.classList.remove('glow');
      forestScene.classList.add('hide-cue');
      a._w = r.width;
      a._ox = e.clientX - r.left; a._oy = e.clientY - r.top;
      a._sx = sr.left; a._sy = sr.top;
      a.style.left = (r.left - sr.left) + 'px';
      a.style.top = (r.top - sr.top) + 'px';
      a.style.bottom = 'auto';
      a.style.width = r.width + 'px';
      try { a.setPointerCapture && a.setPointerCapture(e.pointerId); } catch {}
      sfx.pop();
    });
    a.addEventListener('pointermove', (e) => {
      if (!a.classList.contains('dragging')) return;
      const x = e.clientX - a._sx - a._ox;
      const y = e.clientY - a._sy - a._oy;
      a.style.left = x + 'px'; a.style.top = y + 'px';
      const over = foAnimalAt(a);
      foAnimals.forEach(an => an.classList.toggle('hover', an === over));
    });
    const end = (e) => {
      if (!a.classList.contains('dragging')) return;
      a.classList.remove('dragging');
      foAnimals.forEach(an => an.classList.remove('hover'));
      const target = foAnimalAt(a);
      if (target) { foFeed(a, target); return; }
      // spring back to its grass spot
      a.style.transition = 'opacity .16s ease, transform .16s ease';
      a.style.opacity = '0'; a.style.transform = 'scale(.85)';
      sfx.low();
      setTimeout(() => { a.style.cssText = ''; }, 180);
    };
    a.addEventListener('pointerup', end);
    a.addEventListener('pointercancel', end);
  });
  foAnimals.forEach(el => el.addEventListener('click', (e) => {
    if (el.classList.contains('chomp')) return;
    const k = el.dataset.animal; if (!WORD[k]) return;
    const cls = (k === 'duck' || k === 'frog') ? 'wiggle' : 'jump';
    el.classList.remove('jump', 'wiggle'); void el.offsetWidth; el.classList.add(cls);
    if (ANIMAL_SFX[k]) ANIMAL_SFX[k]();
    burst(e.clientX, e.clientY, 7, (k === 'lion' || k === 'bear') ? '★' : '❤️');
    speakItemWithPhrase(WORD[k][0], WORD[k][1], ANIMAL_PHRASE[k]);
  }));

  // ============================================================
  // 4. HOT CUP MISSION — swipe/blow across the steam to cool it
  // ============================================================
  const hotScene = $('hot-scene'), hotCup = $('hot-cup'), hotResetBtn = $('hot-reset'), hotStage = $('hot-stage');
  const hotWisps = $$('#hot-steam .steam');
  const hotFill = $('hot-fill'), hotHint = $('hot-hint');
  const HOT_N = hotWisps.length;
  let hotHeat = [], hotDone = false, hotTimer = null, hotDown = false, hotLast = null, hotSaid = false, hotSfxAt = 0;
  function hotRender(){
    const t = hotHeat.reduce((a, b) => a + b, 0) / Math.max(1, HOT_N);
    hotFill.style.width = Math.max(0, Math.round(t * 100)) + '%';
    hotWisps.forEach((w, i) => {
      const h = Math.max(0, Math.min(1, hotHeat[i]));
      w.style.opacity = String(Math.round(h * 95) / 100);
      w.style.transform = `translate(${Math.round(w._px || 0)}px, ${Math.round((w._py || 0) - (1 - h) * 26)}px) scale(${(0.55 + 0.45 * h).toFixed(2)}) rotate(${Math.round(w._pr || 0)}deg)`;
    });
    return t;
  }
  function hotReset(){
    clearTimeout(hotTimer);
    hotHeat = new Array(HOT_N).fill(1);
    hotWisps.forEach(w => { w._px = 0; w._py = 0; w._pr = 0; });
    hotDone = false; hotSaid = false; hotDown = false; hotLast = null;
    hotScene.classList.remove('cool', 'swiping'); hotCup.classList.remove('cool');
    hotResetBtn.classList.remove('show');
    hotHint.textContent = '김 위를 후~ 쓸어서 식혀요!';
    hotRender();
  }
  function hotCool(){
    if (hotDone) return;
    hotDone = true; hotDown = false;
    hotHeat = hotHeat.map(() => 0);
    hotRender();
    hotScene.classList.add('cool'); hotCup.classList.add('cool');
    hotHint.textContent = '시원해졌어요! ❄️';
    sfx.cool(); celebrate();
    sayIds([V.COOL, V.PRAISE, V.SUPER], { delay: 0.2 });
    hotTimer = setTimeout(() => hotResetBtn.classList.add('show'), 1300);
  }
  function hotBlowAt(cx, cy, vx, vy){
    if (hotDone) return;
    const sr = hotStage.getBoundingClientRect();
    const px = cx - sr.left, py = cy - sr.top;
    let hitAny = false;
    hotWisps.forEach((w, i) => {
      const wr = w.parentElement.getBoundingClientRect();
      const wx = wr.left - sr.left + wr.width / 2, wy = wr.top - sr.top + wr.height / 2;
      const d = Math.hypot(px - wx, py - wy);
      if (d < Math.max(72, sr.width * 0.24)) {
        hitAny = true;
        hotHeat[i] = Math.max(0, hotHeat[i] - 0.08);
        w._px = (w._px || 0) + Math.max(-24, Math.min(24, vx * 0.5));
        w._py = (w._py || 0) + Math.max(-18, Math.min(12, vy * 0.4));
        w._pr = (w._pr || 0) + (vx >= 0 ? 1 : -1) * 8;
        if (hotHeat[i] <= 0.01) { w._px += Math.max(-40, Math.min(40, vx)); w._py -= 14; }
      }
    });
    if (!hitAny) return;
    if (!hotSaid) { hotSaid = true; sayIds([V.BLOW]); }
    const now = performance.now();
    if (now - hotSfxAt > 260) { hotSfxAt = now; sfx.blow(); }
    hotRender();
    if (hotHeat.every(h => h <= 0.05)) hotCool();
  }
  function hotTap(cx, cy){
    if (hotDone) return;
    // gentle tap support for tiny fingers: cools a bit of every wisp
    hotWisps.forEach((w, i) => {
      hotHeat[i] = Math.max(0, hotHeat[i] - 0.11);
      w._px = (w._px || 0) + rnd([-12, -6, 6, 12]);
      w._py = (w._py || 0) - 8;
    });
    if (!hotSaid) { hotSaid = true; sayIds([V.BLOW]); }
    if (Math.random() < 0.5) sfx.blow();
    burst(cx, cy, 5, '💨');
    hotRender();
    if (hotHeat.every(h => h <= 0.05)) hotCool();
  }
  hotReset();
  hotStage.addEventListener('pointerdown', (e) => {
    if (hotDone) return;
    hotScene.classList.add('swiping');
    hotDown = true;
    hotLast = { x: e.clientX, y: e.clientY };
    if (e.target.closest('#hot-cup')) hotTap(e.clientX, e.clientY);
  });
  hotStage.addEventListener('pointermove', (e) => {
    if (!hotDown || hotDone || !hotLast) return;
    const dx = e.clientX - hotLast.x, dy = e.clientY - hotLast.y;
    if (Math.hypot(dx, dy) < 18) return;
    hotLast = { x: e.clientX, y: e.clientY };
    hotBlowAt(e.clientX, e.clientY, dx, dy);
  });
  const hotEnd = () => { hotDown = false; hotLast = null; };
  window.addEventListener('pointerup', hotEnd);
  window.addEventListener('pointercancel', hotEnd);
  hotResetBtn.addEventListener('click', hotReset);

  // ============================================================
  // 5. CROSSWALK MISSION
  // ============================================================
  const cwLightBox = $('cw-light'), cwRabbit = $('cw-rabbit'), cwHint = $('cw-hint'), cwResetBtn = $('crosswalk-reset');
  let cwLight = 0, cwState = 'wait', cwTimer = null;
  function cwCueSync(){
    const ready = cwState === 'wait' && cwLight === 2;
    cwRabbit.classList.toggle('ready', ready);
    cwLightBox.classList.toggle('hint', cwState === 'wait' && cwLight !== 2);
  }
  function cwSetLight(i, speak = true){
    cwLight = i;
    cwLightBox.querySelector('.red').classList.toggle('on', i === 0);
    cwLightBox.querySelector('.yellow').classList.toggle('on', i === 1);
    cwLightBox.querySelector('.green').classList.toggle('on', i === 2);
    if (cwState === 'wait') cwHint.textContent = i === 2 ? '토끼를 눌러 건너요!' : '신호등을 눌러요!';
    cwCueSync();
    if (!speak) return;
    if (i === 0) { sfx.low(); sayIds([V.RED]); }
    else if (i === 1) { sfx.tick(); setTimeout(() => sfx.tick(), 110); }
    else { sfx.chime(); sayIds([V.GREEN]); }
  }
  function cwReset(){
    clearTimeout(cwTimer);
    cwState = 'wait';
    cwRabbit.classList.remove('walking', 'ready');
    cwResetBtn.classList.remove('show');
    cwHint.style.display = '';
    cwSetLight(0, false);
    cwCueSync();
  }
  cwLightBox.addEventListener('click', () => { if (cwState === 'crossing') return; if (cwState === 'crossed') { cwReset(); return; } cwSetLight((cwLight + 1) % 3); });
  cwRabbit.addEventListener('click', (e) => {
    if (cwState === 'crossing') return;
    if (cwState === 'crossed') { cwReset(); return; }
    if (cwLight !== 2) {
      cwRabbit.classList.remove('shakeit'); void cwRabbit.offsetWidth; cwRabbit.classList.add('shakeit');
      sfx.buzz(); sayIds([V.RED]);
      burst(e.clientX, e.clientY, 4, '✋');
      return;
    }
    cwState = 'crossing';
    cwCueSync();
    cwHint.textContent = '건너요! 🐰';
    cwRabbit.classList.add('walking');
    sfx.chime();
    cwTimer = setTimeout(() => {
      cwState = 'crossed';
      cwRabbit.classList.remove('walking');
      cwCueSync();
      cwHint.textContent = '잘 건넜어요! 🎉';
      celebrate();
      sayIds([V.PRAISE, V.SUPER]);
      cwResetBtn.classList.add('show');
    }, 1950);
  });
  cwResetBtn.addEventListener('click', cwReset);

  // ============================================================
  // 6. WASH HANDS MISSION — scrub/rub gesture paints foam
  // ============================================================
  const washScene = $('wash-scene'), washResetBtn = $('wash-reset'), washStage = $('wash-stage');
  const washFill = $('wash-fill'), washFoam = $('wash-foam'), washHint = $('wash-hint'), washRinse = $('wash-rinse');
  let washPct = 0, washDone = false, washScrubbing = false, washLastPt = null, washTimer = null, washLastFoam = 0, washSaid = false;
  (function buildRinse(){
    const drops = ['💧','💦','💧','💦','💧','💦','💧','💦'];
    drops.forEach((d, i) => {
      const sp = document.createElement('span');
      sp.textContent = d;
      sp.style.left = (3 + i * 12.5 + Math.random() * 5) + '%';
      sp.style.animationDelay = (Math.random() * 0.7) + 's';
      washRinse.appendChild(sp);
    });
  })();
  function washSetPct(p){
    washPct = Math.max(0, Math.min(100, p));
    washFill.style.width = washPct.toFixed(1) + '%';
  }
  function washReset(){
    clearTimeout(washTimer);
    washDone = false; washScrubbing = false; washLastPt = null; washSaid = false;
    washSetPct(0);
    washScene.classList.remove('clean', 'rinsing', 'scrubbing');
    washFoam.classList.remove('rinsing');
    washFoam.innerHTML = '';
    washResetBtn.classList.remove('show');
    washHint.textContent = '손을 쓱쓱 문질러요!';
  }
  function spawnFoam(x, y, big){
    const r = washStage.getBoundingClientRect();
    const px = x - r.left, py = y - r.top;
    const size = big ? 34 + Math.random() * 16 : 14 + Math.random() * 24;
    const el = document.createElement('span');
    el.className = 'foam';
    el.style.left = (px + (Math.random() - 0.5) * 24) + 'px';
    el.style.top = (py + (Math.random() - 0.5) * 24) + 'px';
    el.style.width = size.toFixed(0) + 'px'; el.style.height = size.toFixed(0) + 'px';
    washFoam.appendChild(el);
    while (washFoam.children.length > 90) washFoam.firstChild.remove();
  }
  function washFinish(){
    if (washDone) return;
    washDone = true; washScrubbing = false;
    washHint.textContent = '🚿 헹궈요!';
    washScene.classList.add('rinsing');
    washFoam.classList.add('rinsing');
    sfx.whoosh(); setTimeout(() => sfx.cool(), 350);
    washTimer = setTimeout(() => {
      washScene.classList.remove('rinsing');
      washScene.classList.add('clean');
      washFoam.innerHTML = '';
      sfx.tada(); celebrate();
      sayIds([V.CLEAN, V.PRAISE, V.SUPER], { delay: 0.2 });
      washHint.textContent = '깨끗해졌어요! ✨';
      washTimer = setTimeout(() => washResetBtn.classList.add('show'), 900);
    }, 1100);
  }
  function washGain(amount){
    if (washDone) return;
    washSetPct(washPct + amount);
    if (washPct >= 100) washFinish();
  }
  washStage.addEventListener('pointerdown', (e) => {
    if (washDone) return;
    e.preventDefault();
    washScrubbing = true;
    washScene.classList.add('scrubbing');
    washLastPt = { x: e.clientX, y: e.clientY };
    if (!washSaid) { washSaid = true; sayIds(['w089']); }
    spawnFoam(e.clientX, e.clientY, true);
    sfx.bubbleUp();
    burst(e.clientX, e.clientY, 4, '🫧');
    washGain(3);
  });
  washStage.addEventListener('pointermove', (e) => {
    if (!washScrubbing || washDone) return;
    if (!washLastPt) { washLastPt = { x: e.clientX, y: e.clientY }; return; }
    const dx = e.clientX - washLastPt.x, dy = e.clientY - washLastPt.y;
    const dist = Math.hypot(dx, dy);
    if (dist < 1) return;
    washLastPt = { x: e.clientX, y: e.clientY };
    const now = performance.now();
    if (now - washLastFoam > 34) { washLastFoam = now; spawnFoam(e.clientX, e.clientY, false); }
    if (Math.random() < 0.18) sfx.bubbleUp();
    washGain(Math.min(8, 1.4 + dist * 0.06));
  });
  const washEnd = () => { washScrubbing = false; washLastPt = null; };
  window.addEventListener('pointerup', washEnd);
  window.addEventListener('pointercancel', washEnd);
  washResetBtn.addEventListener('click', washReset);

  // ============================================================
  // 7. SEATBELT MISSION — drag the buckle into the latch (딸깍!)
  // ============================================================
  const beltScene = $('seatbelt-scene'), beltRow = $('belt-row'), beltTongue = $('belt-tongue'), beltRail = $('belt-rail'), beltSlot = $('belt-slot');
  const beltCar = $('belt-car'), beltHint = $('belt-hint'), beltResetBtn = $('seatbelt-reset');
  const beltDots = $$('#seatbelt-progress .m-dot');
  let beltState = 'open', beltMaxDx = 0, beltDx = 0, beltDragging = false, beltStartX = 0, beltStartDx = 0, beltMoved = 0;
  let beltTimers = [], beltAnim = null;
  function beltLayout(){
    const max = Math.max(40, beltRail.clientWidth - beltTongue.offsetWidth);
    beltMaxDx = max;
    if (beltState === 'open' && !beltDragging) {
      beltDx = beltMaxDx;
      beltTongue.style.transform = `translateX(${beltDx}px)`;
    }
  }
  function beltReset(){
    beltTimers.forEach(clearTimeout); beltTimers = [];
    if (beltAnim) { try { beltAnim.cancel(); } catch {} beltAnim = null; }
    beltState = 'open'; beltDragging = false; beltMoved = 0;
    beltRow.classList.remove('snapped'); beltRow.classList.add('idle');
    beltSlot.classList.remove('lit');
    beltCar.style.display = 'none'; beltCar.style.transform = '';
    beltDots.forEach(d => d.classList.remove('on'));
    beltTongue.querySelector('.bt-ic').textContent = '🔒';
    beltTongue.style.transition = '';
    beltHint.textContent = '벨트를 끌어다 딸깍!';
    beltResetBtn.classList.remove('show');
    beltLayout();
    requestAnimationFrame(beltLayout);
  }
  function beltSnap(cx, cy){
    if (beltState !== 'open') return;
    beltState = 'snapped'; beltDragging = false;
    beltRow.classList.remove('idle'); beltRow.classList.add('snapped');
    beltSlot.classList.add('lit');
    beltTongue.style.transition = 'transform .16s cubic-bezier(.34,1.6,.64,1)';
    beltDx = -8;
    beltTongue.style.transform = `translateX(${beltDx}px)`;
    beltTongue.querySelector('.bt-ic').textContent = '🔓';
    sfx.snap(); sfx.click();
    sayIds([V.BELT]);
    beltDots[0].classList.add('on');
    beltHint.textContent = '딸깍! 안전벨트!';
    burst(cx, cy, 8, '✨');
    beltTimers.push(setTimeout(() => {
      beltDots[1].classList.add('on');
      beltCar.style.display = 'block';
      const W = beltScene.clientWidth;
      beltAnim = beltCar.animate([
        { transform: `translateX(${-0.35 * W}px)` },
        { transform: `translateX(${1.18 * W}px)` }
      ], { duration: 2200, easing: 'cubic-bezier(.3,.5,.5,1)' });
      sfx.honk(); setTimeout(() => sfx.honk(), 600);
      beltHint.textContent = '부릉부릉! 안전하게 출발!';
    }, 650));
    beltTimers.push(setTimeout(() => {
      celebrate();
      sayIds([V.PRAISE, V.SUPER]);
      beltResetBtn.classList.add('show');
    }, 1450));
  }
  beltTongue.addEventListener('pointerdown', (e) => {
    if (beltState !== 'open') return;
    e.preventDefault();
    beltDragging = true; beltMoved = 0;
    beltStartX = e.clientX; beltStartDx = beltDx;
    beltTongue.style.transition = 'none';
    beltTongue.style.cursor = 'grabbing';
    try { beltTongue.setPointerCapture && beltTongue.setPointerCapture(e.pointerId); } catch {}
  });
  beltTongue.addEventListener('pointermove', (e) => {
    if (!beltDragging || beltState !== 'open') return;
    const dxMove = e.clientX - beltStartX;
    beltMoved = Math.max(beltMoved, Math.abs(dxMove));
    let nd = beltStartDx + dxMove;
    // soft elastic resistance at the far end
    if (nd > beltMaxDx) nd = beltMaxDx + (nd - beltMaxDx) * 0.15;
    if (nd < -12) nd = -12 + (nd + 12) * 0.2;
    nd = Math.max(-12, Math.min(beltMaxDx + 16, nd));
    beltDx = nd;
    beltTongue.style.transform = `translateX(${beltDx.toFixed(1)}px) rotate(${Math.max(-8, Math.min(8, dxMove * 0.025)).toFixed(1)}deg)`;
    beltSlot.classList.toggle('lit', beltDx < beltMaxDx * 0.16);
    if (beltDx < beltMaxDx * 0.16 && Math.random() < 0.25) sfx.tick();
  });
  const beltPointerEnd = (e) => {
    if (!beltDragging) return;
    beltDragging = false;
    beltTongue.style.cursor = '';
    if (beltState !== 'open') return;
    if (beltDx < beltMaxDx * 0.22 || beltMoved < 8) {
      // reached the latch, or a gentle tap for tiny fingers
      beltSnap(e.clientX, e.clientY);
      return;
    }
    beltTongue.style.transition = 'transform .34s cubic-bezier(.34,1.5,.64,1)';
    beltDx = beltMaxDx;
    beltTongue.style.transform = `translateX(${beltDx}px)`;
    beltSlot.classList.remove('lit');
    sfx.low();
    toast('벨트를 왼쪽 딸깍 자리까지 끌어 주세요!');
  };
  beltTongue.addEventListener('pointerup', beltPointerEnd);
  beltTongue.addEventListener('pointercancel', beltPointerEnd);
  beltResetBtn.addEventListener('click', beltReset);
  window.addEventListener('resize', () => { if (currentApp === 'seatbelt') beltLayout(); });

  // ============================================================
  // 8. SWITCH & DOORS
  // ============================================================
  const doorsScene = $('doors-scene');
  let doorsDark = false;
  $('big-switch').addEventListener('click', (e) => {
    doorsDark = !doorsDark;
    doorsScene.classList.toggle('dark', doorsDark);
    sfx.click();
    if (doorsDark) { sfx.lullaby(); sayIds([V.NIGHT]); }
    else { sfx.dingdong(); sayIds([V.LIGHTON]); }
    burst(e.clientX, e.clientY, 6, doorsDark ? '⭐' : '💡');
  });
  $$('.knock-door').forEach(door => {
    const img = door.querySelector('img');
    door.addEventListener('click', (e) => {
      if (door.classList.contains('open')) { door.classList.remove('open'); sfx.pop(); return; }
      door.classList.remove('knock'); void door.offsetWidth; door.classList.add('knock');
      sfx.knock(); sayIds([V.KNOCK]);
      const m = mode();
      const durMs = ((voiceSprites[m] && voiceSprites[m][V.KNOCK]) ? voiceSprites[m][V.KNOCK][1] : 1.6) * 1000;
      setTimeout(() => {
        if (door.classList.contains('open')) return;
        let a = rnd(PEEK_ANIMALS); if (img.dataset.a === a) a = rnd(PEEK_ANIMALS);
        img.dataset.a = a; img.src = `tiles/${a}.webp`;
        door.classList.add('open');
        sfx.pop();
        sayIds([PEEKV[a]]);
        const r = door.getBoundingClientRect();
        burst(r.left + r.width / 2, r.top + r.height * 0.4, 8, '❤️');
      }, Math.max(850, durMs - 220));
    });
  });

  // ============================================================
  // 9. BALLOON
  // ============================================================
  const balloonBtn = $('balloon');
  const balloonDots = $$('#balloon-progress .m-dot');
  const BALLOON_COLORS = [['#FF9FB4','#F25C7C'],['#FFC56B','#F09B2E'],['#8FE3B4','#3DBE7E'],['#8FCBFF','#4B9BE8'],['#C9B2FF','#8E72E8'],['#FFB3DC','#E86BA8']];
  let bLevel = 0, bColor = 0, bBusy = false, bTimer = null;
  function setBalloonColor(i){
    const [c1, c2] = BALLOON_COLORS[i % BALLOON_COLORS.length];
    balloonBtn.style.setProperty('--b1', c1);
    balloonBtn.style.setProperty('--b2', c2);
  }
  function balloonReset(){
    clearTimeout(bTimer);
    bLevel = 0; bBusy = false;
    balloonBtn.style.setProperty('--sc', 1);
    balloonBtn.style.opacity = '1';
    balloonBtn.style.pointerEvents = 'auto';
    balloonDots.forEach(d => d.classList.remove('on'));
    setBalloonColor(bColor);
  }
  balloonBtn.addEventListener('click', (e) => {
    if (bBusy) return;
    bLevel++;
    if (bLevel <= 4) {
      const sc = [1, 1.28, 1.56, 1.86][bLevel - 1];
      balloonBtn.style.setProperty('--sc', sc);
      if (balloonDots[bLevel - 1]) balloonDots[bLevel - 1].classList.add('on');
      balloonBtn.classList.remove('boing'); void balloonBtn.offsetWidth; balloonBtn.classList.add('boing');
      sfx.balloonPitch(bLevel);
      burst(e.clientX, e.clientY, 4, '✨');
    } else {
      bBusy = true;
      if (balloonDots[4]) balloonDots[4].classList.add('on');
      sfx.popBig();
      sayIds([V.POP]);
      balloonBtn.style.opacity = '0';
      celebrate(e.clientX, e.clientY);
      bTimer = setTimeout(() => { bColor++; balloonReset(); }, 650);
    }
  });
  setBalloonColor(0);

  // ============================================================
  // 10. XYLOPHONE
  // ============================================================
  const xyloWrapEl = $('xylo-wrap'), xyloNoteEl = $('xylo-note'), xyloScreen = $('app-xylo');
  let xDown = false, xLast = null;
  XYLO.forEach(x => {
    const bar = document.createElement('div');
    bar.className = 'xylo-bar';
    bar.style.background = x.c;
    bar.innerHTML = `<span class="xylo-rivet"></span><span>${x.n}</span><span class="xylo-rivet"></span>`;
    const hit = (ev) => {
      bar.classList.add('hit');
      xyloScreen.style.background = x.c;
      xyloNoteEl.textContent = x.n;
      tone(x.f, 0.38, 'triangle', 0.26);
      burst(ev.clientX || innerWidth / 2, ev.clientY || innerHeight / 2, 5, '🎵');
      setTimeout(() => bar.classList.remove('hit'), 150);
    };
    bar.addEventListener('pointerdown', (e) => { xDown = true; xLast = bar; hit(e); });
    bar.addEventListener('pointerenter', (e) => { if (xDown && xLast !== bar) { xLast = bar; hit(e); } });
    xyloWrapEl.appendChild(bar);
  });
  window.addEventListener('pointerup', () => { xDown = false; xLast = null; });

  // ============================================================
  // 11. PAINT
  // ============================================================
  const canvas = $('paint-canvas');
  const ctx = canvas.getContext('2d');
  let pColor = CRAYONS[0], pStamp = null, drawing = false, lastPt = null;
  function resizeCanvas(){
    const r = canvas.parentElement.getBoundingClientRect();
    if (!r.width || !r.height) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    if (canvas.width === Math.floor(r.width * dpr)) return;
    canvas.width = Math.floor(r.width * dpr); canvas.height = Math.floor(r.height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  }
  window.addEventListener('resize', () => { if (currentApp === 'paint') resizeCanvas(); });
  const cRow = $('crayon-row');
  CRAYONS.forEach((c, i) => {
    const b = document.createElement('button');
    b.className = 'crayon-btn' + (i === 0 ? ' active' : '');
    b.style.background = c;
    b.setAttribute('aria-label', '크레용');
    b.addEventListener('click', () => {
      pColor = c; pStamp = null;
      $$('.crayon-btn').forEach(x => x.classList.remove('active'));
      b.classList.add('active');
      $('mode-draw').classList.add('active');
      $$('[data-stamp]').forEach(x => x.classList.remove('active'));
      sfx.pop();
    });
    cRow.appendChild(b);
  });
  $('mode-draw').addEventListener('click', () => {
    pStamp = null;
    $('mode-draw').classList.add('active');
    $$('[data-stamp]').forEach(x => x.classList.remove('active'));
  });
  $$('[data-stamp]').forEach(b => {
    b.addEventListener('click', () => {
      pStamp = b.dataset.stamp;
      $('mode-draw').classList.remove('active');
      $$('[data-stamp]').forEach(x => x.classList.remove('active'));
      b.classList.add('active');
    });
  });
  $('btn-clear-paint').addEventListener('click', () => {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    tone(480, 0.14, 'sine', 0.18, 250);
  });
  const getPt = (e) => { const r = canvas.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
  canvas.addEventListener('pointerdown', (e) => {
    const p = getPt(e);
    if (pStamp) {
      ctx.font = '52px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(pStamp, p.x, p.y); sfx.pop(); return;
    }
    drawing = true; lastPt = p;
    ctx.fillStyle = pColor; ctx.beginPath(); ctx.arc(p.x, p.y, 12, 0, Math.PI * 2); ctx.fill();
  });
  canvas.addEventListener('pointermove', (e) => {
    if (!drawing || pStamp || !lastPt) return;
    const p = getPt(e);
    ctx.strokeStyle = pColor; ctx.lineWidth = 24;
    ctx.beginPath(); ctx.moveTo(lastPt.x, lastPt.y); ctx.lineTo(p.x, p.y); ctx.stroke();
    lastPt = p;
  });
  window.addEventListener('pointerup', () => { drawing = false; lastPt = null; });

  // ============================================================
  // 12. COLOR TOUCH
  // ============================================================
  const colorStage = $('color-stage'), colorOrb = $('color-orb');
  let cIdx = 0;
  colorOrb.style.backgroundColor = COLORS[0].bg;
  colorStage.addEventListener('pointerdown', (e) => {
    cIdx = (cIdx + 1) % COLORS.length;
    const c = COLORS[cIdx];
    $('app-color').style.background = c.bg;
    $('color-name').textContent = c.name;
    $('color-en').textContent = c.en;
    colorOrb.style.backgroundColor = c.bg;
    tone(300 + cIdx * 56, 0.18, 'triangle', 0.24);
    speakItem(c.name, c.en.split(' · ')[0]);
    burst(e.clientX, e.clientY, 6);
  });

  // ============================================================
  // 13. BUBBLES
  // ============================================================
  const bubbleField = $('bubble-field'), bubbleCountEl = $('bubble-count');
  let bubbleCount = 0, lastSpawn = 0;
  function makeBubble(x = null, y = null){
    const r = bubbleField.getBoundingClientRect();
    if (!r.width) return;
    const size = 66 + Math.random() * 42;
    const el = document.createElement('div');
    el.className = 'soap-bubble';
    el.style.position = 'absolute';
    el.style.borderRadius = '50%';
    el.style.width = size + 'px'; el.style.height = size + 'px';
    el.style.background = `radial-gradient(circle at 35% 30%, rgba(255,255,255,0.9), hsla(${Math.random() * 360},80%,82%,0.75))`;
    el.style.border = '3px solid rgba(255,255,255,0.9)';
    el.style.boxShadow = 'inset -6px -8px 0 rgba(255,255,255,.35),0 6px 12px rgba(70,150,210,.2)';
    const b = { el, x: x !== null ? x - size / 2 : Math.random() * (r.width - size), y: y !== null ? y - size / 2 : r.height + 20, sp: 0.75 + Math.random() * 1.05, w: Math.random() * 6, size };
    el.addEventListener('pointerdown', (e) => {
      e.stopPropagation();
      bubbleCount++; bubbleCountEl.textContent = bubbleCount;
      burst(e.clientX, e.clientY, 6, '🫧');
      sfx.pop(); tone(460 + Math.random() * 340, 0.13, 'sine', 0.22, 960);
      el.remove(); activeBubbles = activeBubbles.filter(i => i !== b);
    });
    bubbleField.appendChild(el);
    activeBubbles.push(b);
  }
  bubbleField.addEventListener('pointerdown', (e) => {
    if (e.target !== bubbleField) return;
    const r = bubbleField.getBoundingClientRect();
    makeBubble(e.clientX - r.left, e.clientY - r.top);
    sfx.pop();
  });
  function bLoop(ts){
    if (!bubblesOn) return;
    if (ts - lastSpawn > 900 && activeBubbles.length < 11) { makeBubble(); lastSpawn = ts; }
    for (let i = activeBubbles.length - 1; i >= 0; i--) {
      const b = activeBubbles[i];
      b.y -= b.sp; b.w += 0.035;
      b.el.style.transform = `translate(${b.x + Math.sin(b.w) * 14}px, ${b.y}px)`;
      if (b.y < -b.size - 20) { b.el.remove(); activeBubbles.splice(i, 1); }
    }
    bRaf = requestAnimationFrame(bLoop);
  }
  function startBubbles(){
    bubblesOn = true; bubbleField.innerHTML = ''; activeBubbles = [];
    for (let i = 0; i < 4; i++) makeBubble(null, 180 + i * 90);
    lastSpawn = performance.now();
    bRaf = requestAnimationFrame(bLoop);
  }

  // ============================================================
  // 14-2. SAFETY HUB — danger cards
  // ============================================================
  const DANGERS = [
    { ko: '콘센트', en: 'Outlet · No, no!', img: 'tiles/safety-outlet.webp', bg: '#FFF0D1', say: '콘센트·가위·약은 안 돼요!', sfx: 'buzz' },
    { ko: '가위', en: 'Scissors · No, no!', emoji: '✂️', bg: '#FFE6EC', say: '만지지 않아요!', sfx: 'buzz' },
    { ko: '약', en: 'Medicine · No, no!', emoji: '💊', bg: '#E3F4FF', say: '위험할 땐 엄마·아빠!', sfx: 'low' }
  ];
  let dangerIdx = 0;
  function showDanger(i){
    dangerIdx = (i + DANGERS.length) % DANGERS.length;
    const d = DANGERS[dangerIdx];
    const pic = $('danger-pic');
    pic.style.setProperty('--dbg', d.bg);
    pic.innerHTML = d.img ? `<img src="${d.img}" alt="${d.ko}"/>` : `<span class="sc-emoji">${d.emoji}</span>`;
    $('danger-ko').textContent = d.ko;
    $('danger-en').textContent = d.en;
    $('danger-say').textContent = d.say + ' 손대지 말고 어른을 불러요!';
    if (sfx[d.sfx]) sfx[d.sfx]();
    sayPhrase(d.say);
  }
  $$('[data-danger]').forEach(btn => btn.addEventListener('click', (e) => {
    $('danger-overlay').classList.add('show');
    showDanger(0);
    burst(e.clientX, e.clientY, 6, '⚠️');
  }));
  $('danger-next').addEventListener('click', () => showDanger(dangerIdx + 1));
  $('danger-close').addEventListener('click', () => { $('danger-overlay').classList.remove('show'); sfx.pop(); });

  // ============================================================
  // 14. GALLERY
  // ============================================================
  function openGallery(key, customItems = null, customTitle = null, startIndex = 0){
    const g = GALLERIES[key];
    if (!g) return;
    const items = customItems || g.items;
    openApp('gallery');
    $('gallery-title').textContent = customTitle || g.title;
    $('app-gallery').classList.toggle('safety-mode', key === 'safety');
    const box = $('swipe-gallery');
    box.innerHTML = '';
    items.forEach((item, cardIndex) => {
      const s = document.createElement('div');
      s.className = 'gallery-slide';
      s.style.background = item.bg || '#FFFBF0';
      const visual = item.img ? `<img src="${item.img}" alt="${item.ko}">` : `<div class="g-emoji">${item.e}</div>`;
      const go = item.mission ? `<div class="g-go">▶ ${item.go || '놀이하러 가기'}</div>` : '';
      s.innerHTML = `${visual}<div class="g-ko">${item.ko}</div><div class="g-en">${item.en}</div><div class="g-phrase">${item.p || ''}</div>${go}`;
      s.addEventListener('click', (e) => {
        if (item.mission) { openApp(item.mission); return; }
        sfx.pop();
        if (item.p && (typeof phraseSprites !== 'undefined') && phraseSprites[item.p]) {
          speakItemWithPhrase(item.ko, item.en, item.p);
        } else {
          speakItem(item.ko, item.en);
        }
        if (item.sfx && sfx[item.sfx]) sfx[item.sfx]();
        burst(e.clientX, e.clientY, 7);
      });
      if (key === 'numbers') {
        const pieces = document.createElement('div'); pieces.className = 'count-pieces';
        let count = 0;
        for (let i = 0; i <= cardIndex; i++) {
          const b = document.createElement('button');
          b.setAttribute('aria-label', (i + 1) + '번째 사과');
          b.innerHTML = '<img src="tiles/apple.webp" alt="">';
          b.onclick = (event) => {
            event.stopPropagation();
            if (count === cardIndex + 1) { count = 0; for (const child of pieces.children) child.classList.remove('counted'); }
            if (!b.classList.contains('counted')) { b.classList.add('counted'); count++; }
            const part = items[count - 1]; if (part) speakItem(part.ko, part.en);
          };
          pieces.appendChild(b);
        }
        s.querySelector('.g-phrase').replaceWith(pieces);
      }
      box.appendChild(s);
    });
    box.scrollLeft = 0;
    let previous = startIndex;
    if (startIndex > 0) {
      requestAnimationFrame(() => {
        const slideW = (box.children[0] ? box.children[0].offsetWidth : 300) + 14;
        box.scrollLeft = startIndex * slideW;
      });
    }
    let snapSpeakTimer = null;
    box.onscroll = () => {
      clearTimeout(snapSpeakTimer);
      snapSpeakTimer = setTimeout(() => {
        const pos = Math.round(box.scrollLeft / ((box.children[0] ? box.children[0].offsetWidth : 300) + 14));
        if (pos !== previous && items[pos]) {
          previous = pos;
          const it = items[pos];
          if (it.p && (typeof phraseSprites !== 'undefined') && phraseSprites[it.p]) speakItemWithPhrase(it.ko, it.en, it.p);
          else speakItem(it.ko, it.en);
        }
      }, 140);
    };
    const first = items[startIndex] || items[0];
    if (first && !first.mission) {
      if (first.p && (typeof phraseSprites !== 'undefined') && phraseSprites[first.p]) speakItemWithPhrase(first.ko, first.en, first.p);
      else speakItem(first.ko, first.en);
    }
  }
  $$('[data-open-safety]').forEach(btn => btn.addEventListener('click', () => openGallery('safety', null, null, Number(btn.dataset.openSafety) || 0)));

  // ============================================================
  // 15. PHONE (normal dial + guided 119/112 practice)
  // ============================================================
  const phoneDisp = $('phone-display'), dialGrid = $('dial-grid');
  let dialed = '';
  let emgGuide = null;           // { num:'119'|'112', step:0..3 } while in guided practice
  const dialKeysByNum = {};
  function emgFormat(n){ return dialed + ' _'.repeat(Math.max(0, n - emgGuide.step)); }
  function emgGuideUpdate(){
    const phoneScreen = $('app-phone'), bar = $('emg-guide-bar'), txt = $('emg-guide-text');
    $$('.dial-key').forEach(k => k.classList.remove('guide-target'));
    $('btn-call').classList.remove('guide-target');
    if (!emgGuide) { phoneScreen.classList.remove('emg-guide'); txt.textContent = ''; return; }
    phoneScreen.classList.add('emg-guide');
    const isFire = emgGuide.num === '119';
    if (emgGuide.step < emgGuide.num.length) {
      const want = emgGuide.num[emgGuide.step];
      const key = dialKeysByNum[want];
      if (key) key.classList.add('guide-target');
      txt.textContent = (isFire ? '🚒' : '🚓') + ` 반짝이는 ${want}${want === '1' ? '을' : '를'} 눌러요!`;
    } else {
      $('btn-call').classList.add('guide-target');
      txt.textContent = '이제 초록 버튼을 눌러요!';
    }
  }
  function clearEmgGuide(){
    emgGuide = null;
    emgGuideUpdate();
    $('btn-call').classList.remove('wrong');
  }
  function startEmgGuide(num){
    stopSpeech();
    openApp('phone');
    dialed = '';
    emgGuide = { num: String(num), step: 0 };
    phoneDisp.textContent = '1 1 ' + (num === '119' ? '9' : '2');
    emgGuideUpdate();
    sfx.chime();
    sayIds([num === '119' ? 'w013' : 'w012']);  // 소방차 / 경찰차
  }
  DIAL_KEYS.forEach(([num, sub], i) => {
    const k = document.createElement('button');
    k.className = 'wood-btn dial-key';
    k.dataset.num = num;
    k.innerHTML = `<span>${num}</span><small>${sub}</small>`;
    dialKeysByNum[num] = k;
    k.addEventListener('click', (e) => {
      if (emgGuide) {
        const want = emgGuide.num[emgGuide.step];
        if (num === want) {
          dialed += num;
          emgGuide.step++;
          phoneDisp.textContent = emgFormat(emgGuide.num.length);
          tone(340 + i * 32, 0.12, 'sine', 0.24);
          speakItem(NUM_WORDS_KO[num] || num, sub);
          emgGuideUpdate();
          burst(e.clientX, e.clientY, 6, '✨');
          if (emgGuide.step >= emgGuide.num.length) { sfx.dingdong(); tone(880, 0.16, 'triangle', 0.2, null, 0.12); }
          return;
        }
        // wrong key: gentle friendly wiggle, target keeps glowing
        k.classList.remove('wrong'); void k.offsetWidth; k.classList.add('wrong');
        sfx.low(); tone(300, 0.1, 'sine', 0.12, 250);
        setTimeout(() => k.classList.remove('wrong'), 420);
        return;
      }
      if (dialed.length >= 11) dialed = '';
      dialed += num;
      phoneDisp.textContent = dialed;
      tone(340 + i * 32, 0.11, 'sine', 0.22);
      speakItem(NUM_WORDS_KO[num] || num, sub);
    });
    dialGrid.appendChild(k);
  });
  $('btn-dial-del').addEventListener('click', () => {
    if (emgGuide) {
      // guided mode: backspace steps the practice back one digit
      if (emgGuide.step > 0) { emgGuide.step--; dialed = dialed.slice(0, -1); phoneDisp.textContent = emgFormat(emgGuide.num.length); emgGuideUpdate(); }
      tone(260, 0.08, 'sine', 0.15);
      return;
    }
    dialed = dialed.slice(0, -1);
    phoneDisp.textContent = dialed || '누구를 부를까?';
    tone(260, 0.08, 'sine', 0.15);
  });
  const callOverlay = $('call-overlay');
  let emgCallTimers = [];
  function openEmgCall(num){
    const isFire = num === '119';
    emgCallTimers.forEach(clearTimeout); emgCallTimers = [];
    $('caller-pic').src = isFire ? 'tiles/fire-truck.webp' : 'tiles/police-car.webp';
    $('caller-name').textContent = isFire ? '119 소방차 체험' : '112 경찰차 체험';
    $('caller-say').innerHTML = isFire ? '애앵~ 불이야!<br/>어른을 불러요!' : '삐뽀삐뽀!<br/>어른을 불러요!';
    callOverlay.classList.remove('emg-fire', 'emg-police');
    callOverlay.classList.add('show', isFire ? 'emg-fire' : 'emg-police');
    tone(520, 0.16, 'triangle', 0.2);
    setTimeout(() => tone(680, 0.2, 'triangle', 0.22), 190);
    sfx.siren();
    sayPhrase(isFire ? '애앵~ 불 꺼요' : '삐뽀삐뽀!');
    emgCallTimers.push(setTimeout(() => {
      confetti(70);
      confettiBurst(innerWidth / 2, innerHeight * 0.42, 28);
      sfx.tada();
    }, 800));
    emgCallTimers.push(setTimeout(() => { sayIds([V.PRAISE, V.SUPER]); }, isFire ? 2500 : 1500));
  }
  $('btn-call').addEventListener('click', (e) => {
    if (emgGuide) {
      if (emgGuide.step < emgGuide.num.length) {
        const btn = $('btn-call');
        btn.classList.remove('wrong'); void btn.offsetWidth; btn.classList.add('wrong');
        sfx.low();
        setTimeout(() => btn.classList.remove('wrong'), 420);
        const key = dialKeysByNum[emgGuide.num[emgGuide.step]];
        if (key) { key.classList.remove('guide-target'); void key.offsetWidth; key.classList.add('guide-target'); }
        return;
      }
      openEmgCall(emgGuide.num);
      return;
    }
    const c = rnd(CALLERS);
    $('caller-pic').src = c.img;
    $('caller-name').textContent = `${c.ko} · ${c.en}`;
    $('caller-say').textContent = `여보세요? 안녕, ${babyName}!`;
    callOverlay.classList.remove('emg-fire', 'emg-police');
    callOverlay.classList.add('show');
    tone(480, 0.18, 'triangle', 0.2);
    setTimeout(() => tone(620, 0.22, 'triangle', 0.22), 200);
    sayIds(['w076']);
  });
  $('btn-hangup').addEventListener('click', () => {
    emgCallTimers.forEach(clearTimeout); emgCallTimers = [];
    callOverlay.classList.remove('show', 'emg-fire', 'emg-police');
    stopSpeech();
    tone(320, 0.15, 'sine', 0.18, 190);
    clearEmgGuide();
    dialed = '';
    phoneDisp.textContent = '누구를 부를까?';
  });
  $$('[data-emg]').forEach(btn => {
    btn.addEventListener('click', (e) => {
      burst(e.clientX, e.clientY, 7, '✨');
      startEmgGuide(btn.dataset.emg);
    });
  });

  // ============================================================
  // 16. MESSAGES
  // ============================================================
  const chatLog = $('chat-log'), stickerBar = $('sticker-bar');
  const STICKERS = [
    { e: '❤️', reply: '사랑해요! I love you!', img: 'tiles/rabbit.webp', pic: 'tiles/heart.webp', say: ['사랑해요', 'I love you!'] },
    { e: '🍎', reply: '사과 맛있어요! Yummy!', img: 'tiles/apple.webp', pic: 'tiles/apple.webp', say: ['사과 맛있어요', 'Yummy apple!'] },
    { e: '🚗', reply: '부릉부릉! Let’s go!', img: 'tiles/car.webp', pic: 'tiles/car.webp', say: ['부릉부릉', 'Let’s go!'] },
    { e: '🐶', reply: '멍멍! 반가워요!', img: 'tiles/puppy.webp', pic: 'tiles/puppy.webp', say: ['반가워요', 'Nice to meet you!'] }
  ];
  function addMsg(content, isMe = false, avatar = 'tiles/rabbit.webp'){
    const row = document.createElement('div');
    row.className = 'msg-row' + (isMe ? ' me' : '');
    if (!isMe) { const img = new Image(); img.src = avatar; img.alt = ''; img.className = 'msg-avatar'; row.append(img); }
    const bubble = document.createElement('div'); bubble.className = 'msg-bubble';
    if (isMe) { const img = new Image(); img.src = content; img.alt = '보낸 스티커'; img.width = 48; bubble.append(img); }
    else bubble.textContent = content;
    row.append(bubble);
    chatLog.appendChild(row);
    chatLog.scrollTop = chatLog.scrollHeight;
  }
  addMsg(`안녕 ${babyName}! 아래 그림 눌러 봐요 😊`, false, 'tiles/rabbit.webp');
  STICKERS.forEach((st) => {
    const b = document.createElement('button');
    b.className = 'wood-btn sticker-btn';
    b.innerHTML = '<img width="44" src="' + st.pic + '" alt="' + st.say[0] + '">';
    b.addEventListener('click', () => {
      addMsg(st.pic, true);
      speakItem(st.say[0], st.say[1]);
      clearTimeout(replyTimer);
      sfx.pop();
      replyTimer = setTimeout(() => { addMsg(st.reply, false, st.img); sfx.chime(); }, 320);
    });
    stickerBar.appendChild(b);
  });

  // ============================================================
  // 17. MUSIC — true classic nursery rhyme melodies (music-box + felt piano)
  // ============================================================
  const musicGrid = $('music-grid');
  let activeSongKey = null, songStopTimer = null, songToken = 0, songSrc = null;
  function stopSong(){
    songToken++;
    clearTimeout(songStopTimer);
    if (songSrc) { try { songSrc.onended = null; songSrc.stop(); } catch {} songSrc = null; }
    if (fallbackAudio.songs) { try { fallbackAudio.songs.pause(); } catch {} }
    activeSongKey = null;
    $$('.music-btn').forEach(x => x.classList.remove('playing'));
  }
  function startSongBuffer(s, tok){
    const ctx = getAudio();
    if (audioLog.length > 120) audioLog.shift();
    audioLog.push({ name: 'songs:' + s.key, start: s.seg[0], dur: s.seg[1], via: ctx ? 'webAudio' : 'audioEl', t: Date.now() });
    if (ctx) {
      try { if (ctx.state === 'suspended') ctx.resume(); } catch {}
      loadSprite('songs').then(buf => {
        if (tok !== songToken) return;
        try {
          const src = ctx.createBufferSource();
          src.buffer = buf; src.connect(ctx.destination);
          songSrc = src;
          src.onended = () => { if (songSrc === src) songSrc = null; };
          const off = Math.max(0, Math.min(s.seg[0], Math.max(0, buf.duration - 0.05)));
          const len = Math.max(0.05, Math.min(s.seg[1] + 0.05, Math.max(0.05, buf.duration - off)));
          src.start(0, off, len);
        } catch { fallbackPlay('songs', s.seg[0], s.seg[1], playback); }
      }).catch(() => fallbackPlay('songs', s.seg[0], s.seg[1], playback));
    } else {
      fallbackPlay('songs', s.seg[0], s.seg[1], playback);
    }
  }
  SONGS.forEach((s) => {
    const b = document.createElement('button');
    b.className = 'wood-btn music-btn';
    b.style.background = s.bg;
    b.dataset.song = s.key;
    b.innerHTML = `<span class="m-ic"><img width="58" src="tiles/${s.icon}.webp" alt=""></span><span>${s.name}</span>`;
    b.addEventListener('click', (e) => {
      if (activeSongKey === s.key) { stopSong(); toast('노래를 멈췄어요'); return; }
      stopSpeech();
      stopSong();
      if (!soundOn) { toast('위쪽 🔊 소리를 켜 주세요!'); return; }
      const tok = songToken;
      activeSongKey = s.key;
      b.classList.add('playing');
      burst(e.clientX, e.clientY, 10, '🎵');
      toast('🎵 ' + s.name + ' 재생 중! (다시 누르면 멈춤)');
      startSongBuffer(s, tok);
      songStopTimer = setTimeout(() => { if (tok === songToken) stopSong(); }, (s.seg[1] + 0.2) * 1000);
    });
    musicGrid.appendChild(b);
  });

  // ============================================================
  // Deep link (#living etc.) — handy for quick reopening; unused in normal flow
  // ============================================================
  (function initHash(){
    const h = (location.hash || '').replace('#', '');
    if (!h) return;
    if (h === 'settings') return;
    if (GALLERIES[h]) openGallery(h);
    else if ($('app-' + h)) openApp(h);
  })();

  // Guard iOS Safari edge back/forward swipe (white preview screen)
  document.addEventListener('touchstart', (e) => {
    const t = e.touches && e.touches[0];
    if (!t) return;
    if (t.clientX < 24 || t.clientX > window.innerWidth - 24) {
      e.preventDefault();
    }
  }, { passive: false });
})();
