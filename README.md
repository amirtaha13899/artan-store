# ARTAN — فروشگاه اینترنتی آرتان

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](./LICENSE)

> یک فروشگاه اینترنتی فوق‌حرفه‌ای با هویت بصری ایرانی، طراحی منحصربه‌فرد و امکانات واقعی.

---

## 📖 معرفی پروژه

**آرتان (ARTAN)** یک فروشگاه اینترنتی چندمنظوره است که با هدف ارائه تجربه خریدی مدرن، معتبر و لوکس طراحی شده است. این پروژه به عنوان اولین نمونه‌کار رسمی برای انتشار در GitHub و LinkedIn آماده شده است.

تمام رابط کاربری به صورت **۱۰۰٪ فارسی و راست‌چین (RTL)** پیاده‌سازی شده و از فونت حرفه‌ای Vazirmatn استفاده می‌کند.

---

## ✨ امکانات

### فروشگاه
- صفحه اصلی با بنر بزرگ، دسته‌بندی‌ها، پیشنهادهای ویژه و جدیدترین محصولات
- فروشگاه با فیلتر قیمت، برند، دسته‌بندی و مرتب‌سازی
- جست‌وجوی محصولات
- صفحه جزئیات محصول با گالری تصاویر، مشخصات فنی و نظرات
- محصولات مشابه

### سبد خرید و سفارش
- افزودن، حذف و تغییر تعداد محصولات
- محاسبه خودکار مبلغ و تخفیف
- کد تخفیف (درصدی و مبلغی)
- ثبت سفارش با محیط پرداخت آزمایشی
- تاریخچه سفارش‌ها

### حساب کاربری
- ثبت‌نام و ورود (Supabase Auth)
- پروفایل و ویرایش اطلاعات
- مدیریت آدرس‌ها
- علاقه‌مندی‌ها
- خروج از حساب

### پنل مدیریت
- داشبورد با آمار فروش، کاربران و سفارش‌ها
- مدیریت محصولات (افزودن، ویرایش، حذف)
- مدیریت سفارش‌ها و تغییر وضعیت
- مدیریت کاربران

### طراحی و تجربه کاربری
- هویت بصری اختصاصی برند آرتان
- انیمیشن‌های ظریف با Framer Motion
- طراحی واکنش‌گرا (موبایل، تبلت، دسکتاپ)
- تاریخ شمسی و قیمت به تومان با جداکننده هزارگان

---

## 🛠 تکنولوژی‌ها

**Frontend**
- React 19
- TypeScript
- Vite
- Tailwind CSS v4
- React Router v6
- Framer Motion
- Zustand
- Lucide React
- React Hot Toast

**Backend**
- Supabase (Auth + PostgreSQL + Storage)

**طراحی**
- Canva (گرافیک‌های برند)
- Figma (طراحی رابط کاربری)

---

## 📁 ساختار پروژه

```
artan/
├── public/
│   └── favicon.svg
├── src/
│   ├── components/
│   │   ├── ui/            # کامپوننت‌های پایه (Button, Input, Badge, ...)
│   │   ├── layout/        # Header, Footer, CartDrawer
│   │   └── product/       # ProductCard
│   ├── pages/
│   │   ├── Home.tsx
│   │   ├── Shop.tsx
│   │   ├── ProductDetail.tsx
│   │   ├── Cart.tsx
│   │   ├── Checkout.tsx
│   │   ├── Auth.tsx
│   │   ├── Profile.tsx
│   │   ├── Orders.tsx
│   │   ├── Favorites.tsx
│   │   ├── Addresses.tsx
│   │   └── admin/
│   │       └── Admin.tsx
│   ├── lib/
│   │   ├── supabase.ts
│   │   ├── api.ts
│   │   └── utils.ts
│   ├── store/
│   │   ├── cart.ts
│   │   └── auth.ts
│   ├── data/
│   │   └── mock.ts
│   ├── types/
│   │   └── index.ts
│   ├── App.tsx
│   ├── main.tsx
│   └── index.css
├── .env.example
├── package.json
├── vite.config.ts
└── README.md
```

---

## 🚀 نصب و اجرا

### پیش‌نیازها
- Node.js 18+
- npm یا yarn

### مراحل

