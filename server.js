'use strict';

/*
  Máy chủ Node.js thuần, không cần thư viện ngoài.
  - Phục vụ file Web trong thư mục public.
  - WebSocket /ws cho phòng thử thách 1-8 người.
*/

const path = require('path');
const fs = require('fs');
const http = require('http');
const crypto = require('crypto');
const { EventEmitter } = require('events');

const PORT = Number(process.env.PORT || 3000);
const PUBLIC_DIR = path.join(__dirname, 'public');
const ONLINE_DATA = JSON.parse(fs.readFileSync(path.join(PUBLIC_DIR, 'online-data.json'), 'utf8'));
const ITEM_MAP = Object.fromEntries(ONLINE_DATA.items.map(i => [i.id, i]));
const ZONE_MAP = Object.fromEntries(ONLINE_DATA.zones.map(z => [z.id, z]));
const CHALLENGE_MAP = Object.fromEntries(ONLINE_DATA.challenges.map(c => [c.id, c]));
const rooms = new Map();

const MIME = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.ico': 'image/x-icon', '.txt': 'text/plain; charset=utf-8'
};

function commonHeaders(res) {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
}

function sendFile(res, filePath) {
  fs.stat(filePath, (err, stat) => {
    if (err || !stat.isFile()) return sendFile(res, path.join(PUBLIC_DIR, 'index.html'));
    commonHeaders(res);
    res.statusCode = 200;
    res.setHeader('Content-Type', MIME[path.extname(filePath).toLowerCase()] || 'application/octet-stream');
    res.setHeader('Cache-Control', process.env.NODE_ENV === 'production' ? 'public, max-age=3600' : 'no-cache');
    fs.createReadStream(filePath).pipe(res);
  });
}

const server = http.createServer((req, res) => {
  const url = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
  if (url.pathname === '/health') {
    commonHeaders(res); res.setHeader('Content-Type', 'application/json; charset=utf-8');
    return res.end(JSON.stringify({ ok: true, rooms: rooms.size, version: '1.3.0' }));
  }
  let pathname;
  try { pathname = decodeURIComponent(url.pathname); } catch { pathname = '/'; }
  if (pathname === '/') pathname = '/index.html';
  const safe = path.normalize(pathname).replace(/^(\.\.[/\\])+/, '');
  const filePath = path.join(PUBLIC_DIR, safe);
  if (!filePath.startsWith(PUBLIC_DIR)) return sendFile(res, path.join(PUBLIC_DIR, 'index.html'));
  fs.stat(filePath, (err, stat) => {
    if (!err && stat.isFile()) sendFile(res, filePath);
    else sendFile(res, path.join(PUBLIC_DIR, 'index.html'));
  });
});

class WSConnection extends EventEmitter {
  constructor(socket) {
    super(); this.socket = socket; this.buffer = Buffer.alloc(0); this.closed = false;
    socket.on('data', chunk => this.onData(chunk));
    socket.on('close', () => { if (!this.closed) { this.closed = true; this.emit('close'); } });
    socket.on('error', () => { if (!this.closed) { this.closed = true; this.emit('close'); } });
  }
  get readyState() { return this.closed ? 3 : 1; }
  onData(chunk) {
    this.buffer = Buffer.concat([this.buffer, chunk]);
    while (this.buffer.length >= 2) {
      const b0 = this.buffer[0], b1 = this.buffer[1];
      const opcode = b0 & 0x0f, masked = !!(b1 & 0x80);
      let len = b1 & 0x7f, offset = 2;
      if (len === 126) {
        if (this.buffer.length < 4) return;
        len = this.buffer.readUInt16BE(2); offset = 4;
      } else if (len === 127) {
        if (this.buffer.length < 10) return;
        const big = this.buffer.readBigUInt64BE(2);
        if (big > BigInt(1024 * 1024)) return this.close();
        len = Number(big); offset = 10;
      }
      const maskSize = masked ? 4 : 0;
      if (this.buffer.length < offset + maskSize + len) return;
      let payload = this.buffer.subarray(offset + maskSize, offset + maskSize + len);
      if (masked) {
        const mask = this.buffer.subarray(offset, offset + 4);
        const out = Buffer.allocUnsafe(len);
        for (let i = 0; i < len; i++) out[i] = payload[i] ^ mask[i % 4];
        payload = out;
      }
      this.buffer = this.buffer.subarray(offset + maskSize + len);
      if (opcode === 0x1) this.emit('message', payload.toString('utf8'));
      else if (opcode === 0x8) return this.close();
      else if (opcode === 0x9) this.sendFrame(payload, 0xA);
    }
  }
  send(data) {
    if (this.closed) return;
    const payload = Buffer.from(typeof data === 'string' ? data : JSON.stringify(data));
    this.sendFrame(payload, 0x1);
  }
  sendFrame(payload, opcode) {
    if (this.closed) return;
    let header;
    if (payload.length < 126) {
      header = Buffer.from([0x80 | opcode, payload.length]);
    } else if (payload.length <= 0xffff) {
      header = Buffer.alloc(4); header[0] = 0x80 | opcode; header[1] = 126; header.writeUInt16BE(payload.length, 2);
    } else {
      header = Buffer.alloc(10); header[0] = 0x80 | opcode; header[1] = 127; header.writeBigUInt64BE(BigInt(payload.length), 2);
    }
    this.socket.write(Buffer.concat([header, payload]));
  }
  close() {
    if (this.closed) return;
    this.closed = true;
    try { this.sendFrame(Buffer.alloc(0), 0x8); } catch {}
    try { this.socket.end(); } catch {}
    this.emit('close');
  }
}

