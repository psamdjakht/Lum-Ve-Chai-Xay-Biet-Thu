# XƯỞNG TÁI SINH — GAME WEB DÀNH CHO TRẺ EM

Game Web tiếng Việt, chơi ngang điện thoại và máy tính. Người chơi khám phá thị trấn, nhặt đồ cũ, lựa chọn bán nguyên chiếc hoặc tháo lấy vật liệu, sửa đồ để tăng giá trị, nâng cấp xe và xây dựng Trung tâm Tái sinh. Game không có chiến đấu, không có cướp đồ và không có chat tự do.

## Tính năng đã có

- Chơi trực tiếp trên Web, giao diện tối ưu màn hình ngang.
- Điều khiển cảm ứng bằng joystick; máy tính dùng WASD/phím mũi tên.
- Hơn 70 loại vật phẩm có trọng lượng, giá trị, độ hiếm, vật liệu cấu thành và công cụ yêu cầu.
- 12 loại vật liệu: nhựa, sắt, nhôm, đồng, gỗ, thủy tinh, vải, giấy, linh kiện, pin, cao su và gạch.
- Ba lựa chọn kinh tế: bán nguyên chiếc, tháo rã, sửa rồi bán.
- 8 khu vực mở dần theo cốt truyện.
- 8 chương, 48 nhiệm vụ chính/phụ, cấp người chơi đến 50.
- Hơn 30 nâng cấp theo 6 nhánh: kho, xưởng, xe, công cụ, cộng đồng và trang trí.
- Xe phát triển từ xe đẩy tay đến xe thu gom điện.
- Ba mức độ khó: Thư giãn, Tiêu chuẩn, Thử thách.
- Đơn hàng theo ngày, bộ sưu tập, hậu truyện sau khi hoàn thành Trung tâm Tái sinh.
- Tạo phòng online 1–8 người; gửi link để người khác nhấp vào phòng.
- Bốn thử thách hợp tác: tổng giá trị, săn vật liệu, danh sách đồ, dọn sạch khu vực.
- Save tự động trên trình duyệt; xuất/nhập file save JSON.
- PWA: có thể thêm game ra màn hình chính.
- Máy chủ Node.js thuần, không phụ thuộc thư viện ngoài.
- Nhân vật động bằng dải 4 frame; tự chuyển frame khi đi/chạy và dừng ở tư thế đứng khi không di chuyển.
- Đường, vỉa hè và lối đi dùng texture nhẹ từ các bộ Kenney CC0 do người dùng cung cấp.

## Chạy thử trên Windows

1. Cài Node.js 20 trở lên.
2. Nhấp đúp `CHAY_GAME_LOCAL.bat`.
3. Trình duyệt mở địa chỉ `http://localhost:3000`.
4. Giữ cửa sổ máy chủ đang mở trong lúc chơi.

Hoặc mở Terminal tại thư mục này và chạy:

```bash
npm start
```

## Kiểm tra mã nguồn

```bash
npm run check
```

## Đưa lên Internet

Đọc file `HUONG_DAN_UPLOAD_GITHUB_VA_RENDER.md`.

Lưu ý: GitHub Pages chỉ phù hợp bản chơi cá nhân. Phòng online cần máy chủ Node.js, vì vậy bản hoàn chỉnh nên triển khai trên Render bằng file `render.yaml` đã có sẵn.

## Cấu trúc thư mục

```text
public/
  index.html          Giao diện chính
  styles.css          Giao diện ngang điện thoại/máy tính
  game-data.js        Vật phẩm, khu vực, nhiệm vụ, nâng cấp
  game.js             Toàn bộ gameplay và client online
  online-data.json    Dữ liệu gọn dùng cho máy chủ phòng
  sw.js               Chế độ PWA và cache
  assets/icon.svg     Biểu tượng game
server.js             Web server + WebSocket phòng online
render.yaml           Cấu hình triển khai Render
CHAY_GAME_LOCAL.bat   Chạy game trên Windows
KIEM_TRA_GAME.bat     Kiểm tra cú pháp
```

## Ghi chú nguồn tham khảo

Hệ thống vật phẩm dạng dữ liệu, vật liệu cấu thành, tháo rã, trọng lượng, giới hạn chứa và nâng cấp căn cứ được thiết kế theo các nguyên tắc phổ biến của game mô phỏng/sinh tồn, trong đó có tham khảo cách tổ chức dữ liệu của Cataclysm: Dark Days Ahead.

Dự án này **không sao chép mã nguồn, lời thoại, bản đồ, tile, hình ảnh hoặc dữ liệu vật phẩm nguyên bản của Cataclysm: DDA**. Toàn bộ tên gọi, cân bằng, cốt truyện, đồ họa Canvas và mã nguồn trong repository được viết mới để phù hợp trẻ em và triển khai Web nhẹ.

## Giấy phép

Mã nguồn do dự án tạo mới được phát hành theo giấy phép MIT. Xem `LICENSE`.


## Phiên bản 1.2.0
- Tích hợp 22 nhân vật động vật do người dùng cung cấp.
- Chọn và đổi nhân vật trong hồ sơ/cài đặt.
- Đồng bộ nhân vật trong phòng online.
- Bổ sung nhà cửa, cửa hàng, trường học, xưởng, cây, ao và thùng hàng cho toàn bộ 8 khu vực.
- Giảm chữ tên vật phẩm trên toàn bản đồ; chỉ hiện khi đến gần hoặc là đồ nhiệm vụ/đồ hiếm.
