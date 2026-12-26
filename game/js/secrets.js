// Secret notes. Each belongs to an office faction; a full set reveals what the faction hides, plus one digit of the boss's safe.
export const FACTIONS = {
  t: { n: 'Hội Trà Chiều', d: 'Quyết định công ty uống gì. Từ đó quyết định mọi thứ.', c: '#c98f57', digit: 7, end: 'Cuộc bình chọn quán trà sữa mỗi tuần là giả. Chị Loan marketing giữ 11 tài khoản bầu chọn, và Quỹ Hiếu Hỉ đã được đổi thành trân châu từ hai năm nay. Quán luôn thắng là quán của em gái chị Loan.' },
  l: { n: 'Liên Minh 18 Độ', d: 'Áo khoác quanh năm. Lý tưởng quanh năm.', c: '#4a88b0', digit: 1, end: 'Anh Đạt kinh doanh cầm đầu, giấu áo len trong ngăn tủ để không ai biết anh cũng lạnh. Chiếc điều khiển họ thay pin mỗi tháng không nối với máy lạnh nào cả.' },
  n: { n: 'Mặt Trận 27 Độ', d: 'Chăn mỏng, trà gừng, ý chí thép.', c: '#c7452a', digit: 4, end: 'Chị Hạnh kế toán dán băng keo lên cửa gió và gọi đó là tiết kiệm ngân sách. Chiếc điều khiển thứ hai họ giấu cũng là đồ trưng bày. Có một người thứ ba đang giữ chiếc thật.' },
  g: { n: 'Giáo Hội Máy In', d: 'Máy in không hỏng. Máy in đang thử lòng ta.', c: '#4f7a4a', digit: 3, end: 'Anh Phúc IT viết đoạn mã làm máy in kẹt giấy mỗi khi có ai in quá 20 trang. Lúc cả phòng chờ sửa, cuộc họp bị huỷ. Số cuộc họp đã tránh được năm nay: 46.' },
  m: { n: 'Hồ sơ 000', d: 'Không ai nhắc tới người này. Bảng lương thì có.', c: '#5a4a8a', end: 'Nhân viên số 000 không có ảnh, không có bàn, chỉ làm ca đêm và nhận lương bằng cá khô. Hợp đồng nằm trong két của sếp. Thứ tự mã két: Trà, Lạnh, Nóng, Giấy.' },
};
export const NOTES = {
  t1: { f: 't', o: 0, w: 'dưới một chồng giấy', by: 'Loan gửi nhóm kín', x: 'Tuần này lại để quán cũ thắng nhé. Đừng thắng cách biệt quá, tuần trước có người nghi.' },
  t2: { f: 't', o: 0, w: 'sau thứ to nhất phòng họp', by: 'Biên bản họp kín', x: 'Nội dung họp: size L hay size M. Thời lượng: 1 giờ 40 phút. Báo cáo lên trên là "họp chiến lược".' },
  t3: { f: 't', o: 1, w: 'trong thứ pha ra sự tỉnh táo', by: 'Giấy nhớ', x: 'Ai uống cà phê máy là chưa được kết nạp. Không nói thẳng, chỉ cười.' },
  t4: { f: 't', o: 1, w: 'trên kệ, giữa những chiếc ly', by: 'Phiếu chi, viết tay', x: 'Quỹ Hiếu Hỉ, chi: 30 ly full topping. Lý do: chia buồn vì thứ Hai.' },
  t5: { f: 't', o: 3, w: 'trên bàn họp dài', by: 'Loan gửi em gái', x: 'Tháng này công ty chị đặt 214 ly. Em nhớ cho thêm trân châu, tụi nó bắt đầu đếm.' },
  l1: { f: 'l', o: 0, w: 'trong một bìa còng', by: 'Tuyên ngôn, trang 1', x: 'Lạnh thì mặc thêm được. Nóng thì không cởi thêm được. Đây là khoa học.' },
  l2: { f: 'l', o: 1, w: 'dưới chồng sách khu nghỉ', by: 'Lịch trực', x: 'Thứ Hai Đạt, thứ Ba Phúc. Cứ thấy ai bấm lên 27 thì giả vờ đi ngang và bấm xuống lại.' },
  l3: { f: 'l', o: 2, w: 'trên ống gió, cạnh dàn máy chủ', by: 'Đạt gửi Phúc', x: 'Phòng server 18 độ, đẹp như mơ. Hay mình xin chuyển hẳn bàn vô đây?' },
  l4: { f: 'l', o: 2, w: 'trên kệ phòng IT', by: 'Biên nhận mua hàng', x: 'Hai hộp pin cho điều khiển máy lạnh. Lạ là thay pin xong nhiệt độ vẫn y nguyên.' },
  l5: { f: 'l', o: 3, w: 'trong hồ sơ của thư ký', by: 'Đơn tố giác nội bộ', x: 'Tôi thấy anh Đạt mặc áo len trong nhà vệ sinh. Đề nghị Liên Minh làm rõ lập trường.' },
  n1: { f: 'n', o: 0, w: 'trong thùng hồ sơ trên cao', by: 'Hạnh gửi Vân', x: 'Chị xếp chăn vào thùng "Chứng từ 2019". Không ai dám mở thùng đó đâu.' },
  n2: { f: 'n', o: 1, w: 'sau màn hình phòng nhân sự', by: 'Khảo sát nhân viên, bản nháp', x: 'Câu 4: Bạn thấy văn phòng "lạnh" hay "rất lạnh"? Không có đáp án khác.' },
  n3: { f: 'n', o: 1, w: 'trong một bìa còng của nhân sự', by: 'Vân gửi nhóm', x: 'Ai mới vào mà than nóng thì xếp ngồi dưới cửa gió. Coi như hội nhập.' },
  n4: { f: 'n', o: 3, w: 'dưới điện thoại bàn thư ký', by: 'Tin nhắn thoại, chép lại', x: 'Sếp cũng lạnh đó chị, mà sếp không dám nói. Mình có người ở trên rồi.' },
  n5: { f: 'n', o: 3, w: 'trong máy tính của sếp', by: 'Hạnh gửi sếp Tùng', x: 'Em đã mua chiếc điều khiển thứ hai như anh dặn. Bấm không ăn thua gì nhưng tinh thần chị em lên hẳn.' },
  g1: { f: 'g', o: 0, w: 'trên ống gió', by: 'Kinh nhật tụng', x: 'Tắt đi, bật lại. Tắt đi, bật lại. Đừng nhìn nó lúc nó đang in.' },
  g2: { f: 'g', o: 2, w: 'trong chính máy in', by: 'Giấy kẹt trong khay', x: 'Lễ vật hôm nay: một ly đen đá. Đặt bên trái. Lần trước đặt bên phải, nó in ra toàn chữ lạ.' },
  g3: { f: 'g', o: 2, w: 'trong thùng giấy phòng in', by: 'Sổ theo dõi', x: 'In dưới 20 trang: chạy tốt. In 21 trang: kẹt. Đã thử 14 lần. Đây không phải máy móc, đây là ý chí.' },
  g4: { f: 'g', o: 2, w: 'trong tủ máy chủ', by: 'ketgiay.sh, dòng 1', x: '# nếu số trang > 20 thì nghỉ một chút. Mọi người cần nghỉ. Ký tên: P.' },
  g5: { f: 'g', o: 3, w: 'trong thùng hồ sơ phòng họp lớn', by: 'Thư ký gửi sếp', x: 'Báo cáo: họp lại bị huỷ vì chưa in được tài liệu. Đây là lần thứ 46. Anh có buồn không ạ?' },
  m1: { f: 'm', o: 0, w: 'sau bức tranh ở lễ tân', by: 'Sổ trực của chú Sáu bảo vệ', x: '22 giờ, nhân viên 000 vào ca. Không quẹt thẻ. Có kêu một tiếng.' },
  m2: { f: 'm', o: 1, w: 'sau bức tranh khu nghỉ', by: 'Bảng lương, dòng cuối', x: 'Mã 000. Hệ số: cá khô. Phụ cấp: hộp giấy. Kỷ luật: 212 lần. Khen thưởng: 212 lần.' },
  m3: { f: 'm', o: 2, w: 'sau bức tranh phòng IT', by: 'Phúc gửi sếp Tùng', x: 'Camera ghi được thủ phạm rồi anh. Mà anh dặn em xoá, nên em xoá. Nó có nhìn vào camera nữa.' },
  m4: { f: 'm', o: 3, w: 'sau bức tranh của sếp', by: 'Sếp Tùng, viết tay', x: 'Ai cũng giấu tôi chuyện gì đó. Kiểm toán thuê ngoài thì đắt. Phải tìm người biết làm rơi đồ.' },
};
export const SAFE = ['t', 'l', 'n', 'g'].map(k => FACTIONS[k].digit).join('');
export const CONTRACT = ['Bên A: Công ty CP Vô Sự. Bên B: Mèo.', 'Chức danh: kiểm toán nội bộ, ca đêm.', 'Nhiệm vụ: làm rơi mọi thứ đang giấu bí mật.', 'Thử việc: đã đạt. Không ai dám nói ngược lại.', 'Người làm chứng: Cô Ba tạp vụ, cũng là người giữ chiếc điều khiển máy lạnh thật. Nhiệt độ vẫn là 25 từ năm 2019.'];
