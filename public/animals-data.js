window.ANIMALS_DATA = [
  { id:'nv01', name:'Vịt vàng năng động' },
  { id:'nv02', name:'Vịt trắng dịu dàng' },
  { id:'nv03', name:'Vịt kỹ sư' },
  { id:'nv04', name:'Vịt xanh lá' },
  { id:'nv05', name:'Vịt xanh biển' },
  { id:'nv06', name:'Vịt hồng' },
  { id:'nv07', name:'Vịt ninja đen' },
  { id:'nv08', name:'Vịt cam' },
  { id:'nv09', name:'Vịt cổ xanh' },
  { id:'nv10', name:'Vịt chạy nhanh' },
  { id:'nv11', name:'Gà trống vui vẻ' },
  { id:'nv12', name:'Chim cánh cụt xanh' },
  { id:'nv13', name:'Thỏ đen' },
  { id:'nv14', name:'Rùa xanh' },
  { id:'nv15', name:'Heo con' },
  { id:'nv16', name:'Chó nâu' },
  { id:'nv17', name:'Thỏ hồng' },
  { id:'nv18', name:'Mèo trắng' },
  { id:'nv19', name:'Chim cánh cụt con' },
  { id:'nv20', name:'Chó trắng' },
  { id:'nv21', name:'Khỉ nâu' },
  { id:'nv22', name:'Kỳ lân nhỏ' }
].map(a => ({
  ...a,
  thumb: `assets/animals/${a.id}/thumb.png`,
  sprite: `assets/animals/${a.id}/sprite.png`
}));
