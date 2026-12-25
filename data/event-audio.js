/*
 * DANH SÁCH GHI ÂM CHO TỪNG SỰ KIỆN TIMELINE
 * Mỗi giá trị là đường dẫn đến tệp âm thanh MP3 đã tải lên GitHub.
 * Điền đường dẫn trong dấu nháy đơn. Để trống nếu chưa có ghi âm.
 * Ví dụ: "0:3": "audio/events/thanh-lap-doi-vnttgpq.mp3",
 * Mã p:e tương ứng 2 tham số trên URL detail.html?p=0&e=3.
 * Nếu số thứ tự sự kiện thay đổi, bạn có thể gắn ghi âm trực tiếp theo tiêu đề
 * bằng khóa title ở cuối file (xem phần HƯỚNG DẪN).
 */
window.EVENT_AUDIO_FILES = {
  // GIAI ĐOẠN 1: Thời kỳ Các tổ chức tiền thân (12/9/1930 – 26/12/1944)
  // 0:0 — 12/9/1930 – Tháng 5/1931: Hình thành và hoạt động của các đội Tự vệ Đỏ trong cao trào Xô viết Nghệ Tĩnh.
  "0:0": "audio/events/19301931.mp3",
  // 0:1 — 27/9/1940 – 14/2/1941: Khởi nghĩa Bắc Sơn và thành lập Đội du kích Bắc Sơn (tiền thân trực tiếp đầu tiên).
  "0:1": "",
  // 0:2 — 23/11/1940 – Tháng 12/1940: Thành lập và chiến đấu của Lực lượng vũ trang Nam Kỳ trong Khởi nghĩa Nam Kỳ.
  "0:2": "",
  // 0:3 — 22/12/1944: Thành lập Đội Việt Nam Tuyên truyền Giải phóng quân tại khu rừng Trần Hưng Đạo (Cao Bằng).
  "0:3": "",

  // GIAI ĐOẠN 2: Thời kỳ Kháng chiến chống thực dân Pháp (15/5/1945 – 20/7/1954)
  // 1:0 — 15/5/1945: Hợp nhất các lực lượng vũ trang cách mạng thành Việt Nam Giải phóng quân tại Định Hóa (Thái Nguyên). Làm…
  "1:0": "",
  // 1:1 — Trong Cách mạng tháng Tám (14/8/1945 – 2/9/1945):
  "1:1": "",
  // 1:2 — 22/5/1946: Đổi tên thành Quân đội Quốc gia Việt Nam theo Sắc lệnh số 71/SL của Chủ tịch Hồ Chí Minh.
  "1:2": "",
  // 1:3 — 19/12/1946 – 17/2/1947: Phát động Toàn quốc kháng chiến và cuộc chiến đấu 60 ngày đêm giam chân địch tại Hà Nội của…
  "1:3": "",
  // 1:4 — 7/10/1947 – 19/12/1947: Đánh bại cuộc tiến công chiến lược Việt Bắc Thu – Đông 1947 của thực dân Pháp.
  "1:4": "",
  // 1:5 — 16/9/1950 – 14/10/1950: Mở Chiến dịch Biên giới Thu – Đông 1950, giải phóng tuyến biên giới Việt – Trung; chính thứ…
  "1:5": "",
  // 1:6 — 13/3/1954 – 7/5/1954: Tiến hành Chiến dịch Điện Biên Phủ suốt 56 ngày đêm, đập tan tập đoàn cứ điểm mạnh nhất Đông …
  "1:6": "",

  // GIAI ĐOẠN 3: Thời kỳ Kháng chiến chống Mỹ, cứu nước (7/5/1955 – 30/4/1975)
  // 2:0 — Giai đoạn 1954 – 1960
  "2:0": "",
  // 2:1 — 2/1/1963 – 2/1/1965: Đánh bại chiến lược "Chiến tranh đặc biệt" của Đế quốc Mỹ
  "2:1": "",
  // 2:2 — 1965 – 1968: Đánh bại chiến lược “Chiến tranh cục bộ” và chiến tranh phá hoại miền Bắc lần thứ nhất của đế quốc Mỹ
  "2:2": "",
  // 2:3 — 30/1/1968 – 23/9/1968: Tiến hành Cuộc Tổng tiến công và nổi dậy Tết Mậu Thân 1968 qua 3 đợt trên toàn miền Nam.
  "2:3": "",
  // 2:4 — 1969 – 1972: Đánh bại chiến lược “Việt Nam hóa chiến tranh”
  "2:4": "",
  // 2:5 — 18/12/1972 – 29/12/1972: Đánh bại cuộc tập kích đường không chiến lược bằng B-52 của Mỹ trong 12 ngày đêm (Chiến th…
  "2:5": "",
  // 2:6 — 4/3/1975 – 30/4/1975: Tiến hành Cuộc Tổng tiến công và nổi dậy mùa Xuân 1975 (mở đầu bằng Chiến dịch Tây Nguyên ngà…
  "2:6": "",

  // GIAI ĐOẠN 4: Thời kỳ Bảo vệ Tổ quốc và làm nghĩa vụ quốc tế, đổi mới, xây dựng nền quốc phòng toàn dân (30/4/1975 – 19/01/2011)
  // 3:0 — 23/12/1978 – 7/1/1979: Tổng phản công đánh bại quân xâm lược Pol Pot trên toàn tuyến biên giới Tây Nam, giải phóng …
  "3:0": "",
  // 3:1 — 17/2/1979 – 18/3/1979: Chiến đấu anh dũng chặn đứng cuộc chiến tranh xâm lược quy mô lớn trên toàn tuyến biên giới …
  "3:1": "",
  // 3:2 — 18/12/1986 – 22/12/1990: Thực hiện điều chỉnh chiến lược quốc phòng thời kỳ Đổi mới: giảm mạnh quân số thường trực,…
  "3:2": "",
  // 3:3 — 14/3/1988: Hải quân nhân dân Việt Nam chiến đấu anh dũng bảo vệ chủ quyền tại các đảo đá Gạc Ma, Cô Lin, Len Đao (q…
  "3:3": "",
  // 3:4 — 17/10/1989 – Nay: Ban Bí thư ra chỉ thị lấy ngày 22/12 hằng năm làm Ngày hội Quốc phòng toàn dân (tổ chức lần đầu v…
  "3:4": "",
  // 3:5 — 1/6/1989 – 31/12/2010: Hình thành và phát triển hệ thống các khu kinh tế – quốc phòng và các doanh nghiệp quân đội …
  "3:5": "",

  // GIAI ĐOẠN 5: Thời kỳ Hiện đại hóa quân đội và hội nhập quốc tế (19/1/2011 – Nay)
  // 4:0 — 19/1/2011 – Nay: Triển khai chủ trương xây dựng Quân đội nhân dân Việt Nam cách mạng, chính quy, tinh nhuệ, từng bư…
  "4:0": "",
  // 4:1 — 27/5/2014 – Nay: Thành lập Trung tâm Gìn giữ hòa bình Việt Nam (27/5/2014) và chính thức cử lực lượng tham gia Gìn …
  "4:1": "",
  // 4:2 — 15/8/2017: Thành lập Bộ Tư lệnh Tác chiến không gian mạng (Binh chủng mới bảo vệ chủ quyền quốc gia trên không gian…
  "4:2": "",
  // 4:3 — 23/1/2020 – 31/12/2021: Quân đội phát huy vai trò lực lượng xung kích tuyến đầu trong phòng, chống đại dịch COVID-1…
  "4:3": "",
  // 4:4 — 17/1/2022 – Nay: Thực hiện Nghị quyết số 05-NQ/TW của Bộ Chính trị về tổ chức Quân đội nhân dân Việt Nam tinh, gọn,…
  "4:4": "",

  // Có thể khai báo theo tiêu đề đầy đủ nếu muốn tránh phụ thuộc số thứ tự:
  // "22/12/1944: Thành lập Đội Việt Nam Tuyên truyền Giải phóng quân tại khu rừng Trần Hưng Đạo (Nguyên Bình, Cao Bằng).": "audio/events/thanh-lap-doi.mp3",
};
