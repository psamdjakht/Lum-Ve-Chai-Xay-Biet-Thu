# KẾT QUẢ KIỂM TRA BẢN 1.0.0

Ngày kiểm tra: 22/07/2026

## Đã kiểm tra

- Cú pháp `server.js`: đạt.
- Cú pháp `public/game-data.js`: đạt.
- Cú pháp `public/game.js`: đạt.
- Không trùng mã vật phẩm, nhiệm vụ, khu vực và nâng cấp.
- Toàn bộ vật liệu trong công thức tháo/sửa/xây đều tồn tại.
- Toàn bộ nhiệm vụ tham chiếu đúng vật phẩm, vật liệu, khu vực hoặc nâng cấp.
- Dữ liệu online đồng bộ với dữ liệu vật phẩm client.
- HTTP `/health`: trả về `ok: true`.
- WebSocket thực tế: tạo phòng thành công.
- Người chơi thứ hai vào phòng thành công.
- Chủ phòng bắt đầu thử thách thành công.
- Hai người nhận cùng bản đồ, danh sách vật phẩm và mục tiêu đội.

## Quy mô nội dung

- 76 loại vật phẩm.
- 12 loại vật liệu.
- 8 khu vực.
- 8 chương.
- 48 nhiệm vụ.
- 31 nâng cấp.
- 4 kiểu thử thách online.
- Tối đa 8 người/phòng.

## Giới hạn cần biết

- Không thể kiểm tra trực quan trên mọi mẫu điện thoại; cần thử thêm trên điện thoại thật sau khi triển khai Render.
- Render gói miễn phí có thể khởi động chậm sau thời gian không sử dụng.
- Save cá nhân nằm trong trình duyệt, vì vậy nên dùng chức năng xuất file save trước khi xóa dữ liệu hoặc đổi thiết bị.
