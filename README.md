# Shop sóc bay Úc miền Bắc

Website giới thiệu sản phẩm: sóc bay Úc (5 dòng), lồng và phụ kiện, thức ăn và thuốc thiết yếu.

## Trang web (HTML thuần, chạy trực tiếp)
- `index.html` – Trang chủ
- `dong-soc.html` – Các dòng sóc bay
- `cam-nang.html` – Cẩm nang nuôi sóc bay Úc
- `danh-muc.html` – Danh mục sản phẩm
- `assets/` – Icon Facebook, Zalo, TikTok, Messenger

Nút điện thoại dùng link `tel:0369400858` nên mở thẳng trình gọi điện trên điện thoại.

## Bản nguồn thiết kế
- `source/*.dc.html` và `source/canvas.json`: bản gốc trên Claude Design.
- `node scripts/build.js` tạo lại các file HTML ở thư mục gốc từ `source/`.

## Xuất bản trên GitHub Pages
Settings → Pages → Source: *Deploy from a branch* → Branch: `main`, thư mục `/ (root)`.
