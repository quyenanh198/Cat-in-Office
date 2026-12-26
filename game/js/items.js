// Everything a cat can ruin. w/h: size, m: mass, v: value in thousand dong,
// br: speed change that breaks it (0 = never breaks, it counts once it falls over or off), act: what a knock sets off.
export const ITEMS = {
  mug: { n: 'ly cà phê', w: .5, h: .5, m: .4, v: 60, br: 4 },
  tea: { n: 'ly trà sữa', w: .46, h: .76, m: .4, v: 55, br: 4 },
  papers: { n: 'xấp hồ sơ', w: .75, h: .42, m: .5, v: 40, br: 3 },
  books: { n: 'chồng sách', w: .78, h: .5, m: 1, v: 90, br: 0 },
  binder: { n: 'bìa còng', w: .26, h: .95, m: .6, v: 70, br: 0 },
  plant: { n: 'chậu cây', w: .6, h: 1, m: 1, v: 120, br: 4.5 },
  monitor: { n: 'màn hình', w: 1.3, h: 1.08, m: 2.2, v: 900, br: 5.5 },
  laptop: { n: 'laptop', w: 1.1, h: .78, m: 1.3, v: 1500, br: 5.5 },
  trophy: { n: 'cúp nhân viên của năm', w: .6, h: .9, m: 1, v: 500, br: 5 },
  picture: { n: 'tranh treo tường', w: 1.15, h: .85, m: .9, v: 200, br: 5, pin: 1 },
  clock: { n: 'đồng hồ', w: .86, h: .86, r: .43, m: .8, v: 180, br: 6, pin: 1 },
  lamp: { n: 'đèn trần', w: .95, h: .5, m: .8, v: 250, br: 4, pin: 1 },
  printer: { n: 'máy in', w: 1.25, h: .82, m: 2.6, v: 1200, br: 0, act: 'print' },
  fan: { n: 'quạt bàn', w: .8, h: 1.1, m: 1.2, v: 350, br: 7, act: 'fan' },
  cooler: { n: 'cây nước', w: .8, h: 2.05, m: 3.4, v: 800, br: 6 },
  microwave: { n: 'lò vi sóng', w: 1.25, h: .78, m: 2.4, v: 700, br: 0, act: 'boom' },
  ext: { n: 'bình chữa cháy', w: .42, h: .98, m: .9, v: 300, br: 0, act: 'rocket' },
  vacuum: { n: 'robot hút bụi', w: .95, h: .28, m: 1.6, v: 650, br: 0, act: 'drive', fr: .1 },
  cake: { n: 'bánh kem', w: .85, h: .58, m: .5, v: 300, br: 3.5 },
  vase: { n: 'bình gốm', w: .52, h: .95, m: .7, v: 400, br: 4 },
  ball: { n: 'bóng tập yoga', w: 1.05, h: 1.05, r: .52, m: .5, v: 80, br: 0, re: .78 },
  chair: { n: 'ghế xoay', w: .95, h: 1.4, m: 1.4, v: 250, br: 0, fr: .06, far: 1 },
  phone: { n: 'điện thoại bàn', w: .52, h: .32, m: .5, v: 120, br: 5 },
  dlamp: { n: 'đèn bàn', w: .56, h: .86, m: .6, v: 180, br: 4 },
  archive: { n: 'thùng hồ sơ', w: .86, h: .66, m: 1.1, v: 130, br: 4.5 },
  bin: { n: 'thùng rác', w: .5, h: .66, m: .4, v: 30, br: 0 },
  coffee: { n: 'máy pha cà phê', w: .82, h: .96, m: 1.6, v: 1300, br: 5.5 },
  glass: { n: 'vách kính', w: .15, h: 3.7, m: 2.6, v: 1100, br: 2.5, pin: 1 },
  tube: { n: 'đèn tuýp', w: 1.9, h: .2, m: .7, v: 220, br: 3, pin: 1 },
  board: { n: 'bảng trắng', w: 2.2, h: 1.3, m: 1.8, v: 450, br: 0, pin: 1 },
  tv: { n: 'tivi phòng họp', w: 2.1, h: 1.25, m: 2.4, v: 2800, br: 5, pin: 1 },
  copier: { n: 'máy photocopy', w: 1.5, h: 1.5, m: 4.5, v: 4200, br: 0, act: 'print' },
  server: { n: 'tủ máy chủ', w: 1.15, h: 2.5, m: 5, v: 4000, br: 0, act: 'spark' },
  vend: { n: 'máy bán nước', w: 1.45, h: 2.6, m: 6, v: 5200, br: 0, act: 'vend' },
  can: { n: 'lon nước', w: .24, h: .38, m: .3, v: 15, br: 0 },
  sprk: { n: 'đầu phun chữa cháy', w: .5, h: .32, m: .6, v: 160, br: 0, pin: 1, act: 'rain' },
  balloon: { n: 'bóng bay', w: .62, h: .62, r: .31, m: .12, v: 25, br: 2.2, pin: 1, g: -.35 },
  cart: { n: 'xe đẩy hàng', w: 1.5, h: 1.25, m: 4, v: 600, br: 0, fr: .03, act: 'roll' },
  bike: { n: 'xe máy', w: .8, h: 1.95, m: 3.6, v: 9000, br: 0, tip: .5, act: 'horn' },
  cone: { n: 'cọc tiêu', w: .52, h: .72, m: .5, v: 45, br: 0 },
  tire: { n: 'lốp xe', w: .84, h: .84, r: .42, m: 1.2, v: 350, br: 0, re: .6 },
  dumb: { n: 'tạ tay', w: .72, h: .34, m: 3, v: 260, br: 0 },
  tread: { n: 'máy chạy bộ', w: 2.1, h: 1.35, m: 6, v: 6500, br: 0, act: 'belt', el: 1 },
  mirror: { n: 'gương lớn', w: 1.9, h: 2.1, m: 2.4, v: 1500, br: 3, pin: 1 },
  kara: { n: 'loa kéo', w: .8, h: 1.3, m: 2.6, v: 2200, br: 0, act: 'sing', el: 1 },
  dish: { n: 'chảo vệ tinh', w: 1.2, h: 1.4, m: 2, v: 1100, br: 0 },
  grill: { n: 'bếp nướng', w: 1.15, h: 1.05, m: 2, v: 750, br: 0, act: 'boom' },
  tank: { n: 'bồn nước', w: 2, h: 1.45, m: 5, v: 3800, br: 3.5 },
  bulbs: { n: 'dây đèn', w: 2.2, h: .42, m: .5, v: 190, br: 2.6, pin: 1, el: 1 },
  neon: { n: 'bảng hiệu', w: 2.3, h: .95, m: 1.8, v: 2600, br: 4.5, pin: 1, el: 1 },
  robot: { n: 'robot lễ tân', w: .85, h: 1.6, m: 2.6, v: 7800, br: 0, act: 'drive', fr: .1, el: 1 },
  bean: { n: 'ghế lười', w: 1.4, h: .82, m: 1.4, v: 280, br: 0, re: .75, far: 1 },
};