server.on('upgrade', (req, socket) => {
  const url = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
  if (url.pathname !== '/ws' || String(req.headers.upgrade || '').toLowerCase() !== 'websocket') return socket.destroy();
  const key = req.headers['sec-websocket-key'];
  if (!key) return socket.destroy();
  const accept = crypto.createHash('sha1').update(key + '258EAFA5-E914-47DA-95CA-C5AB0DC85B11').digest('base64');
  socket.write('HTTP/1.1 101 Switching Protocols\r\n' +
    'Upgrade: websocket\r\n' + 'Connection: Upgrade\r\n' + `Sec-WebSocket-Accept: ${accept}\r\n\r\n`);
  onConnection(new WSConnection(socket));
});

function safeSend(ws, payload) { if (ws && ws.readyState === 1) ws.send(payload); }
function broadcast(room, payload, exceptId = null) {
  for (const p of room.players.values()) if (p.id !== exceptId) safeSend(p.ws, payload);
}
function cleanName(name) { return String(name || 'Người chơi').replace(/[<>\n\r]/g, '').trim().slice(0, 18) || 'Người chơi'; }
function safeAvatar(id) { return /^nv(?:0[1-9]|1[0-9]|2[0-2])$/.test(String(id || '')) ? String(id) : 'nv01'; }
function makeCode() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  for (let tries = 0; tries < 50; tries++) {
    let code = ''; for (let i = 0; i < 6; i++) code += chars[Math.floor(Math.random() * chars.length)];
    if (!rooms.has(code)) return code;
  }
  throw new Error('Không thể tạo mã phòng');
}
function makeId() { return Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4); }
function rngFactory(seed) { let x = Math.sin(seed) * 10000; return () => { x = Math.sin(x) * 10000; return x - Math.floor(x); }; }
function pointInRect(x, y, r, pad = 0) { return x > r.x - pad && x < r.x + r.w + pad && y > r.y - pad && y < r.y + r.h + pad; }

