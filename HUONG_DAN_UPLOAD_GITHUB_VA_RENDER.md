# HƯỚNG DẪN UPLOAD GITHUB VÀ ĐƯA GAME LÊN INTERNET

## PHẦN A — KIỂM TRA GAME TRƯỚC KHI UPLOAD

1. Giải nén toàn bộ thư mục, không chạy trực tiếp bên trong file ZIP.
2. Cài Node.js 20 trở lên nếu máy chưa có.
3. Nhấp đúp `KIEM_TRA_GAME.bat`. Nếu hiện `KIỂM TRA HOÀN TẤT` thì mã nguồn không có lỗi cú pháp.
4. Nhấp đúp `CHAY_GAME_LOCAL.bat`.
5. Chơi thử các bước: tạo hồ sơ → vào Bản đồ → nhặt đồ → về căn cứ → tháo rã → bán → xây Kệ gỗ.
6. Mở thêm một cửa sổ ẩn danh, tạo phòng online và thử vào phòng bằng link để kiểm tra máy chủ local.

## PHẦN B — UPLOAD BẰNG GITHUB DESKTOP

1. Mở GitHub Desktop và đăng nhập tài khoản GitHub.
2. Chọn `File` → `Add local repository`.
3. Nếu GitHub Desktop báo thư mục chưa phải repository, chọn `create a repository`.
4. Chọn thư mục `Xuong-Tai-Sinh-Web` đã giải nén.
5. Repository name nên đặt: `xuong-tai-sinh-web`.
6. Description có thể ghi: `Game Web nhặt đồ, tái chế và xây căn cứ dành cho trẻ em`.
7. Không chọn Git ignore khác vì dự án đã có `.gitignore`.
8. Bấm `Create repository`.
9. Nhập nội dung commit: `Nang cap nhan vat dong va duong Kenney v1.2.0`.
10. Bấm `Commit to main`.
11. Bấm `Publish repository`.
12. Muốn mọi người truy cập mã nguồn thì bỏ chọn `Keep this code private`.

## PHẦN C — UPLOAD TRỰC TIẾP TRÊN TRANG GITHUB

Cách này dùng khi không muốn dùng GitHub Desktop:

1. Tạo repository mới trên GitHub, ví dụ `xuong-tai-sinh-web`.
2. Trong repository, chọn `Add file` → `Upload files`.
3. Kéo toàn bộ file và thư mục bên trong dự án lên, gồm cả `public`, `.github`, `server.js`, `package.json` và `render.yaml`.
4. Không upload nguyên một file ZIP duy nhất; Render cần đọc các file mã nguồn.
5. Bấm `Commit changes`.

## PHẦN D — TRIỂN KHAI BẢN HOÀN CHỈNH TRÊN RENDER

### Cách 1: Dùng Blueprint từ render.yaml

1. Đăng nhập Render bằng tài khoản GitHub.
2. Chọn `New` → `Blueprint`.
3. Kết nối repository `xuong-tai-sinh-web`.
4. Render đọc file `render.yaml` và tạo Web Service.
5. Bấm triển khai.
6. Khi trạng thái chuyển sang `Live`, mở đường link Render được cấp.
7. Trên trang game, tạo phòng online và sao chép link mời để kiểm tra.

### Cách 2: Tạo Web Service thủ công

Dùng thông số sau:

- Runtime: `Node`
- Build Command: `npm install`
- Start Command: `npm start`
- Health Check Path: `/health`
- Node version: `20` hoặc mới hơn

Sau khi dịch vụ chạy, đường link có dạng:

```text
https://ten-dich-vu-cua-ban.onrender.com
```

Đây là đường link chính để gửi cho bé và những người cùng chơi.

## PHẦN E — CÁCH TẠO VÀ GỬI LINK PHÒNG

1. Mở game bằng đường link Render.
2. Tạo hồ sơ người chơi.
3. Chọn `Chơi cùng bạn bè`.
4. Chọn thử thách và khu vực.
5. Bấm `Tạo phòng`.
6. Bấm `Sao chép link mời`.
7. Gửi link đó cho người khác qua Zalo, Messenger hoặc tin nhắn.
8. Người nhận chỉ cần nhấp link, nhập tên và bấm `Vào phòng`.
9. Chủ phòng chờ đủ người rồi bấm `Bắt đầu thử thách`.

