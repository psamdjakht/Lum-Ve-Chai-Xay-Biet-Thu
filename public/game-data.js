/*
  XƯỞNG TÁI SINH - dữ liệu game gốc bằng tiếng Việt.
  Thiết kế dữ liệu lấy cảm hứng từ các game mô phỏng sinh tồn có vật phẩm JSON,
  nhưng không sao chép mã nguồn, nội dung hay tài sản đồ họa của Cataclysm: DDA.
*/

window.GAME_DATA = (() => {
  const MATERIALS = {
    nhua: { name: 'Nhựa', icon: '🧴', price: 8 },
    sat: { name: 'Sắt', icon: '🔩', price: 11 },
    nhom: { name: 'Nhôm', icon: '🥫', price: 18 },
    dong: { name: 'Đồng', icon: '🟠', price: 36 },
    go: { name: 'Gỗ', icon: '🪵', price: 9 },
    thuytinh: { name: 'Thủy tinh', icon: '🫙', price: 7 },
    vai: { name: 'Vải', icon: '🧵', price: 6 },
    giay: { name: 'Giấy', icon: '📦', price: 4 },
    linhkien: { name: 'Linh kiện', icon: '⚙️', price: 28 },
    pin: { name: 'Pin', icon: '🔋', price: 24 },
    caoSu: { name: 'Cao su', icon: '⚫', price: 10 },
    gach: { name: 'Gạch', icon: '🧱', price: 5 }
  };

  const items = [];
  const add = (id, name, icon, weight, value, rarity, kind, components, zones, extra = {}) => {
    items.push({ id, name, icon, weight, value, rarity, kind, components, zones, ...extra });
  };

  // Khu phố cũ
  add('chai_nhua_nho', 'Chai nhựa nhỏ', '🧴', 0.2, 5, 1, 'vechai', { nhua: 1 }, [1,2,6]);
  add('chai_nhua_lon', 'Can nhựa lớn', '🪣', 1.2, 22, 1, 'vechai', { nhua: 4 }, [1,2,5,6]);
  add('thung_carton', 'Thùng carton', '📦', 1.0, 14, 1, 'vechai', { giay: 4 }, [1,2,3,4]);
  add('bao_giay', 'Túi giấy cũ', '🛍️', 0.3, 6, 1, 'vechai', { giay: 2 }, [1,2,4]);
  add('lon_nhom', 'Lon nhôm', '🥫', 0.15, 8, 1, 'vechai', { nhom: 1 }, [1,2,4,6,8]);
  add('chai_thuy_tinh', 'Chai thủy tinh', '🍾', 0.6, 10, 1, 'vechai', { thuytinh: 2 }, [1,2,4,6]);
  add('day_dien_ngan', 'Đoạn dây điện', '🔌', 0.4, 18, 2, 'linhkien', { dong: 1, nhua: 1 }, [1,2,3,5]);
  add('oc_vit_hop', 'Hộp ốc vít', '🔩', 0.8, 24, 2, 'linhkien', { sat: 3 }, [1,2,3,5]);
  add('ghe_go_gay', 'Ghế gỗ gãy', '🪑', 7.0, 42, 1, 'dogiadung', { go: 8, sat: 1 }, [1,2,4], { repairCost: { go: 2, sat: 1 }, repairValue: 125, tool: 'bua' });
  add('den_ban_cu', 'Đèn bàn cũ', '💡', 2.0, 45, 2, 'dientu', { sat: 2, dong: 1, linhkien: 1 }, [1,2,4], { repairCost: { linhkien: 1 }, repairValue: 145, tool: 'tuavit' });
  add('quat_ban_hong', 'Quạt bàn hỏng', '🌀', 4.5, 65, 2, 'dientu', { nhua: 3, dong: 2, sat: 2, linhkien: 1 }, [1,2,3], { repairCost: { linhkien: 2, dong: 1 }, repairValue: 230, tool: 'tuavit' });
  add('noi_nhom_cu', 'Nồi nhôm cũ', '🍲', 1.8, 38, 1, 'dogiadung', { nhom: 4 }, [1,2,4]);

  // Khu chợ
  add('khay_nhua', 'Khay nhựa', '🧺', 0.7, 14, 1, 'vechai', { nhua: 2 }, [2,4]);
  add('can_dien_tu', 'Cân điện tử hỏng', '⚖️', 3.5, 85, 2, 'dientu', { nhua: 2, linhkien: 3, pin: 1, dong: 1 }, [2,4], { repairCost: { linhkien: 2, pin: 1 }, repairValue: 285, tool: 'tuavit' });
  add('may_tinh_tien', 'Máy tính tiền cũ', '🧮', 4.0, 96, 3, 'dientu', { nhua: 2, linhkien: 4, dong: 1 }, [2,4], { repairCost: { linhkien: 3 }, repairValue: 360, tool: 'tuavit' });
  add('xe_day_hang', 'Xe đẩy hàng cũ', '🛒', 14.0, 120, 2, 'maymoc', { sat: 12, caoSu: 4 }, [2,4], { repairCost: { sat: 4, caoSu: 2 }, repairValue: 390, tool: 'covit' });
  add('bien_quang_cao', 'Biển quảng cáo cũ', '🪧', 8.0, 74, 1, 'vechai', { sat: 6, nhua: 3 }, [2,4]);
  add('thung_xop', 'Thùng xốp', '🧊', 1.4, 16, 1, 'vechai', { nhua: 3 }, [2,4,6]);
  add('du_mua_hong', 'Dù che mưa hỏng', '☂️', 3.0, 33, 1, 'dogiadung', { vai: 4, sat: 2 }, [2,4,6]);
  add('ro_nhua', 'Rổ nhựa', '🧺', 0.8, 18, 1, 'vechai', { nhua: 3 }, [2,4]);
  add('dao_bep_cu', 'Dao bếp cùn', '🔪', 0.5, 20, 2, 'dogiadung', { sat: 2, go: 1 }, [2,4], { repairCost: { sat: 1 }, repairValue: 75, tool: 'mai' });
  add('am_dun_nuoc', 'Ấm đun nước hỏng', '🫖', 1.6, 55, 2, 'dientu', { nhua: 1, sat: 2, dong: 1, linhkien: 1 }, [2,4], { repairCost: { linhkien: 1 }, repairValue: 165, tool: 'tuavit' });

  // Xưởng máy cũ
  add('motor_nho', 'Mô-tơ nhỏ', '⚙️', 3.0, 105, 3, 'linhkien', { sat: 3, dong: 3, linhkien: 2 }, [3,5,7]);
  add('motor_lon', 'Mô-tơ công nghiệp', '🏭', 15.0, 330, 4, 'maymoc', { sat: 12, dong: 8, linhkien: 4 }, [3,5,7], { tool: 'xeNang' });
  add('hop_so', 'Hộp số cũ', '⚙️', 11.0, 210, 3, 'maymoc', { sat: 14, linhkien: 2 }, [3,5,7]);
  add('may_khoan_hong', 'Máy khoan hỏng', '🛠️', 3.0, 95, 3, 'dientu', { nhua: 2, dong: 2, linhkien: 3, sat: 2 }, [3,5], { repairCost: { linhkien: 2, pin: 1 }, repairValue: 340, tool: 'tuavit' });
  add('binh_acquy', 'Bình ắc quy cũ', '🔋', 9.0, 150, 3, 'linhkien', { pin: 6, sat: 3 }, [3,5,7]);
  add('ong_dong', 'Ống đồng', '🟠', 4.0, 150, 3, 'vechai', { dong: 8 }, [3,5,7]);
  add('tam_sat', 'Tấm sắt', '⬛', 8.0, 88, 2, 'vechai', { sat: 12 }, [3,5,7]);
  add('banh_xe', 'Bánh xe cũ', '🛞', 7.0, 68, 2, 'linhkien', { caoSu: 6, sat: 3 }, [3,5,7]);
  add('may_cat_sat', 'Máy cắt sắt hỏng', '🪚', 8.5, 180, 4, 'dientu', { sat: 8, dong: 3, linhkien: 4 }, [3,5], { repairCost: { linhkien: 3, dong: 1 }, repairValue: 620, tool: 'tuavit' });
  add('bom_nuoc', 'Máy bơm nước', '🚰', 7.0, 155, 3, 'maymoc', { sat: 6, dong: 3, linhkien: 3 }, [3,5,7], { repairCost: { linhkien: 2 }, repairValue: 470, tool: 'covit' });
  add('day_curoa', 'Dây curoa', '➰', 0.8, 34, 2, 'linhkien', { caoSu: 3 }, [3,5]);
  add('hop_dung_cu', 'Hộp dụng cụ cũ', '🧰', 5.0, 125, 3, 'dogiadung', { sat: 5, linhkien: 2 }, [3,5], { repairCost: { sat: 2 }, repairValue: 300, tool: 'bua' });

  // Công viên
  add('chai_nuoc_mau', 'Chai nước nhiều màu', '🧃', 0.2, 6, 1, 'vechai', { nhua: 1 }, [6]);
  add('ghe_cong_vien', 'Thanh ghế công viên', '🪑', 9.0, 58, 2, 'vechai', { go: 8, sat: 4 }, [6]);
  add('den_nang_luong', 'Đèn năng lượng hỏng', '🏮', 4.0, 130, 3, 'dientu', { nhua: 2, pin: 3, linhkien: 3, dong: 1 }, [6], { repairCost: { pin: 2, linhkien: 1 }, repairValue: 410, tool: 'tuavit' });
  add('voi_tuoi_cay', 'Vòi tưới cây cũ', '🚿', 2.0, 35, 1, 'dogiadung', { caoSu: 4, nhua: 1 }, [6]);
  add('xe_dap_tre_em', 'Xe đạp trẻ em hỏng', '🚲', 10.0, 145, 3, 'phuongtien', { sat: 9, caoSu: 4, linhkien: 2 }, [1,6], { repairCost: { sat: 3, caoSu: 2, linhkien: 1 }, repairValue: 520, tool: 'covit' });
  add('qua_bong_xep', 'Quả bóng xẹp', '⚽', 0.5, 12, 1, 'dogiadung', { caoSu: 2 }, [6], { repairCost: { caoSu: 1 }, repairValue: 55, tool: 'bom' });
  add('bang_hieu_go', 'Bảng hiệu gỗ', '🪧', 6.0, 50, 2, 'vechai', { go: 7, sat: 1 }, [6]);
  add('luoi_sat', 'Lưới sắt', '🕸️', 5.0, 64, 2, 'vechai', { sat: 7 }, [6,7]);

  // Bãi biển
  add('luoi_danh_ca', 'Lưới đánh cá cũ', '🕸️', 2.5, 42, 2, 'vechai', { vai: 6, nhua: 1 }, [8]);
  add('phao_xop', 'Phao xốp', '🛟', 1.0, 26, 1, 'vechai', { nhua: 4 }, [8]);
  add('hop_thiec', 'Hộp thiếc', '🥫', 0.4, 13, 1, 'vechai', { sat: 2 }, [8]);
  add('kinh_lan', 'Kính lặn cũ', '🤿', 0.8, 36, 2, 'dogiadung', { nhua: 2, thuytinh: 1, caoSu: 1 }, [8], { repairCost: { caoSu: 1 }, repairValue: 110, tool: 'keo' });
  add('radio_cu', 'Radio cũ', '📻', 1.8, 85, 3, 'dientu', { nhua: 2, dong: 1, linhkien: 3, pin: 1 }, [1,4,8], { repairCost: { linhkien: 2, pin: 1 }, repairValue: 310, tool: 'tuavit' });
  add('la_ban', 'La bàn cũ', '🧭', 0.3, 72, 3, 'dogiadung', { sat: 1, thuytinh: 1, linhkien: 1 }, [8], { repairCost: { linhkien: 1 }, repairValue: 225, tool: 'tuavit' });
  add('thuyen_mo_hinh', 'Thuyền mô hình', '⛵', 1.4, 75, 3, 'doquy', { go: 3, vai: 1, sat: 1 }, [8], { repairCost: { go: 1, vai: 1 }, repairValue: 260, tool: 'keo' });
  add('vo_so', 'Vỏ sò trang trí', '🐚', 0.2, 18, 2, 'doquy', {}, [8]);
  add('go_troi_dat', 'Gỗ trôi dạt', '🪵', 4.0, 28, 1, 'vechai', { go: 5 }, [8]);

  // Trường học / thư viện
  add('sach_cu', 'Sách cũ', '📚', 0.8, 20, 1, 'doquy', { giay: 2 }, [1,4,6]);
  add('may_chieu_hong', 'Máy chiếu hỏng', '📽️', 3.8, 135, 4, 'dientu', { nhua: 2, linhkien: 5, dong: 2, thuytinh: 1 }, [4,7], { repairCost: { linhkien: 4 }, repairValue: 650, tool: 'tuavit' });
  add('laptop_hong', 'Laptop hỏng', '💻', 2.2, 180, 4, 'dientu', { nhua: 2, linhkien: 7, dong: 2, pin: 2 }, [4,7], { repairCost: { linhkien: 5, pin: 1 }, repairValue: 880, tool: 'tuavit' });
  add('ban_hoc_gay', 'Bàn học gãy', '🪑', 12.0, 72, 2, 'dogiadung', { go: 10, sat: 3 }, [4], { repairCost: { go: 3, sat: 1 }, repairValue: 240, tool: 'bua' });
  add('bang_trang', 'Bảng trắng cũ', '🧾', 7.0, 65, 2, 'dogiadung', { nhua: 3, nhom: 3 }, [4]);
  add('dong_ho_treo', 'Đồng hồ treo tường', '🕰️', 1.0, 48, 2, 'dientu', { nhua: 2, linhkien: 1, pin: 1 }, [1,4], { repairCost: { linhkien: 1, pin: 1 }, repairValue: 155, tool: 'tuavit' });
  add('kinh_hien_vi', 'Kính hiển vi cũ', '🔬', 3.0, 210, 5, 'doquy', { sat: 3, thuytinh: 3, linhkien: 4 }, [4,7], { repairCost: { linhkien: 2, thuytinh: 1 }, repairValue: 980, tool: 'tuavit' });
  add('hop_but_mau', 'Hộp bút màu', '🖍️', 0.5, 24, 2, 'doquy', { nhua: 1, go: 1 }, [4]);

  // Khu công nghệ
  add('bo_mach', 'Bo mạch điện tử', '🧩', 0.4, 95, 4, 'linhkien', { linhkien: 5, dong: 1 }, [5,7]);
  add('camera_hong', 'Camera hỏng', '📷', 0.9, 120, 4, 'dientu', { nhua: 1, linhkien: 4, thuytinh: 1, pin: 1 }, [5,7], { repairCost: { linhkien: 3 }, repairValue: 540, tool: 'tuavit' });
  add('may_in_hong', 'Máy in hỏng', '🖨️', 8.0, 155, 3, 'dientu', { nhua: 7, linhkien: 5, dong: 2, sat: 2 }, [5,7], { repairCost: { linhkien: 4 }, repairValue: 590, tool: 'tuavit' });
  add('man_hinh_cu', 'Màn hình cũ', '🖥️', 5.0, 140, 3, 'dientu', { nhua: 4, linhkien: 4, thuytinh: 2, dong: 1 }, [5,7], { repairCost: { linhkien: 3 }, repairValue: 520, tool: 'tuavit' });
  add('pin_mat_troi', 'Tấm pin mặt trời', '☀️', 12.0, 380, 5, 'maymoc', { thuytinh: 6, nhom: 7, linhkien: 8, dong: 3 }, [7], { repairCost: { linhkien: 5, thuytinh: 2 }, repairValue: 1350, tool: 'tuavit' });
  add('may_chu_cu', 'Máy chủ cũ', '🗄️', 18.0, 420, 5, 'dientu', { sat: 10, linhkien: 12, dong: 4 }, [7], { tool: 'xeNang' });
  add('robot_do_choi', 'Robot đồ chơi hỏng', '🤖', 1.2, 105, 4, 'doquy', { nhua: 2, linhkien: 3, pin: 1 }, [4,7], { repairCost: { linhkien: 2, pin: 1 }, repairValue: 460, tool: 'tuavit' });
  add('may_bay_mo_hinh', 'Máy bay mô hình', '✈️', 0.8, 92, 4, 'doquy', { nhua: 2, linhkien: 2, pin: 1 }, [7], { repairCost: { linhkien: 1, pin: 1 }, repairValue: 390, tool: 'keo' });
  add('may_quet_ma', 'Máy quét mã hỏng', '📟', 0.7, 88, 3, 'dientu', { nhua: 1, linhkien: 3, dong: 1 }, [4,7], { repairCost: { linhkien: 2 }, repairValue: 300, tool: 'tuavit' });

  // Đồ hiếm và cốt truyện
  add('hop_nhac_co', 'Hộp nhạc cổ', '🎶', 1.1, 260, 5, 'doquy', { go: 2, sat: 1, linhkien: 2 }, [2,4,8], { repairCost: { linhkien: 2, go: 1 }, repairValue: 1200, tool: 'tuavit' });
  add('may_anh_phim', 'Máy ảnh phim', '📸', 0.9, 240, 5, 'doquy', { sat: 2, thuytinh: 2, linhkien: 2 }, [1,4,8], { repairCost: { linhkien: 2 }, repairValue: 1050, tool: 'tuavit' });
  add('dong_ho_co', 'Đồng hồ cơ', '⌚', 0.2, 310, 5, 'doquy', { sat: 1, linhkien: 3, thuytinh: 1 }, [2,4,7], { repairCost: { linhkien: 2 }, repairValue: 1500, tool: 'tuavit' });
  add('ban_do_thi_tran', 'Bản đồ thị trấn cũ', '🗺️', 0.2, 0, 5, 'cottruyen', { giay: 1 }, [1]);
  add('so_tay_ong_noi', 'Sổ tay của ông', '📔', 0.3, 0, 5, 'cottruyen', { giay: 1 }, [1]);
  add('ban_ve_may_ep', 'Bản vẽ máy ép', '📐', 0.2, 0, 5, 'cottruyen', { giay: 1 }, [3]);
  add('chip_dieu_khien', 'Chip điều khiển', '💾', 0.1, 0, 5, 'cottruyen', { linhkien: 4 }, [7]);
  add('huy_hieu_xanh', 'Huy hiệu Thị trấn Xanh', '🏅', 0.1, 0, 5, 'cottruyen', {}, [8]);

  const ZONES = [
    { id: 1, name: 'Khu phố cũ', subtitle: 'Khởi đầu nhẹ nhàng', unlockChapter: 1, color: '#9ed9c5', bg: '#dff6ed', size: [2100, 1300], difficulty: 1, description: 'Nhà dân, ngõ nhỏ và nhiều đồ gia dụng dễ tháo.' },
    { id: 2, name: 'Khu chợ', subtitle: 'Đồ đa dạng, đường đông', unlockChapter: 2, color: '#ffd28e', bg: '#fff1d6', size: [2200, 1350], difficulty: 2, description: 'Tìm đồ nhựa, cân điện tử, xe đẩy và vật dụng buôn bán.' },
    { id: 3, name: 'Xưởng máy cũ', subtitle: 'Nặng nhưng rất giá trị', unlockChapter: 3, color: '#a8b7c6', bg: '#e7edf2', size: [2300, 1400], difficulty: 3, description: 'Nhiều kim loại, mô-tơ và máy móc cần công cụ tốt.' },
    { id: 4, name: 'Trường học & thư viện', subtitle: 'Phục hồi tri thức', unlockChapter: 4, color: '#c8b6ff', bg: '#f1ecff', size: [2200, 1400], difficulty: 3, description: 'Đồ điện tử, sách và vật phẩm phục chế có giá cao.' },
    { id: 5, name: 'Khu công nghiệp', subtitle: 'Chuyến đi dài', unlockChapter: 5, color: '#b0c4b1', bg: '#e7efe7', size: [2500, 1500], difficulty: 4, description: 'Máy móc lớn, đường bùn và tải trọng là thử thách chính.' },
    { id: 6, name: 'Công viên xanh', subtitle: 'Dọn sạch và trồng lại', unlockChapter: 6, color: '#87d37c', bg: '#e2f7df', size: [2300, 1450], difficulty: 3, description: 'Không gian mở, nhiệm vụ cộng đồng và đồ cần hai người khiêng.' },
    { id: 7, name: 'Trung tâm công nghệ', subtitle: 'Linh kiện cao cấp', unlockChapter: 7, color: '#79c2ff', bg: '#e0f2ff', size: [2500, 1500], difficulty: 5, description: 'Bo mạch, pin mặt trời và đồ hiếm để hoàn thành xe điện.' },
    { id: 8, name: 'Bãi biển', subtitle: 'Ngày hội cuối hành trình', unlockChapter: 8, color: '#70d6ff', bg: '#ddf7ff', size: [2600, 1500], difficulty: 4, description: 'Thu gom rác biển, tìm đồ cổ và chuẩn bị Ngày hội Tái sinh.' }
  ];

  // Chuẩn hóa công cụ: công cụ sửa chữa không còn chặn thao tác nhặt đồ.
  // Chỉ máy móc rất nặng mới cần công cụ nâng ngay tại bản đồ.
  for (const item of items) {
    if (!item.tool) continue;
    if (item.id === 'motor_lon' || item.id === 'may_chu_cu') item.pickupTool = item.tool;
    else item.repairTool = item.tool;
    delete item.tool;
  }

  const UPGRADES = [
    // Kho
    { id: 'kho_1', branch: 'Kho', name: 'Kệ gỗ đầu tiên', icon: '🗄️', level: 1, cost: { coin: 180, go: 10, sat: 4 }, effect: { storage: 50 }, description: 'Tăng sức chứa kho lên 50 đơn vị.' },
    { id: 'kho_2', branch: 'Kho', name: 'Kho có mái che', icon: '🏠', level: 2, requires: 'kho_1', cost: { coin: 650, go: 28, sat: 14, gach: 20 }, effect: { storage: 120 }, description: 'Bảo quản đồ tốt hơn và tăng sức chứa.' },
    { id: 'kho_3', branch: 'Kho', name: 'Kho phân loại', icon: '📚', level: 3, requires: 'kho_2', cost: { coin: 1800, go: 45, sat: 35, nhua: 30 }, effect: { storage: 240, sellBonus: 0.05 }, description: 'Tự phân loại cơ bản, bán vật liệu tốt giá hơn 5%.' },
    { id: 'kho_4', branch: 'Kho', name: 'Kho thông minh', icon: '🏢', level: 4, requires: 'kho_3', cost: { coin: 5200, sat: 80, nhom: 35, linhkien: 20 }, effect: { storage: 500, sellBonus: 0.10 }, description: 'Kho lớn, kiểm kê nhanh và tăng giá bán vật liệu.' },

    // Xưởng
    { id: 'xuong_1', branch: 'Xưởng', name: 'Bàn tháo đồ', icon: '🛠️', level: 1, cost: { coin: 250, go: 12, sat: 8 }, effect: { dismantleBonus: 0.05 }, description: 'Mở chức năng tháo rã và tăng 5% vật liệu.' },
    { id: 'xuong_2', branch: 'Xưởng', name: 'Bàn sửa chữa', icon: '🔧', level: 2, requires: 'xuong_1', cost: { coin: 900, go: 20, sat: 20, linhkien: 5 }, effect: { repair: true }, description: 'Mở sửa chữa đồ hỏng trước khi bán.' },
    { id: 'xuong_3', branch: 'Xưởng', name: 'Máy bóc dây đồng', icon: '🟠', level: 3, requires: 'xuong_2', cost: { coin: 2400, sat: 38, dong: 18, linhkien: 10 }, effect: { copperBonus: 0.25 }, description: 'Thu hồi thêm 25% đồng khi tháo đồ điện.' },
    { id: 'xuong_4', branch: 'Xưởng', name: 'Máy ép vật liệu', icon: '🏭', level: 4, requires: 'xuong_3', cost: { coin: 6200, sat: 95, dong: 30, linhkien: 25 }, effect: { dismantleBonus: 0.20, sellBonus: 0.08 }, description: 'Tái chế hiệu quả hơn và bán vật liệu ép giá cao.' },
    { id: 'xuong_5', branch: 'Xưởng', name: 'Dây chuyền tái chế', icon: '♻️', level: 5, requires: 'xuong_4', cost: { coin: 16000, sat: 180, nhom: 70, dong: 50, linhkien: 60, pin: 25 }, effect: { dismantleBonus: 0.35, repairBonus: 0.15 }, description: 'Trung tâm xử lý hoàn chỉnh của thị trấn.' },

    // Xe
    { id: 'xe_1', branch: 'Xe', name: 'Xe đẩy tay', icon: '🛒', level: 1, cost: { coin: 150, go: 8, sat: 5 }, effect: { carry: 30, speed: 1.0 }, description: 'Tải trọng 30 kg.' },
    { id: 'xe_2', branch: 'Xe', name: 'Xe đạp chở hàng', icon: '🚲', level: 2, requires: 'xe_1', cost: { coin: 750, sat: 22, caoSu: 8, linhkien: 4 }, effect: { carry: 50, speed: 1.08 }, description: 'Tải trọng 50 kg, di chuyển nhanh hơn.' },
    { id: 'xe_3', branch: 'Xe', name: 'Xe ba bánh', icon: '🛺', level: 3, requires: 'xe_2', cost: { coin: 2200, sat: 45, caoSu: 15, linhkien: 12 }, effect: { carry: 80, speed: 1.15 }, description: 'Tải trọng 80 kg, nhận được đồ cồng kềnh.' },
    { id: 'xe_4', branch: 'Xe', name: 'Xe máy thùng', icon: '🏍️', level: 4, requires: 'xe_3', cost: { coin: 6200, sat: 85, caoSu: 22, dong: 18, linhkien: 25 }, effect: { carry: 125, speed: 1.28 }, description: 'Tải trọng 125 kg, chuyến đi dài hơn.' },
    { id: 'xe_5', branch: 'Xe', name: 'Xe tải nhỏ', icon: '🚚', level: 5, requires: 'xe_4', cost: { coin: 15000, sat: 180, caoSu: 40, dong: 35, linhkien: 45 }, effect: { carry: 210, speed: 1.35 }, description: 'Tải trọng 210 kg, chở máy móc lớn.' },
    { id: 'xe_6', branch: 'Xe', name: 'Xe thu gom điện', icon: '🚛', level: 6, requires: 'xe_5', cost: { coin: 32000, sat: 260, nhom: 90, dong: 80, linhkien: 90, pin: 60 }, effect: { carry: 320, speed: 1.45, autoPickup: 70 }, description: 'Xe cuối game: nhẹ, sạch và tự hút vật nhỏ trong phạm vi gần.' },

    // Công cụ
    { id: 'tool_1', branch: 'Công cụ', name: 'Búa và kìm', icon: '🔨', level: 1, cost: { coin: 200, sat: 8, go: 2 }, effect: { tools: ['bua','keo'] }, description: 'Xử lý đồ gỗ, vải và cao su.' },
    { id: 'tool_2', branch: 'Công cụ', name: 'Bộ tua vít', icon: '🪛', level: 2, requires: 'tool_1', cost: { coin: 600, sat: 12, linhkien: 3 }, effect: { tools: ['tuavit'] }, description: 'Tháo và sửa đồ điện tử.' },
    { id: 'tool_3', branch: 'Công cụ', name: 'Cờ lê đa năng', icon: '🔧', level: 3, requires: 'tool_2', cost: { coin: 1500, sat: 25, linhkien: 6 }, effect: { tools: ['covit','mai','bom'] }, description: 'Xử lý máy móc, xe đạp và đồ cơ khí.' },
    { id: 'tool_4', branch: 'Công cụ', name: 'Tời nâng mini', icon: '🏗️', level: 4, requires: 'tool_3', cost: { coin: 4800, sat: 70, dong: 15, linhkien: 18 }, effect: { tools: ['xeNang'], heavyPickup: true }, description: 'Cho phép lấy máy móc rất nặng.' },

    // Cộng đồng / cốt truyện
    { id: 'congdong_1', branch: 'Cộng đồng', name: 'Góc đổi đồ', icon: '🤝', level: 1, cost: { coin: 500, go: 15, sat: 8 }, effect: { dailyOrder: true }, description: 'Mở đơn hàng hằng ngày từ người dân.' },
    { id: 'congdong_2', branch: 'Cộng đồng', name: 'Gian hàng đồ cũ', icon: '🏪', level: 2, requires: 'congdong_1', cost: { coin: 1800, go: 30, sat: 18, gach: 25 }, effect: { repairSellBonus: 0.15 }, description: 'Đồ sửa xong bán được giá cao hơn.' },
    { id: 'congdong_3', branch: 'Cộng đồng', name: 'Lớp học tái chế', icon: '🏫', level: 3, requires: 'congdong_2', cost: { coin: 4200, go: 45, giay: 50, linhkien: 15 }, effect: { xpBonus: 0.15 }, description: 'Tăng kinh nghiệm nhận được và mở nhiệm vụ trẻ em.' },
    { id: 'congdong_4', branch: 'Cộng đồng', name: 'Trung tâm Tái sinh', icon: '🌱', level: 4, requires: 'congdong_3', cost: { coin: 25000, go: 160, sat: 180, gach: 160, nhom: 70, linhkien: 80 }, effect: { endgame: true }, description: 'Mục tiêu lớn của cốt truyện: khôi phục thị trấn.' },

    // Trang trí và hậu truyện
    { id: 'decor_1', branch: 'Trang trí', name: 'Vườn cây nhỏ', icon: '🌳', level: 1, cost: { coin: 800, go: 12, gach: 10 }, effect: { morale: 1 }, description: 'Làm căn cứ xanh hơn và nhận thưởng đăng nhập.' },
    { id: 'decor_2', branch: 'Trang trí', name: 'Sân chơi trẻ em', icon: '🛝', level: 2, requires: 'decor_1', cost: { coin: 2600, go: 35, sat: 20, caoSu: 15 }, effect: { morale: 2 }, description: 'Mở chuỗi nhiệm vụ phục hồi công viên.' },
    { id: 'decor_3', branch: 'Trang trí', name: 'Phòng trưng bày', icon: '🏛️', level: 3, requires: 'decor_2', cost: { coin: 7000, go: 60, thuytinh: 40, gach: 60 }, effect: { collectionBonus: true }, description: 'Trưng bày đồ hiếm và tăng giá đồ cổ.' },
    { id: 'decor_4', branch: 'Trang trí', name: 'Quảng trường xanh', icon: '⛲', level: 4, requires: 'decor_3', cost: { coin: 18000, go: 90, sat: 90, gach: 150, thuytinh: 40 }, effect: { festival: true }, description: 'Mở sự kiện và thử thách hậu truyện.' },

    // Năng lượng sạch hậu truyện
    { id: 'energy_1', branch: 'Năng lượng', name: 'Mái điện mặt trời', icon: '☀️', level: 1, cost: { coin: 6500, nhom: 35, thuytinh: 28, linhkien: 20, dong: 12 }, effect: { xpBonus: 0.04 }, description: 'Cấp điện sạch cho căn cứ và tăng kinh nghiệm nhận được.' },
    { id: 'energy_2', branch: 'Năng lượng', name: 'Kho pin cộng đồng', icon: '🔋', level: 2, requires: 'energy_1', cost: { coin: 11000, pin: 45, dong: 30, linhkien: 35, sat: 40 }, effect: { xpBonus: 0.05, sellBonus: 0.03 }, description: 'Lưu trữ năng lượng và giúp vận hành xưởng hiệu quả hơn.' },
    { id: 'energy_3', branch: 'Năng lượng', name: 'Trạm sạc xe điện', icon: '🔌', level: 3, requires: 'energy_2', cost: { coin: 18000, pin: 70, dong: 55, linhkien: 55, nhom: 45 }, effect: { speed: 1.55, sellBonus: 0.04 }, description: 'Tăng tốc độ xe thu gom và mở mục tiêu hậu truyện.' },
    { id: 'energy_4', branch: 'Năng lượng', name: 'Lưới điện xanh', icon: '🌐', level: 4, requires: 'energy_3', cost: { coin: 36000, pin: 120, dong: 100, linhkien: 100, nhom: 80, sat: 100 }, effect: { xpBonus: 0.10, sellBonus: 0.08 }, description: 'Công trình hậu truyện cao cấp, tối ưu toàn bộ thị trấn.' }
  ];

  const MISSIONS = [
    // Chương 1
    { id:'m01', chapter:1, title:'Chuyến đi đầu tiên', text:'Nhặt 8 món đồ bất kỳ ở Khu phố cũ.', type:'collectCount', target:8, reward:{ coin:120, xp:40 }, story:true },
    { id:'m02', chapter:1, title:'Phân loại có ích', text:'Tháo rã 5 món đồ.', type:'dismantleCount', target:5, reward:{ coin:100, xp:35, sat:3 }, story:true },
    { id:'m03', chapter:1, title:'Mái nhà bị dột', text:'Thu thập 12 gỗ và 6 sắt.', type:'materials', target:{ go:12, sat:6 }, reward:{ coin:160, xp:50, gach:6 }, story:true },
    { id:'m04', chapter:1, title:'Kệ chứa đầu tiên', text:'Xây nâng cấp “Kệ gỗ đầu tiên”.', type:'upgrade', target:'kho_1', reward:{ coin:180, xp:60 }, story:true },
    { id:'m05', chapter:1, title:'Tấm bản đồ cũ', text:'Tìm Bản đồ thị trấn cũ.', type:'item', target:'ban_do_thi_tran', reward:{ coin:80, xp:80 }, story:true },
    { id:'m06', chapter:1, title:'Kiếm đồng xu đầu tiên', text:'Bán đồ đạt tổng cộng 350 xu.', type:'sellTotal', target:350, reward:{ coin:140, xp:45 }, story:false },

    // Chương 2
    { id:'m07', chapter:2, title:'Dọn lối vào chợ', text:'Nhặt 18 món tại Khu chợ.', type:'zoneCollect', target:{ zone:2, count:18 }, reward:{ coin:260, xp:75 }, story:true },
    { id:'m08', chapter:2, title:'Một chiếc cân dùng lại được', text:'Sửa Cân điện tử hỏng.', type:'repairItem', target:'can_dien_tu', reward:{ coin:300, xp:90, linhkien:2 }, story:true },
    { id:'m09', chapter:2, title:'Vật liệu cho quầy hàng', text:'Có 25 gỗ, 18 sắt và 20 nhựa.', type:'materials', target:{ go:25, sat:18, nhua:20 }, reward:{ coin:350, xp:110 }, story:true },
    { id:'m10', chapter:2, title:'Góc đổi đồ cộng đồng', text:'Xây nâng cấp “Góc đổi đồ”.', type:'upgrade', target:'congdong_1', reward:{ coin:400, xp:130 }, story:true },
    { id:'m11', chapter:2, title:'Thợ phục chế nhỏ', text:'Sửa thành công 4 món.', type:'repairCount', target:4, reward:{ coin:260, xp:85 }, story:false },
    { id:'m12', chapter:2, title:'Đơn hàng chai lọ', text:'Thu thập 12 chai nhựa và 8 chai thủy tinh.', type:'items', target:{ chai_nhua_nho:12, chai_thuy_tinh:8 }, reward:{ coin:420, xp:90 }, story:false },

    // Chương 3
    { id:'m13', chapter:3, title:'Xưởng máy im tiếng', text:'Khám phá Xưởng máy cũ và nhặt 20 món.', type:'zoneCollect', target:{ zone:3, count:20 }, reward:{ coin:520, xp:140 }, story:true },
    { id:'m14', chapter:3, title:'Mô-tơ cho máy ép', text:'Thu thập 2 Mô-tơ nhỏ và 15 đồng.', type:'mixed', target:{ items:{ motor_nho:2 }, materials:{ dong:15 } }, reward:{ coin:650, xp:160 }, story:true },
    { id:'m15', chapter:3, title:'Bản vẽ thất lạc', text:'Tìm Bản vẽ máy ép.', type:'item', target:'ban_ve_may_ep', reward:{ coin:350, xp:180 }, story:true },
    { id:'m16', chapter:3, title:'Bàn sửa chữa', text:'Xây nâng cấp “Bàn sửa chữa”.', type:'upgrade', target:'xuong_2', reward:{ coin:700, xp:180 }, story:true },
    { id:'m17', chapter:3, title:'Xe ba bánh', text:'Nâng phương tiện đến Xe ba bánh.', type:'upgrade', target:'xe_3', reward:{ coin:850, xp:200 }, story:true },
    { id:'m18', chapter:3, title:'Thu hồi kim loại', text:'Tháo rã được tổng cộng 80 đơn vị kim loại.', type:'metalRecovered', target:80, reward:{ coin:620, xp:140 }, story:false },

    // Chương 4
    { id:'m19', chapter:4, title:'Cánh cửa trường học', text:'Nhặt 22 món ở Trường học & thư viện.', type:'zoneCollect', target:{ zone:4, count:22 }, reward:{ coin:780, xp:210 }, story:true },
    { id:'m20', chapter:4, title:'Bài học từ đồ cũ', text:'Thu thập 10 Sách cũ và sửa 1 Máy chiếu.', type:'mixed', target:{ items:{ sach_cu:10 }, repaired:{ may_chieu_hong:1 } }, reward:{ coin:950, xp:260 }, story:true },
    { id:'m21', chapter:4, title:'Gian hàng đồ cũ', text:'Xây nâng cấp “Gian hàng đồ cũ”.', type:'upgrade', target:'congdong_2', reward:{ coin:1000, xp:250 }, story:true },
    { id:'m22', chapter:4, title:'Món quà cho lớp học', text:'Sửa Xe đạp trẻ em hỏng.', type:'repairItem', target:'xe_dap_tre_em', reward:{ coin:900, xp:220, go:10 }, story:true },
    { id:'m23', chapter:4, title:'Nhà phục chế', text:'Kiếm 2.500 xu từ đồ đã sửa.', type:'repairSellTotal', target:2500, reward:{ coin:850, xp:190 }, story:false },
    { id:'m24', chapter:4, title:'Bộ sưu tập đầu tiên', text:'Tìm 3 loại đồ quý khác nhau.', type:'rareTypes', target:3, reward:{ coin:700, xp:180 }, story:false },

    // Chương 5
    { id:'m25', chapter:5, title:'Đường vào khu công nghiệp', text:'Nhặt 25 món tại Khu công nghiệp.', type:'zoneCollect', target:{ zone:5, count:25 }, reward:{ coin:1100, xp:300 }, story:true },
    { id:'m26', chapter:5, title:'Máy bóc dây đồng', text:'Xây nâng cấp “Máy bóc dây đồng”.', type:'upgrade', target:'xuong_3', reward:{ coin:1300, xp:320 }, story:true },
    { id:'m27', chapter:5, title:'Sửa máy bơm', text:'Sửa thành công Máy bơm nước.', type:'repairItem', target:'bom_nuoc', reward:{ coin:1200, xp:290 }, story:true },
    { id:'m28', chapter:5, title:'Xe máy thùng', text:'Nâng phương tiện đến Xe máy thùng.', type:'upgrade', target:'xe_4', reward:{ coin:1500, xp:350 }, story:true },
    { id:'m29', chapter:5, title:'Chuyến hàng nặng', text:'Mang về căn cứ ít nhất 90 kg trong một chuyến.', type:'tripWeight', target:90, reward:{ coin:1000, xp:240 }, story:false },
    { id:'m30', chapter:5, title:'Thị trường vật liệu', text:'Bán vật liệu đạt 7.500 xu.', type:'materialSellTotal', target:7500, reward:{ coin:1600, xp:280 }, story:false },

    // Chương 6
    { id:'m31', chapter:6, title:'Công viên sạch trở lại', text:'Nhặt 30 món ở Công viên xanh.', type:'zoneCollect', target:{ zone:6, count:30 }, reward:{ coin:1600, xp:380 }, story:true },
    { id:'m32', chapter:6, title:'Ánh sáng trong công viên', text:'Sửa 3 Đèn năng lượng hỏng.', type:'repairItemCount', target:{ item:'den_nang_luong', count:3 }, reward:{ coin:1900, xp:420 }, story:true },
    { id:'m33', chapter:6, title:'Sân chơi trẻ em', text:'Xây nâng cấp “Sân chơi trẻ em”.', type:'upgrade', target:'decor_2', reward:{ coin:2100, xp:460 }, story:true },
    { id:'m34', chapter:6, title:'Thử thách cùng bạn', text:'Hoàn thành 1 phòng thử thách online.', type:'onlineWins', target:1, reward:{ coin:2500, xp:500 }, story:true },
    { id:'m35', chapter:6, title:'Người bạn của thị trấn', text:'Hoàn thành 10 đơn hàng hằng ngày.', type:'dailyOrders', target:10, reward:{ coin:1800, xp:340 }, story:false },
    { id:'m36', chapter:6, title:'Dọn sạch thật nhanh', text:'Hoàn thành một chuyến với 25 món trong dưới 6 phút.', type:'speedTrip', target:{ count:25, seconds:360 }, reward:{ coin:1700, xp:320 }, story:false },

    // Chương 7
    { id:'m37', chapter:7, title:'Trung tâm công nghệ', text:'Nhặt 28 món tại Trung tâm công nghệ.', type:'zoneCollect', target:{ zone:7, count:28 }, reward:{ coin:2300, xp:520 }, story:true },
    { id:'m38', chapter:7, title:'Trái tim của xe điện', text:'Tìm Chip điều khiển, 30 pin và 40 đồng.', type:'mixed', target:{ items:{ chip_dieu_khien:1 }, materials:{ pin:30, dong:40 } }, reward:{ coin:3000, xp:650 }, story:true },
    { id:'m39', chapter:7, title:'Tấm pin mặt trời', text:'Sửa 1 Tấm pin mặt trời.', type:'repairItem', target:'pin_mat_troi', reward:{ coin:2800, xp:610 }, story:true },
    { id:'m40', chapter:7, title:'Xe thu gom điện', text:'Nâng phương tiện đến Xe thu gom điện.', type:'upgrade', target:'xe_6', reward:{ coin:4500, xp:850 }, story:true },
    { id:'m41', chapter:7, title:'Xưởng hoàn chỉnh', text:'Xây Dây chuyền tái chế.', type:'upgrade', target:'xuong_5', reward:{ coin:5000, xp:900 }, story:true },
    { id:'m42', chapter:7, title:'Kỹ sư phục hồi', text:'Sửa 25 món đồ điện tử.', type:'repairKind', target:{ kind:'dientu', count:25 }, reward:{ coin:3500, xp:600 }, story:false },

    // Chương 8
    { id:'m43', chapter:8, title:'Bãi biển trong xanh', text:'Nhặt 35 món tại Bãi biển.', type:'zoneCollect', target:{ zone:8, count:35 }, reward:{ coin:3500, xp:700 }, story:true },
    { id:'m44', chapter:8, title:'Kho báu ký ức', text:'Tìm Hộp nhạc cổ, Máy ảnh phim và Huy hiệu Thị trấn Xanh.', type:'items', target:{ hop_nhac_co:1, may_anh_phim:1, huy_hieu_xanh:1 }, reward:{ coin:5200, xp:950 }, story:true },
    { id:'m45', chapter:8, title:'Trung tâm Tái sinh', text:'Xây công trình Trung tâm Tái sinh.', type:'upgrade', target:'congdong_4', reward:{ coin:8000, xp:1200 }, story:true },
    { id:'m46', chapter:8, title:'Ngày hội thị trấn', text:'Xây Quảng trường xanh.', type:'upgrade', target:'decor_4', reward:{ coin:9000, xp:1300 }, story:true },
    { id:'m47', chapter:8, title:'Thử thách lớn', text:'Hoàn thành 5 phòng thử thách online.', type:'onlineWins', target:5, reward:{ coin:7500, xp:1000 }, story:false },
    { id:'m48', chapter:8, title:'Bậc thầy tái sinh', text:'Đạt cấp người chơi 30.', type:'level', target:30, reward:{ coin:12000, xp:1800 }, story:false }
  ];

  const CHAPTERS = [
    { id:1, name:'Nhà kho của ông', goal:'Sửa lại căn cứ và học cách phân loại.', intro:'Một cơn bão lớn đã làm thị trấn ngổn ngang. Bạn nhận lại nhà kho cũ của ông và quyết định biến mọi món đồ bỏ đi thành điều có ích.', unlockText:'Mở Khu phố cũ và hệ thống tháo rã.' },
    { id:2, name:'Khu chợ thức giấc', goal:'Mở góc đổi đồ và giúp các tiểu thương.', intro:'Khu chợ cần được dọn sạch. Những món đồ tưởng như bỏ đi vẫn có thể sửa hoặc biến thành vật liệu tốt.', unlockText:'Mở Khu chợ, sửa đồ cơ bản và đơn hàng.' },
    { id:3, name:'Tiếng máy quay trở lại', goal:'Tìm bản vẽ, mở xưởng sửa và xe ba bánh.', intro:'Xưởng máy cũ chứa những bộ phận cần thiết để tạo máy ép và nâng cấp phương tiện.', unlockText:'Mở Xưởng máy cũ, công cụ cơ khí và đồ nặng.' },
    { id:4, name:'Khôi phục trường học', goal:'Sửa đồ học tập và mở gian hàng đồ cũ.', intro:'Trường học bị bỏ trống sau bão. Hãy phục hồi những món đồ còn dùng được để lớp học sáng đèn trở lại.', unlockText:'Mở Trường học, đồ quý và kinh tế phục chế.' },
    { id:5, name:'Con đường công nghiệp', goal:'Nâng năng lực vận chuyển và tái chế.', intro:'Đường xa, đồ nặng và bùn lầy thử thách khả năng lựa chọn của bạn.', unlockText:'Mở Khu công nghiệp, chuyến hàng lớn và giá thị trường.' },
    { id:6, name:'Công viên của mọi người', goal:'Dọn công viên và bắt đầu thử thách cùng bạn bè.', intro:'Công viên sẽ là nơi đầu tiên cả thị trấn cùng nhìn thấy thành quả của việc tái sinh.', unlockText:'Mở Công viên xanh và phòng online hợp tác.' },
    { id:7, name:'Năng lượng sạch', goal:'Chế tạo xe thu gom điện và dây chuyền tái chế.', intro:'Những linh kiện hiện đại ở Trung tâm công nghệ là mảnh ghép cuối cho chiếc xe sạch của thị trấn.', unlockText:'Mở Trung tâm công nghệ và các nâng cấp cuối.' },
    { id:8, name:'Ngày hội Tái sinh', goal:'Hoàn thành Trung tâm Tái sinh và lễ hội.', intro:'Bãi biển cần được làm sạch trước ngày hội. Đây là lúc cả hành trình trở thành một thị trấn xanh hoàn chỉnh.', unlockText:'Mở Bãi biển, hậu truyện và thử thách cộng đồng.' }
  ];

  const DIFFICULTIES = {
    relax: { name:'Thư giãn', carry:1.25, time:1.45, durability:0.5, prices:1.12, spawn:1.15, description:'Nhiều thời gian, tải trọng cao, đồ xuất hiện nhiều.' },
    normal: { name:'Tiêu chuẩn', carry:1, time:1, durability:1, prices:1, spawn:1, description:'Cân bằng cho hành trình dài hạn.' },
    challenge: { name:'Thử thách', carry:0.88, time:0.82, durability:1.35, prices:0.92, spawn:0.9, description:'Phải chọn đồ kỹ và tối ưu từng chuyến.' }
  };

  const ONLINE_CHALLENGES = [
    { id:'shared_value', name:'Kho báu tái chế', description:'Cả đội thu gom đủ tổng giá trị trước khi hết giờ.', goalBase:2200, minutes:8 },
    { id:'material_hunt', name:'Săn vật liệu', description:'Cùng tìm đủ các nhóm vật liệu được yêu cầu.', goalBase:75, minutes:9 },
    { id:'item_list', name:'Danh sách bí mật', description:'Tìm đúng các món trong danh sách chung.', goalBase:14, minutes:10 },
    { id:'clean_zone', name:'Dọn sạch khu vực', description:'Cả đội thu gom phần lớn đồ trên bản đồ.', goalBase:70, minutes:8 }
  ];

  const DAILY_ORDER_TEMPLATES = [
    { kind:'material', material:'nhua', min:12, max:30, name:'Nhựa sạch cho xưởng thủ công' },
    { kind:'material', material:'sat', min:10, max:26, name:'Sắt cho đội sửa hàng rào' },
    { kind:'material', material:'go', min:10, max:24, name:'Gỗ làm kệ cho thư viện' },
    { kind:'material', material:'dong', min:5, max:14, name:'Đồng cho lớp điện tử' },
    { kind:'itemKind', itemKind:'dientu', min:2, max:5, name:'Thiết bị điện tử cần phục hồi' },
    { kind:'itemKind', itemKind:'vechai', min:8, max:18, name:'Đợt thu gom cuối tuần' },
    { kind:'repaired', min:1, max:3, name:'Đồ gia dụng đã sửa cho khu dân cư' }
  ];

  return {
    VERSION: '1.3.0',
    MATERIALS,
    ITEMS: items,
    ITEM_MAP: Object.fromEntries(items.map(i => [i.id, i])),
    ZONES,
    UPGRADES,
    UPGRADE_MAP: Object.fromEntries(UPGRADES.map(u => [u.id, u])),
    MISSIONS,
    CHAPTERS,
    DIFFICULTIES,
    ONLINE_CHALLENGES,
    DAILY_ORDER_TEMPLATES
  };
})();
