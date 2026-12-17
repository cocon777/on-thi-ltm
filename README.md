# Ôn thi Lập trình mạng

**[Mở trang ôn thi](https://cocon777.github.io/on-thi-ltm/)**

Trang ôn luyện trắc nghiệm theo chương và chủ đề. Ngân hàng có sẵn 45 câu DB-Lab từ ba ngày 13, 15 và 17/12/2026, cùng 60 câu luyện thêm, chia thành 9 chương và 24 chủ đề.

## GitHub Pages

Trang chạy trực tiếp bằng HTML, CSS và JavaScript. Trong **Settings → Pages**, chọn **Deploy from a branch**, nhánh `main` và thư mục `/(root)`, rồi bấm **Save**. GitHub Pages sẽ cập nhật trang sau mỗi lần đẩy thay đổi lên `main`.

Ngân hàng câu hỏi và đáp án có sẵn nằm trong `questions.js`. Trình duyệt xử lý file Word bạn nhập ngay trên thiết bị. Bộ đề tự nhập và tiến độ được lưu riêng theo trình duyệt và địa chỉ trang. Dữ liệu từ bản chạy trên máy không tự chuyển sang GitHub Pages.

## Chạy trên máy

Cần Python và trình duyệt như Chrome hoặc Edge. Mở PowerShell hoặc terminal trong thư mục chứa `index.html` rồi chạy lệnh sau.

```powershell
python -m http.server 8765 --bind 127.0.0.1
```

Mở [trang ôn luyện](http://127.0.0.1:8765/) và giữ terminal chạy trong khi sử dụng. Bấm `Ctrl+C` trong terminal để dừng máy chủ.

## Ôn kiến thức, ôn luyện và thi thử

- **Ôn kiến thức** có bảng phân bố 45 câu theo chương và ngày, tóm tắt theo chương, ví dụ theo dạng đề, trang slide liên quan và tài liệu mở rộng. Tìm theo thuật ngữ như `cwnd`, `TTL`, `WSDL` hoặc lọc chủ đề đã xuất hiện trong ba bộ mẫu. Bấm **Luyện câu** ở cuối chủ đề để chuyển sang trắc nghiệm. Sau khi chấm câu, nút **Ôn kiến thức chủ đề này** đưa bạn trở lại phần lý thuyết tương ứng.
- **Ôn luyện** theo bộ DB-Lab từng ngày, theo chương hoặc theo chủ đề. Chọn đáp án rồi bấm **Kiểm tra** để xem kết quả và theo dõi tiến độ.
- Trong **Thi thử**, chọn thời gian rồi bấm **Thi ngay** ở mục **Trọn bộ DB-Lab** để trộn đúng 45 câu từ ba ngày, kể cả khi đang lọc chủ đề. Với 18 phút, bạn có trung bình 24 giây mỗi câu.
- **Thi thử** trộn 40–50 câu từ các chủ đề đã chọn, với thời gian 15–20 phút. Chọn **Cân bằng theo chương** để lấy mẫu theo chương hoặc **Ưu tiên câu DB-Lab** để lấy câu mẫu và câu đã nhập trước, rồi bổ sung câu luyện thêm. Hệ thống tự nộp khi hết giờ và hiển thị điểm cùng kết quả theo chương.

## Nhập bộ câu hỏi mới

1. Bấm **Nhập đề Word**, chọn ngày và file `.docx` có 15 câu. Với file dạng ảnh, dùng một ảnh chụp kết quả cho mỗi câu, có đủ nội dung, bốn lựa chọn và dấu đáp án đúng.
2. Bấm **Đọc file Word**. Đối chiếu nội dung nhận dạng, đáp án đúng và chủ đề gợi ý với ảnh gốc. Sửa nếu cần.
3. Bấm **Lưu bộ 15 câu**. Bộ mới xuất hiện theo ngày trong **Bộ câu hỏi**. Các câu cũng được đưa vào chương và chủ đề đã chọn để dùng khi trộn đề thi thử.

## Bộ đề và tiến độ đã lưu

Các bộ đề đã nhập, tiến độ ôn tập và bài thi đang làm được lưu trong trình duyệt. Khi mở lại, dùng cùng hồ sơ trình duyệt và cùng địa chỉ [127.0.0.1:8765](http://127.0.0.1:8765/) để tiếp tục. Dữ liệu tại `localhost` hoặc khi mở trực tiếp `index.html` được lưu riêng.
