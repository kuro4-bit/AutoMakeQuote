# AutoMakeQuote

## Chạy trên máy

Cần Node.js. Mở PowerShell ở thư mục chứa file này, chạy `node server.cjs`, rồi mở [AutoMakeQuote](http://127.0.0.1:4173/). Chạy hai trang qua cùng địa chỉ này để chúng dùng chung dữ liệu bàn giao.

## Chuyển bảng sang báo giá

1. Vào **QuickScanX**, cấu hình Gemini rồi chọn ảnh hoặc PDF và bấm **Bóc tách dữ liệu**.
2. Kiểm tra bảng đã hiển thị, sửa nội dung nếu cần và bấm **Chuyển sang MiniQuote**.
3. Ở MiniQuote, kiểm tra cột đã ghép, sửa ô được đánh dấu và bỏ chọn dòng không cần dùng.
4. Bấm **Thêm vào báo giá**, kiểm tra khách hàng, giảm giá, VAT và dùng **Xuất PDF / In** khi đã duyệt chứng từ.

QuickScanX tạo file JSON từ bảng tại thời điểm bấm chuyển. File được đặt trong IndexedDB của trình duyệt và dùng mã bàn giao để mở màn hình duyệt. File hết hạn sau 24 giờ. Báo giá được lưu trong trình duyệt hiện tại.

## Thư mục

- `scan/` chứa bản QuickScanX dùng riêng trong AutoMakeQuote. Phần bổ sung là nút chuyển và thao tác tạo bản bàn giao sau khi có kết quả Gemini.
- `quote/` chứa MiniQuote, màn hình duyệt file và thiết lập khổ giấy.
- `shared/` chứa định dạng JSON và phần bàn giao qua IndexedDB.
- `server.cjs` chạy trang tĩnh trên máy.