function zoneTheme(zoneId) {
  const themes = {
    1:{styles:['house','house','garage','shop'],labels:['Nhà dân','Nhà nhỏ','Tiệm sửa đồ','Cửa hàng cũ'],props:['tree','plant','crate','rock'],ambient:['hare','bird']},
    2:{styles:['market','shop','market','warehouse'],labels:['Sạp chợ','Quầy tạp hóa','Nhà lồng chợ','Kho hàng'],props:['crate','plant','tree','pallet'],ambient:['bird']},
    3:{styles:['factory','warehouse','garage','factory'],labels:['Xưởng cơ khí','Kho phụ tùng','Nhà máy nhỏ','Xưởng máy'],props:['crate','rock','pallet','log'],ambient:['slimeBlue']},
    4:{styles:['school','library','house','school'],labels:['Trường học','Thư viện','Nhà giáo viên','Phòng học'],props:['tree','plant','garden','bench'],ambient:['hare','bird']},
    5:{styles:['factory','warehouse','factory','office'],labels:['Nhà máy','Kho công nghiệp','Xưởng lắp ráp','Văn phòng'],props:['rock','crate','pallet','ruin'],ambient:['slimeGreen']},
    6:{styles:['pavilion','house','shop','pavilion'],labels:['Nhà sinh hoạt','Nhà dân','Quầy nước','Chòi công viên'],props:['garden','tree','plant','bridge'],ambient:['deer','hare','bird']},
    7:{styles:['tech','office','tech','warehouse'],labels:['Trung tâm công nghệ','Văn phòng','Phòng nghiên cứu','Kho thiết bị'],props:['tree','plant','crate','rock'],ambient:['slimePink','bird']},
    8:{styles:['beach','cafe','house','beach'],labels:['Chòi biển','Quán nước','Nhà ven biển','Trạm cứu hộ'],props:['plant','tree','rock','bridge'],ambient:['fox','bird']}
  };return themes[zoneId]||themes[1];
}
function rectsOverlap(a,b,pad=0){return a.x<b.x+b.w+pad&&a.x+a.w+pad>b.x&&a.y<b.y+b.h+pad&&a.y+a.h+pad>b.y}
function occupiedRect(o){return o?.type==='building'&&o.lot?o.lot:o}
function makeZoneObstacles(zone,rng){
  const [width,height]=zone.size,obs=[],theme=zoneTheme(zone.id),roadY=height/2,roadTop=roadY-130,roadBottom=roadY+130;
  for(let row=0;row<2;row++){let x=250+rng()*60,idx=row*3;while(x<width-300){const w=220+rng()*105,h=150+rng()*55,y=row===0?55+rng()*45:roadBottom+65+rng()*45,lot={x:x-28,y:y-28,w:w+56,h:h+70};if(lot.x+lot.w>width-50)break;obs.push({x,y,w,h,type:'building',style:theme.styles[idx%theme.styles.length],label:theme.labels[idx%theme.labels.length],lot});x+=w+105+rng()*75;idx++}}
  const sizes={tree:[74,88],plant:[54,54],crate:[64,58],rock:[52,46],pallet:[62,50],log:[70,52],ruin:[74,66],bench:[76,48],garden:[150,100],bridge:[230,130]};
  for(let i=0;i<10+zone.id*2;i++){const type=theme.props[Math.floor(rng()*theme.props.length)],sz=sizes[type]||[70,60],w=sz[0]*(.82+rng()*.35),h=sz[1]*(.82+rng()*.35);let rect,tries=0;do{rect={x:90+rng()*(width-w-180),y:60+rng()*(height-h-120),w,h,type,label:''};tries++}while(tries<90&&(rect.y<roadBottom+18&&rect.y+rect.h>roadTop-18||obs.some(o=>rectsOverlap(rect,occupiedRect(o),28))));if(tries<90)obs.push(rect)}
  return obs;
}
function makeAmbient(zone,rng,obstacles){const theme=zoneTheme(zone.id),defs={fox:['ambientFox',6,32,32,2,18],hare:['ambientHare',5,32,32,1.7,21],deer:['ambientDeer',6,32,32,2.2,13],bird:['ambientBird',6,32,32,1.55,16],slimeGreen:['slimeGreen',6,64,64,.9,9],slimeBlue:['slimeBlue',6,64,64,.9,9],slimePink:['slimePink',6,64,64,.9,9]},out=[];for(let i=0;i<Math.min(7,2+Math.floor(zone.id/2));i++){const kind=theme.ambient[i%theme.ambient.length],d=defs[kind];let x,y,tries=0;do{x=120+rng()*(zone.size[0]-240);y=90+rng()*(zone.size[1]-180);tries++}while(tries<70&&(Math.abs(y-zone.size[1]/2)<155||obstacles.some(o=>pointInRect(x,y,o,45))));if(tries<70)out.push({kind,asset:d[0],frames:d[1],fw:d[2],fh:d[3],scale:d[4],speed:d[5],x,y,homeX:x,homeY:y,vx:(rng()>.5?1:-1)*d[5],vy:(rng()-.5)*d[5]*.35,phase:rng()*1000})}return out}
function makeWorld(zoneId, playerCount, challengeId) {
  const zone = ZONE_MAP[zoneId] || ZONE_MAP[1]; const [width, height] = zone.size;
  const rng = rngFactory(Date.now() + zoneId * 131 + playerCount * 17); const obstacles = makeZoneObstacles(zone,rng);
  const pool = ONLINE_DATA.items.filter(i => i.zones.includes(zoneId)); const itemCount = Math.min(126, 62 + playerCount * 12); const items = [];
  while (items.length < itemCount) {
    const roll = rng(), maxRarity = roll < .60 ? 2 : roll < .86 ? 3 : roll < .97 ? 4 : 5;
    const candidates = pool.filter(i => i.rarity <= maxRarity); const item = candidates[Math.floor(rng() * candidates.length)] || pool[0];
    let x, y, tries = 0; const roadY=height/2, placement=rng();
    do {
      x = 80 + rng() * (width - 160);
      if(placement<.56)y=roadY+(rng()>.5?1:-1)*(155+rng()*105);
      else if(placement<.86)y=rng()>.5?80+rng()*Math.max(80,roadY-290):roadY+280+rng()*Math.max(80,height-roadY-360);
      else y=roadY+(rng()>.5?1:-1)*(72+rng()*42);
      y=Math.max(70,Math.min(height-70,y));tries++;
    } while (tries < 45 && obstacles.some(o => pointInRect(x, y, occupiedRect(o), 34)));
    items.push({ uid: `${item.id}_${makeId()}`, itemId: item.id, x: Math.round(x), y: Math.round(y), collected: false, phase: rng() * Math.PI * 2 });
  }
  return { width, height, obstacles, ambient:makeAmbient(zone,rng,obstacles), items, challengeId };
}
function challengeGoal(room) {
  const n = room.players.size;
  if (room.challenge === 'shared_value') return 1900 + n * 650;
  if (room.challenge === 'material_hunt') return 70 + n * 22;
  if (room.challenge === 'item_list') return 12 + n * 4;
  if (room.challenge === 'clean_zone') return Math.max(30, Math.round(room.world.items.length * .72));
  return 100;
}
function snapshot(room, includeItems = true) {
  return { roomCode: room.code, hostId: room.hostId, status: room.status, challenge: room.challenge, zone: room.zone, progress: room.progress,
    goal: room.goal, endsAt: room.endsAt, createdAt: room.createdAt,
    players: [...room.players.values()].map(p => ({ id: p.id, name: p.name, avatar: p.avatar, x: p.x, y: p.y, facing: p.facing, moving: Boolean(p.moving), score: p.score })),
    world: room.world ? { width: room.world.width, height: room.world.height, obstacles: room.world.obstacles, ambient: room.world.ambient||[] } : { width: 2200, height: 1400, obstacles: [] },
    items: includeItems && room.world ? room.world.items.filter(i => !i.collected) : [] };
}
function challengePoints(room, item) {
  if (room.challenge === 'shared_value') return Math.max(3, item.value);
  if (room.challenge === 'material_hunt') return Math.max(1, Object.values(item.components || {}).reduce((a, b) => a + b, 0));
  if (room.challenge === 'item_list') return item.rarity >= 3 ? 2 : 1;
  return 1;
}
function roomReward(room) { return 600 + room.zone * 130 + Math.min(500, room.players.size * 75); }
function finishRoom(room, success) {
  if (room.status !== 'playing') return;
  room.status = success ? 'complete' : 'expired'; room.finishedAt = Date.now();
  broadcast(room, { type: success ? 'complete' : 'expired', reward: success ? roomReward(room) : 0, snapshot: snapshot(room, true) });
}
function leavePlayer(room, playerId) {
  const p = room.players.get(playerId); if (!p) return;
  room.players.delete(playerId); if (room.hostId === playerId) room.hostId = room.players.keys().next().value || null;
  if (!room.players.size) return rooms.delete(room.code);
  broadcast(room, { type: 'playerLeft', snapshot: snapshot(room, room.status !== 'playing') });
}

