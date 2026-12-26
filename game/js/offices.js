// The big office floors: free destruction, no required target. Extra line kinds: glass x, tube x, duct x y w, sofa x w, spr x (sprinkler).
// f: the floor's name, who: [person, x], guard: the stretch the guard walks (see people.js), sky: no ceiling.
// item?id hides a secret note (see secrets.js) that drops out when the item is ruined.
const D = { W: 32, H: 11, jumps: 12, cat: [1.6] };
export const OFFICES = [
  { ...D, n: 'Khối Văn Phòng', f: 'Tầng 1', who: [['loan', 19]], say: '19 giờ. Mọi người đã về. Trừ mèo.', zones: [['recept', 0, 8], ['open', 8, 14], ['meet', 22, 10]], set: [
    'wall 1.6 3.4 picture?m1', 'desk 3 4.2 2.4 | phone monitor vase mug', 'tube 4', 'glass 8',
    'desk 9 4.6 2.2 | monitor phone mug papers', 'shelf 9.2 5.6 4.2 | binder binder binder?l1 binder books plant', 'floor 13.7 1.2 | chair', 'desk 15 4.4 2.2 | laptop tea dlamp papers+papers?t1', 'shelf 15 6 3.8 | archive?n1 archive books', 'floor 19.5 2.2 | bin cooler', 'duct 10 2.6 8 | archive?g1 - books - mug', 'tube 20', 'spr 12.6',
    'glass 22', 'desk 23.4 6.6 2.1 | laptop mug papers mug laptop tea', 'wall 26.6 3.2 tv?t2', 'floor 30.2 1.6 | ext plant', 'shelf 29 5.4 2.4 | trophy vase', 'tube 26.6'] },
  { ...D, n: 'Pantry và Nhân sự', f: 'Tầng 2', who: [['van', 26]], guard: [9, 21], say: 'Mùi cá hâm lại vẫn còn. Mèo đồng ý.', zones: [['pantry', 0, 12], ['lounge', 12, 9], ['hr', 21, 11]], set: [
    'cab 3 6.6 2.4 | coffee?t3 mug mug microwave tea cake', 'shelf 3 5.6 5 | mug tea mug tea?t4 books', 'floor 9.9 1.9 | vend', 'tube 3', 'spr 7', 'wall 9.8 4.2 clock', 'glass 12',
    'sofa 13.2 4.4', 'floor 17.8 2.8 | ball cooler', 'shelf 13.4 5.8 4.6 | plant books?l2 vacuum vase', 'wall 19 3.4 picture?m2', 'tube 15.6', 'lamp 18.6 1.6', 'glass 21',
    'desk 22.2 4.8 2.2 | monitor?n2 cake tea phone', 'floor 27.1 1.2 | chair', 'cab 28.4 3.2 3 | binder binder binder binder binder?n3 trophy', 'shelf 22.4 5.4 4.6 | archive archive plant fan', 'duct 20 2.5 7 | box - papers', 'wall 29.6 3.6 board', 'tube 30'] },
  { ...D, n: 'IT và In ấn', f: 'Tầng 3', who: [['phuc', 25], ['dat', 9]], guard: [11, 30], say: 'Có tiếng rì rầm. Không phải của máy.', zones: [['print', 0, 11], ['server', 11, 9], ['it', 20, 12]], set: [
    'floor 2.8 2.2 | copier', 'desk 5.4 4.8 2.2 | printer?g2 papers papers+papers mug', 'shelf 4.4 5.6 5 | archive archive?g3 papers+papers+papers binder binder', 'wall 2 4.4 picture', 'tube 5', 'spr 14.6', 'glass 11',
    'floor 12 5.4 | server server?g4 server', 'floor 18 1.6 | ext bin', 'duct 11.6 3.4 7.4 | vacuum books archive?l3', 'tube 18.6', 'glass 20',
    'desk 21 4.8 2.2 | monitor monitor mug tea', 'floor 26 1.2 | chair', 'desk 27.2 4.4 2.2 | laptop fan mug papers', 'shelf 21.2 5.6 4.4 | ball books?l4 trophy plant', 'shelf 27.4 5.8 3.8 | mug tea ext mug', 'wall 28.8 2.6 picture?m3', 'wall 24 2.4 board', 'tube 31', 'spr 24'] },
  { ...D, n: 'Ban Giám Đốc', f: 'Tầng 4', who: [['hanh', 13], ['tung', 27]], guard: [6, 20], say: 'Thảm dày thật. Rơi xuống nghe êm hẳn.', zones: [['sec', 0, 9], ['big', 9, 11], ['boss', 20, 12]], set: [
    'desk 3 4.6 2.3 | monitor phone?n4 vase tea', 'shelf 3 5.6 4.2 | binder binder binder binder?l5 plant', 'wall 1.6 3.2 picture', 'tube 5', 'spr 14.5', 'glass 9',
    'desk 10.4 8.2 2.1 | laptop mug papers?t5 laptop vase mug papers', 'wall 14.4 3 tv', 'lamp 12 1.6', 'lamp 17 1.6', 'shelf 9.6 5.4 2.6 | cake vase', 'shelf 17 5.4 2.6 | archive?g5 fan', 'glass 20',
    'desk 21.6 5.6 2.4 | laptop?n5 dlamp phone trophy vase', 'sofa 28.1 2', 'shelf 21.4 5.8 4.8 | trophy trophy vase trophy', 'shelf 27.6 5.2 4 | vase ball vase', 'wall 26.4 2.6 picture?m4', 'duct 20.8 2.4 4 | box - vacuum', 'floor 26.6 1.3 | chair'] },
  { ...D, n: 'Hầm xe', f: 'Tầng hầm', say: 'Xe máy đậu sát nhau. Rất sát nhau.', zones: [['park', 0, 14], ['bay', 14, 9], ['wash', 23, 9]], who: [['dat', 21]], guard: [7, 29], set: [
    'floor 3.4 9.6 | bike?c1 bike bike bike bike bike bike', 'duct 3 5.4 6.4 | archive cone tire', 'wall 11.6 4 clock', 'tube 5', 'spr 9.4',
    'floor 14.4 7.6 | cart?c2 cone cone cart ext', 'shelf 14.6 5.6 5 | tire tire archive?t6 archive', 'duct 15 2.7 5 | box - tire', 'tube 18', 'spr 20.6',
    'glass 23', 'floor 23.8 4.4 | bike bike vend', 'floor 28.8 2.8 | cooler bin', 'shelf 24.4 5.4 5.6 | kara tire archive cone?c3', 'tube 27', 'wall 30.8 4 picture'] },
  { ...D, n: 'Phòng gym', f: 'Tầng 5', say: 'Thẻ tập một năm. Đã dùng một ngày.', zones: [['gym', 0, 14], ['yoga', 14, 9], ['spa', 23, 9]], who: [['van', 18]], guard: [10, 30], set: [
    'floor 3 10 | tread tread?c4 dumb dumb tread', 'shelf 3.6 5.6 4.4 | dumb dumb dumb tea', 'wall 6 2.7 tv', 'wall 10.4 4 mirror', 'tube 3', 'spr 8.4',
    'glass 14', 'floor 15 7.2 | ball ball?c5 bean kara', 'shelf 15 5.4 5 | plant ball vase plant', 'wall 21.4 4.2 mirror', 'tube 18', 'spr 19.6',
    'glass 23', 'cab 24 4.6 2.4 | tea tea phone?l6 cake', 'floor 29.2 2.4 | cooler', 'shelf 24.4 5.5 5 | trophy vase fan vase', 'duct 24 2.7 5 | box - balloon', 'wall 30.6 3.6 clock'] },
  { ...D, n: 'Tiệc sân thượng', f: 'Sân thượng', say: 'Tiệc tất niên. Mèo không được mời. Mèo vẫn tới.', sky: true, zones: [['roof', 0, 32]], who: [['loan', 12], ['phuc', 17], ['tung', 25]], guard: [6, 22], set: [
    'desk 3.4 6.4 2.2 | cake tea tea mug can', 'wall 4.4 4.6 balloon', 'wall 5.3 4.1 balloon', 'wall 6.2 4.7 balloon', 'wall 8.6 3 bulbs', 'floor 10.4 2.6 | grill ext',
    'duct 11 4.6 5 | tank?c6 - box', 'wall 14 2 bulbs', 'floor 13.6 3.4 | kara kara?n6', 'desk 17.6 5.4 2.2 | cake tea can vase', 'wall 18.4 4.2 balloon', 'wall 19.3 4.7 balloon', 'wall 20.2 4.1 balloon', 'wall 20 2.4 bulbs',
    'floor 23.4 3.2 | grill dish', 'shelf 24 5.4 4.4 | plant plant?c7 vase', 'floor 27.6 3.6 | dish?c8 bean', 'duct 27 3 4.4 | tank', 'wall 26 2.2 bulbs'] },
  { ...D, n: 'Công ty Có Chuyện', f: 'Nhà bên cạnh', say: 'Công ty đối thủ. Cửa sổ quên khoá. Tội họ.', zones: [['rlob', 0, 9], ['ropen', 9, 13], ['rlab', 22, 10]], who: [['rival', 11], ['rival', 20.5]], guard: [8, 28], set: [
    'wall 4.6 3 neon?c9', 'desk 3.4 3.6 2.3 | monitor phone vase', 'floor 7.2 1.4 | robot', 'tube 2', 'glass 9',
    'desk 9.8 5 2.2 | monitor laptop tea?c10 mug', 'floor 15 2 | bean', 'desk 17.2 4.4 2.2 | laptop monitor tea', 'shelf 9.8 5.6 4.6 | trophy trophy trophy vase', 'shelf 16 5.4 5 | plant kara archive?c11 fan', 'duct 11 2.6 7 | box - tire', 'wall 20.6 3 tv', 'spr 15', 'tube 19.4',
    'glass 22', 'floor 23 5 | server server server', 'floor 28.4 3 | copier robot', 'shelf 23.6 5.4 6 | archive?c12 printer coffee binder binder', 'duct 23 2.7 5 | vacuum - ext', 'spr 27', 'tube 30'] },
];
