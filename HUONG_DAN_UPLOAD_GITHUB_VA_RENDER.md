# HƯỚNG DẪN CẬP NHẬT GAME LÊN GITHUB VÀ RENDER
## A. Cập nhật repository đang dùng
1. Tải và giải nén `Xuong-Tai-Sinh-Web-v1.3.0.zip`.
2. Mở thư mục repository game cũ trên máy tính.
3. Sao chép toàn bộ file và thư mục của bản 1.3.0 vào repository cũ, chọn ghi đè khi Windows hỏi.
4. Không xóa thư mục ẩn `.git` trong repository cũ.
5. Mở GitHub Desktop và chọn đúng repository.
6. Kiểm tra danh sách thay đổi, nhập nội dung commit: `Nang cap ban do cong cu va nhiem vu v1.3.0`.
7. Bấm `Commit to main`, sau đó bấm `Push origin`.
## B. Render triển khai lại
1. Mở Render và chọn dịch vụ `xuong-tai-sinh-web`.
2. Render thường tự triển khai khi GitHub có commit mới.
3. Nếu chưa chạy, chọn `Manual Deploy` → `Deploy latest commit`.
4. Chờ trạng thái chuyển sang `Live`.
5. Mở đường link game và kiểm tra góc dưới trang chủ phải hiển thị `v1.3.0`.
## C. Xóa cache bản cũ
Do game có PWA và service worker, trình duyệt có thể giữ bản cũ.
- Máy tính: mở game rồi bấm `Ctrl + F5` hai lần.
- Điện thoại: đóng toàn bộ tab game, mở lại link. Nếu vẫn là bản cũ, vào cài đặt trình duyệt và xóa dữ liệu trang của đường link Render.
- Kiểm tra lại số phiên bản tại màn hình trang chủ.
## D. Upload repository mới từ đầu
1. Giải nén ZIP.
2. Mở GitHub Desktop → `File` → `Add local repository`.
3. Chọn thư mục `Xuong-Tai-Sinh-Web-v1.3.0`.
4. Nếu được hỏi, chọn tạo repository mới.
5. Đặt tên, ví dụ `xuong-tai-sinh-web`.
6. Commit toàn bộ file rồi bấm `Publish repository`.
7. Trên Render chọn `New` → `Blueprint`, kết nối repository vừa tạo.
8. Render tự đọc `render.yaml`; không cần tự nhập lệnh build.
## E. Chạy thử trước khi upload
- Cài Node.js 20 trở lên.
- Nhấp đúp `KIEM_TRA_GAME.bat`; phải hiện dữ liệu hợp lệ.
- Nhấp đúp `CHAY_GAME_LOCAL.bat`.
- Mở `http://localhost:3000` và thử: tạo hồ sơ, đi Khu phố cũ, nhặt ghế/đèn không cần công cụ, mở Sổ nhiệm vụ và tạo phòng online.
## F. Cách gửi phòng cho người khác
1. Trong game chọn `Chơi cùng bạn bè`.
2. Tạo phòng và chờ vào sảnh.
3. Bấm `Sao chép link mời`.
4. Gửi link cho người khác.
5. Người nhận nhấp link, nhập tên và vào cùng phòng.
## G. Lưu ý dữ liệu
- Tiến trình cá nhân lưu trong trình duyệt của từng máy.
- Cập nhật mã nguồn không làm mất save.
- Xóa dữ liệu trang hoặc đổi trình duyệt có thể làm mất save; nên xuất file save định kỳ trong `Cài đặt & dữ liệu`.
