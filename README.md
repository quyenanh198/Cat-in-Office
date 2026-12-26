# Cat in Office - Chaos

Game web cho giờ nghỉ ở văn phòng: kéo rồi thả để mèo nhảy, phá tám tầng văn phòng, né bảo vệ, tìm ghi chú mật, chọn phe và xem sáu cách kết. Có tiếng Việt và tiếng Anh, cài lên màn hình điện thoại được, chơi được khi không có mạng, và tự xây văn phòng rồi gửi link cho đồng nghiệp phá. HTML, Canvas 2D và JavaScript thuần, không có bước build. Mọi hình vẽ và âm thanh đều sinh bằng mã, không dùng asset ngoài.

## Chạy trên máy

    npm start          # tạo database cục bộ rồi mở http://localhost:8790
    npm run check      # chơi thử bằng Chrome thật (cần game đang chạy)
    npm run rooms      # bot chơi mọi phòng, báo phòng không thắng được, thử cả bộ xây văn phòng
    npm run lang       # báo câu nào chưa có bản tiếng Anh

Sửa phòng, đồ vật hay vật lý xong thì chạy `npm run rooms:write` để tính lại mốc sao và kho phòng tự sinh (khoảng 1 phút).

## Mã nguồn

| Nơi | Việc |
| --- | --- |
| `game/js/physics.js`, `sim.js` | Vật lý và luật chơi, không đụng tới DOM nên bot chạy được trong Node |
| `game/js/items.js`, `levels.js`, `gen.js` | Đồ vật, mèo, 24 phòng làm tay, bộ sinh phòng cho "Phòng hôm nay" và "Tăng ca" |
| `game/js/offices.js`, `secrets.js` | Tám văn phòng lớn, ghi chú mật, các phe, mã két, các kết |
| `game/js/people.js`, `people-art.js` | Bảo vệ và nhân viên tăng ca: hành vi, lời thoại, hình vẽ |
| `game/js/custom.js`, `build.js` | Văn phòng tự xây: cả thiết kế nằm trong link, không lưu gì trên máy chủ |
| `game/js/lang.js`, `en.js` | Dịch: câu tiếng Việt là khoá, `en.js` là bản tiếng Anh |
| `game/sw.js`, `manifest.webmanifest` | Cài lên máy và bản chơi không mạng. Thêm file mới thì thêm vào danh sách trong `sw.js` |
| `game/js/art.js`, `view.js` | Hình vẽ và hiển thị |
| `game/js/save.js`, `account.js` | Lưu tiến độ (localStorage), gộp giữa các máy, tài khoản |
| `worker/index.js`, `migrations/` | API tài khoản trên Cloudflare Worker và D1 |

Mật khẩu được kéo giãn trong trình duyệt (PBKDF2, 600.000 vòng), máy chủ chỉ nhận và lưu bản băm. Làm vậy vì gói free của Workers giới hạn 10 ms CPU mỗi yêu cầu. Game không gửi email: quên mật khẩu thì dùng mã khôi phục hiện lúc đăng ký.

## Deploy

Trang thật: https://catinoffice.lazybutts.com. Nạp `CLOUDFLARE_API_TOKEN` và `CLOUDFLARE_ACCOUNT_ID` vào biến môi trường (không ghi vào repo), rồi `npm run deploy`.

### Bật tài khoản

Trang thật chưa gắn cơ sở dữ liệu, nên mục tài khoản đang tắt và tiến độ chỉ lưu trên trình duyệt. Để bật, token cần quyền **Account > D1 > Edit**:

1. `npx wrangler@4 d1 create cat-in-office-chaos`
2. Mở dòng `d1_databases` ở phần trên của `wrangler.jsonc`, điền `database_id`.
3. `npx wrangler@4 d1 migrations apply cat-in-office-chaos --remote --env=""`
4. `npm run deploy`