```bash
# 1. کلون کردن مخزن
git clone https://github.com/amirtaha13899/artan-store.git
cd artan-store

# 2. نصب وابستگی‌ها
npm install

# 3. تنظیم متغیرهای محیطی
cp .env.example .env
# فایل .env را باز کنید و مقادیر Supabase را وارد کنید

# 4. اجرای پروژه
npm run dev
```

پروژه در آدرس `http://localhost:5173` اجرا می‌شود.

### بیلد برای تولید

```bash
npm run build
npm run preview
```

---

## 🗄 تنظیم Supabase

1. یک پروژه جدید در [Supabase](https://supabase.com) ایجاد کنید.
2. در بخش **Settings → API** مقادیر زیر را کپی کنید:
   - `Project URL`
   - `anon public key`
3. این مقادیر را در فایل `.env` وارد کنید:

```env
VITE_SUPABASE_URL=https://your-project-ref.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key
```

4. اسکیمای پایگاه داده را ایجاد کنید. جداول موردنیاز: categories, products, product_images, product_specs, addresses, cart_items, orders, order_items, reviews, favorites, banners, coupons به همراه ستون‌های اضافه به profiles (full_name, phone, role). تریگر handle_new_user و update_product_rating و RLS policies را فعال کنید. می‌توانید اسکیما را از داشبورد Supabase خود export بگیرید.

5. برای دسترسی مدیریتی، نقش کاربر را در جدول `profiles` به `admin` تغییر دهید.

> **نکته:** در صورت عدم تنظیم Supabase، پروژه در حالت آزمایشی (Demo Mode) با داده‌های نمونه اجرا می‌شود.

---

## 🎨 هویت بصری

### پالت رنگی

| نام | کد | کاربرد |
|-----|-----|--------|
| Primary | `#1a2744` | رنگ اصلی برند |
| Primary Light | `#2d3f6b` | حالت hover |
| Accent | `#c9a227` | طلایی، CTA |
| Background | `#faf9f6` | پس‌زمینه |
| Text | `#1a1a2e` | متن اصلی |

### فونت
- **Vazirmatn** (Google Fonts) — فونت اصلی فارسی

### طراحی‌های Canva
- [لوگوی اصلی](https://www.canva.com/api/design/eyJhbGciOiJkaXIiLCJlbmMiOiJBMjU2R0NNIiwiZXhwaXJ5IjoxODAwMzkwNjg0Mjk5fQ..PHaUDO4YjO6n4z2t.spamcimHe-GIWQ62EUZ1lx55T_Pj-pv8ziL4pF5ZVjmPDqbO8zPZrBk6isa6JNgx3-CbqNJw5uwEHXWxmEzcOhH73dzgP_vrf_BPJNnqKDCT18I.pfQr5GMXF63IteyGWEWwow/edit)
- [بنر اصلی](https://www.canva.com/api/design/eyJhbGciOiJkaXIiLCJlbmMiOiJBMjU2R0NNIiwiZXhwaXJ5IjoxODAwMzkwNjg0MzAxfQ..vdc6QMBjTlBmg9Z9.-SBi7yvQA9YWJbtTC3exaj9biArEXi543Sef88HitLj2RTPTjqB8-4br8ZDpjzgcNEwHor24GZGvgRAw0-TtcM09Et5Nw0Tp48sWQd8R3iIkAv8.tPa1Z3uvnuFs6fy86XXJoA/edit)
- [پست شبکه اجتماعی](https://www.canva.com/api/design/eyJhbGciOiJkaXIiLCJlbmMiOiJBMjU2R0NNIiwiZXhwaXJ5IjoxODAwMzkwNjg0MzMxfQ..Q9H2Br_BH45EDj-t.a0RSu9XwygMVgOLDPXphIVsFGbVTaP7lTndatter_LJeNfAPmNPXmraldjb8NyDtSDM8rSddOYH7yDqEck8cxOkrOE3I9FN8HMB25md5bHeqejY.Kk5tuCHaRES_ZQG9kVPVZw/edit)

---

## 📄 مجوز

این پروژه تحت مجوز [MIT](./LICENSE) منتشر شده است.

---

## 👤 توسعه‌دهنده

**امیر طاها** — [GitHub](https://github.com/amirtaha13899)

---

ساخته شده با ❤️ برای جامعه ایرانی