# Thay đổi bản 1.2.0
## Nhân vật
- Thay ảnh nhân vật đứng tĩnh khi di chuyển bằng dải hoạt ảnh 4 frame.
- Nhân vật chỉ chạy hoạt ảnh khi thực sự di chuyển; dừng lại sẽ trở về tư thế đứng.
- Hướng trái/phải tự lật theo hướng đi.
- Phòng online đồng bộ thêm trạng thái `moving`, vì vậy người chơi khác không còn trượt trên bản đồ với một hình đứng yên.
- 15 nhân vật có pose thứ hai lấy trực tiếp từ bộ animals khôi phục được.
- 7 nhân vật còn lại dùng chuyển động nhún/nghiêng nhẹ vì tệp animals nguồn trong phiên làm việc bị ngắt trước phần dữ liệu của các nhân vật này.
## Đường và cảnh quan
- Tích hợp Retro Urban Kit, Building Kit và Graveyard Kit của Kenney.
- Có 5 kiểu mặt đường: nhựa, vỉa hè, bê tông, đất và lát đá.
- Mỗi khu vực tự chọn kiểu đường phù hợp.
- Bổ sung ghế, đèn đường, pallet, thùng rác và đá trang trí ven đường.
- Các ảnh preview isometric được chuyển phối cảnh thành texture phẳng để phù hợp game Canvas 2D và giảm dung lượng.
## Tương thích
- Giữ nguyên khóa save, nên save bản 1.1.0 tiếp tục sử dụng được.
- Cache PWA đổi sang `xuong-tai-sinh-v1-2`.
