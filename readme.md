# Đếm số từ (SillyTavern Word Count)

Extension đếm số từ theo thời gian thực dành cho SillyTavern. Hiển thị ngay bên dưới vùng đếm Token gốc dưới ảnh đại diện của mỗi tin nhắn, thống kê chính xác số từ nội dung chính trong thẻ chỉ định (mặc định `<content>`), hỗ trợ bấm xem chi tiết số từ từng thẻ cùng tổng số từ tích lũy của cả đoạn chat, và tự động đồng bộ màu sắc cùng phông chữ theo giao diện SillyTavern.

## Tính năng nổi bật

- **Tích hợp tự nhiên vào vị trí gốc**: Hiển thị trực tiếp dưới ảnh đại diện của mỗi tin nhắn (`s` → `t` → tốc độ `t/s` tùy chọn → số từ `c`), cỡ chữ hiển thị mặc định khớp với `s`/`t` gốc và cho phép phóng to/thu nhỏ tự do trong cài đặt, tương thích tốt với cả bố cục hai bên trên máy tính lẫn màn hình hẹp trên điện thoại.
- **Hiển thị tốc độ tạo (TPS)**: Có thể bật/tắt hiển thị bên dưới mục `t` của tin nhắn AI; hiển thị tốc độ tức thời theo cửa sổ trượt trong lúc streaming và chốt lại thành tốc độ trung bình của cả phản hồi sau khi tạo xong (tổng Token ÷ tổng thời gian).
- **Tùy chỉnh thẻ hiển thị**: Mặc định thống kê `<content>`, có thể tự do đổi sang bất kỳ tên thẻ nào trong cài đặt extension (hỗ trợ nhiều thẻ cách nhau bằng dấu phẩy, hoặc để trống để đếm toàn văn sau khi loại trừ).
- **Tùy chỉnh loại trừ nội dung**: Mặc định loại trừ `<think>` và `<thinking>`, hỗ trợ thêm/xóa tự do các cặp thẻ (như `<status>` → `</status>`) hoặc ký hiệu đầu cuối tùy chỉnh (như `『` → `』`), đồng thời tự động trừ đi các đoạn bị loại trừ lồng bên trong nội dung chính.
- **Bấm xem chi tiết gọn nhẹ**: Bấm vào số từ của tin nhắn AI để mở thẻ nổi xem chi tiết từng thẻ, tổng tin nhắn đó và tùy chọn tổng tích lũy của toàn bộ đoạn chat; mục đang hiển thị được đánh dấu bằng chấm màu nhấn theo giao diện, đồng thời tương thích với Reasoning gốc của SillyTavern (`extra.reasoning`). Tin nhắn của người chơi chỉ hiển thị trực tiếp số từ, không mở thẻ nổi.
- **Thống kê theo thời gian thực**:
  - Cập nhật số từ và TPS theo thời gian thực khi AI đang streaming (tương thích cả thẻ chưa đóng trong lúc stream);
  - Cập nhật tăng/giảm số từ trực tiếp khi chỉnh sửa bất kỳ tin nhắn nào, tự động khôi phục nếu hủy chỉnh sửa;
  - Hiển thị số từ dạng chữ số thuần theo thời gian thực ở góc dưới bên phải khung nhập liệu (có thể bật/tắt);
  - Tự động đồng bộ khi chuyển Swipe, đổi đoạn chat, xóa tin nhắn, tải lịch sử tin nhắn hoặc khi nội dung bị extension khác chỉnh sửa.
- **Quy tắc đếm linh hoạt và đồng bộ giao diện**: Hỗ trợ 2 chế độ "Đếm theo ký tự (chữ Hán + chữ cái tiếng Anh)" và "Đếm theo từ (tiếng Trung theo chữ + tiếng Anh theo từ)", có thể tích chọn độc lập việc tính dấu câu, tính khoảng trắng và bỏ ký hiệu định dạng Markdown; màu sắc và phông chữ tự động đồng bộ theo giao diện SillyTavern.

## Cài đặt

1. Trong SillyTavern, mở "Extensions" (Tiện ích mở rộng) → "Install extension" (Cài đặt tiện ích mở rộng).
2. Dán đường dẫn kho lưu trữ: `https://github.com/Despolca/SillyTavernWordCount`.
3. Sau khi cài xong, tải lại trang SillyTavern để kích hoạt; mọi tùy chọn đều có thể bật/tắt và điều chỉnh tự do trong mục "Extensions → Đếm số từ".

## Phát triển & Kiểm thử

Không cần công cụ build, tải trực tiếp bằng ES Module gốc. Chạy kiểm thử đơn vị:

```sh
node --test tests/counter-engine.test.mjs
```