function onConnection(ws) {
  const session = { roomCode: null, playerId: null };
  safeSend(ws, { type: 'hello', version: '1.3.0' });
  ws.on('message', raw => {
    let msg; try { msg = JSON.parse(raw); } catch { return safeSend(ws, { type: 'error', message: 'Dữ liệu không hợp lệ.' }); }
    try {
      if (msg.type === 'create') {
        if (session.roomCode) return;
        const code = makeCode(), challenge = CHALLENGE_MAP[msg.challenge] ? msg.challenge : 'shared_value', zone = ZONE_MAP[Number(msg.zone)] ? Number(msg.zone) : 1, id = makeId();
        const player = { id, name: cleanName(msg.name), avatar: safeAvatar(msg.avatar), x: 110, y: ZONE_MAP[zone].size[1] / 2, facing: 1, moving: false, score: 0, ws, lastMove: 0 };
        const room = { code, hostId: id, challenge, zone, status: 'waiting', players: new Map([[id, player]]), world: null, progress: 0, goal: 0, endsAt: 0, createdAt: Date.now(), finishedAt: 0 };
        rooms.set(code, room); session.roomCode = code; session.playerId = id;
        return safeSend(ws, { type: 'created', roomCode: code, playerId: id, host: true, snapshot: snapshot(room, false) });
      }
      if (msg.type === 'join') {
        if (session.roomCode) return;
        const code = String(msg.roomCode || '').trim().toUpperCase(), room = rooms.get(code);
        if (!room) return safeSend(ws, { type: 'error', message: 'Không tìm thấy phòng hoặc phòng đã đóng.' });
        if (room.status !== 'waiting') return safeSend(ws, { type: 'error', message: 'Phòng đã bắt đầu, không thể vào giữa chừng.' });
        if (room.players.size >= 8) return safeSend(ws, { type: 'error', message: 'Phòng đã đủ 8 người.' });
        const id = makeId(), player = { id, name: cleanName(msg.name), avatar: safeAvatar(msg.avatar), x: 110, y: ZONE_MAP[room.zone].size[1] / 2, facing: 1, moving: false, score: 0, ws, lastMove: 0 };
        room.players.set(id, player); session.roomCode = code; session.playerId = id;
        safeSend(ws, { type: 'joined', roomCode: code, playerId: id, host: false, snapshot: snapshot(room, false) });
        return broadcast(room, { type: 'roomUpdate', snapshot: snapshot(room, false) }, id);
      }
      const room = rooms.get(session.roomCode), player = room?.players.get(session.playerId);
      if (!room || !player) return safeSend(ws, { type: 'error', message: 'Phiên phòng không còn tồn tại.' });
      if (msg.type === 'start') {
        if (room.hostId !== player.id) return safeSend(ws, { type: 'error', message: 'Chỉ chủ phòng được bắt đầu.' });
        if (room.status !== 'waiting') return;
        room.world = makeWorld(room.zone, room.players.size, room.challenge); room.progress = 0; room.goal = challengeGoal(room);
        room.endsAt = Date.now() + (CHALLENGE_MAP[room.challenge]?.minutes || 8) * 60 * 1000; room.status = 'playing';
        let idx = 0; for (const p of room.players.values()) { p.x = 105; p.y = 180 + (idx++ * 90) % (room.world.height - 360); p.score = 0; p.moving = false; }
        return broadcast(room, { type: 'started', snapshot: snapshot(room, true) });
      }
      if (msg.type === 'move') {
        if (room.status !== 'playing' || !room.world) return;
        const t = Date.now(); if (t - player.lastMove < 55) return; player.lastMove = t;
        const x = Math.max(25, Math.min(room.world.width - 25, Number(msg.x) || player.x)), y = Math.max(25, Math.min(room.world.height - 25, Number(msg.y) || player.y));
        if (Math.hypot(x - player.x, y - player.y) > 90) return;
        player.x = x; player.y = y; player.facing = Number(msg.facing) < 0 ? -1 : 1; player.moving = Boolean(msg.moving);
        return broadcast(room, { type: 'playerMove', player: { id: player.id, x: player.x, y: player.y, facing: player.facing, moving: player.moving, score: player.score } }, player.id);
      }
      if (msg.type === 'pickup') {
        if (room.status !== 'playing' || !room.world) return;
        const item = room.world.items.find(i => i.uid === msg.itemUid && !i.collected); if (!item) return;
        if (Math.hypot(player.x - item.x, player.y - item.y) > 105) return safeSend(ws, { type: 'error', message: 'Bạn đang đứng quá xa món đồ.' });
        item.collected = true; const def = ITEM_MAP[item.itemId], points = challengePoints(room, def); player.score += points; room.progress += points;
        broadcast(room, { type: 'itemRemoved', uid: item.uid, progress: room.progress, goal: room.goal, playerId: player.id, playerScore: player.score, itemId: item.itemId });
        if (room.progress >= room.goal) finishRoom(room, true); return;
      }
      if (msg.type === 'leave') { leavePlayer(room, player.id); session.roomCode = null; session.playerId = null; }
    } catch (err) {
      console.error('WS message error:', err); safeSend(ws, { type: 'error', message: 'Máy chủ gặp lỗi khi xử lý yêu cầu.' });
    }
  });
  ws.on('close', () => { const room = rooms.get(session.roomCode); if (room) leavePlayer(room, session.playerId); });
}

setInterval(() => {
  const t = Date.now();
  for (const room of rooms.values()) {
    if (room.status === 'playing') {
      if (t >= room.endsAt) finishRoom(room, false);
      else broadcast(room, { type: 'tick', progress: room.progress, goal: room.goal, endsAt: room.endsAt });
    }
    if ((room.status === 'complete' || room.status === 'expired') && t - room.finishedAt > 5 * 60 * 1000) rooms.delete(room.code);
    if (room.status === 'waiting' && t - room.createdAt > 60 * 60 * 1000) rooms.delete(room.code);
  }
}, 1000);

server.listen(PORT, '0.0.0.0', () => console.log(`Xưởng Tái Sinh đang chạy tại http://localhost:${PORT}`));
