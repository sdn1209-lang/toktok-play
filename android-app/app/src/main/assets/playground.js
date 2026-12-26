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
    { key:'twinkle', seg:[0.0, 30.576], icon:'sun', name:'반짝반짝 작은별', bg:'#FFF0A8' },
    { key:'butterfly', seg:[30.926, 30.528], icon:'flower', name:'나비야', bg:'#FFD8E8' },
    { key:'bear', seg:[61.804, 30.168], icon:'bear', name:'곰 세 마리', bg:'#FFE4C2' },
    { key:'birthday', seg:[92.322, 25.536], icon:'music', name:'생일 축하해요', bg:'#D4F2E0' }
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
    note(name){ const f = { 도:261.63, 레:293.66, 미:329.63, 파:349.23, 솔:392, 라:440, 시:493.88 }[name] || 523.25; tone(f, 0.4, 'triangle', 0.26); }
  };

  // ============================================================
  // Voice sprite engine
  // ============================================================
  const playerKo = $('voice-player-ko');
  const playerBoth = $('voice-player-both');
  let playback = 0, stopTimer = null, queueTimers = [], fallbackSource = null;
  const spriteBuffers = { ko: null, both: null };
  const mode = () => dualLang ? 'both' : 'ko';
  function stopSpeech(){
    playback++;
    clearTimeout(stopTimer);
    queueTimers.forEach(clearTimeout); queueTimers = [];
    try { playerKo.pause(); } catch {}
    try { playerBoth.pause(); } catch {}
    if (fallbackSource) { try { fallbackSource.stop(); } catch {} fallbackSource = null; }
  }
  function playSeg(m, start, dur, token){
    if (token !== playback) return;
    const player = m === 'both' ? playerBoth : playerKo;
    const url = m === 'both' ? 'voice-both.mp3' : 'voice-ko.mp3';
    const ctx = getAudio();
    const playFallback = async () => {
      if (token !== playback) return;
      try {
        if (!ctx) throw Error();
        if (!spriteBuffers[m]) {
          const res = await fetch(url);
          if (!res.ok) throw Error();
          spriteBuffers[m] = await ctx.decodeAudioData(await res.arrayBuffer());
        }
        if (token !== playback) return;
        const src = ctx.createBufferSource();
        src.buffer = spriteBuffers[m];
        src.connect(ctx.destination);
        fallbackSource = src;
        src.start(0, start, dur + 0.08);
      } catch {}
    };
    try {
      player.currentTime = start;
      const p = player.play();
      if (p && p.then) {
        p.then(() => {
          if (token !== playback) { player.pause(); return; }
          clearTimeout(stopTimer);
          stopTimer = setTimeout(() => { if (token === playback) player.pause(); }, (dur + 0.08) * 1000);
        }).catch(playFallback);
      } else {
        clearTimeout(stopTimer);
        stopTimer = setTimeout(() => { if (token === playback) player.pause(); }, (dur + 0.08) * 1000);
      }
    } catch { playFallback(); }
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
  $$('.liv-item, .liv-clock').forEach(el => {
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
    car:    { img: 'car',        word: 'car',    fx: 'honk',  ground: true },
    bus:    { img: 'bus',        word: 'bus',    fx: 'honk',  ground: true },
    fire:   { img: 'fire-truck', word: 'fire',   fx: 'siren', ground: true },
    police: { img: 'police-car', word: 'police', fx: 'siren', ground: true },
    plane:  { img: 'airplane',   word: 'plane',  fx: 'whoosh',ground: false }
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
      img.src = `tiles/${v.img}.webp`; img.alt = WORD[v.word][0]; img.className = 'zoom-veh';
      if (v.ground) img.style.bottom = '2%';
      else { img.style.bottom = '43%'; img.style.width = '38%'; }
      streetScene.appendChild(img);
      const W = streetScene.clientWidth;
      const frames = v.ground
        ? [ { transform: `translateX(${-0.38 * W}px)` }, { transform: `translateX(${1.15 * W}px)` } ]
        : [ { transform: `translateX(${-0.4 * W}px) translateY(0) rotate(-4deg)` }, { transform: `translateX(${0.5 * W}px) translateY(-6%) rotate(2deg)` }, { transform: `translateX(${1.2 * W}px) translateY(3%) rotate(-2deg)` } ];
      const anim = img.animate(frames, { duration: v.ground ? 2300 : 2600, easing: 'cubic-bezier(.3,.5,.5,1)' });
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
  // 3. FOREST SCENE
  // ============================================================
  const forestScene = $('forest-scene');
  const foTree = $('fo-tree');
  const foApples = $$('.fo-apple');
  const foDots = $$('.fo-dot');
  let foState = 'tree', foGot = 0, foResetTimer = null;
  function foReset(){
    clearTimeout(foResetTimer);
    foState = 'tree'; foGot = 0;
    forestScene.classList.remove('dropped');
    foApples.forEach(a => a.classList.remove('got'));
    foDots.forEach(d => d.classList.remove('on'));
  }
  foTree.addEventListener('click', () => {
    if (foState === 'tree') {
      foTree.classList.remove('shake'); void foTree.offsetWidth; foTree.classList.add('shake');
      sfx.thud(); sayWord('apple');
      setTimeout(() => {
        if (foState !== 'tree') return;
        forestScene.classList.add('dropped'); foState = 'fallen';
        sfx.hop(); setTimeout(() => sfx.thud(), 380); setTimeout(() => sfx.thud(), 500);
      }, 420);
    } else if (foState === 'done') {
      foReset();
    } else if (foState === 'fallen') {
      // tap tree again → shake, apples still on the grass
      foTree.classList.remove('shake'); void foTree.offsetWidth; foTree.classList.add('shake');
      sfx.thud();
    }
  });
  foApples.forEach(a => a.addEventListener('click', (e) => {
    if (foState !== 'fallen' || a.classList.contains('got')) return;
    a.classList.add('got');
    foGot++;
    foDots[foGot - 1].classList.add('on');
    sfx.pop();
    burst(e.clientX, e.clientY, 6, '🍎');
    if (foGot === 1) sayIds(['w034']);
    else if (foGot === 2) sayIds(['w035']);
    if (foGot >= 3) {
      foState = 'done';
      sayIds([V.PRAISE, V.SUPER]);
      celebrate();
      foResetTimer = setTimeout(foReset, 3600);
    }
  }));
  const ANIMAL_PHRASE = { rabbit:'깡충깡충!', bear:'어흥! 포근해요', elephant:'뿌우~ 긴 코!', lion:'어흥! 멋져요', frog:'개굴개굴 점프!', duck:'꽥꽥 헤엄쳐요' };
  const ANIMAL_SFX = { rabbit(){ sfx.hop(); }, bear(){ sfx.growl(); }, elephant(){ sfx.trumpet(); }, lion(){ sfx.roar(); }, frog(){ sfx.croak(); setTimeout(() => sfx.hop(), 200); }, duck(){ sfx.quack(); } };
  $$('.fo-animal').forEach(el => el.addEventListener('click', (e) => {
    const k = el.dataset.animal; if (!WORD[k]) return;
    const cls = (k === 'duck' || k === 'frog') ? 'wiggle' : 'jump';
    el.classList.remove('jump', 'wiggle'); void el.offsetWidth; el.classList.add(cls);
    if (ANIMAL_SFX[k]) ANIMAL_SFX[k]();
    burst(e.clientX, e.clientY, 7, (k === 'lion' || k === 'bear') ? '★' : '❤️');
    speakItemWithPhrase(WORD[k][0], WORD[k][1], ANIMAL_PHRASE[k]);
  }));

  // ============================================================
  // 4. HOT CUP MISSION
  // ============================================================
  const hotScene = $('hot-scene'), hotCup = $('hot-cup'), hotResetBtn = $('hot-reset');
  const steamEls = $$('.steam');
  const hotDots = $$('#hot-progress .m-dot');
  let hotCount = 0, hotDone = false, hotTimer = null;
  function hotReset(){
    clearTimeout(hotTimer);
    hotCount = 0; hotDone = false;
    hotScene.classList.remove('cool'); hotCup.classList.remove('cool');
    steamEls.forEach(s => s.classList.remove('blown'));
    hotDots.forEach(d => d.classList.remove('on'));
    hotResetBtn.classList.remove('show');
  }
  function hotBlow(e){
    if (hotDone) return;
    sfx.blow();
    if (hotCount === 0) sayIds([V.BLOW]);
    const s = steamEls[hotCount];
    if (s) s.classList.add('blown');
    hotCount++;
    if (hotDots[hotCount - 1]) hotDots[hotCount - 1].classList.add('on');
    burst(e.clientX, e.clientY, 6, '💨');
    if (hotCount >= 3) {
      hotDone = true;
      hotScene.classList.add('cool'); hotCup.classList.add('cool');
      sfx.cool();
      celebrate();
      sayIds([V.COOL, V.PRAISE, V.SUPER], { delay: 0.25 });
      hotTimer = setTimeout(() => hotResetBtn.classList.add('show'), 1200);
    }
  }
  hotCup.addEventListener('click', hotBlow);
  $('hot-stage').addEventListener('click', (e) => { if (e.target === $('hot-stage')) hotBlow(e); });
  hotResetBtn.addEventListener('click', hotReset);

  // ============================================================
  // 5. CROSSWALK MISSION
  // ============================================================
  const cwLightBox = $('cw-light'), cwRabbit = $('cw-rabbit'), cwHint = $('cw-hint'), cwResetBtn = $('crosswalk-reset');
  let cwLight = 0, cwState = 'wait', cwTimer = null;
  function cwSetLight(i, speak = true){
    cwLight = i;
    cwLightBox.querySelector('.red').classList.toggle('on', i === 0);
    cwLightBox.querySelector('.yellow').classList.toggle('on', i === 1);
    cwLightBox.querySelector('.green').classList.toggle('on', i === 2);
    if (cwState === 'wait') cwHint.textContent = i === 2 ? '토끼를 눌러 건너요!' : '신호등을 눌러요!';
    if (!speak) return;
    if (i === 0) { sfx.low(); sayIds([V.RED]); }
    else if (i === 1) { sfx.tick(); setTimeout(() => sfx.tick(), 110); }
    else { sfx.chime(); sayIds([V.GREEN]); }
  }
  function cwReset(){
    clearTimeout(cwTimer);
    cwState = 'wait';
    cwRabbit.classList.remove('walking');
    cwResetBtn.classList.remove('show');
    cwHint.style.display = '';
    cwSetLight(0, false);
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
    cwHint.textContent = '건너요! 🐰';
    cwRabbit.classList.add('walking');
    sfx.chime();
    cwTimer = setTimeout(() => {
      cwState = 'crossed';
      cwRabbit.classList.remove('walking');
      cwHint.textContent = '잘 건넜어요! 🎉';
      celebrate();
      sayIds([V.PRAISE, V.SUPER]);
      cwResetBtn.classList.add('show');
    }, 1950);
  });
  cwResetBtn.addEventListener('click', cwReset);

  // ============================================================
  // 6. WASH HANDS MISSION
  // ============================================================
  const washScene = $('wash-scene'), washResetBtn = $('wash-reset');
  const wBubbles = $$('.wbubble');
  const washDots = $$('#wash-progress .m-dot');
  let washCount = 0, washDone = false, washTimer = null;
  function washReset(){
    clearTimeout(washTimer);
    washCount = 0; washDone = false;
    washScene.classList.remove('clean');
    wBubbles.forEach(b => { b.classList.remove('popped'); });
    washDots.forEach(d => d.classList.remove('on'));
    washResetBtn.classList.remove('show');
  }
  wBubbles.forEach(b => b.addEventListener('click', (e) => {
    if (washDone || b.classList.contains('popped')) return;
    b.classList.add('popped');
    sfx.pop(); sfx.bubbleUp();
    burst(e.clientX, e.clientY, 7, '🫧');
    washCount++;
    if (washDots[washCount - 1]) washDots[washCount - 1].classList.add('on');
    if (washCount >= 5) {
      washDone = true;
      washTimer = setTimeout(() => {
        washScene.classList.add('clean');
        sfx.tada();
        celebrate();
        sayIds([V.CLEAN, V.PRAISE, V.SUPER], { delay: 0.2 });
        setTimeout(() => washResetBtn.classList.add('show'), 1000);
      }, 260);
    }
  }));
  washResetBtn.addEventListener('click', washReset);

  // ============================================================
  // 7. SEATBELT MISSION
  // ============================================================
  const beltTrack = $('belt-track'), beltCar = $('belt-car'), beltHint = $('belt-hint'), beltResetBtn = $('seatbelt-reset');
  const beltDots = $$('#seatbelt-progress .m-dot');
  let beltState = 'open';
  let beltTimers = [], beltAnim = null;
  function beltReset(){
    beltTimers.forEach(clearTimeout); beltTimers = [];
    if (beltAnim) { try { beltAnim.cancel(); } catch {} beltAnim = null; }
    beltState = 'open';
    beltTrack.classList.remove('snapped');
    beltCar.style.display = 'none';
    beltCar.style.transform = '';
    beltDots.forEach(d => d.classList.remove('on'));
    beltHint.textContent = '벨트를 딸깍! 눌러요';
    beltResetBtn.classList.remove('show');
  }
  function beltSnap(e){
    if (beltState !== 'open') return;
    beltState = 'snapped';
    beltTrack.classList.add('snapped');
    sfx.click(); sfx.tada();
    sayIds([V.BELT]);
    beltDots[0].classList.add('on');
    beltHint.textContent = '딸깍! 이제 출발해요!';
    burst(e.clientX, e.clientY, 7, '✨');
    beltTimers.push(setTimeout(() => {
      beltDots[1].classList.add('on');
      beltCar.style.display = 'block';
      const W = beltTrack.clientWidth * 1.25;
      beltAnim = beltCar.animate([
        { transform: `translateX(${-0.2 * W}px)` }, { transform: `translateX(${1.25 * W}px)` }
      ], { duration: 2300, easing: 'cubic-bezier(.3,.5,.5,1)', fill: 'forwards' });
      sfx.honk(); setTimeout(() => sfx.honk(), 600);
      beltHint.textContent = '부릉부릉! 안전하게 출발!';
    }, 900));
    beltTimers.push(setTimeout(() => {
      celebrate();
      sayIds([V.PRAISE, V.SUPER]);
      beltResetBtn.classList.add('show');
    }, 1700));
  }
  $('belt-left').addEventListener('click', beltSnap);
  $('belt-right').addEventListener('click', beltSnap);
  beltResetBtn.addEventListener('click', beltReset);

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
    box.onscroll = () => {
      const pos = Math.round(box.scrollLeft / ((box.children[0] ? box.children[0].offsetWidth : 300) + 14));
      if (pos !== previous && items[pos]) {
        previous = pos;
        const it = items[pos];
        if (it.p && (typeof phraseSprites !== 'undefined') && phraseSprites[it.p]) speakItemWithPhrase(it.ko, it.en, it.p);
        else speakItem(it.ko, it.en);
      }
    };
    const first = items[startIndex] || items[0];
    if (first && !first.mission) {
      if (first.p && (typeof phraseSprites !== 'undefined') && phraseSprites[first.p]) speakItemWithPhrase(first.ko, first.en, first.p);
      else speakItem(first.ko, first.en);
    }
  }
  $$('[data-open-safety]').forEach(btn => btn.addEventListener('click', () => openGallery('safety', null, null, Number(btn.dataset.openSafety) || 0)));

  // ============================================================
  // 15. PHONE
  // ============================================================
  const phoneDisp = $('phone-display'), dialGrid = $('dial-grid');
  let dialed = '';
  DIAL_KEYS.forEach(([num, sub], i) => {
    const k = document.createElement('button');
    k.className = 'wood-btn dial-key';
    k.innerHTML = `<span>${num}</span><small>${sub}</small>`;
    k.addEventListener('click', () => {
      if (dialed.length >= 11) dialed = '';
      dialed += num;
      phoneDisp.textContent = dialed;
      tone(340 + i * 32, 0.11, 'sine', 0.22);
      speakItem(NUM_WORDS_KO[num] || num, sub);
    });
    dialGrid.appendChild(k);
  });
  $('btn-dial-del').addEventListener('click', () => {
    dialed = dialed.slice(0, -1);
    phoneDisp.textContent = dialed || '누구를 부를까?';
    tone(260, 0.08, 'sine', 0.15);
  });
  const callOverlay = $('call-overlay');
  $('btn-call').addEventListener('click', () => {
    const c = rnd(CALLERS);
    $('caller-pic').src = c.img;
    $('caller-name').textContent = `${c.ko} · ${c.en}`;
    $('caller-say').textContent = `여보세요? 안녕, ${babyName}!`;
    callOverlay.classList.add('show');
    tone(480, 0.18, 'triangle', 0.2);
    setTimeout(() => tone(620, 0.22, 'triangle', 0.22), 200);
    sayIds(['w076']);
  });
  $('btn-hangup').addEventListener('click', () => {
    callOverlay.classList.remove('show'); stopSpeech();
    tone(320, 0.15, 'sine', 0.18, 190);
    dialed = '';
    phoneDisp.textContent = '누구를 부를까?';
  });
  $$('[data-emg]').forEach(btn => {
    btn.addEventListener('click', () => {
      const num = btn.dataset.emg;
      const isFire = num === '119';
      $('caller-pic').src = isFire ? 'tiles/fire-truck.webp' : 'tiles/police-car.webp';
      $('caller-name').textContent = isFire ? '119 소방차 체험' : '112 경찰차 체험';
      $('caller-say').textContent = '체험이에요! 위험할 땐 어른을 불러요!';
      callOverlay.classList.add('show');
      tone(520, 0.16, 'triangle', 0.2);
      setTimeout(() => tone(680, 0.2, 'triangle', 0.22), 190);
      sayIds(['w091']);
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
  // 17. MUSIC (Real copyright-free vocal Korean kids songs!)
  // ============================================================
  const musicGrid = $('music-grid');
  const songsPlayer = $('songs-player');
  let activeSongKey = null, songStopTimer = null, songToken = 0;
  function stopSong(){
    songToken++;
    clearTimeout(songStopTimer);
    if (songsPlayer) { try { songsPlayer.pause(); } catch {} }
    activeSongKey = null;
    $$('.music-btn').forEach(x => x.classList.remove('playing'));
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
      const [start, dur] = s.seg;
      activeSongKey = s.key;
      b.classList.add('playing');
      burst(e.clientX, e.clientY, 10, '🎵');
      toast('🎵 ' + s.name + ' 재생 중! (다시 누르면 멈춤)');
      try {
        songsPlayer.currentTime = start;
        const p = songsPlayer.play();
        if (p && p.catch) p.catch(() => { if (tok === songToken) { stopSong(); toast('소리 재생을 다시 눌러 주세요.'); } });
      } catch {}
      songStopTimer = setTimeout(() => { if (tok === songToken) stopSong(); }, (dur + 0.15) * 1000);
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
})();
