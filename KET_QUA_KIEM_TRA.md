# KẾT QUẢ KIỂM TRA BẢN 1.3.0
## Kiểm tra mã và dữ liệu
- `npm run check`: đạt.
- 76 vật phẩm, 12 vật liệu, 8 khu vực, 31 nâng cấp, 48 nhiệm vụ và 22 nhân vật: hợp lệ.
- Không còn trường công cụ cũ gây hiểu nhầm.
- Chỉ `Mô-tơ công nghiệp` và `Máy chủ cũ` cần `Tời nâng mini` khi nhặt.
## Kiểm tra giao diện thực tế bằng trình duyệt headless
- Tạo hồ sơ mới: đạt.
- Mở Chương 1 và vào Khu phố cũ: đạt.
- Bản đồ vẽ không có lỗi JavaScript: đạt.
- Nhà, lô đất, đường và cảnh quan hiển thị: đạt.
- Số vật phẩm khu đầu: 40 món ở mức Tiêu chuẩn.
- Kiểm tra hình học: không có cảnh quan sinh chồng lên lô nhà.
- Hướng dẫn chuyến đầu xuất hiện: đạt.
- Modal công cụ ghi đúng `Tời nâng mini`, đường mở tại Bảng xây dựng và nhánh Công cụ: đạt.
- Sổ nhiệm vụ có `Cách làm rõ ràng`, khu cần đi và tiến độ: đạt.
## Kiểm tra online
- Hai kết nối WebSocket thực: đạt.
- Tạo phòng, người thứ hai tham gia, chủ phòng bắt đầu: đạt.
- Hai người nhận cùng bản đồ: đạt.
- Bản đồ thử nghiệm có 86 vật phẩm, 20 chướng ngại/công trình và 2 sinh vật cảnh.
- Endpoint `/health`: trả về `ok: true`, phiên bản `1.3.0`.
## Giới hạn kiểm tra
- Đã kiểm tra ở kích thước màn hình máy tính và tỷ lệ ngang bằng Chromium headless.
- Chưa thể kiểm thử trên mọi mẫu điện thoại Android/iPhone; sau khi Render triển khai, nên thử ít nhất một máy thật và làm mới cache trước khi đánh giá.
- Kiểm tra lần lượt cả 8 khu vực: không phát sinh lỗi JavaScript và không có cảnh quan chồng lên lô nhà.
