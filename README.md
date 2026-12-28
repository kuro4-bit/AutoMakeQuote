# AutoMakeQuote

AutoMakeQuote giúp bạn chuyển bảng trong ảnh hoặc PDF thành báo giá có thể chỉnh sửa và lưu dưới dạng PDF. Dự án gồm hai công cụ chạy trên trình duyệt.

- **QuickScanX** dùng Gemini để bóc tách bảng từ PDF, JPG, PNG hoặc WebP (tối đa 14 MB). Bạn có thể sửa bảng, xuất Excel hoặc CSV, hoặc chuyển dữ liệu sang MiniQuote.
- **MiniQuote** dùng để soạn báo giá hoặc hóa đơn nội bộ. Bạn có thể nhập mặt hàng thủ công, tính giảm giá và VAT, chọn khổ giấy, xem trước và in hoặc lưu PDF.

## Chạy trên máy

Cài Node.js và chạy các lệnh sau để tải dự án và mở máy chủ cục bộ. Nếu đã tải dự án, chỉ cần chạy `node server.cjs` trong thư mục dự án.

```sh
git clone https://github.com/kuro4-bit/AutoMakeQuote.git
cd AutoMakeQuote
node server.cjs
```

Mở [AutoMakeQuote](http://127.0.0.1:4173/) và chọn công cụ cần dùng. Mở cả hai công cụ từ địa chỉ này trong cùng một trình duyệt để chuyển bảng sang báo giá.

## Tạo báo giá từ ảnh hoặc PDF

1. Mở **QuickScanX** và vào **Cấu hình API** để nhập khóa Gemini. Bạn có thể lấy khóa trong [Google AI Studio](https://aistudio.google.com/api-keys).
2. Chọn ảnh hoặc PDF, rồi bấm **Bóc tách dữ liệu**. Đối chiếu bảng với tài liệu nguồn và sửa các ô cần thiết.
3. Bấm **Chuyển sang MiniQuote**. Kiểm tra cách ghép các cột tên mặt hàng, đơn vị, số lượng và đơn giá. Sửa các ô được đánh dấu và bỏ chọn các dòng không cần dùng.
4. Bấm **Thêm vào báo giá**. Điền thông tin bên bán và khách hàng, rồi kiểm tra giảm giá và VAT. VAT được tính trên số tiền sau giảm giá.
5. Chọn khổ giấy, xem trước chứng từ và bấm **Xuất PDF / In**. Trong hộp thoại in của trình duyệt, chọn lưu dưới dạng PDF nếu cần tệp PDF.

## Dữ liệu được xử lý và lưu ở đâu

- QuickScanX gửi tài liệu trực tiếp từ trình duyệt đến Gemini khi bạn bấm **Bóc tách dữ liệu**. Khóa API được giữ trong phiên QuickScanX đang mở.
- Bảng chuyển sang MiniQuote được lưu tạm dưới dạng JSON trong IndexedDB. Bản chuyển hết hạn sau 24 giờ và được xóa sau khi thêm thành công vào báo giá.
- MiniQuote lưu bản nháp và thiết lập khổ giấy trong bộ nhớ cục bộ của trình duyệt.

## Thư mục

- [`scan/`](scan/) chứa QuickScanX và chức năng xuất Excel hoặc CSV.
- [`quote/`](quote/) chứa MiniQuote và màn hình duyệt mặt hàng từ QuickScanX.
- [`shared/`](shared/) chứa phần chuyển bảng qua IndexedDB.
- [`server.cjs`](server.cjs) phục vụ các trang và tài nguyên trên máy.