// The table and the pictures use small units; K scales both so things read well on a phone.
// Things water shorts out
for (const k of 'monitor laptop printer coffee tv copier server vend phone dlamp tube fan'.split(' ')) ITEMS[k].el = 1;
// Used once per shift, only on the big floors. at: the floor that hands it out.
export const TOYS = {
  laser: { n: 'Bút laser', d: 'Chạm một điểm, mèo phóng thẳng tới đó. Không tốn lượt nhảy. Ai cũng chạy theo chấm đỏ.', at: 1 },
  nip: { n: 'Cỏ mèo', d: 'Cú nhảy kế tiếp mạnh gấp rưỡi và nảy tưng tưng.', at: 2 },
  hide: { n: 'Hộp tàng hình', d: 'Bảo vệ không thấy mèo trong hai cú nhảy.', at: 3 },
};
export const K = 1.2, CATR = .42 * K;
for (const T of Object.values(ITEMS)) { T.w *= K; T.h *= K; if (T.r) T.r *= K; }

export const CATS = {
  muop: { n: 'Mướp', d: 'Nhân viên gương mẫu', p: 0, m: 4, re: .1, sk: 'Bật thêm', sd: 'Chạm khi đang bay: nhảy thêm một nhịp giữa không trung.' },
  bot: { n: 'Bột', d: 'Tám ký, toàn là lông', p: 60, m: 7, re: .05, sk: 'Nện', sd: 'Chạm khi đang bay: rơi thẳng xuống, rung cả mặt bàn.' },
  than: { n: 'Than', d: 'Chỉ thấy hai con mắt', p: 120, m: 3.6, re: .1, sk: 'Gào', sd: 'Chạm khi đang bay: hất văng mọi thứ xung quanh.' },
  cam: { n: 'Cam', d: 'Một nơ-ron, toàn tốc độ', p: 200, m: 4, re: .62, sk: 'Lao', sd: 'Nảy như bóng. Chạm khi đang bay: lao ngang cực nhanh.' },
  tam: { n: 'Tam', d: 'Tính toán từ thứ Hai', p: 300, m: 3.8, re: .1, sk: 'Nhắm lại', sd: 'Chạm khi đang bay: thời gian dừng, ngắm và nhảy lần nữa.' },
  khoi: { n: 'Khói', d: 'Đồ vật tự tìm đến', p: 400, m: 4, re: .1, sk: 'Hút', sd: 'Chạm khi đang bay: kéo đồ vật gần đó về phía mình.' },
};
