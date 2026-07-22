# Kết quả kiểm tra bản 1.2.0

Ngày kiểm tra: 22/07/2026

## Kiểm tra mã nguồn
- `npm run check`: đạt.
- Cú pháp `server.js`, `game-data.js`, `animals-data.js`, `game.js`: hợp lệ.
- Dữ liệu hợp lệ: 76 vật phẩm, 12 vật liệu, 8 khu vực, 31 nâng cấp, 48 nhiệm vụ, 22 nhân vật.
- Đã kiểm tra tồn tại đủ ảnh đại diện, ảnh đứng và dải hoạt ảnh 4 frame của 22 nhân vật.
- Đã kiểm tra đủ 5 texture đường: nhựa, đất, vỉa hè, bê tông và lát đá.
- 15 nhân vật dùng pose chuyển động thật khôi phục từ bộ animals; 7 nhân vật dùng chuyển động nhún/nghiêng nhẹ do tệp animals nguồn bị ngắt ở giữa.

## Kiểm tra máy chủ
- Endpoint `/health`: đạt, phiên bản 1.2.0.
- File nhân vật và JavaScript được máy chủ phục vụ thành công.

## Kiểm tra phòng online thực tế
- Tạo phòng bằng nhân vật `nv14`: đạt.
- Người thứ hai vào bằng nhân vật `nv22`: đạt.
- Máy chủ đồng bộ đúng tên và nhân vật: đạt.
- Chủ phòng bắt đầu thử thách: đạt.
- Hai người nhận cùng bản đồ: đạt.
- Đồng bộ trạng thái đang di chuyển để hoạt ảnh người chơi khác chạy đúng: đạt.
- Bản đồ online có 9 công trình và 106 vật phẩm trong lần kiểm tra: đạt.

## Giới hạn kiểm tra
- Chưa kiểm thử trực quan trên toàn bộ mẫu điện thoại và trình duyệt ngoài môi trường hiện tại.
- Sau khi cập nhật Render, nên xóa cache hoặc tải lại mạnh nếu trình duyệt còn giữ bản 1.0.0.
