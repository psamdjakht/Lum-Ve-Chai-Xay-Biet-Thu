'use strict';
const fs = require('fs');
const vm = require('vm');
const path = require('path');

const root = path.join(__dirname, '..');
const context = { window: {} };
vm.createContext(context);
vm.runInContext(fs.readFileSync(path.join(root, 'public', 'game-data.js'), 'utf8'), context);
const D = context.window.GAME_DATA;
vm.runInContext(fs.readFileSync(path.join(root, 'public', 'animals-data.js'), 'utf8'), context);
const ANIMALS = context.window.ANIMALS_DATA;
const errors = [];

function unique(list, label) {
  const seen = new Set();
  for (const id of list) {
    if (seen.has(id)) errors.push(`${label} bị trùng id: ${id}`);
    seen.add(id);
  }
}
function assert(cond, msg) { if (!cond) errors.push(msg); }

unique(D.ITEMS.map(x => x.id), 'Vật phẩm');
unique(D.UPGRADES.map(x => x.id), 'Nâng cấp');
unique(D.MISSIONS.map(x => x.id), 'Nhiệm vụ');
unique(D.ZONES.map(x => x.id), 'Khu vực');
unique(ANIMALS.map(x => x.id), 'Nhân vật');
for (const a of ANIMALS) {
  assert(fs.existsSync(path.join(root, 'public', a.thumb)), `Thiếu ảnh đại diện nhân vật ${a.id}`);
  assert(fs.existsSync(path.join(root, 'public', a.sprite)), `Thiếu ảnh chơi nhân vật ${a.id}`);
  assert(a.walk && fs.existsSync(path.join(root, 'public', a.walk)), `Thiếu dải hoạt ảnh đi bộ ${a.id}`);
  assert(a.frameCount >= 2 && a.frameWidth > 0 && a.frameHeight > 0, `Cấu hình hoạt ảnh ${a.id} không hợp lệ`);
}
for (const file of ['asphalt.png','dirt.png','pavement.png','concrete.png','stone.png']) {
  assert(fs.existsSync(path.join(root, 'public', 'assets', 'world', 'roads', file)), `Thiếu texture đường ${file}`);
}

const materials = new Set(Object.keys(D.MATERIALS));
const itemIds = new Set(D.ITEMS.map(x => x.id));
const upgradeIds = new Set(D.UPGRADES.map(x => x.id));
const zoneIds = new Set(D.ZONES.map(x => x.id));

for (const item of D.ITEMS) {
  assert(item.name && item.icon, `Vật phẩm ${item.id} thiếu tên/icon`);
  assert(item.weight >= 0 && item.value >= 0, `Vật phẩm ${item.id} có trọng lượng/giá âm`);
  assert(item.zones.every(z => zoneIds.has(z)), `Vật phẩm ${item.id} tham chiếu khu vực không tồn tại`);
  for (const m of Object.keys(item.components || {})) assert(materials.has(m), `Vật phẩm ${item.id} dùng vật liệu lạ: ${m}`);
  for (const m of Object.keys(item.repairCost || {})) assert(materials.has(m), `Chi phí sửa ${item.id} dùng vật liệu lạ: ${m}`);
}
for (const u of D.UPGRADES) {
  if (u.requires) assert(upgradeIds.has(u.requires), `Nâng cấp ${u.id} yêu cầu id không tồn tại: ${u.requires}`);
  for (const k of Object.keys(u.cost || {})) assert(k === 'coin' || materials.has(k), `Nâng cấp ${u.id} dùng chi phí lạ: ${k}`);
}
for (const m of D.MISSIONS) {
  assert(m.chapter >= 1 && m.chapter <= D.CHAPTERS.length, `Nhiệm vụ ${m.id} sai chương`);
  if (m.type === 'item' || m.type === 'repairItem') assert(itemIds.has(m.target), `Nhiệm vụ ${m.id} tham chiếu vật phẩm không tồn tại`);
  if (m.type === 'upgrade') assert(upgradeIds.has(m.target), `Nhiệm vụ ${m.id} tham chiếu nâng cấp không tồn tại`);
  if (m.type === 'items') for (const id of Object.keys(m.target)) assert(itemIds.has(id), `Nhiệm vụ ${m.id} tham chiếu vật phẩm lạ: ${id}`);
  if (m.type === 'materials') for (const id of Object.keys(m.target)) assert(materials.has(id), `Nhiệm vụ ${m.id} tham chiếu vật liệu lạ: ${id}`);
  if (m.type === 'mixed') {
    for (const id of Object.keys(m.target.items || {})) assert(itemIds.has(id), `Nhiệm vụ ${m.id} tham chiếu vật phẩm lạ: ${id}`);
    for (const id of Object.keys(m.target.repaired || {})) assert(itemIds.has(id), `Nhiệm vụ ${m.id} tham chiếu vật phẩm sửa lạ: ${id}`);
    for (const id of Object.keys(m.target.materials || {})) assert(materials.has(id), `Nhiệm vụ ${m.id} tham chiếu vật liệu lạ: ${id}`);
  }
  if (m.type === 'zoneCollect') assert(zoneIds.has(m.target.zone), `Nhiệm vụ ${m.id} tham chiếu khu vực lạ`);
  if (m.type === 'repairItemCount') assert(itemIds.has(m.target.item), `Nhiệm vụ ${m.id} tham chiếu vật phẩm lạ`);
}
for (const c of D.CHAPTERS) {
  const story = D.MISSIONS.filter(m => m.chapter === c.id && m.story);
  assert(story.length >= 4, `Chương ${c.id} có quá ít nhiệm vụ chính`);
}

const online = JSON.parse(fs.readFileSync(path.join(root, 'public', 'online-data.json'), 'utf8'));
for (const item of online.items) assert(itemIds.has(item.id), `online-data có vật phẩm lạ: ${item.id}`);
assert(online.zones.length === D.ZONES.length, 'online-data không đủ khu vực');

if (errors.length) {
  console.error('KIỂM TRA DỮ LIỆU THẤT BẠI:');
  errors.forEach(e => console.error('- ' + e));
  process.exit(1);
}
console.log(`Dữ liệu hợp lệ: ${D.ITEMS.length} vật phẩm, ${Object.keys(D.MATERIALS).length} vật liệu, ${D.ZONES.length} khu vực, ${D.UPGRADES.length} nâng cấp, ${D.MISSIONS.length} nhiệm vụ, ${ANIMALS.length} nhân vật.`);
