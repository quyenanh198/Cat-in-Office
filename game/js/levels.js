// Hand-made rooms: 4 floors, 6 rooms each. See parse() in sim.js for the room text.
export const FLOORS = [
  { n: 'Phòng Kế Hoạch', d: 'Kế hoạch là không có kế hoạch nào sống sót.' },
  { n: 'Pantry', d: 'Nơi mọi hộp cơm đều có tên, và không ai đọc.' },
  { n: 'Phòng In Ấn', d: 'Máy in đánh hơi được deadline.' },
  { n: 'Phòng Sếp', d: 'Thảm dày, đồ đắt, camera hỏng.' },
];
export const LEVELS = [
  // Floor 1: cups, paper, folders that fall like dominoes
  { n: 'Ly cà phê đầu tiên', say: 'Kéo rồi thả để nhảy. Hất ly có khoanh đỏ xuống nhé.', cat: [1.3], jumps: 3, set: ['desk 4 5 2.3 | papers mug* books', 'wall 6.5 4.6 clock'] },
  { n: 'Nhảy tiếp từ chỗ đáp', say: 'Mèo đáp ở đâu, lần sau nhảy từ đó.', cat: [1], jumps: 3, set: ['desk 2.6 3.4 2.2 | mug papers', 'shelf 5.8 7.4 3.8 | books mug* plant', 'floor 7.2 2 | chair'] },
  { n: 'Domino bìa còng', say: 'Một bìa đổ, cả năm tài chính đổ.', cat: [1], jumps: 3, set: ['shelf 2.4 7.6 6.6 | binder binder binder binder binder binder - mug*', 'desk 4 5 2.2 | monitor papers mug', 'wall 5 3.4 picture'] },
  { n: 'Báo cáo quý', say: 'Bản cứng duy nhất. Tất nhiên.', cat: [8.8], jumps: 3, set: ['desk .8 4.6 2.2 | monitor papers+papers mug', 'shelf 1 6.6 3 | books papers*', 'shelf 5.6 4.6 3.4 | plant binder binder binder', 'floor 6 1.6 | chair'] },
  { n: 'Hai bàn, một mèo', say: 'Có hai món cần xử lý.', cat: [5], jumps: 4, set: ['desk .4 3.2 2.3 | mug* monitor', 'desk 6.4 3.2 2.3 | monitor mug*', 'shelf 3.2 6.2 3.6 | books plant books', 'wall 5 2.6 clock'] },
  { n: 'Nhân viên của năm', say: 'Chiếc cúp nhìn mèo trước.', cat: [1], jumps: 4, set: ['desk 3 3.6 2.2 | monitor papers mug', 'shelf 6.4 7.6 3.2 | binder binder binder plant', 'shelf 2 4.6 3.6 | books trophy* books', 'wall 7.6 3 picture', 'floor 7.4 2 | chair'] },

  // Floor 2: things that go off on their own, and the box
  { n: 'Trà sữa của ai', say: 'Tên ghi trên ly: "Đừng Đụng Vào".', cat: [1.2], jumps: 3, set: ['cab 3.8 5.4 2.4 | tea tea* tea mug', 'shelf 5 6.6 4 | mug mug books', 'lamp 3 2.2'] },
  { n: 'Quay ba mươi giây', say: 'Lò vi sóng bị đụng vào là hẹn giờ nổ.', cat: [1], jumps: 3, set: ['cab 3 6 2.4 | tea microwave cake* tea', 'shelf 4.4 6.4 4.4 | mug books mug plant'] },
  { n: 'Hộp giấy', say: 'Chui vào hộp được thêm một lượt nhảy.', cat: [8.8], jumps: 3, set: ['cab 4.6 2.8 2.4 | mug box', 'shelf .6 7.4 3.6 | tea books tea', 'shelf 3.4 4.4 4.4 | plant vase* mug', 'floor .4 2.6 | cooler'] },
  { n: 'Robot tan ca', say: 'Chạm vào robot, nó tự dọn sạch mặt bàn.', cat: [1], jumps: 3, set: ['shelf 2.6 7.8 6.6 | vacuum mug tea mug tea* mug', 'cab 5 4.4 2.2 | microwave cake', 'wall 4 4 clock'] },
  { n: 'Sinh nhật tháng này', say: 'Mừng sinh nhật mười một người.', cat: [5], jumps: 4, set: ['cab .3 3.4 2.3 | tea cake* tea', 'cab 6.3 3.4 2.3 | mug cake* mug', 'shelf 3 6.8 4 | vacuum tea tea', 'lamp 2.4 2.4', 'lamp 7.6 2.4', 'shelf 3.6 4 2.8 | plant books'] },
  { n: 'Cây nước rì rầm', say: 'Nó chứa mười chín lít và mọi bí mật.', cat: [1], jumps: 4, set: ['cab 2.6 4 2.4 | microwave tea mug', 'floor 7 2.6 | cooler*', 'shelf 5.6 7 4 | tea vacuum plant', 'shelf 1 4.8 3.8 | vase mug box'] },

  // Floor 3: printers, fans, a fire extinguisher with ambition
  { n: 'Kẹt giấy', say: 'Máy in chỉ chờ một cú chạm.', cat: [1], jumps: 3, set: ['desk 3.2 5.8 2.3 | papers printer mug* papers', 'shelf 5 6.8 4.2 | papers+papers binder binder books', 'wall 3 4.6 picture'] },
  { n: 'Bật quạt đi', say: 'Quạt thổi về phía xa mèo.', cat: [1], jumps: 3, set: ['shelf 2.4 7.6 7 | fan papers mug papers tea*', 'desk 4 5 2.2 | laptop papers mug', 'lamp 6 2.2'] },
  { n: 'Diễn tập phòng cháy', say: 'Bình chữa cháy cũng có ước mơ được bay.', cat: [5], jumps: 3, set: ['desk .5 3.4 2.3 | monitor ext mug', 'desk 6.2 3.4 2.3 | mug monitor*', 'shelf 2.8 6.6 4.4 | plant ext tea vase', 'wall 5 2.8 clock'] },
  { n: 'Giao ban', say: 'Cuộc họp này lẽ ra là một email.', cat: [1], jumps: 4, set: ['desk 2.4 6.4 2.2 | laptop mug laptop* mug papers', 'shelf 1.4 5.8 3.2 | binder binder binder books', 'shelf 6 5 3.2 | fan plant', 'lamp 5 2.2'] },
  { n: 'Giờ yoga trưa', say: 'Thở vào. Thở ra. Lăn.', cat: [8.8], jumps: 3, set: ['shelf 3.8 8 4.6 | ball mug vase', 'desk .4 3 2.4 | laptop mug', 'shelf .8 5.2 4 | ball books tea*', 'shelf 6.4 5.2 3 | ext plant'] },
  { n: 'Tổng kết năm', say: 'Mọi con số đều rơi tự do.', cat: [1], jumps: 4, set: ['desk 2.8 6.6 2.3 | printer papers laptop* fan', 'shelf 2 7 3.4 | ext books mug', 'shelf 6.2 7 3.4 | papers+papers trophy*', 'shelf 3.6 4.2 4 | binder binder binder binder binder vase', 'lamp 1.8 2.2'] },

  // Floor 4: everything expensive at once
  { n: 'Bình gốm phong thuỷ', say: 'Đặt đúng hướng tài lộc. Và hướng mèo.', cat: [1], jumps: 3, set: ['desk 3.4 5.4 2.4 | laptop vase plant', 'shelf 2 6.6 3 | trophy books', 'shelf 6 5.4 3.6 | vase vase* vase', 'wall 3 3.2 picture'] },
  { n: 'Góc tranh', say: 'Tranh thật, giá thật, đinh giả.', cat: [5], jumps: 3, set: ['wall 2 4.2 picture', 'wall 5 3.4 picture*', 'wall 8 4.2 picture', 'desk 3 4 2.4 | laptop mug books', 'shelf .4 7.2 2.6 | vase plant', 'shelf 7 7.2 2.6 | vase plant'] },
  { n: 'Tủ cúp', say: 'Ba mươi năm thành tựu, ba giây trọng lực.', cat: [8.8], jumps: 4, set: ['cab .3 4.6 3 | trophy vase trophy*', 'shelf .6 6.6 4 | trophy trophy* trophy', 'shelf 5.6 5 3.8 | ball books ext', 'floor 5.4 2 | chair', 'lamp 7.4 2'] },
  { n: 'Gốm và robot', say: 'Quà đối tác. Chưa ai dám mở.', cat: [1], jumps: 3, set: ['shelf 2.4 8 7 | vacuum vase vase trophy vase*', 'desk 4 5 2.2 | laptop papers mug', 'shelf 3.6 4.8 4.6 | fan plant papers - box'] },
  { n: 'Bể deadline', say: 'Bàn sếp có đủ thứ dễ vỡ.', cat: [1], jumps: 4, set: ['desk 2.8 6.4 2.4 | laptop* microwave vase trophy', 'shelf 1.2 6.2 3.4 | ext plant books', 'shelf 6 6.2 3.4 | vase* fan tea', 'shelf 3.4 3.6 3.4 | binder binder binder binder ball'] },
  { n: 'Nghỉ việc trong danh dự', say: 'Mèo đã nộp đơn. Bằng cách này.', cat: [5], jumps: 5, set: ['desk .3 3.6 2.4 | laptop* ext mug', 'desk 6.1 3.6 2.4 | microwave trophy*', 'shelf 2.8 6.8 4.4 | vacuum vase cake tea', 'shelf .3 4.4 3.4 | binder binder binder vase*', 'shelf 6.3 4.4 3.4 | fan papers plant', 'lamp 5 2.6'] },
];
