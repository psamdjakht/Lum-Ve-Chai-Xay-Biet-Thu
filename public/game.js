(() => {
  'use strict';

  const D = window.GAME_DATA;
  const ANIMALS = window.ANIMALS_DATA || [{ id:'nv01', name:'Nhân vật', thumb:'', sprite:'' }];
  const ANIMAL_MAP = Object.fromEntries(ANIMALS.map(a => [a.id, a]));
  const animalImages = {};
  const WORLD_ASSET_URLS = {
    road_asphalt:'assets/world/roads/asphalt.png',
    road_dirt:'assets/world/roads/dirt.png',
    road_pavement:'assets/world/roads/pavement.png',
    road_concrete:'assets/world/roads/concrete.png',
    road_stone:'assets/world/roads/stone.png',
    bench:'assets/world/props/bench.png',
    dumpster:'assets/world/props/dumpster.png',
    streetlight:'assets/world/props/streetlight.png',
    pallet:'assets/world/props/pallet.png',
    tree:'assets/world/props/tree.png',
    graveBench:'assets/world/props/grave-bench.png',
    graveLight:'assets/world/props/grave-light.png',
    rocks:'assets/world/props/rocks.png'
  };
  const worldImages = {};
  const $ = (s) => document.querySelector(s);
  const $$ = (s) => [...document.querySelectorAll(s)];
  const clamp = (v, min, max) => Math.max(min, Math.min(max, v));
  const fmt = (n) => Math.floor(Number(n || 0)).toLocaleString('vi-VN');
  const deepClone = (o) => JSON.parse(JSON.stringify(o));
  const now = () => Date.now();

  const els = {
    home: $('#homeScreen'), game: $('#gameScreen'), canvas: $('#gameCanvas'), modalRoot: $('#modalRoot'),
    profileSummary: $('#profileSummary'), continueBtn: $('#continueBtn'), newGameBtn: $('#newGameBtn'),
    onlineBtn: $('#onlineBtn'), howToBtn: $('#howToBtn'), settingsBtn: $('#settingsBtn'),
    homeBtn: $('#homeBtn'), missionsBtn: $('#missionsBtn'), bagBtn: $('#bagBtn'),
    coinText: $('#coinText'), levelText: $('#levelText'), weightText: $('#weightText'), weightBar: $('#weightBar'),
    zoneTitle: $('#zoneTitle'), objectiveMini: $('#objectiveMini'), toastLayer: $('#toastLayer'),
    interactionCard: $('#interactionCard'), interactionIcon: $('#interactionIcon'), interactionName: $('#interactionName'),
    interactionInfo: $('#interactionInfo'), interactBtn: $('#interactBtn'), actionBtn: $('#actionBtn'),
    sprintBtn: $('#sprintBtn'), returnBtn: $('#returnBtn'), joystick: $('#joystick'), joystickKnob: $('#joystickKnob'),
    timerPill: $('#timerPill'), timerText: $('#timerText'), onlineBanner: $('#onlineBanner'),
    onlineRoomText: $('#onlineRoomText'), onlineProgressText: $('#onlineProgressText'), copyRoomLinkBtn: $('#copyRoomLinkBtn'),
    versionText: $('#versionText')
  };
  const ctx = els.canvas.getContext('2d', { alpha: false });
  els.versionText.textContent = D.VERSION;

  const SAVE_KEY = 'xuong_tai_sinh_save_v1';

  function emptyStats() {
    return {
      collected: 0, dismantled: 0, repaired: 0, sellTotal: 0, repairSellTotal: 0,
      materialSellTotal: 0, maxTripWeight: 0, onlineWins: 0, dailyOrders: 0,
      speedTrip: false, trips: 0, playSeconds: 0, coinsEarned: 0,
      zoneCollected: {}, itemsFound: {}, repairedItems: {}, repairedKinds: {},
      itemCountsFound: {}, materialRecovered: {}, collection: {}, bestOnlineScore: 0
    };
  }

  function defaultState(name = 'Nhà tái chế nhỏ', difficulty = 'normal', avatar = 'nv01') {
    return {
      version: D.VERSION,
      profile: { name, difficulty, avatar: ANIMAL_MAP[avatar] ? avatar : 'nv01', createdAt: now() },
      coin: 260, xp: 0, level: 1, chapter: 1, day: 1,
      materials: { nhua: 3, sat: 3, nhom: 0, dong: 0, go: 5, thuytinh: 0, vai: 0, giay: 0, linhkien: 0, pin: 0, caoSu: 0, gach: 0 },
      storageItems: {}, tripItems: {}, repairedStock: {}, upgrades: [],
      missionClaims: {}, selectedMission: 'm01', storySeen: { 1: true },
      settings: { music: false, sound: true, autoSave: true, largeText: false, reduceMotion: false },
      dailyOrder: null, stats: emptyStats(), lastSaved: now(), endgameSeen: false
    };
  }

  let state = loadState();
  let screen = 'home';
  let mode = 'base'; // base | expedition | online
  let currentZone = 0;
  let world = null;
  let camera = { x: 0, y: 0 };
  let player = { x: 640, y: 420, r: 22, vx: 0, vy: 0, facing: 1, target: null, sprint: false };
  let keys = {};
  let joystickVec = { x: 0, y: 0, active: false };
  let nearestInteraction = null;
  let tripStartedAt = 0;
  let tripInitialWeight = 0;
  let tripSeconds = 0;
  let tripTimeRemaining = 0;
  let lastFrame = performance.now();
  let saveTimer = 0;
  let online = null;
  let modalCloser = null;
  let pendingRoomCode = new URLSearchParams(location.search).get('room')?.toUpperCase() || '';

  function loadState() {
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (!raw) return null;
      const s = JSON.parse(raw);
      if (!s.stats) s.stats = emptyStats();
      if (!s.repairedStock) s.repairedStock = {};
      if (!s.settings) s.settings = defaultState().settings;
      if (!s.profile) return null;
      if (!ANIMAL_MAP[s.profile.avatar]) s.profile.avatar = 'nv01';
      return s;
    } catch (e) {
      console.warn('Không đọc được save:', e);
      return null;
    }
  }

  function saveState(force = false) {
    if (!state) return;
    if (!force && state.settings && state.settings.autoSave === false) return;
    state.version = D.VERSION;
    state.lastSaved = now();
    try { localStorage.setItem(SAVE_KEY, JSON.stringify(state)); } catch (e) { toast('Không thể lưu: bộ nhớ trình duyệt đã đầy.'); }
    updateHomeSummary();
  }

  function updateHomeSummary() {
    if (!state) {
      els.profileSummary.innerHTML = '<strong>Chưa có hồ sơ</strong><span>Tạo hồ sơ để bắt đầu hành trình khôi phục thị trấn.</span>';
      els.continueBtn.disabled = true;
      return;
    }
    els.continueBtn.disabled = false;
    const ch = D.CHAPTERS[state.chapter - 1] || D.CHAPTERS.at(-1);
    const av=ANIMAL_MAP[state.profile.avatar]||ANIMALS[0];
    els.profileSummary.innerHTML = `<div class="profile-heading"><img class="profile-avatar" src="${av.thumb}" alt=""><div><strong>${escapeHtml(state.profile.name)}</strong><span>Chương ${state.chapter}: ${ch.name}</span></div></div><div class="summary-stats"><b>⭐ Cấp ${state.level}</b><b>🪙 ${fmt(state.coin)}</b><b>🏗️ ${state.upgrades.length} công trình</b><b>⏱️ ${formatPlaytime(state.stats.playSeconds)}</b></div>`;
  }

  function escapeHtml(s) { return String(s ?? '').replace(/[&<>'"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;',"'":'&#39;','"':'&quot;'}[c])); }
  function avatarPickerHtml(selected='nv01') {
    return `<div class="avatar-grid">${ANIMALS.map(a=>`<button type="button" class="avatar-option ${a.id===selected?'selected':''}" data-avatar="${a.id}" title="${escapeHtml(a.name)}"><img src="${a.thumb}" alt="${escapeHtml(a.name)}"><span>${escapeHtml(a.name)}</span></button>`).join('')}</div>`;
  }
  function bindAvatarPicker(root, initial='nv01') {
    let selected=ANIMAL_MAP[initial]?initial:'nv01';
    const buttons=[...root.querySelectorAll('[data-avatar]')];
    const select=id=>{selected=ANIMAL_MAP[id]?id:selected;buttons.forEach(b=>b.classList.toggle('selected',b.dataset.avatar===selected));};
    buttons.forEach(b=>b.addEventListener('click',()=>select(b.dataset.avatar)));
    select(selected);
    return ()=>selected;
  }
  function preloadAnimalImages() {
    for (const a of ANIMALS) {
      const idle = new Image(); idle.decoding = 'async'; idle.src = a.sprite;
      const walk = new Image(); walk.decoding = 'async'; walk.src = a.walk || a.sprite;
      animalImages[a.id] = { idle, walk };
    }
  }
  function preloadWorldImages() {
    for (const [key, src] of Object.entries(WORLD_ASSET_URLS)) {
      const img = new Image(); img.decoding = 'async'; img.src = src; worldImages[key] = img;
    }
  }
  preloadAnimalImages();
  preloadWorldImages();
  function formatPlaytime(sec) { const h = Math.floor(sec / 3600), m = Math.floor((sec % 3600) / 60); return h ? `${h}g ${m}p` : `${m} phút`; }

  function switchScreen(name) {
    screen = name;
    els.home.classList.toggle('active', name === 'home');
    els.game.classList.toggle('active', name === 'game');
    if (name === 'game') resizeCanvas();
  }

  function toast(message) {
    const n = document.createElement('div'); n.className = 'toast'; n.textContent = message;
    els.toastLayer.appendChild(n); setTimeout(() => n.remove(), 2700);
  }

  function modal(content, options = {}) {
    closeModal();
    const tpl = $('#modalTemplate').content.cloneNode(true);
    const back = tpl.querySelector('.modal-backdrop');
    const card = tpl.querySelector('.modal-card');
    const close = tpl.querySelector('.modal-close');
    if (options.className) card.classList.add(options.className);
    tpl.querySelector('.modal-content').innerHTML = content;
    close.onclick = closeModal;
    back.addEventListener('click', e => { if (e.target === back && options.dismissible !== false) closeModal(); });
    els.modalRoot.appendChild(tpl);
    modalCloser = options.onClose || null;
    return card;
  }
  function closeModal() { if (modalCloser) { try { modalCloser(); } catch {} } modalCloser = null; els.modalRoot.innerHTML = ''; }

  function getDifficulty() { return D.DIFFICULTIES[state?.profile?.difficulty || 'normal']; }
  function getUpgradeEffects() {
    const fx = { storage: 30, carry: 20, speed: 1, sellBonus: 0, dismantleBonus: 0, repairBonus: 0, repairSellBonus: 0, copperBonus: 0, xpBonus: 0, tools: [] };
    for (const id of state.upgrades) {
      const u = D.UPGRADE_MAP[id]; if (!u) continue;
      for (const [k,v] of Object.entries(u.effect || {})) {
        if (k === 'tools') fx.tools.push(...v);
        else if (typeof v === 'number' && ['sellBonus','dismantleBonus','repairBonus','repairSellBonus','copperBonus','xpBonus'].includes(k)) fx[k] += v;
        else if (typeof v === 'number') fx[k] = Math.max(fx[k] || 0, v);
        else fx[k] = v;
      }
    }
    return fx;
  }
  function carryLimit() { return Math.round(getUpgradeEffects().carry * getDifficulty().carry); }
  function tripWeight() { return Object.entries(state.tripItems).reduce((s,[id,q]) => s + (D.ITEM_MAP[id]?.weight || 0) * q, 0); }
  function storageCount() { return Object.values(state.storageItems).reduce((a,b)=>a+b,0) + Object.values(state.repairedStock).reduce((a,b)=>a+b,0); }
  function storageLimit() { return getUpgradeEffects().storage; }
  function hasTool(tool) { return !tool || getUpgradeEffects().tools.includes(tool); }

  function addXp(amount) {
    amount = Math.round(amount * (1 + getUpgradeEffects().xpBonus));
    state.xp += amount;
    let needed = xpForLevel(state.level + 1);
    let leveled = false;
    while (state.xp >= needed && state.level < 50) {
      state.level++; state.coin += state.level * 35; leveled = true; needed = xpForLevel(state.level + 1);
    }
    if (leveled) toast(`⭐ Lên cấp ${state.level}! Nhận thưởng xu.`);
  }
  function xpForLevel(level) { return Math.round(80 * Math.pow(level - 1, 1.45)); }

  function addItem(container, id, qty = 1) { container[id] = (container[id] || 0) + qty; if (container[id] <= 0) delete container[id]; }
  function addMaterial(id, qty) { state.materials[id] = Math.max(0, (state.materials[id] || 0) + qty); }

  function newProfileModal() {
    const card = modal(`<h2>🌱 Tạo hồ sơ mới</h2><p class="modal-subtitle">Tiến trình được lưu riêng trên thiết bị này.</p>
      <div class="form-row"><div class="field"><label>Tên xưởng hoặc tên người chơi</label><input id="newName" maxlength="24" value="Xưởng của Khang" /></div>
      <div class="field"><label>Mức độ khó</label><select id="newDifficulty"><option value="relax">Thư giãn</option><option value="normal" selected>Tiêu chuẩn</option><option value="challenge">Thử thách</option></select></div></div>
      <h3>Chọn nhân vật</h3>${avatarPickerHtml('nv01')}
      <div id="difficultyHelp" class="notice">${D.DIFFICULTIES.normal.description}</div>
      <div class="card-actions"><button id="createProfileBtn" class="btn primary">Bắt đầu hành trình</button><button class="btn ghost" data-close>Hủy</button></div>`);
    const select = card.querySelector('#newDifficulty');
    const getAvatar = bindAvatarPicker(card, 'nv01');
    select.onchange = () => card.querySelector('#difficultyHelp').textContent = D.DIFFICULTIES[select.value].description;
    card.querySelector('[data-close]').onclick = closeModal;
    card.querySelector('#createProfileBtn').onclick = () => {
      const name = card.querySelector('#newName').value.trim() || 'Xưởng nhỏ';
      state = defaultState(name, select.value, getAvatar()); generateDailyOrder(); saveState(true); const inviteRoom=pendingRoomCode; closeModal(); updateHomeSummary(); if(inviteRoom){switchScreen('home');setTimeout(()=>showOnlineModal(inviteRoom),80)}else enterBase(true);
    };
  }

  function enterBase(showStory = false) {
    if (!state) return newProfileModal();
    mode = 'base'; currentZone = 0; world = createBaseWorld();
    player.x = 650; player.y = 760; player.target = null;
    nearestInteraction = null; switchScreen('game'); updateHud();
    if (!state.dailyOrder || state.dailyOrder.day !== state.day) generateDailyOrder();
    if (showStory || !state.storySeen[state.chapter]) showChapterStory(state.chapter);
  }

  function createBaseWorld() {
    return {
      width: 1800, height: 1200, bg: '#dff4e8', roadStyle:'concrete', obstacles: [
        { x:220,y:150,w:500,h:320,type:'building',style:'warehouse',label:'Nhà kho' },
        { x:1010,y:140,w:420,h:280,type:'building',style:'factory',label:'Xưởng' },
        { x:1020,y:680,w:410,h:270,type:'building',style:'shop',label:'Gian hàng' },
        { x:200,y:760,w:330,h:230,type:'garden',label:'Vườn xanh' }
      ],
      stations: [
        { id:'map', x:820,y:300, icon:'🗺️', name:'Bản đồ khu vực', info:'Chọn nơi đi thu gom' },
        { id:'workbench', x:1180,y:470, icon:'🛠️', name:'Xưởng tháo & sửa', info:'Tháo rã hoặc phục hồi đồ' },
        { id:'market', x:1210,y:1010, icon:'🏪', name:'Gian hàng', info:'Bán đồ và vật liệu' },
        { id:'build', x:790,y:600, icon:'🏗️', name:'Bảng xây dựng', info:'Nâng cấp căn cứ và xe' },
        { id:'missions', x:760,y:930, icon:'📜', name:'Sổ nhiệm vụ', info:'Theo dõi cốt truyện' },
        { id:'online', x:1510,y:570, icon:'👥', name:'Bảng thử thách', info:'Tạo phòng chơi cùng bạn' },
        { id:'daily', x:570,y:520, icon:'📋', name:'Đơn hàng hôm nay', info:'Giao vật liệu nhận thưởng' }
      ], items: []
    };
  }

  function showChapterStory(chapter) {
    const c = D.CHAPTERS[chapter - 1]; if (!c) return;
    state.storySeen[chapter] = true; saveState();
    const emoji = ['🏚️','🏪','⚙️','🏫','🏭','🌳','🔋','🎉'][chapter-1];
    const card = modal(`<div class="story-dialog"><div class="story-hero">${emoji}</div><h2>Chương ${chapter}: ${c.name}</h2><p>${c.intro}</p><div class="success-box"><b>Mục tiêu chương:</b> ${c.goal}<br><small>${c.unlockText}</small></div><button id="storyContinue" class="btn primary">Bắt đầu chương ${chapter}</button></div>`, { dismissible:false });
    card.querySelector('#storyContinue').onclick = closeModal;
  }

  // ----- Bản đồ và sinh vật phẩm -----
  function seededRandom(seed) {
    let x = Math.sin(seed) * 10000;
    return () => { x = Math.sin(x) * 10000; return x - Math.floor(x); };
  }
  function randomChoice(arr, rng) { return arr[Math.floor(rng() * arr.length)]; }

  function zoneTheme(zoneId) {
    const themes = {
      1:{road:'asphalt',styles:['house','house','garage','shop'],labels:['Nhà dân','Nhà nhỏ','Tiệm sửa đồ','Cửa hàng cũ'],props:['tree','garden','crate']},
      2:{road:'pavement',styles:['market','shop','market','warehouse'],labels:['Sạp chợ','Quầy tạp hóa','Nhà lồng chợ','Kho hàng'],props:['crate','garden','tree']},
      3:{road:'concrete',styles:['factory','warehouse','garage','factory'],labels:['Xưởng cơ khí','Kho phụ tùng','Nhà máy nhỏ','Xưởng máy'],props:['crate','mud','crate']},
      4:{road:'pavement',styles:['school','library','house','school'],labels:['Trường học','Thư viện','Nhà giáo viên','Phòng học'],props:['tree','garden','tree']},
      5:{road:'concrete',styles:['factory','warehouse','factory','office'],labels:['Nhà máy','Kho công nghiệp','Xưởng lắp ráp','Văn phòng'],props:['mud','crate','pond']},
      6:{road:'dirt',styles:['pavilion','house','shop','pavilion'],labels:['Nhà sinh hoạt','Nhà dân','Quầy nước','Chòi công viên'],props:['garden','tree','pond']},
      7:{road:'asphalt',styles:['tech','office','tech','warehouse'],labels:['Trung tâm công nghệ','Văn phòng','Phòng nghiên cứu','Kho thiết bị'],props:['tree','pond','crate']},
      8:{road:'stone',styles:['beach','cafe','house','beach'],labels:['Chòi biển','Quán nước','Nhà ven biển','Trạm cứu hộ'],props:['pond','tree','garden']}
    };
    return themes[zoneId] || themes[1];
  }
  function createZoneObstacles(z, rng) {
    const obs=[], theme=zoneTheme(z.id), roadY=z.size[1]/2;
    for(let row=0;row<2;row++){
      let x=300+rng()*80, idx=row*3;
      while(x<z.size[0]-250){
        const w=220+rng()*120,h=150+rng()*70;
        const y=row===0?80+rng()*70:roadY+155+rng()*65;
        obs.push({x,y,w,h,type:'building',style:theme.styles[idx%theme.styles.length],label:theme.labels[idx%theme.labels.length]});
        x+=w+75+rng()*95;idx++;
      }
    }
    const propCount=8+z.id;
    for(let i=0;i<propCount;i++){
      const type=theme.props[Math.floor(rng()*theme.props.length)];
      const w=type==='tree'?80+rng()*60:type==='crate'?70+rng()*80:120+rng()*180;
      const h=type==='tree'?80+rng()*60:type==='crate'?60+rng()*70:85+rng()*130;
      let x,y,tries=0;
      do{x=220+rng()*(z.size[0]-w-320);y=80+rng()*(z.size[1]-h-160);tries++;}
      while(tries<45&&(Math.abs((y+h/2)-roadY)<125||obs.some(o=>pointInRect(x+w/2,y+h/2,o,45))));
      obs.push({x,y,w,h,type,label:''});
    }
    return obs;
  }
  function createZoneWorld(zoneId) {
    const z = D.ZONES.find(x=>x.id===zoneId);
    const rng = seededRandom(state.day * 991 + zoneId * 177 + state.stats.trips * 13);
    const obstacles = createZoneObstacles(z, rng);
    const pool = D.ITEMS.filter(it => it.zones.includes(zoneId));
    const spawnFactor = getDifficulty().spawn;
    const spawnCount = Math.round((44 + zoneId * 8) * spawnFactor);
    const items = [];
    const missionNeeds = currentMissionItemNeeds(zoneId);
    for (const id of missionNeeds) {
      const item = D.ITEM_MAP[id]; if (!item) continue;
      items.push(makeWorldItem(item, rng, z, obstacles, true));
    }
    while (items.length < spawnCount) {
      const candidates = pool.filter(it => rng() < rarityChance(it.rarity));
      const item = randomChoice(candidates.length ? candidates : pool, rng);
      items.push(makeWorldItem(item, rng, z, obstacles, false));
    }
    return { width:z.size[0], height:z.size[1], bg:z.bg, zone:z, roadStyle:zoneTheme(zoneId).road, obstacles, stations:[], items };
  }
  function rarityChance(r) { return [1, .88, .58, .30, .12][r-1] || .5; }
  function makeWorldItem(item, rng, z, obstacles, guaranteed) {
    let x,y,tries=0;
    do { x=90+rng()*(z.size[0]-180); y=90+rng()*(z.size[1]-180); tries++; } while (tries<40 && obstacles.some(o=>pointInRect(x,y,o,35)));
    return { uid:`${item.id}_${Math.random().toString(36).slice(2,9)}`, itemId:item.id, x,y, collected:false, sparkle:guaranteed||item.rarity>=4, phase:rng()*Math.PI*2 };
  }
  function pointInRect(x,y,r,pad=0){ return x>r.x-pad&&x<r.x+r.w+pad&&y>r.y-pad&&y<r.y+r.h+pad; }

  function currentMissionItemNeeds(zoneId) {
    const m = D.MISSIONS.find(x=>x.id===state.selectedMission); if (!m || m.chapter>state.chapter) return [];
    const ids=[];
    const addIf = id => { const it=D.ITEM_MAP[id]; if(it?.zones.includes(zoneId)&&!(state.stats.itemsFound[id]>0)) ids.push(id); };
    if(m.type==='item') addIf(m.target);
    if(m.type==='items') Object.keys(m.target).forEach(addIf);
    if(m.type==='mixed'&&m.target.items) Object.keys(m.target.items).forEach(addIf);
    return ids;
  }

  function startExpedition(zoneId) {
    if (zoneId > state.chapter) return toast('Hoàn thành chương trước để mở khu vực này.');
    currentZone = zoneId; mode='expedition'; world=createZoneWorld(zoneId);
    player.x=100; player.y=world.height/2; player.target=null;
    state.tripItems={}; tripStartedAt=now(); tripSeconds=0; tripInitialWeight=0;
    tripTimeRemaining=Math.round((510 + zoneId*25)*getDifficulty().time);
    closeModal(); switchScreen('game'); updateHud(); toast(`Đã đến ${world.zone.name}. Hãy chọn đồ phù hợp tải trọng.`);
  }

  function returnToBase(auto=false) {
    if (mode==='online') { leaveOnlineGame(); return; }
    if (mode!=='expedition') return;
    const weight=tripWeight(); const itemCount=Object.values(state.tripItems).reduce((a,b)=>a+b,0);
    const canStore=Math.max(0,storageLimit()-storageCount());
    let stored=0, overflow=0;
    for(const [id,q] of Object.entries(state.tripItems)){
      const take=Math.min(q, Math.max(0,canStore-stored));
      if(take>0){ addItem(state.storageItems,id,take); stored+=take; }
      if(q>take) overflow+=q-take;
    }
    state.tripItems={}; state.stats.trips++; state.day++;
    state.stats.maxTripWeight=Math.max(state.stats.maxTripWeight,weight);
    if(itemCount>=25 && tripSeconds<=360) state.stats.speedTrip=true;
    const bonus=Math.round(itemCount*2 + weight);
    state.coin+=bonus; state.stats.coinsEarned+=bonus; addXp(Math.round(itemCount*2.2));
    generateDailyOrder(); saveState(true); enterBase();
    const msg=auto?'Trời đã tối, xe tự quay về căn cứ.':'Chuyến đi hoàn thành!';
    const card=modal(`<h2>🏠 ${msg}</h2><div class="stats-grid"><div class="stat-card"><b>${itemCount}</b><span>Món mang về</span></div><div class="stat-card"><b>${weight.toFixed(1)} kg</b><span>Tải chuyến đi</span></div><div class="stat-card"><b>+${fmt(bonus)}</b><span>Thưởng chuyến</span></div><div class="stat-card"><b>Ngày ${state.day}</b><span>Ngày mới</span></div></div>${overflow?`<div class="notice" style="margin-top:12px">Kho đầy nên ${overflow} món được chuyển cho đội cộng đồng. Hãy nâng cấp kho.</div>`:''}<div class="card-actions"><button class="btn primary" data-close>Tiếp tục tại căn cứ</button></div>`);
    card.querySelector('[data-close]').onclick=closeModal;
  }

  // ----- Tương tác & nhặt đồ -----
  function scanNearest() {
    nearestInteraction=null; let best=85;
    if(mode==='base'){
      for(const s of world.stations){ const d=Math.hypot(player.x-s.x,player.y-s.y); if(d<best){best=d;nearestInteraction={type:'station',...s};} }
    } else {
      const list=mode==='online'?(online?.snapshot?.items||[]):world.items;
      for(const wi of list){ if(wi.collected)continue; const d=Math.hypot(player.x-wi.x,player.y-wi.y); if(d<best){best=d;nearestInteraction={type:'item',worldItem:wi,item:D.ITEM_MAP[wi.itemId]};} }
    }
    updateInteractionUI();
  }
  function updateInteractionUI(){
    if(!nearestInteraction){els.interactionCard.classList.add('hidden');return;}
    els.interactionCard.classList.remove('hidden');
    if(nearestInteraction.type==='station'){
      els.interactionIcon.textContent=nearestInteraction.icon; els.interactionName.textContent=nearestInteraction.name; els.interactionInfo.textContent=nearestInteraction.info; els.interactBtn.textContent='Mở';
    }else{
      const it=nearestInteraction.item; els.interactionIcon.textContent=it.icon; els.interactionName.textContent=it.name; els.interactionInfo.textContent=`${it.weight} kg • ${rarityText(it.rarity)}`; els.interactBtn.textContent='Nhặt';
    }
  }
  function rarityText(r){return ['Phổ biến','Hữu ích','Hiếm','Rất hiếm','Đặc biệt'][r-1]||'';}
  function interact(){
    if(!nearestInteraction)return;
    if(nearestInteraction.type==='station')openStation(nearestInteraction.id);else pickupWorldItem(nearestInteraction.worldItem,nearestInteraction.item);
  }
  function pickupWorldItem(wi,it){
    if(mode==='online'){ onlinePickup(wi); return; }
    if(wi.collected)return;
    if(it.tool&&!hasTool(it.tool)){toast(`Cần công cụ phù hợp để lấy ${it.name}.`);return;}
    const next=tripWeight()+it.weight;
    if(next>carryLimit()+.001){toast('Xe đã quá tải. Hãy bỏ bớt đồ hoặc quay về.');return;}
    wi.collected=true; addItem(state.tripItems,it.id,1);
    state.stats.collected++; state.stats.zoneCollected[currentZone]=(state.stats.zoneCollected[currentZone]||0)+1;
    state.stats.itemsFound[it.id]=(state.stats.itemsFound[it.id]||0)+1;
    state.stats.itemCountsFound[it.id]=(state.stats.itemCountsFound[it.id]||0)+1;
    state.stats.collection[it.id]=true;
    addXp(1+it.rarity); toast(`${it.icon} Đã nhặt ${it.name}`); updateHud(); scanNearest();
  }

  function openStation(id){
    if(id==='map')showMapModal();
    if(id==='workbench')showWorkbenchModal();
    if(id==='market')showMarketModal();
    if(id==='build')showBuildModal();
    if(id==='missions')showMissionsModal();
    if(id==='online')showOnlineModal();
    if(id==='daily')showDailyOrderModal();
  }

  // ----- Modals nội dung -----
  function tabShell(title, subtitle, tabs, active, content){
    return `<h2>${title}</h2><p class="modal-subtitle">${subtitle}</p><div class="tabs">${tabs.map(t=>`<button class="tab-btn ${t.id===active?'active':''}" data-tab="${t.id}">${t.label}</button>`).join('')}</div><div id="tabContent">${content}</div>`;
  }

  function showInventoryModal(tab='bag'){
    const tabs=[{id:'bag',label:mode==='base'?'📦 Kho đồ':'🎒 Đồ đang chở'},{id:'materials',label:'🧱 Vật liệu'},{id:'collection',label:'🏛️ Bộ sưu tập'}];
    const card=modal(tabShell('Túi đồ & kho','Xem đồ đã thu gom, vật liệu và những món hiếm từng tìm thấy.',tabs,tab,inventoryTabHtml(tab)));
    card.querySelectorAll('[data-tab]').forEach(b=>b.onclick=()=>showInventoryModal(b.dataset.tab));
    card.querySelectorAll('[data-drop]').forEach(b=>b.onclick=()=>dropTripItem(b.dataset.drop));
  }
  function inventoryTabHtml(tab){
    if(tab==='materials')return `<div class="stats-grid">${Object.entries(D.MATERIALS).map(([id,m])=>`<div class="stat-card"><b>${m.icon} ${fmt(state.materials[id]||0)}</b><span>${m.name} • ${m.price} xu/đv</span></div>`).join('')}</div>`;
    if(tab==='collection'){
      const found=D.ITEMS.filter(i=>state.stats.collection[i.id]);
      return `<div class="notice">Đã khám phá ${found.length}/${D.ITEMS.length} loại đồ. Đồ quý được trưng bày khi xây Phòng trưng bày.</div><div class="inventory-list" style="margin-top:12px">${D.ITEMS.map(i=>`<div class="inventory-item" style="opacity:${state.stats.collection[i.id]?1:.35}"><span class="emoji">${state.stats.collection[i.id]?i.icon:'❔'}</span><div class="meta"><strong>${state.stats.collection[i.id]?i.name:'Chưa khám phá'}</strong><small>${rarityText(i.rarity)}</small></div></div>`).join('')}</div>`;
    }
    const container=mode==='base'?state.storageItems:state.tripItems;
    const repaired=mode==='base'?state.repairedStock:{};
    const rows=[];
    for(const [id,q] of Object.entries(container)){const i=D.ITEM_MAP[id];if(!i)continue;rows.push(`<div class="inventory-item"><span class="emoji">${i.icon}</span><div class="meta"><strong>${i.name}</strong><small>${i.weight} kg • ${fmt(i.value)} xu</small></div><span class="qty">×${q}</span>${mode!=='base'?`<button class="btn danger compact" data-drop="${id}">Bỏ</button>`:''}</div>`)}
    for(const [id,q] of Object.entries(repaired)){const i=D.ITEM_MAP[id];if(!i)continue;rows.push(`<div class="inventory-item"><span class="emoji">✨${i.icon}</span><div class="meta"><strong>${i.name} đã sửa</strong><small>Bán ${fmt(repairedSellValue(i))} xu</small></div><span class="qty">×${q}</span></div>`)}
    return `<div class="notice">${mode==='base'?`Kho: ${storageCount()}/${storageLimit()} món`:`Tải trọng: ${tripWeight().toFixed(1)}/${carryLimit()} kg`}</div><div class="inventory-list" style="margin-top:12px">${rows.length?rows.join(''):'<div class="card">Chưa có đồ.</div>'}</div>`;
  }
  function dropTripItem(id){ if(!state.tripItems[id])return; addItem(state.tripItems,id,-1); closeModal(); updateHud(); toast(`Đã bỏ 1 ${D.ITEM_MAP[id].name}.`); }

  function showWorkbenchModal(tab='dismantle'){
    if(!state.upgrades.includes('xuong_1')){
      const card=modal('<h2>🛠️ Xưởng chưa sẵn sàng</h2><p>Hãy xây “Bàn tháo đồ” trong mục Xây dựng trước.</p><button class="btn primary" id="goBuild">Đến bảng xây dựng</button>');
      card.querySelector('#goBuild').onclick=()=>showBuildModal('Xưởng');return;
    }
    const tabs=[{id:'dismantle',label:'🔧 Tháo rã'},{id:'repair',label:'✨ Sửa chữa'}];
    const card=modal(tabShell('Xưởng tháo & sửa','Chọn bán nguyên chiếc, tháo lấy vật liệu hoặc sửa để tăng giá trị.',tabs,tab,workbenchTabHtml(tab)));
    card.querySelectorAll('[data-tab]').forEach(b=>b.onclick=()=>showWorkbenchModal(b.dataset.tab));
    card.querySelectorAll('[data-dismantle]').forEach(b=>b.onclick=()=>dismantleItem(b.dataset.dismantle));
    card.querySelectorAll('[data-repair]').forEach(b=>b.onclick=()=>repairItem(b.dataset.repair));
  }
  function workbenchTabHtml(tab){
    if(tab==='repair'&&!getUpgradeEffects().repair)return '<div class="notice">Xây “Bàn sửa chữa” để mở chức năng này.</div>';
    const rows=[];
    for(const [id,q] of Object.entries(state.storageItems)){
      const i=D.ITEM_MAP[id];if(!i||i.kind==='cottruyen')continue;
      if(tab==='repair'&&!i.repairCost)continue;
      const comps=Object.entries(i.components||{}).map(([m,n])=>`${D.MATERIALS[m]?.icon||''}${n}`).join(' ');
      const canTool=hasTool(i.tool);
      const canRepair=tab!=='repair'||(canAfford(i.repairCost)&&canTool);
      rows.push(`<div class="card"><div class="card-head"><div class="card-icon">${i.icon}</div><div><h4>${i.name} ×${q}</h4><span class="tag ${i.rarity>=4?'rare':''}">${rarityText(i.rarity)}</span></div></div>${tab==='dismantle'?`<p>Thu hồi dự kiến: ${comps||'Không có vật liệu cơ bản'}</p><button class="btn primary compact" data-dismantle="${id}">Tháo 1 món</button>`:`<p>Chi phí: ${costHtml(i.repairCost)}<br>Giá sau sửa: <b>${fmt(repairedSellValue(i))} xu</b>${!canTool?'<br><span class="tag warn">Thiếu công cụ</span>':''}</p><button class="btn primary compact" data-repair="${id}" ${canRepair?'':'disabled'}>Sửa 1 món</button>`}</div>`);
    }
    return `<div class="panel-grid">${rows.length?rows.join(''):'<div class="card">Không có món phù hợp trong kho.</div>'}</div>`;
  }
  function costHtml(cost){return Object.entries(cost||{}).map(([k,v])=>`${D.MATERIALS[k]?.icon||'🪙'} ${v}`).join(' • ')}
  function canAfford(cost){return Object.entries(cost||{}).every(([k,v])=>(state.materials[k]||0)>=v)}
  function payMaterials(cost){for(const[k,v]of Object.entries(cost||{}))addMaterial(k,-v)}
  function dismantleItem(id){
    const i=D.ITEM_MAP[id];if(!i||!state.storageItems[id])return;
    if(i.kind==='cottruyen')return toast('Vật phẩm cốt truyện được giữ lại trong sổ lưu niệm.');
    addItem(state.storageItems,id,-1); const fx=getUpgradeEffects();
    for(const[m,n]of Object.entries(i.components||{})){
      let amount=n*(1+fx.dismantleBonus); if(m==='dong')amount*=1+fx.copperBonus;
      amount=Math.max(1,Math.round(amount)); addMaterial(m,amount); state.stats.materialRecovered[m]=(state.stats.materialRecovered[m]||0)+amount;
    }
    state.stats.dismantled++;addXp(3+i.rarity*2);saveState();toast(`Đã tháo ${i.name}.`);showWorkbenchModal('dismantle');
  }
  function repairItem(id){
    const i=D.ITEM_MAP[id];if(!i?.repairCost||!state.storageItems[id])return;
    if(!hasTool(i.tool))return toast('Thiếu công cụ phù hợp.'); if(!canAfford(i.repairCost))return toast('Chưa đủ vật liệu sửa chữa.');
    payMaterials(i.repairCost);addItem(state.storageItems,id,-1);addItem(state.repairedStock,id,1);
    state.stats.repaired++;state.stats.repairedItems[id]=(state.stats.repairedItems[id]||0)+1;state.stats.repairedKinds[i.kind]=(state.stats.repairedKinds[i.kind]||0)+1;
    addXp(8+i.rarity*4);saveState();toast(`✨ Đã phục hồi ${i.name}.`);showWorkbenchModal('repair');
  }
  function repairedSellValue(i){return Math.round((i.repairValue||i.value*2.5)*(1+getUpgradeEffects().repairSellBonus));}

  function showMarketModal(tab='items'){
    const tabs=[{id:'items',label:'📦 Bán đồ nguyên chiếc'},{id:'repaired',label:'✨ Bán đồ đã sửa'},{id:'materials',label:'🧱 Bán vật liệu'}];
    const card=modal(tabShell('Gian hàng tái sinh',`Giá thị trường ngày ${state.day}. Đồ hiếm và đồ sửa tốt có giá cao.`,tabs,tab,marketTabHtml(tab)));
    card.querySelectorAll('[data-tab]').forEach(b=>b.onclick=()=>showMarketModal(b.dataset.tab));
    card.querySelectorAll('[data-sell-item]').forEach(b=>b.onclick=()=>sellItem(b.dataset.sellItem,false));
    card.querySelectorAll('[data-sell-repaired]').forEach(b=>b.onclick=()=>sellItem(b.dataset.sellRepaired,true));
    card.querySelectorAll('[data-sell-material]').forEach(b=>b.onclick=()=>sellMaterial(b.dataset.sellMaterial));
    card.querySelector('[data-sell-all]')?.addEventListener('click',()=>sellAll(tab));
  }
  function marketFactor(id){const seed=state.day*31+[...id].reduce((a,c)=>a+c.charCodeAt(0),0);return .88+(Math.sin(seed)*.5+.5)*.28}
  function itemSellValue(i){let v=i.value*marketFactor(i.id)*(1+getUpgradeEffects().sellBonus)*getDifficulty().prices;if(i.kind==='doquy'&&getUpgradeEffects().collectionBonus)v*=1.15;return Math.max(1,Math.round(v));}
  function marketTabHtml(tab){
    let rows=[];
    if(tab==='items')for(const[id,q]of Object.entries(state.storageItems)){const i=D.ITEM_MAP[id];if(!i||i.kind==='cottruyen')continue;rows.push(`<div class="inventory-item"><span class="emoji">${i.icon}</span><div class="meta"><strong>${i.name}</strong><small>${fmt(itemSellValue(i))} xu/món</small></div><span class="qty">×${q}</span><button class="btn primary compact" data-sell-item="${id}">Bán 1</button></div>`)}
    if(tab==='repaired')for(const[id,q]of Object.entries(state.repairedStock)){const i=D.ITEM_MAP[id];if(!i)continue;rows.push(`<div class="inventory-item"><span class="emoji">✨${i.icon}</span><div class="meta"><strong>${i.name} đã sửa</strong><small>${fmt(repairedSellValue(i))} xu/món</small></div><span class="qty">×${q}</span><button class="btn primary compact" data-sell-repaired="${id}">Bán 1</button></div>`)}
    if(tab==='materials')for(const[id,m]of Object.entries(D.MATERIALS)){const q=state.materials[id]||0;const price=Math.round(m.price*marketFactor(id)*(1+getUpgradeEffects().sellBonus)*getDifficulty().prices);rows.push(`<div class="inventory-item"><span class="emoji">${m.icon}</span><div class="meta"><strong>${m.name}</strong><small>${price} xu/đơn vị</small></div><span class="qty">×${q}</span><button class="btn primary compact" data-sell-material="${id}" ${q?'':'disabled'}>Bán 10</button></div>`)}
    return `<div class="card-actions"><button class="btn accent" data-sell-all>Bán tất cả trong mục</button></div><div class="inventory-list" style="margin-top:12px">${rows.length?rows.join(''):'<div class="card">Chưa có hàng để bán.</div>'}</div>`;
  }
  function sellItem(id,repaired){
    const container=repaired?state.repairedStock:state.storageItems;const i=D.ITEM_MAP[id];if(!i||!container[id])return;
    const value=repaired?repairedSellValue(i):itemSellValue(i);addItem(container,id,-1);state.coin+=value;state.stats.sellTotal+=value;state.stats.coinsEarned+=value;if(repaired)state.stats.repairSellTotal+=value;addXp(Math.max(1,Math.round(value/60)));saveState();toast(`Đã bán ${i.name}: +${fmt(value)} xu`);showMarketModal(repaired?'repaired':'items');
  }
  function sellMaterial(id){const q=Math.min(10,state.materials[id]||0);if(!q)return;const m=D.MATERIALS[id];const value=Math.round(q*m.price*marketFactor(id)*(1+getUpgradeEffects().sellBonus)*getDifficulty().prices);addMaterial(id,-q);state.coin+=value;state.stats.sellTotal+=value;state.stats.materialSellTotal+=value;state.stats.coinsEarned+=value;saveState();toast(`Bán ${q} ${m.name}: +${fmt(value)} xu`);showMarketModal('materials');}
  function sellAll(tab){
    let total=0;
    if(tab==='items')for(const[id,q]of Object.entries({...state.storageItems})){const i=D.ITEM_MAP[id];if(!i||i.kind==='cottruyen')continue;total+=itemSellValue(i)*q;delete state.storageItems[id];}
    if(tab==='repaired')for(const[id,q]of Object.entries({...state.repairedStock})){const i=D.ITEM_MAP[id];if(!i)continue;total+=repairedSellValue(i)*q;delete state.repairedStock[id];state.stats.repairSellTotal+=repairedSellValue(i)*q;}
    if(tab==='materials')for(const[id,q]of Object.entries({...state.materials})){if(q<=0)continue;const m=D.MATERIALS[id];total+=Math.round(q*m.price*marketFactor(id)*(1+getUpgradeEffects().sellBonus)*getDifficulty().prices);state.stats.materialSellTotal+=Math.round(q*m.price);state.materials[id]=0;}
    if(!total)return toast('Không có gì để bán.');state.coin+=total;state.stats.sellTotal+=total;state.stats.coinsEarned+=total;addXp(Math.round(total/120));saveState();toast(`Đã bán toàn bộ: +${fmt(total)} xu`);showMarketModal(tab);
  }

  function showBuildModal(branch='Kho'){
    const branches=[...new Set(D.UPGRADES.map(u=>u.branch))];
    const tabs=branches.map(x=>({id:x,label:`${branchIcon(x)} ${x}`}));
    const upgrades=D.UPGRADES.filter(u=>u.branch===branch);
    const html=`<div class="panel-grid">${upgrades.map(upgradeCardHtml).join('')}</div>`;
    const card=modal(tabShell('Xây dựng & nâng cấp','Tiền mua dụng cụ; vật liệu dùng trực tiếp để xây căn cứ, xưởng và phương tiện.',tabs,branch,html));
    card.querySelectorAll('[data-tab]').forEach(b=>b.onclick=()=>showBuildModal(b.dataset.tab));
    card.querySelectorAll('[data-build]').forEach(b=>b.onclick=()=>buildUpgrade(b.dataset.build));
  }
  function branchIcon(b){return {Kho:'🗄️','Xưởng':'🛠️','Xe':'🚚','Công cụ':'🧰','Cộng đồng':'🤝','Trang trí':'🌳'}[b]||'🏗️'}
  function upgradeCardHtml(u){
    const built=state.upgrades.includes(u.id);const reqOk=!u.requires||state.upgrades.includes(u.requires);const can=reqOk&&canAffordUpgrade(u.cost);
    const costs=Object.entries(u.cost).map(([k,v])=>{const have=k==='coin'?state.coin:state.materials[k]||0;const icon=k==='coin'?'🪙':D.MATERIALS[k]?.icon;return`<span class="cost ${have<v?'missing':''}">${icon} ${fmt(v)}</span>`}).join('');
    return `<div class="card ${built?'completed':''} ${!reqOk?'locked':''}"><div class="card-head"><div class="card-icon">${u.icon}</div><div><h4>${u.name}</h4><span class="tag">Cấp ${u.level}</span></div></div><p>${u.description}</p><div class="cost-list">${costs}</div>${built?'<span class="tag good">✓ Đã xây</span>':`<button class="btn primary compact" data-build="${u.id}" ${can?'':'disabled'}>${reqOk?'Xây / nâng cấp':'Cần nâng cấp trước'}</button>`}</div>`;
  }
  function canAffordUpgrade(cost){return Object.entries(cost).every(([k,v])=>(k==='coin'?state.coin:state.materials[k]||0)>=v)}
  function buildUpgrade(id){
    const u=D.UPGRADE_MAP[id];if(!u||state.upgrades.includes(id))return;if(u.requires&&!state.upgrades.includes(u.requires))return toast('Cần xây cấp trước.');if(!canAffordUpgrade(u.cost))return toast('Chưa đủ tiền hoặc vật liệu.');
    for(const[k,v]of Object.entries(u.cost)){if(k==='coin')state.coin-=v;else addMaterial(k,-v)}state.upgrades.push(id);addXp(35+u.level*35);saveState(true);toast(`🏗️ Hoàn thành ${u.name}!`);updateHud();showBuildModal(u.branch);
    if(id==='congdong_4'&&!state.endgameSeen){state.endgameSeen=true;setTimeout(showEnding,300)}
  }
  function showEnding(){
    const card=modal(`<div class="story-dialog"><div class="story-hero">🌍♻️</div><h2>Thị trấn đã hồi sinh!</h2><p>Từ một nhà kho cũ, bạn đã xây dựng nên Trung tâm Tái sinh. Người dân mang đồ cũ đến sửa, trẻ em học cách phân loại, còn chiếc xe thu gom điện lặng lẽ chạy qua những con đường xanh.</p><div class="success-box"><b>Cốt truyện chính đã hoàn thành.</b><br>Game tiếp tục với bộ sưu tập, nâng cấp còn lại, đơn hàng, cấp độ và thử thách online.</div><button class="btn primary" data-close>Tiếp tục hậu truyện</button></div>`);
    card.querySelector('[data-close]').onclick=closeModal;
  }

  function showMissionsModal(chapter=state.chapter){
    const tabs=D.CHAPTERS.filter(c=>c.id<=state.chapter).map(c=>({id:String(c.id),label:`${c.id}. ${c.name}`}));
    const c=D.CHAPTERS[chapter-1];const missions=D.MISSIONS.filter(m=>m.chapter===chapter);
    const html=`<div class="chapter-banner"><h3>Chương ${chapter}: ${c.name}</h3><p>${c.goal}</p></div><div class="panel-grid">${missions.map(missionCardHtml).join('')}</div>`;
    const card=modal(tabShell('Sổ nhiệm vụ','Nhiệm vụ chính mở chương mới; nhiệm vụ phụ giúp kiếm thêm tài nguyên.',tabs,String(chapter),html));
    card.querySelectorAll('[data-tab]').forEach(b=>b.onclick=()=>showMissionsModal(Number(b.dataset.tab)));
    card.querySelectorAll('[data-select-mission]').forEach(b=>b.onclick=()=>{state.selectedMission=b.dataset.selectMission;saveState();updateHud();showMissionsModal(chapter)});
    card.querySelectorAll('[data-claim]').forEach(b=>b.onclick=()=>claimMission(b.dataset.claim));
  }
  function missionCardHtml(m){
    const p=missionProgress(m);const done=p.current>=p.target;const claimed=!!state.missionClaims[m.id];const selected=state.selectedMission===m.id;
    return `<div class="card mission-card ${claimed?'completed':''} ${selected?'highlight':''}"><div class="card-head"><div class="card-icon">${m.story?'⭐':'📌'}</div><div><h4>${m.title}</h4><span class="mission-status">${claimed?'✓ Đã nhận thưởng':done?'Sẵn sàng nhận':'Đang thực hiện'}</span></div></div><p>${m.text}</p><div class="progress"><i style="width:${Math.min(100,p.current/p.target*100)}%"></i></div><p>${p.label}</p><div class="reward">Thưởng: ${rewardText(m.reward)}</div><div class="card-actions">${!claimed&&!selected?`<button class="btn ghost compact" data-select-mission="${m.id}">Theo dõi</button>`:''}${!claimed&&done?`<button class="btn primary compact" data-claim="${m.id}">Nhận thưởng</button>`:''}</div></div>`;
  }
  function rewardText(r){return Object.entries(r).map(([k,v])=>k==='coin'?`🪙 ${fmt(v)}`:k==='xp'?`⭐ ${fmt(v)} XP`:`${D.MATERIALS[k]?.icon||''} ${v}`).join(' • ')}
  function missionProgress(m){
    let cur=0,target=1,label='';const s=state.stats;
    const ratioObj=(obj,source)=>{let c=0,t=0;for(const[k,v]of Object.entries(obj)){t+=v;c+=Math.min(v,source[k]||0)}return[c,t]};
    switch(m.type){
      case'collectCount':cur=s.collected;target=m.target;break;
      case'dismantleCount':cur=s.dismantled;target=m.target;break;
      case'materials':[cur,target]=ratioObj(m.target,state.materials);break;
      case'upgrade':cur=state.upgrades.includes(m.target)?1:0;target=1;break;
      case'item':cur=s.itemsFound[m.target]||0;target=1;break;
      case'sellTotal':cur=s.sellTotal;target=m.target;break;
      case'zoneCollect':cur=s.zoneCollected[m.target.zone]||0;target=m.target.count;break;
      case'repairItem':cur=s.repairedItems[m.target]||0;target=1;break;
      case'repairCount':cur=s.repaired;target=m.target;break;
      case'items':[cur,target]=ratioObj(m.target,s.itemsFound);break;
      case'mixed':{
        let c=0,t=0;if(m.target.items){const r=ratioObj(m.target.items,s.itemsFound);c+=r[0];t+=r[1]}if(m.target.materials){const r=ratioObj(m.target.materials,state.materials);c+=r[0];t+=r[1]}if(m.target.repaired){const r=ratioObj(m.target.repaired,s.repairedItems);c+=r[0];t+=r[1]}cur=c;target=t;break;}
      case'metalRecovered':cur=(s.materialRecovered.sat||0)+(s.materialRecovered.nhom||0)+(s.materialRecovered.dong||0);target=m.target;break;
      case'repairSellTotal':cur=s.repairSellTotal;target=m.target;break;
      case'rareTypes':cur=D.ITEMS.filter(i=>i.rarity>=4&&s.collection[i.id]).length;target=m.target;break;
      case'tripWeight':cur=s.maxTripWeight;target=m.target;break;
      case'materialSellTotal':cur=s.materialSellTotal;target=m.target;break;
      case'onlineWins':cur=s.onlineWins;target=m.target;break;
      case'dailyOrders':cur=s.dailyOrders;target=m.target;break;
      case'speedTrip':cur=s.speedTrip?1:0;target=1;break;
      case'repairItemCount':cur=s.repairedItems[m.target.item]||0;target=m.target.count;break;
      case'repairKind':cur=s.repairedKinds[m.target.kind]||0;target=m.target.count;break;
      case'level':cur=state.level;target=m.target;break;
    }
    label=`${fmt(Math.min(cur,target))} / ${fmt(target)}`;return{current:cur,target,label};
  }
  function claimMission(id){
    const m=D.MISSIONS.find(x=>x.id===id);if(!m||state.missionClaims[id])return;const p=missionProgress(m);if(p.current<p.target)return;
    state.missionClaims[id]=true;for(const[k,v]of Object.entries(m.reward)){if(k==='coin'){state.coin+=v;state.stats.coinsEarned+=v}else if(k==='xp')addXp(v);else addMaterial(k,v)}
    toast(`Nhận thưởng: ${m.title}`);checkChapterAdvance();saveState(true);showMissionsModal(Math.min(m.chapter,state.chapter));updateHud();
  }
  function checkChapterAdvance(){
    const current=state.chapter;const story=D.MISSIONS.filter(m=>m.chapter===current&&m.story);if(story.every(m=>state.missionClaims[m.id])){
      if(current<8){state.chapter++;setTimeout(()=>{closeModal();showChapterStory(state.chapter)},250)}else if(!state.endgameSeen&&state.upgrades.includes('congdong_4'))showEnding();
    }
  }

  function showMapModal(){
    const html=`<h2>🗺️ Bản đồ thị trấn</h2><p class="modal-subtitle">Mỗi chuyến có đồ và giá trị khác nhau. Tải trọng tăng theo nâng cấp xe.</p><div class="zone-grid">${D.ZONES.map(z=>`<div class="card zone-card ${z.unlockChapter>state.chapter?'locked':''}"><div class="zone-color" style="background:${z.color}"></div><span class="difficulty">Độ khó ${z.difficulty}/5</span><h4>${z.name}</h4><p>${z.description}</p><div class="tag-row"><span class="tag">${z.subtitle}</span><span class="tag">Tải xe ${carryLimit()} kg</span></div><div class="card-actions"><button class="btn primary compact" data-zone="${z.id}" ${z.unlockChapter<=state.chapter?'':'disabled'}>${z.unlockChapter<=state.chapter?'Đi thu gom':`Mở ở chương ${z.unlockChapter}`}</button></div></div>`).join('')}</div>`;
    const card=modal(html);card.querySelectorAll('[data-zone]').forEach(b=>b.onclick=()=>startExpedition(Number(b.dataset.zone)));
  }

  function generateDailyOrder(){
    if(!state)return;const rng=seededRandom(state.day*777+state.level*17);const t=randomChoice(D.DAILY_ORDER_TEMPLATES,rng);const qty=Math.floor(t.min+rng()*(t.max-t.min+1));
    state.dailyOrder={...t,qty,day:state.day,reward:Math.round(qty*(t.material?D.MATERIALS[t.material].price*2.3:75)+state.level*12),claimed:false};
  }
  function showDailyOrderModal(){
    const o=state.dailyOrder;if(!o)return;
    let have=0,desc='';if(o.kind==='material'){have=state.materials[o.material]||0;desc=`Giao ${o.qty} ${D.MATERIALS[o.material].name}.`}else if(o.kind==='itemKind'){have=Object.entries(state.storageItems).reduce((sum,[id,q])=>sum+(D.ITEM_MAP[id]?.kind===o.itemKind?q:0),0);desc=`Giao ${o.qty} món thuộc nhóm ${o.itemKind==='dientu'?'điện tử':'ve chai'}.`}else{have=Object.values(state.repairedStock).reduce((a,b)=>a+b,0);desc=`Giao ${o.qty} món đã sửa.`}
    const done=have>=o.qty;
    const card=modal(`<h2>📋 Đơn hàng ngày ${state.day}</h2><div class="card"><h3>${o.name}</h3><p>${desc}</p><div class="progress"><i style="width:${Math.min(100,have/o.qty*100)}%"></i></div><p>${have}/${o.qty}</p><div class="success-box">Phần thưởng: 🪙 ${fmt(o.reward)} và ⭐ ${Math.round(o.reward/5)} XP</div><div class="card-actions"><button id="deliverOrder" class="btn primary" ${done&&!o.claimed?'':'disabled'}>${o.claimed?'Đã giao':'Giao đơn hàng'}</button></div></div>`);
    card.querySelector('#deliverOrder').onclick=()=>deliverDailyOrder();
  }
  function deliverDailyOrder(){
    const o=state.dailyOrder;if(!o||o.claimed)return;
    if(o.kind==='material')addMaterial(o.material,-o.qty);
    else if(o.kind==='itemKind'){let left=o.qty;for(const[id,q]of Object.entries({...state.storageItems})){if(D.ITEM_MAP[id]?.kind!==o.itemKind)continue;const take=Math.min(left,q);addItem(state.storageItems,id,-take);left-=take;if(!left)break}}
    else{let left=o.qty;for(const[id,q]of Object.entries({...state.repairedStock})){const take=Math.min(left,q);addItem(state.repairedStock,id,-take);left-=take;if(!left)break}}
    o.claimed=true;state.coin+=o.reward;state.stats.dailyOrders++;state.stats.coinsEarned+=o.reward;addXp(Math.round(o.reward/5));saveState();toast('Đã hoàn thành đơn hàng hôm nay!');showDailyOrderModal();
  }

  function showHowTo(){
    modal(`<h2>❔ Cách chơi</h2><p class="modal-subtitle">Một hành trình bình yên nhưng có mục tiêu, lựa chọn và độ khó.</p><div class="tutorial-steps">
      <div class="tutorial-step"><b>1. Đi thu gom</b><span>Đến Bản đồ ở căn cứ, chọn khu vực rồi di chuyển bằng joystick hoặc WASD.</span></div>
      <div class="tutorial-step"><b>2. Chọn đồ</b><span>Đứng gần vật phẩm và bấm Nhặt. Xe có giới hạn tải trọng nên không thể lấy hết.</span></div>
      <div class="tutorial-step"><b>3. Tháo hoặc sửa</b><span>Đồ hỏng có thể tháo thành vật liệu hoặc sửa để bán giá cao hơn.</span></div>
      <div class="tutorial-step"><b>4. Xây căn cứ</b><span>Dùng tiền và vật liệu nâng kho, xưởng, xe, công cụ và công trình cộng đồng.</span></div>
      <div class="tutorial-step"><b>5. Theo cốt truyện</b><span>Hoàn thành nhiệm vụ chính của từng chương để mở khu vực mới.</span></div>
      <div class="tutorial-step"><b>6. Chơi cùng bạn</b><span>Tạo phòng, sao chép link và gửi bạn. Cả đội cùng hoàn thành thử thách.</span></div>
    </div><h3>Điều khiển</h3><p>Điện thoại: joystick trái, các nút bên phải. Máy tính: WASD/phím mũi tên, E hoặc Space để tương tác, Shift để chạy, B mở túi.</p><footer class="inline-footer">Game không có chiến đấu và không có chat tự do. Trẻ chỉ giao tiếp bằng hoạt động hợp tác trong phòng.</footer>`);
  }

  function showSettings(){
    const currentAvatar=state?.profile?.avatar||'nv01';
    const card=modal(`<h2>⚙️ Cài đặt & dữ liệu</h2><div class="form-row"><div class="field"><label>Mức độ khó</label><select id="difficultySelect">${Object.entries(D.DIFFICULTIES).map(([id,x])=>`<option value="${id}" ${state?.profile?.difficulty===id?'selected':''}>${x.name}</option>`).join('')}</select></div><div class="field"><label>Tự động lưu</label><select id="autoSaveSelect"><option value="1" ${state?.settings?.autoSave!==false?'selected':''}>Bật</option><option value="0" ${state?.settings?.autoSave===false?'selected':''}>Tắt</option></select></div></div><div id="difficultyDescription" class="notice">${state?getDifficulty().description:'Tạo hồ sơ trước.'}</div><h3>Nhân vật đang dùng</h3>${avatarPickerHtml(currentAvatar)}<div class="card-actions"><button id="saveAvatar" class="btn primary">Lưu nhân vật</button></div><h3>Sao lưu tiến trình</h3><div class="card-actions"><button id="exportSave" class="btn secondary">⬇ Xuất file save</button><button id="importSave" class="btn accent">⬆ Nhập file save</button><input id="importFile" type="file" accept="application/json" hidden><button id="resetSave" class="btn danger">Xóa hồ sơ</button></div><footer class="inline-footer">Save mặc định nằm trong trình duyệt. Nên xuất file định kỳ nếu đổi điện thoại hoặc xóa dữ liệu trình duyệt.</footer>`);
    if(!state)return;
    const getAvatar=bindAvatarPicker(card,currentAvatar);
    card.querySelector('#difficultySelect').onchange=e=>{state.profile.difficulty=e.target.value;card.querySelector('#difficultyDescription').textContent=D.DIFFICULTIES[e.target.value].description;saveState(true)};
    card.querySelector('#autoSaveSelect').onchange=e=>{state.settings.autoSave=e.target.value==='1';saveState(true)};
    card.querySelector('#saveAvatar').onclick=()=>{state.profile.avatar=getAvatar();saveState(true);updateHomeSummary();toast(`Đã chọn ${ANIMAL_MAP[state.profile.avatar]?.name||'nhân vật'}.`)};
    card.querySelector('#exportSave').onclick=exportSave;
    card.querySelector('#importSave').onclick=()=>card.querySelector('#importFile').click();
    card.querySelector('#importFile').onchange=importSave;
    card.querySelector('#resetSave').onclick=confirmReset;
  }
  function exportSave(){const blob=new Blob([JSON.stringify(state,null,2)],{type:'application/json'});const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=`xuong-tai-sinh-${new Date().toISOString().slice(0,10)}.json`;a.click();URL.revokeObjectURL(a.href)}
  function importSave(e){const f=e.target.files[0];if(!f)return;const r=new FileReader();r.onload=()=>{try{const s=JSON.parse(r.result);if(!s.profile||!s.materials)throw new Error('Sai định dạng');state=s;if(!state.stats)state.stats=emptyStats();if(!state.settings)state.settings=defaultState().settings;if(!ANIMAL_MAP[state.profile.avatar])state.profile.avatar='nv01';saveState(true);closeModal();updateHomeSummary();toast('Đã nhập tiến trình.')}catch{alert('File save không hợp lệ.')}};r.readAsText(f)}
  function confirmReset(){if(confirm('Xóa toàn bộ tiến trình trên thiết bị này? Hành động không thể hoàn tác.')){localStorage.removeItem(SAVE_KEY);state=null;closeModal();updateHomeSummary();switchScreen('home')}}

  // ----- Online -----
  class OnlineClient {
    constructor(){this.ws=null;this.room=null;this.playerId=null;this.snapshot=null;this.host=false;this.connected=false;this.modalCard=null;this.lastMoveSent=0;this.rewarded=false;}
    connect(){
      return new Promise((resolve,reject)=>{
        const proto=location.protocol==='https:'?'wss':'ws';
        this.ws=new WebSocket(`${proto}://${location.host}/ws`);
        const timer=setTimeout(()=>reject(new Error('Không kết nối được máy chủ')),7000);
        this.ws.onopen=()=>{clearTimeout(timer);this.connected=true;resolve()};
        this.ws.onerror=()=>{clearTimeout(timer);reject(new Error('Máy chủ online chưa sẵn sàng'))};
        this.ws.onclose=()=>{this.connected=false;if(mode==='online')toast('Mất kết nối phòng online.');};
        this.ws.onmessage=e=>this.handle(JSON.parse(e.data));
      });
    }
    send(type,data={}){if(this.ws?.readyState===1)this.ws.send(JSON.stringify({type,...data}))}
    handle(msg){
      if(msg.type==='created'||msg.type==='joined'){this.room=msg.roomCode;this.playerId=msg.playerId;this.host=msg.host;this.snapshot=msg.snapshot;this.renderLobby();}
      if(msg.type==='snapshot'||msg.type==='roomUpdate'){this.snapshot=msg.snapshot;if(this.modalCard)this.renderLobby();}
      if(msg.type==='started'){this.snapshot=msg.snapshot;modalCloser=null;closeModal();startOnlineGame();}
      if(msg.type==='state'){this.snapshot=msg.snapshot;}
      if(msg.type==='playerMove'&&this.snapshot){const p=this.snapshot.players.find(x=>x.id===msg.player.id);if(p)Object.assign(p,msg.player);}
      if(msg.type==='itemRemoved'&&this.snapshot){this.snapshot.items=(this.snapshot.items||[]).filter(x=>x.uid!==msg.uid);this.snapshot.progress=msg.progress;this.snapshot.goal=msg.goal;const p=this.snapshot.players.find(x=>x.id===msg.playerId);if(p)p.score=msg.playerScore;if(msg.playerId===this.playerId){const it=D.ITEM_MAP[msg.itemId];if(it)toast(`${it.icon} Đã thu gom ${it.name}`);}}
      if(msg.type==='tick'&&this.snapshot){this.snapshot.progress=msg.progress;this.snapshot.goal=msg.goal;this.snapshot.endsAt=msg.endsAt;}
      if(msg.type==='playerLeft'){this.snapshot=msg.snapshot;if(this.modalCard)this.renderLobby();}
      if(msg.type==='error'){toast(msg.message||'Lỗi phòng online.');}
      if(msg.type==='complete'){this.snapshot=msg.snapshot;if(!this.rewarded){this.rewarded=true;completeOnlineReward(msg.reward||500)}showOnlineResult(true,msg);}
      if(msg.type==='expired'){this.snapshot=msg.snapshot;showOnlineResult(false,msg);}
    }
    async create(name,challenge,zone,avatar){if(!this.connected)await this.connect();this.send('create',{name,challenge,zone,avatar});}
    async join(name,roomCode,avatar){if(!this.connected)await this.connect();this.send('join',{name,roomCode,avatar});}
    renderLobby(){renderOnlineLobby(this)}
  }

  function showOnlineModal(roomCode=pendingRoomCode){
    if(!state)return newProfileModal();
    online=new OnlineClient();
    const card=modal(`<h2>👥 Chơi cùng bạn bè</h2><p class="modal-subtitle">Tạo phòng rồi gửi đường link. Từ 1–8 người cùng thu gom; không đánh nhau và không chat tự do.</p><div id="onlineContent"><div class="online-lobby"><div class="online-panel"><h3>Tạo phòng mới</h3><div class="field"><label>Tên hiển thị</label><input id="hostName" maxlength="18" value="${escapeHtml(state.profile.name.slice(0,18))}"></div><div class="field"><label>Thử thách</label><select id="challengeSelect">${D.ONLINE_CHALLENGES.map(c=>`<option value="${c.id}">${c.name}</option>`).join('')}</select></div><div class="field"><label>Khu vực</label><select id="onlineZone">${D.ZONES.filter(z=>z.id<=state.chapter).map(z=>`<option value="${z.id}">${z.name}</option>`).join('')}</select></div><button id="createRoomBtn" class="btn primary">Tạo phòng</button></div><div class="online-panel"><h3>Vào phòng bằng mã</h3><div class="field"><label>Tên hiển thị</label><input id="joinName" maxlength="18" value="${escapeHtml(state.profile.name.slice(0,18))}"></div><div class="field"><label>Mã phòng</label><input id="roomCodeInput" maxlength="6" value="${escapeHtml(roomCode)}" style="text-transform:uppercase;letter-spacing:4px"></div><button id="joinRoomBtn" class="btn accent">Vào phòng</button></div></div><div class="notice" style="margin-top:14px">Bản online cần chạy trên Render hoặc máy chủ Node.js. GitHub Pages chỉ chạy phần chơi cá nhân.</div></div>`);
    online.modalCard=card;
    modalCloser=()=>{if(online&&mode!=='online'){try{online.ws?.close()}catch{}online=null;}};
    card.querySelector('#createRoomBtn').onclick=async()=>{const b=card.querySelector('#createRoomBtn');b.disabled=true;b.textContent='Đang tạo...';try{await online.create(card.querySelector('#hostName').value.trim()||'Người chơi',card.querySelector('#challengeSelect').value,Number(card.querySelector('#onlineZone').value),state.profile.avatar)}catch(e){toast(e.message);b.disabled=false;b.textContent='Tạo phòng'}};
    card.querySelector('#joinRoomBtn').onclick=async()=>{const code=card.querySelector('#roomCodeInput').value.trim().toUpperCase();if(!code)return toast('Nhập mã phòng.');const b=card.querySelector('#joinRoomBtn');b.disabled=true;b.textContent='Đang vào...';try{await online.join(card.querySelector('#joinName').value.trim()||'Người chơi',code,state.profile.avatar)}catch(e){toast(e.message);b.disabled=false;b.textContent='Vào phòng'}};
    pendingRoomCode='';
  }

  function renderOnlineLobby(client){
    if(!client.snapshot||!client.modalCard)return;const s=client.snapshot;const content=client.modalCard.querySelector('#onlineContent');if(!content)return;
    const link=`${location.origin}${location.pathname}?room=${client.room}`;
    content.innerHTML=`<div class="online-lobby"><div class="online-panel"><h3>Phòng của bạn</h3><div class="room-code">${client.room}</div><p>${D.ONLINE_CHALLENGES.find(c=>c.id===s.challenge)?.description||''}</p><div class="card-actions"><button id="copyLinkLobby" class="btn secondary">🔗 Sao chép link mời</button>${client.host?`<button id="startRoomBtn" class="btn primary" ${s.players.length?'':'disabled'}>Bắt đầu thử thách</button>`:''}</div></div><div class="online-panel"><h3>Người chơi (${s.players.length}/8)</h3><div class="player-list">${s.players.map(p=>`<div class="player-row"><span class="player-ident"><img src="${ANIMAL_MAP[p.avatar]?.thumb||ANIMALS[0].thumb}" alt=""><i class="status-dot"></i>${escapeHtml(p.name)}</span>${p.id===s.hostId?'<b>Chủ phòng</b>':''}</div>`).join('')}</div><div class="notice">Có thể bắt đầu với 1 người để tập luyện. Gửi link để người khác vào cùng.</div></div></div>`;
    content.querySelector('#copyLinkLobby').onclick=()=>copyText(link,'Đã sao chép link phòng.');
    content.querySelector('#startRoomBtn')?.addEventListener('click',()=>client.send('start'));
  }
  async function copyText(text,msg){try{await navigator.clipboard.writeText(text);toast(msg)}catch{prompt('Sao chép đường link này:',text)}}

  function startOnlineGame(){
    if(!online?.snapshot)return;mode='online';currentZone=online.snapshot.zone;world={width:online.snapshot.world.width,height:online.snapshot.world.height,bg:D.ZONES[currentZone-1].bg,obstacles:online.snapshot.world.obstacles||[],stations:[],items:[]};
    const me=online.snapshot.players.find(p=>p.id===online.playerId);player.x=me?.x||100;player.y=me?.y||world.height/2;player.target=null;online.rewarded=false;
    switchScreen('game');els.onlineBanner.classList.remove('hidden');els.returnBtn.querySelector('span').textContent='Rời phòng';updateHud();toast('Thử thách bắt đầu! Cả đội dùng chung mục tiêu.');
  }
  function onlinePickup(wi){if(!online||!wi)return;online.send('pickup',{itemUid:wi.uid,x:player.x,y:player.y});}
  function completeOnlineReward(reward){state.coin+=reward;state.stats.coinsEarned+=reward;state.stats.onlineWins++;addXp(Math.round(reward/2));saveState(true)}
  function showOnlineResult(success,msg){
    if(mode!=='online')return;const reward=msg.reward||0;
    const card=modal(`<h2>${success?'🎉 Hoàn thành thử thách!':'⏰ Hết giờ'}</h2><p>${success?'Cả đội đã phối hợp hoàn thành mục tiêu.':'Cả đội chưa đạt mục tiêu, nhưng tiến trình cá nhân không bị mất.'}</p>${success?`<div class="success-box">Nhận 🪙 ${fmt(reward)} và ⭐ ${Math.round(reward/2)} XP.</div>`:''}<div class="stats-grid" style="margin-top:12px">${(online.snapshot?.players||[]).map(p=>`<div class="stat-card"><b>${fmt(p.score||0)}</b><span>${escapeHtml(p.name)}</span></div>`).join('')}</div><div class="card-actions"><button id="leaveResult" class="btn primary">Về căn cứ</button></div>`,{dismissible:false});
    card.querySelector('#leaveResult').onclick=()=>{closeModal();leaveOnlineGame()};
  }
  function leaveOnlineGame(){
    online?.send('leave');try{online?.ws?.close()}catch{}online=null;els.onlineBanner.classList.add('hidden');els.returnBtn.querySelector('span').textContent='Về căn cứ';enterBase();
    history.replaceState({},'',location.pathname);
  }

  // ----- Hiển thị HUD -----
  function updateHud(){
    if(!state)return;els.coinText.textContent=fmt(state.coin);els.levelText.textContent=state.level;
    const w=mode==='expedition'?tripWeight():0,limit=carryLimit();els.weightText.textContent=mode==='expedition'?`${w.toFixed(1)}/${limit} kg`:`Xe ${limit} kg`;
    els.weightBar.style.width=`${mode==='expedition'?Math.min(100,w/limit*100):0}%`;els.weightBar.parentElement.parentElement.classList.toggle('over',w>=limit*.95);
    els.zoneTitle.textContent=mode==='base'?'Căn cứ Xưởng Tái Sinh':mode==='online'?`Thử thách: ${D.ZONES[currentZone-1]?.name}`:D.ZONES[currentZone-1]?.name||'';
    const m=D.MISSIONS.find(x=>x.id===state.selectedMission);els.objectiveMini.textContent=m?`${m.story?'⭐':'📌'} ${m.title}: ${missionProgress(m).label}`:'Chọn nhiệm vụ để theo dõi.';
    els.timerPill.classList.toggle('hidden',mode==='base');els.returnBtn.classList.toggle('hidden',mode==='base');
    els.onlineBanner.classList.toggle('hidden',mode!=='online');
  }

  // ----- Canvas -----
  function resizeCanvas(){const dpr=Math.min(2,window.devicePixelRatio||1);const rect=els.canvas.getBoundingClientRect();els.canvas.width=Math.round(rect.width*dpr);els.canvas.height=Math.round(rect.height*dpr);ctx.setTransform(dpr,0,0,dpr,0,0)}
  function viewSize(){const r=els.canvas.getBoundingClientRect();return{w:r.width,h:r.height}}
  function update(dt){
    if(screen!=='game'||!world)return;
    if(mode==='expedition'){tripSeconds+=(dt);tripTimeRemaining-=dt;if(tripTimeRemaining<=0){tripTimeRemaining=0;returnToBase(true);return}}
    if(mode==='online'&&online?.snapshot?.endsAt)tripTimeRemaining=Math.max(0,(online.snapshot.endsAt-now())/1000);
    const input=getMoveInput();player.moving=Math.hypot(input.x,input.y)>.05;let speed=210*getUpgradeEffects().speed;
    if(player.sprint||keys.ShiftLeft||keys.ShiftRight){speed*=1.45}
    let nx=player.x+input.x*speed*dt,ny=player.y+input.y*speed*dt;
    nx=clamp(nx,30,world.width-30);ny=clamp(ny,30,world.height-30);
    const muddy=world.obstacles?.some(o=>o.type==='mud'&&pointInRect(nx,ny,o));if(muddy){nx=player.x+(nx-player.x)*.48;ny=player.y+(ny-player.y)*.48}
    if(!collides(nx,ny)){player.x=nx;player.y=ny}
    if(Math.abs(input.x)>.05)player.facing=Math.sign(input.x);
    if(mode==='online'&&online?.connected&&performance.now()-online.lastMoveSent>90){online.lastMoveSent=performance.now();online.send('move',{x:player.x,y:player.y,facing:player.facing,moving:player.moving})}
    const {w,h}=viewSize();camera.x=clamp(player.x-w/2,0,Math.max(0,world.width-w));camera.y=clamp(player.y-h/2,0,Math.max(0,world.height-h));
    scanNearest();updateTimerText();saveTimer+=dt;if(saveTimer>20){saveTimer=0;state.stats.playSeconds+=20;saveState()}
  }
  function getMoveInput(){
    let x=0,y=0;if(keys.KeyA||keys.ArrowLeft)x--;if(keys.KeyD||keys.ArrowRight)x++;if(keys.KeyW||keys.ArrowUp)y--;if(keys.KeyS||keys.ArrowDown)y++;
    if(joystickVec.active){x=joystickVec.x;y=joystickVec.y}
    if(player.target&&!joystickVec.active&&!x&&!y){const dx=player.target.x-player.x,dy=player.target.y-player.y,d=Math.hypot(dx,dy);if(d>10){x=dx/d;y=dy/d}else player.target=null}
    const l=Math.hypot(x,y);if(l>1){x/=l;y/=l}return{x,y};
  }
  function collides(x,y){return world.obstacles?.some(o=>o.type!=='mud'&&pointInRect(x,y,o,player.r))}
  function updateTimerText(){if(mode==='base')return;const sec=Math.max(0,Math.ceil(tripTimeRemaining));els.timerText.textContent=`${String(Math.floor(sec/60)).padStart(2,'0')}:${String(sec%60).padStart(2,'0')}`;
    if(mode==='online'&&online?.snapshot){const c=D.ONLINE_CHALLENGES.find(x=>x.id===online.snapshot.challenge);els.onlineRoomText.textContent=`Phòng ${online.room}`;els.onlineProgressText.textContent=`${online.snapshot.progress||0}/${online.snapshot.goal||c?.goalBase||0}`}
  }
  function draw(){
    if(screen!=='game'||!world)return;const {w,h}=viewSize();ctx.clearRect(0,0,w,h);ctx.fillStyle=world.bg||'#dff6ed';ctx.fillRect(0,0,w,h);ctx.save();ctx.translate(-camera.x,-camera.y);
    drawGround(world);drawObstacles(world.obstacles||[]);if(mode==='base')drawBaseDetails();
    const list=mode==='online'?(online?.snapshot?.items||[]):world.items||[];for(const wi of list)if(!wi.collected)drawWorldItem(wi);
    if(mode==='online')drawOnlinePlayers();else drawPlayer(player,'#2f8f6d',state?.profile?.name||'Bạn',state?.profile?.avatar||'nv01');ctx.restore();drawMinimap();
  }
  function roadStyleForWorld(w) {
    if (w?.roadStyle) return w.roadStyle;
    return zoneTheme(currentZone || 1).road || 'asphalt';
  }
  function imageReady(img) { return Boolean(img && img.complete && img.naturalWidth); }
  function drawTextureStrip(img, x, y, width, height, tileWidth = 280) {
    if (!imageReady(img)) return false;
    const step = Math.max(40, tileWidth - 1);
    ctx.save();
    ctx.beginPath(); ctx.rect(x, y, width, height); ctx.clip();
    for (let xx = x; xx < x + width + step; xx += step) ctx.drawImage(img, xx, y, tileWidth, height);
    ctx.restore();
    return true;
  }
  function drawVerticalTextureStrip(img, x, y, width, height, tileHeight = 240) {
    if (!imageReady(img)) return false;
    ctx.save();
    ctx.beginPath(); ctx.rect(x, y, width, height); ctx.clip();
    for (let yy = y; yy < y + height + tileHeight; yy += tileHeight - 1) {
      ctx.save();
      ctx.translate(x + width / 2, yy + tileHeight / 2);
      ctx.rotate(Math.PI / 2);
      ctx.drawImage(img, -tileHeight / 2, -width / 2, tileHeight, width);
      ctx.restore();
    }
    ctx.restore();
    return true;
  }
  function drawWorldAsset(key, x, y, width = 64, height = 64, flip = false, alpha = 1) {
    const img = worldImages[key]; if (!imageReady(img)) return false;
    ctx.save(); ctx.globalAlpha = alpha; ctx.translate(x, y);
    if (flip) ctx.scale(-1, 1);
    ctx.drawImage(img, flip ? -width : 0, 0, width, height);
    ctx.restore(); return true;
  }
  function drawBasePaths(w) {
    const concrete = worldImages.road_concrete;
    ctx.fillStyle = '#c6cec9';
    ctx.fillRect(80, 532, w.width - 160, 150);
    ctx.fillRect(740, 170, 160, 850);
    drawTextureStrip(concrete, 80, 532, w.width - 160, 150, 250);
    drawVerticalTextureStrip(concrete, 740, 170, 160, 850, 250);
    ctx.fillStyle='rgba(255,255,255,.45)';
    for(let x=110;x<w.width-120;x+=120)ctx.fillRect(x,603,65,6);
  }
  function drawRoadsideDecor(w, roadY, style) {
    const upper = roadY - 76, lower = roadY + 188;
    const lightKey = style === 'stone' ? 'graveLight' : 'streetlight';
    const benchKey = style === 'stone' ? 'graveBench' : 'bench';
    for (let x = 210, n = 0; x < w.width - 120; x += 620, n++) {
      drawWorldAsset(lightKey, x, n % 2 ? lower - 35 : upper - 20, 58, 74, n % 2 === 1, .92);
    }
    for (let x = 520, n = 0; x < w.width - 140; x += 900, n++) {
      drawWorldAsset(benchKey, x, n % 2 ? upper : lower, 76, 58, n % 2 === 1, .9);
    }
    if (style === 'concrete' || style === 'asphalt') {
      for (let x = 950; x < w.width - 120; x += 1200) {
        drawWorldAsset('pallet', x, upper + 4, 58, 58, false, .85);
        drawWorldAsset('dumpster', x + 75, lower - 2, 72, 64, false, .88);
      }
    }
    if (style === 'dirt' || style === 'stone') {
      for (let x = 760; x < w.width - 100; x += 1050) drawWorldAsset('rocks', x, lower + 2, 56, 48, false, .75);
    }
  }
  function drawGround(w){
    ctx.fillStyle=w.bg||'#dff6ed';ctx.fillRect(0,0,w.width,w.height);
    ctx.strokeStyle='rgba(47,143,109,.045)';ctx.lineWidth=1;
    for(let x=0;x<w.width;x+=80){ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x,w.height);ctx.stroke()}
    for(let y=0;y<w.height;y+=80){ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(w.width,y);ctx.stroke()}
    if(mode==='base'){drawBasePaths(w);return;}
    const roadY=w.height/2-92, style=roadStyleForWorld(w);
    const roadImg=worldImages[`road_${style}`]||worldImages.road_asphalt;
    const pave=worldImages.road_pavement;
    ctx.fillStyle=style==='dirt'?'#a47d56':style==='stone'?'#9da3a5':'#59625f';
    ctx.fillRect(0,roadY,w.width,180);
    drawTextureStrip(roadImg,0,roadY,w.width,180,300);
    ctx.fillStyle='#c9c9bf';ctx.fillRect(0,roadY-38,w.width,38);ctx.fillRect(0,roadY+180,w.width,38);
    drawTextureStrip(pave,0,roadY-38,w.width,38,150);
    drawTextureStrip(pave,0,roadY+180,w.width,38,150);
    if(style==='asphalt'||style==='concrete'){
      ctx.fillStyle='rgba(255,245,176,.85)';
      for(let x=35;x<w.width;x+=145)ctx.fillRect(x,roadY+86,76,6);
      for(let x=480;x<w.width;x+=960){
        ctx.fillStyle='rgba(255,255,255,.8)';
        for(let i=0;i<6;i++)ctx.fillRect(x+i*18,roadY+18,10,144);
      }
    }
    drawRoadsideDecor(w,roadY,style);
  }
  function roundRect(x,y,w,h,r,fill,stroke){ctx.beginPath();ctx.roundRect(x,y,w,h,r);if(fill){ctx.fillStyle=fill;ctx.fill()}if(stroke){ctx.strokeStyle=stroke;ctx.stroke()}}
  function drawBuilding(o){
    const palette={
      house:['#ffe4b5','#d96f5f'],shop:['#ffe1a8','#f09a4a'],market:['#ffd49b','#d75b68'],factory:['#cbd4da','#72838f'],warehouse:['#ded2bf','#907a64'],garage:['#d7dfda','#6e847a'],
      school:['#f4dfb8','#b85e55'],library:['#ead9c9','#85614d'],pavilion:['#d8efcf','#5ca175'],tech:['#dceeff','#4b8ed3'],office:['#d9e5e8','#6a818c'],beach:['#fff1c8','#42a5b5'],cafe:['#ffddc2','#ef8d73']
    };
    const [body,roof]=palette[o.style]||palette.house;
    ctx.save();
    ctx.fillStyle='rgba(35,65,55,.18)';ctx.beginPath();ctx.ellipse(o.x+o.w/2,o.y+o.h+14,o.w*.47,22,0,0,Math.PI*2);ctx.fill();
    roundRect(o.x,o.y+35,o.w,o.h-35,15,body,'rgba(75,100,90,.35)');
    ctx.beginPath();ctx.moveTo(o.x-12,o.y+55);ctx.lineTo(o.x+o.w/2,o.y-20);ctx.lineTo(o.x+o.w+12,o.y+55);ctx.lineTo(o.x+o.w-8,o.y+78);ctx.lineTo(o.x+8,o.y+78);ctx.closePath();ctx.fillStyle=roof;ctx.fill();ctx.strokeStyle='rgba(90,55,45,.28)';ctx.stroke();
    const winY=o.y+95,winW=Math.max(30,Math.min(52,o.w*.16));
    for(let i=0;i<2;i++){const wx=o.x+30+i*(o.w-winW-60);roundRect(wx,winY,winW,38,7,'#bce6f1','#668f99');ctx.fillStyle='rgba(255,255,255,.7)';ctx.fillRect(wx+winW/2-2,winY+2,4,34)}
    const doorW=Math.max(42,Math.min(62,o.w*.2));roundRect(o.x+o.w/2-doorW/2,o.y+o.h-72,doorW,72,9,'#8d694f','#664b39');ctx.fillStyle='#f5cf63';ctx.beginPath();ctx.arc(o.x+o.w/2+doorW*.28,o.y+o.h-36,3,0,Math.PI*2);ctx.fill();
    if(o.style==='shop'||o.style==='market'||o.style==='cafe'){ctx.fillStyle='rgba(255,255,255,.92)';ctx.fillRect(o.x+18,o.y+61,o.w-36,24);ctx.fillStyle=roof;for(let i=0;i<6;i++)ctx.fillRect(o.x+22+i*(o.w-44)/6,o.y+61,(o.w-44)/12,24)}
    if(o.style==='factory'||o.style==='warehouse'){ctx.fillStyle='#697b83';ctx.fillRect(o.x+o.w-55,o.y-12,25,58);ctx.fillStyle='rgba(255,255,255,.45)';ctx.beginPath();ctx.arc(o.x+o.w-42,o.y-20,13,0,Math.PI*2);ctx.fill()}
    ctx.font='bold 15px sans-serif';ctx.textAlign='center';ctx.fillStyle='#35574d';ctx.fillText(o.label||'',o.x+o.w/2,o.y+o.h+36);ctx.textAlign='left';ctx.restore();
  }
  function drawObstacles(obs){
    for(const o of obs){
      if(o.type==='building'){drawBuilding(o);continue;}
      if(o.type==='mud'){roundRect(o.x,o.y,o.w,o.h,28,'rgba(145,113,75,.30)');ctx.fillStyle='rgba(104,78,49,.18)';for(let i=0;i<5;i++)ctx.fillRect(o.x+15+i*o.w/5,o.y+o.h*.45,25,7);continue;}
      if(o.type==='garden'){roundRect(o.x,o.y,o.w,o.h,24,'#acd990','#6da874');for(let i=0;i<8;i++){ctx.font='28px serif';ctx.fillText(i%2?'🌼':'🌳',o.x+20+(i%4)*Math.max(50,o.w/4),o.y+45+Math.floor(i/4)*Math.max(55,o.h/2))}continue;}
      if(o.type==='tree'){ctx.fillStyle='rgba(34,75,56,.16)';ctx.beginPath();ctx.ellipse(o.x+o.w/2,o.y+o.h*.83,o.w*.4,o.h*.18,0,0,Math.PI*2);ctx.fill();ctx.fillStyle='#7b5a3b';ctx.fillRect(o.x+o.w*.46,o.y+o.h*.48,o.w*.09,o.h*.42);for(const [dx,dy,r] of [[.33,.34,.28],[.62,.34,.28],[.48,.18,.30]]){ctx.beginPath();ctx.arc(o.x+o.w*dx,o.y+o.h*dy,Math.min(o.w,o.h)*r,0,Math.PI*2);ctx.fillStyle='#68b77e';ctx.fill()}continue;}
      if(o.type==='pond'){roundRect(o.x,o.y,o.w,o.h,38,'#8fd4e9','#61a9bf');ctx.strokeStyle='rgba(255,255,255,.55)';ctx.beginPath();ctx.arc(o.x+o.w*.35,o.y+o.h*.48,18,0,Math.PI);ctx.stroke();ctx.font='22px serif';ctx.fillText('🪷',o.x+o.w*.68,o.y+o.h*.58);continue;}
      if(o.type==='crate'){roundRect(o.x,o.y,o.w,o.h,9,'#b98a59','#795936');ctx.strokeStyle='rgba(90,55,30,.5)';ctx.beginPath();ctx.moveTo(o.x+10,o.y+10);ctx.lineTo(o.x+o.w-10,o.y+o.h-10);ctx.moveTo(o.x+o.w-10,o.y+10);ctx.lineTo(o.x+10,o.y+o.h-10);ctx.stroke();continue;}
      roundRect(o.x,o.y,o.w,o.h,18,'#b8cbbf','#759987');
    }
  }
  function drawBaseDetails(){
    for(const s of world.stations){const pulse=4+Math.sin(performance.now()/400+s.x)*3;ctx.beginPath();ctx.arc(s.x,s.y,34+pulse,0,Math.PI*2);ctx.fillStyle='rgba(255,255,255,.55)';ctx.fill();ctx.font='36px serif';ctx.textAlign='center';ctx.fillText(s.icon,s.x,s.y+12);ctx.font='bold 12px sans-serif';ctx.fillStyle='#294d40';ctx.fillText(s.name,s.x,s.y+55)}ctx.textAlign='left';
    const progress=state.upgrades.length;ctx.font='32px serif';for(let i=0;i<Math.min(12,progress);i++)ctx.fillText(['🌱','🪴','📦','🔧','🧱','♻️'][i%6],350+(i%6)*50,675+Math.floor(i/6)*48);
  }
  function drawWorldItem(wi){
    const i=D.ITEM_MAP[wi.itemId];if(!i)return;const bob=Math.sin(performance.now()/400+(wi.phase||0))*3;
    if(wi.sparkle||i.rarity>=4){ctx.beginPath();ctx.arc(wi.x,wi.y,30+Math.sin(performance.now()/300)*4,0,Math.PI*2);ctx.fillStyle='rgba(255,222,110,.32)';ctx.fill()}
    ctx.font='30px serif';ctx.textAlign='center';ctx.fillText(i.icon,wi.x,wi.y+bob+10);
    const near=Math.hypot(player.x-wi.x,player.y-wi.y)<175;
    if(near||wi.sparkle){ctx.font='bold 10px sans-serif';ctx.fillStyle='rgba(25,53,45,.88)';ctx.fillText(i.name,wi.x,wi.y+31)}ctx.textAlign='left';
  }
  function drawPlayer(p,color,name,avatarId){
    const id=ANIMAL_MAP[avatarId]?avatarId:'nv01', def=ANIMAL_MAP[id]||ANIMALS[0], pack=animalImages[id]||{};
    const moving=Boolean(p.moving), bob=moving?Math.sin(performance.now()/85+(p.x+p.y)*.01)*2.4:0;
    const idle=pack.idle, walk=pack.walk;
    ctx.save();ctx.translate(p.x,p.y);ctx.fillStyle='rgba(0,0,0,.16)';ctx.beginPath();ctx.ellipse(0,24,29,10,0,0,Math.PI*2);ctx.fill();ctx.scale(p.facing||1,1);
    if(moving&&imageReady(walk)){
      const fw=def.frameWidth||192,fh=def.frameHeight||192,count=def.frameCount||4,fps=def.fps||8;
      const frame=Math.floor(performance.now()/(1000/fps))%count;
      ctx.drawImage(walk,frame*fw,0,fw,fh,-48,-61+bob,96,96);
    }else if(imageReady(idle)){
      ctx.drawImage(idle,-48,-61,96,96);
    }else{
      ctx.fillStyle=color;ctx.beginPath();ctx.arc(0,0,20,0,Math.PI*2);ctx.fill();
    }
    ctx.restore();ctx.font='bold 11px sans-serif';ctx.textAlign='center';ctx.fillStyle='#23473a';ctx.fillText(name,p.x,p.y-56);ctx.textAlign='left';
  }
  function drawOnlinePlayers(){const players=online?.snapshot?.players||[];const colors=['#2f8f6d','#548cff','#ef8e5c','#a66dd4','#d9a624','#e6678b','#49a8a8','#7a8c55'];for(let i=0;i<players.length;i++){const p=players[i];if(p.id===online.playerId){drawPlayer(player,colors[i],p.name+' (Bạn)',p.avatar||state.profile.avatar)}else drawPlayer(p,colors[i],p.name,p.avatar)}}
  function drawMinimap(){const {w,h}=viewSize();const mw=130,mh=82,x=w-mw-14,y=h-mh-12;ctx.save();ctx.globalAlpha=.82;roundRect(x,y,mw,mh,12,'#ffffff','rgba(47,143,109,.4)');ctx.fillStyle='#8fc9ad';ctx.fillRect(x+8,y+8,mw-16,mh-16);const px=x+8+(player.x/world.width)*(mw-16),py=y+8+(player.y/world.height)*(mh-16);ctx.fillStyle='#173e31';ctx.beginPath();ctx.arc(px,py,4,0,Math.PI*2);ctx.fill();ctx.restore()}
  function loop(t){const dt=Math.min(.05,(t-lastFrame)/1000);lastFrame=t;update(dt);draw();requestAnimationFrame(loop)}

  // ----- Input -----
  window.addEventListener('resize',resizeCanvas);
  window.addEventListener('keydown',e=>{keys[e.code]=true;if(['Space','KeyE'].includes(e.code)){e.preventDefault();interact()}if(e.code==='KeyB')showInventoryModal();if(e.code==='Escape')closeModal()});
  window.addEventListener('keyup',e=>keys[e.code]=false);
  els.canvas.addEventListener('pointerdown',e=>{if(e.pointerType==='mouse'&&mode!=='base'){const r=els.canvas.getBoundingClientRect();player.target={x:e.clientX-r.left+camera.x,y:e.clientY-r.top+camera.y}}});
  function setupJoystick(){
    const joy=els.joystick,knob=els.joystickKnob;let pointer=null;
    const move=e=>{if(e.pointerId!==pointer)return;const r=joy.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2,dx=e.clientX-cx,dy=e.clientY-cy,max=r.width*.34,l=Math.hypot(dx,dy)||1,scale=Math.min(1,max/l);dx*=scale;dy*=scale;knob.style.transform=`translate(${dx}px,${dy}px)`;joystickVec={x:dx/max,y:dy/max,active:true};player.target=null};
    joy.addEventListener('pointerdown',e=>{pointer=e.pointerId;joy.setPointerCapture(pointer);move(e)});joy.addEventListener('pointermove',move);const end=e=>{if(e.pointerId!==pointer)return;pointer=null;knob.style.transform='';joystickVec={x:0,y:0,active:false}};joy.addEventListener('pointerup',end);joy.addEventListener('pointercancel',end);
  }
  setupJoystick();
  els.actionBtn.onclick=interact;els.interactBtn.onclick=interact;
  els.sprintBtn.onpointerdown=()=>player.sprint=true;els.sprintBtn.onpointerup=els.sprintBtn.onpointercancel=()=>player.sprint=false;
  els.returnBtn.onclick=()=>{if(mode==='expedition')returnToBase();else if(mode==='online'&&confirm('Rời phòng và về căn cứ?'))leaveOnlineGame()};
  els.homeBtn.onclick=()=>{if(mode==='expedition'){if(confirm('Kết thúc chuyến thu gom và quay về căn cứ?'))returnToBase()}else if(mode==='online'){if(confirm('Rời phòng online?'))leaveOnlineGame()}else{saveState(true);switchScreen('home')}};
  els.missionsBtn.onclick=()=>showMissionsModal();els.bagBtn.onclick=()=>showInventoryModal();els.copyRoomLinkBtn.onclick=()=>online&&copyText(`${location.origin}${location.pathname}?room=${online.room}`,'Đã sao chép link phòng.');

  // ----- Nút trang chủ -----
  els.continueBtn.onclick=()=>enterBase();els.newGameBtn.onclick=()=>{if(state&&!confirm('Tạo hồ sơ mới sẽ thay thế tiến trình hiện tại. Hãy xuất save trước nếu cần.'))return;newProfileModal()};
  els.onlineBtn.onclick=()=>showOnlineModal();els.howToBtn.onclick=showHowTo;els.settingsBtn.onclick=showSettings;

  // ----- Khởi động -----
  updateHomeSummary();
  if(state&&!state.dailyOrder)generateDailyOrder();
  if(pendingRoomCode){setTimeout(()=>{if(state)showOnlineModal(pendingRoomCode);else newProfileModal()},300)}
  if('serviceWorker'in navigator&&location.protocol.startsWith('http'))navigator.serviceWorker.register('sw.js').catch(()=>{});
  requestAnimationFrame(loop);
})();
