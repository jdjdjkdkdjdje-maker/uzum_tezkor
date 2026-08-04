# Uzum Tezkor — to'liq platforma paketi

Bu arxiv sizda mavjud bo'lgan barcha qismlarni bitta joyga yig'ilgan holda o'z ichiga oladi:
backend, admin panel, restoran paneli, va mijoz ilovasining ikkita versiyasi (Flutter + Web/HTML).

## 📁 Tarkib

| Papka | Nima | Texnologiya | Port |
|---|---|---|---|
| `backend/` | Asosiy API — foydalanuvchilar, restoranlar, buyurtmalar, to'lovlar va h.k. | NestJS + PostgreSQL | **3000** |
| `admin-panel/` | Super Admin paneli (platformani boshqarish) | Next.js | **3001** |
| `restaurant-panel/` | Restoran egalari uchun kabinet (menyu, buyurtmalar, ish vaqti) | Next.js | **3100** |
| `customer-app-flutter/` | Mijoz mobil ilovasi (Android/iOS) | Flutter | — |
| `customer-app-web/` | Mijoz ilovasining bitta-HTML-fayllik veb-versiyasi | Vanilla JS | — (fayl sifatida ochiladi) |

Barcha frontendlar bitta backendga ulanadi: `http://localhost:3000/api/v1`.

## 🚀 Ishga tushirish tartibi

**1. Avval backend:**
```bash
cd backend
cp .env.example .env
# .env faylida DB_* qiymatlarini sozlang
npm install
npm run migration:run   # yoki schema.sql ni to'g'ridan-to'g'ri bazaga import qiling
npm run start:dev
```
Swagger hujjatlari: `http://localhost:3000/api/v1/docs`

**2. Admin panel:**
```bash
cd admin-panel
cp .env.example .env
npm install
npm run dev   # http://localhost:3001
```

**3. Restoran paneli:**
```bash
cd restaurant-panel
cp .env.example .env
npm install
npm run dev   # http://localhost:3100
```

**4. Mijoz ilovasi — Web (eng tezkor sinov uchun):**
`customer-app-web/index.html` faylini brauzerda oching. Hech qanday build/npm kerak emas.
Login sahifasida "Backend manzili" maydonidan API manzilini kerak bo'lsa o'zgartiring.

**5. Mijoz ilovasi — Flutter (Android/iOS uchun):**
```bash
cd customer-app-flutter
flutter pub get
flutter run --dart-define=API_BASE_URL=http://10.0.2.2:3000/api/v1   # Android emulyator
```

## 🔗 Qismlar orasidagi bog'liqlik

- `restaurant-panel` ishlashi uchun `backend/src/modules/restaurants/` ichidagi
  `GET /restaurants/mine/current` va `PUT /restaurants/:id/working-hours`
  endpointlari **shart** — ular ushbu paketdagi backendga allaqachon qo'shilgan.
- `customer-app-web` va `customer-app-flutter` bir xil backend endpointlaridan
  foydalanadi (auth, restaurants, products, orders, addresses, payments) —
  ikkalasi ham bir xil ma'lumotlar bazasiga ulanib, bir-birining buyurtmalarini
  real vaqtda ko'rishi mumkin.
- `admin-panel` orqali yaratilgan bannerlar/promo kodlar barcha mijoz
  ilovalarida (web va Flutter) avtomatik ko'rinadi.

## ⚠️ Hozircha yo'q / soddalashtirilgan qismlar

- **Kuryer mobil ilovasi** — hali qurilmagan.
- **AI tavsiya tizimi, 3 tilli lokalizatsiya (uz/ru/en)** — backend darajasida
  asos bor, lekin to'liq ishlab chiqilmagan.
- **Real vaqtli xarita/kuryer joylashuvi** — web versiyada 15 soniyalik
  polling bilan almashtirilgan; Flutter versiyada Socket.IO orqali struktura
  tayyor, lekin backend gateway to'liq sinovdan o'tkazilmagan.
- **Google/Apple ijtimoiy kirish** — ikkala ilovada ham UI tayyor, lekin
  native SDK ulanishi (google_sign_in, sign_in_with_apple) talab qiladi.

Savol yoki keyingi bosqich (kuryer ilovasi, AI, to'lov provayderlarini
ulash) kerak bo'lsa — ayting, davom ettiramiz.
