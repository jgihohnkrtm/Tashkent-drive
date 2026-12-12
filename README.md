# TASHKENT DRIVE 3.0.1

VALOR IT SERVICES — original 3D browser driving game.

## Ishga tushirish
Hech qanday npm, Python, Django yoki server talab qilinmaydi.
`index.html` faylini Chrome yoki Edge brauzerida oching.

## GitHub Pages
1. GitHub'da yangi `tashkent-drive` repository yarating. Bepul GitHub Pages uchun **Public** repository tanlanadi (kod hammaga ko‘rinadi).
2. ZIP ichidagi fayllarni repository asosiy papkasiga yuklang: index.html, style.css, core.js, game.js, README.md, .nojekyll va tests papkasi.
3. Repository -> Settings -> Pages -> Build and deployment -> Source: Deploy from a branch.
4. Branch: main, folder: / (root), Save.
5. Pages sahifasida GitHub bergan link orqali o‘yinni oching.

## Lokal test
```sh
node tests/core.test.cjs
```

## Boshqaruv
W/S — oldinga/orqaga, A/D — burilish, Space — tormoz,
C — kamera, G — garaj, M — xarita, Q/E — pavarotnik,
X — avariya chirog‘i, L — faralar, H — signal, R — reset, Esc — pauza.
B — faqat yopiq virtual arena qo‘l tormozi.

WebGL mavjud bo‘lmasa Canvas grafik rejimi avtomatik ishlaydi.
Manzilga `?renderer=canvas` qo‘shib ham muqobil grafik rejimini tanlash mumkin.
Progress brauzer localStorage'ida saqlanadi. Boshqa domenda eski progress avtomatik ko‘chmaydi.