## PHẦN F — LƯU Ý QUAN TRỌNG

- Tiến trình cốt truyện, tiền, vật liệu và căn cứ lưu trong trình duyệt của từng thiết bị.
- Xóa dữ liệu trình duyệt có thể làm mất save. Trong `Cài đặt & dữ liệu`, nên xuất file save định kỳ.
- Phòng online chỉ lưu trong thời gian chơi; người khác không thể phá hoặc lấy tài sản trong căn cứ cá nhân.
- Render gói miễn phí có thể ngủ khi lâu không có người dùng. Lần mở đầu sau thời gian dài có thể chậm hơn bình thường.
- GitHub Pages không chạy được máy chủ WebSocket. Muốn dùng phòng online phải mở bằng link Render.
- Khi cập nhật game: sửa file → commit → push GitHub. Render sẽ tự triển khai lại nếu `Auto Deploy` đang bật.

## PHẦN G — XỬ LÝ LỖI THƯỜNG GẶP

### Game mở nhưng tạo phòng báo máy chủ chưa sẵn sàng

- Kiểm tra đang mở link Render, không phải file `index.html` hoặc GitHub Pages.
- Vào đường dẫn `/health` sau tên miền. Nếu hiện JSON có `"ok": true`, máy chủ đang hoạt động.
- Chờ Render khởi động xong rồi tải lại trang.

### Màn hình điện thoại bị dọc

- Bật khóa xoay màn hình theo chiều ngang hoặc tắt khóa xoay dọc.
- Mở game bằng Chrome/Safari và xoay ngang trước khi bấm chơi.

### Bé đổi điện thoại hoặc trình duyệt

- Máy cũ: `Cài đặt & dữ liệu` → `Xuất file save`.
- Máy mới: `Cài đặt & dữ liệu` → `Nhập file save`.

### Upload xong nhưng Render báo không tìm thấy lệnh

Kiểm tra repository có đủ các file ở cấp ngoài cùng:

```text
package.json
server.js
render.yaml
public/
```

## Cập nhật từ bản 1.0.0 lên 1.2.0
1. Giải nén bản 1.2.0.
2. Mở repository cũ trên máy tính.
3. Xóa các file cũ trong repository, nhưng giữ thư mục `.git` nếu dùng dòng lệnh.
4. Chép toàn bộ nội dung bản 1.2.0 vào repository.
5. Mở GitHub Desktop, kiểm tra danh sách thay đổi rồi Commit với nội dung: `Nâng cấp nhân vật và đồ họa bản đồ v1.2.0`.
6. Bấm `Push origin`.
7. Render sẽ tự triển khai lại. Nếu không tự chạy, vào Render chọn `Manual Deploy` → `Deploy latest commit`.
8. Sau khi Render báo `Live`, mở game và tải lại mạnh: `Ctrl + F5` trên máy tính; trên điện thoại đóng tab rồi mở lại link.

Save bản 1.0.0 vẫn được giữ. Khi game mở lại, hồ sơ cũ tự dùng nhân vật mặc định `Vịt vàng năng động`; có thể đổi trong `Cài đặt & dữ liệu`.

## CẬP NHẬT TỪ BẢN 1.1.0
1. Giải nén bản 1.2.0.
2. Sao chép toàn bộ file và thư mục của bản mới đè lên repository cũ.
3. Không xóa thư mục `.git`.
4. Mở GitHub Desktop, kiểm tra thay đổi rồi commit với nội dung `Nang cap nhan vat dong va duong Kenney v1.2.0`.
5. Bấm `Push origin`.
6. Render sẽ tự triển khai lại. Nếu chưa tự chạy, mở dịch vụ trên Render và chọn `Manual Deploy` → `Deploy latest commit`.
7. Khi Render báo `Live`, trên máy tính bấm `Ctrl + F5`; trên điện thoại đóng tab cũ rồi mở lại link.
8. Save cũ vẫn dùng được vì khóa lưu dữ liệu không thay đổi.
