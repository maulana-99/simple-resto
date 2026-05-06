# UI Design System — Sistem Pemesanan Restaurant
**Orange · White · Black — Modern Minimalist**

> Dokumen ini adalah panduan desain UI untuk aplikasi web restaurant dengan 3 dashboard: Customer, Kasir, dan Dapur.

---

## Daftar Isi

1. [Visual Style](#1-visual-style)
2. [Color System](#2-color-system)
3. [Typography](#3-typography)
4. [Spacing & Layout](#4-spacing--layout)
5. [Border Radius](#5-border-radius)
6. [Components](#6-components)
7. [Interaction & Animation](#7-interaction--animation)
8. [Dashboard Specification](#8-dashboard-specification)
9. [Accessibility](#9-accessibility)
10. [Branding Feel](#10-branding-feel)

---

## 1. Visual Style

| Prinsip | Deskripsi |
|---|---|
| Pendekatan | Modern minimalis — clean, tidak ramai, whitespace cukup |
| Background | Dominan putih `#FFFFFF` sebagai kanvas utama |
| Accent | Orange sebagai satu-satunya warna highlight (CTA, active state) |
| Text | Hitam / dark gray untuk kontras tinggi |
| Tambahan | Hindari warna dekoratif. Hanya 3 warna utama + grayscale + semantic |

---

## 2. Color System

### 2.1 Primary — Orange

| Token | Hex | Penggunaan |
|---|---|---|
| `orange-50` | `#FFF7ED` | Background ringan, hover area |
| `orange-100` | `#FFEDD5` | Focus ring, badge background |
| `orange-400` | `#FB923C` | Hover state button primary |
| `orange-500` ★ | `#F97316` | **Main primary** — button, link aktif, icon |
| `orange-600` | `#EA580C` | Pressed/active state |
| `orange-800` | `#9A3412` | Text pada background orange terang |

### 2.2 Neutral — Dark / Gray

| Token | Hex | Penggunaan |
|---|---|---|
| `gray-50` | `#F9FAFB` | Background halaman, metric card |
| `gray-100` | `#F3F4F6` | Background input disabled, table header |
| `gray-300` | `#D1D5DB` | Border default, divider |
| `gray-500` | `#6B7280` | Teks sekunder, label, placeholder |
| `gray-700` | `#374151` | Body text utama |
| `gray-800` | `#1F2937` | Heading, elemen penting |
| `gray-900` ★ | `#111827` | **Main dark** — navbar, sidebar, heading H1 |

### 2.3 Semantic Colors

| Token | Hex | Penggunaan |
|---|---|---|
| `green-100` | `#DCFCE7` | Badge background Ready |
| `green-700` | `#15803D` | Badge text Ready |
| `blue-100` | `#DBEAFE` | Badge background Confirmed |
| `blue-700` | `#1D4ED8` | Badge text Confirmed |
| `yellow-100` | `#FEF9C3` | Badge background Preparing |
| `yellow-700` | `#A16207` | Badge text Preparing |
| `red-100` | `#FEE2E2` | Badge background Cancelled / error |
| `red-700` | `#B91C1C` | Badge text Cancelled / error |

### 2.4 Background Layers

```
Page background    → #F9FAFB (gray-50)
Surface / Card     → #FFFFFF (white)
Navbar / Sidebar   → #111827 (gray-900)
Input background   → #FFFFFF
```

---

## 3. Typography

**Font Family:** `Inter` (Google Fonts) — fallback: `system-ui, -apple-system, sans-serif`

### Hierarki

| Level | Size | Weight | Color | Penggunaan |
|---|---|---|---|---|
| H1 | 28px | 600 | `#111827` | Judul halaman utama |
| H2 | 22px | 600 | `#111827` | Judul seksi / panel |
| H3 | 18px | 500 | `#1F2937` | Sub-judul komponen |
| Body | 15px | 400 | `#374151` | Teks konten utama |
| Small | 13px | 400 | `#6B7280` | Label, metadata, teks pendukung |
| Caption | 11px | 600 | `#6B7280` | Uppercase label, kolom tabel |
| Link | 15px | 400 | `#F97316` | Tautan aktif (underline offset 3px) |

### Aturan Tipografi

- Line height body: `1.6–1.7`
- Letter spacing caption: `0.08em`, selalu `text-transform: uppercase`
- Tidak menggunakan font weight di luar `400` dan `500–600`
- Heading tidak pernah berwarna orange — selalu hitam/dark gray

---

## 4. Spacing & Layout

### 4.1 Spacing Scale

| Token | Nilai | Penggunaan |
|---|---|---|
| `space-xs` | 4px | Padding icon, gap sangat kecil |
| `space-sm` | 8px | Gap antar elemen kecil |
| `space-md` | 12px | Gap antar komponen |
| `space-lg` | 16px | Padding card internal |
| `space-xl` | 24px | Padding section |
| `space-2xl` | 32px | Margin antar section besar |
| `space-3xl` | 48px | Page margin, hero padding |

### 4.2 Grid System

- **12 column grid**
- Gutter: `24px`
- Max content width: `1280px`
- Layout dashboard: Sidebar `200px` fixed + content area fluid

### 4.3 Responsive Breakpoints

| Breakpoint | Width | Layout |
|---|---|---|
| Mobile | `< 768px` | Single column, hamburger menu |
| Tablet | `768px – 1024px` | 2 kolom, sidebar collapsible |
| Desktop | `> 1024px` | Full sidebar + multi-column content |

---

## 5. Border Radius

| Token | Nilai | Penggunaan |
|---|---|---|
| `radius-sm` | 4px | Badge, tag kecil |
| `radius-md` | 6px | Input, dropdown |
| `radius-base` | 8px | Button, form element |
| `radius-lg` | 12px | Card, modal, panel |
| `radius-pill` | 9999px | Badge status, avatar |

---

## 6. Components

### 6.1 Button

#### Varian

| Varian | Background | Text | Border | Hover |
|---|---|---|---|---|
| Primary | `#F97316` | White | — | `#EA580C` |
| Outline | Transparent | `#F97316` | `#F97316` 1.5px | `#FFF7ED` bg |
| Ghost | Transparent | `#374151` | `#D1D5DB` 1.5px | `#F9FAFB` bg |
| Danger | `#EF4444` | White | — | `#DC2626` |

#### Ukuran

| Size | Font | Padding | Penggunaan |
|---|---|---|---|
| Small | 13px | `6px 14px` | Action sekunder, tabel |
| Medium | 14px | `9px 20px` | Aksi umum |
| Large | 15px | `11px 28px` | CTA utama, hero |

#### Aturan Button

- Selalu gunakan `transition: all 0.18s ease`
- Disabled state: `opacity: 0.4`, `cursor: not-allowed`
- Icon dalam button: `font-size: 16px`, gap `6px`
- Tidak pernah menggunakan button dengan warna selain 4 varian di atas

---

### 6.2 Badge / Status

| Status | Background | Text | Penggunaan |
|---|---|---|---|
| Pending | `#FFEDD5` | `#EA580C` | Pesanan baru masuk |
| Confirmed | `#DBEAFE` | `#1D4ED8` | Dikonfirmasi kasir |
| Preparing | `#FEF9C3` | `#A16207` | Sedang dimasak |
| Ready | `#DCFCE7` | `#15803D` | Siap disajikan |
| Completed | `#F3F4F6` | `#374151` | Selesai |
| Cancelled | `#FEE2E2` | `#B91C1C` | Dibatalkan |

Semua badge: `border-radius: 9999px`, `font-size: 11px`, `font-weight: 600`, `padding: 3px 10px`

---

### 6.3 Card

```
Background   : #FFFFFF
Border       : 1px solid #E5E7EB
Border radius: 12px (radius-lg)
Padding      : 20px
Shadow       : tidak ada (flat design)
```

Varian card:
- **Default** — border `#E5E7EB`
- **Accent** — tambah `border-left: 3px solid #F97316`
- **Metric** — background `#F9FAFB`, tanpa border, untuk stat angka

---

### 6.4 Navbar

```
Background   : #111827 (dark)
Height       : 52px
Padding      : 0 20px
Brand logo   : putih, dot orange #F97316
Nav link     : #9CA3AF default → #FFFFFF hover
Active link  : #FB923C text + rgba(249,115,22,0.12) background
Avatar       : 30px circle, background orange, inisial putih
```

---

### 6.5 Sidebar

```
Width        : 200px (fixed desktop), collapsible mobile
Background   : #111827
Padding      : 16px 12px
Item default : #9CA3AF text, transparent bg
Item hover   : #FFFFFF text, rgba(255,255,255,0.07) bg
Item active  : #FB923C text, rgba(249,115,22,0.13) bg
Brand        : putih 14px/700
```

---

### 6.6 Form Elements

#### Input / Select / Textarea

```
Border       : 1.5px solid #D1D5DB
Border radius: 8px
Padding      : 9px 12px
Font size    : 14px
Color        : #111827
Background   : #FFFFFF

Focus state  :
  border-color : #F97316
  box-shadow   : 0 0 0 3px #FFEDD5

Error state  :
  border-color : #EF4444
  error text   : #EF4444, 12px

Disabled state:
  background   : #F3F4F6
  opacity      : 0.6
```

#### Label

```
Font size    : 13px
Font weight  : 500
Color        : #374151
Margin bottom: 5px
```

#### Help text

```
Font size    : 12px
Color        : #6B7280
```

---

### 6.7 Table

```
Header:
  background   : #F9FAFB
  font size    : 11px
  font weight  : 600
  color        : #6B7280
  text-transform: uppercase
  letter-spacing: 0.06em
  border-bottom: 1.5px solid #F3F4F6

Row:
  padding      : 11px 12px
  border-bottom: 1px solid #F3F4F6
  color        : #1F2937

Row hover:
  background   : #FFF7ED (orange-50)

Last row     : tidak ada border bottom
```

---

### 6.8 Modal

```
Overlay      : rgba(17,24,39,0.55)
Modal bg     : #FFFFFF
Border radius: 12px
Padding      : 24px
Max width    : 480px

Header       : title 15px/600 + tombol close (26px circle, bg gray-100)
Body         : 13px, color #6B7280, line-height 1.6
Footer       : flex row, justify-content: flex-end, gap 8px

Tombol footer:
  - Batal  : Ghost button
  - Konfirm: Primary atau Danger sesuai aksi
```

---

### 6.9 Metric Card (Stat)

```
Background   : #F9FAFB
Border radius: 8px
Padding      : 16px
Label        : 12px, #6B7280, font-weight 500
Value        : 22px, #111827, font-weight 600
Delta        : 11px
  - Naik    : #16A34A
  - Turun   : #DC2626
```

---

## 7. Interaction & Animation

### 7.1 Transition

| Elemen | Duration | Easing |
|---|---|---|
| Button hover | 180ms | ease |
| Nav link hover | 150ms | ease |
| Input focus | 150ms | ease |
| Modal open | 200ms | ease-out |
| Sidebar collapse | 250ms | ease-in-out |

### 7.2 Hover Rules

- Button primary: background menjadi `orange-600`
- Button outline: background menjadi `orange-50`
- Table row: background menjadi `orange-50`
- Nav link: text menjadi putih, background subtle
- Card (jika clickable): `transform: translateY(-1px)` ringan

### 7.3 Active / Press

- Button: `transform: scale(0.98)` saat ditekan
- Sidebar item: state orange, persisten hingga navigasi berganti

### 7.4 Focus (Accessibility)

- Semua elemen interaktif harus memiliki visible focus ring
- Focus ring: `box-shadow: 0 0 0 3px #FFEDD5` (orange-100)
- Tidak pernah `outline: none` tanpa pengganti

### 7.5 Loading State

- Spinner kecil di dalam button (replace icon/text saat loading)
- Skeleton loader untuk tabel dan card yang sedang fetch data
- Warna skeleton: `#F3F4F6` animate gradient ringan

---

## 8. Dashboard Specification

### 8.1 Screen Customer

**Tujuan:** Pemesanan mandiri tanpa bantuan kasir

| Halaman | Komponen Utama |
|---|---|
| Beranda Menu | Grid menu per kategori, card item (gambar + nama + harga + tombol tambah) |
| Keranjang | List item + quantity control + notes per item + subtotal |
| Checkout | Pilihan metode pembayaran (tunai / kartu / QRIS) + ringkasan pesanan |
| Konfirmasi | Kode order + status awal "Pending" |

**Aturan akses:**
- Hanya bisa membuat pesanan baru
- Tidak bisa mengubah atau membatalkan pesanan yang sudah dikirim

---

### 8.2 Dashboard Kasir

**Tujuan:** Manajemen pesanan dan pembayaran penuh

| Halaman | Komponen Utama |
|---|---|
| Dashboard | Metric card (pesanan hari ini, pendapatan, antrian aktif) + tabel pesanan terkini |
| Daftar Pesanan | Tabel semua pesanan + filter status + aksi (edit, cancel, bayar) |
| Buat Pesanan | Form manual — pilih menu, quantity, metode bayar, catatan |
| Edit Pesanan | Ubah item, quantity, notes dalam pesanan yang sudah ada |
| Pembayaran | Konfirmasi metode + input nominal + cetak struk |

**Aturan akses:**
- Full CRUD pada ORDER dan ORDER_ITEM
- Bisa cancel seluruh order maupun per item
- Satu-satunya yang bisa memproses pembayaran

---

### 8.3 Dashboard Dapur

**Tujuan:** Pantau dan update status masakan

| Halaman | Komponen Utama |
|---|---|
| Antrian Masak | Card per pesanan dengan list item + status + catatan customer |
| Update Status | Tombol ubah status: Confirmed → Preparing → Ready |
| Cancel Item | Form cancel item dengan alasan + nama bahan habis |

**Aturan akses:**
- Hanya bisa update status order dan item
- Bisa cancel item (bukan seluruh order) jika bahan habis
- Tidak bisa mengubah detail pesanan (item, harga, quantity)

---

## 9. Accessibility

### 9.1 Kontras Warna (WCAG AA)

| Kombinasi | Rasio | Status |
|---|---|---|
| Orange `#F97316` on White | 3.1:1 | ✓ AA (large text) |
| Gray-900 `#111827` on White | 16.1:1 | ✓ AAA |
| Gray-700 `#374151` on White | 9.7:1 | ✓ AAA |
| White on Orange `#F97316` | 3.1:1 | ✓ AA (button text) |
| Orange-800 `#9A3412` on Orange-50 | 6.4:1 | ✓ AA |

### 9.2 Aturan Aksesibilitas

- Semua form input wajib memiliki `<label>` yang terhubung
- Icon-only button wajib memiliki `aria-label`
- Modal wajib memiliki `role="dialog"` dan `aria-modal="true"`
- Status badge wajib tidak hanya mengandalkan warna (tambahkan teks)
- Tab order mengikuti urutan visual dari atas ke bawah, kiri ke kanan
- Minimum target area sentuh: `44px × 44px` (mobile)

---

## 10. Branding Feel

### Kata Kunci

> **Modern · Tegas · Cepat · Profesional · Bersih**

### Prinsip Desain

- **Whitespace is intentional** — ruang kosong bukan pemborosan, tapi kejelasan
- **Orange speaks action** — setiap elemen orange harus mendorong tindakan
- **Dark anchors hierarchy** — hitam/dark gray memberi bobot visual pada informasi penting
- **No decoration without function** — tidak ada elemen visual yang tidak memiliki tujuan

### Yang Harus Dihindari

- Gradien warna-warni
- Shadow berlebihan (flat UI)
- Lebih dari 3 warna utama per halaman
- Animasi yang mengganggu atau lambat (> 300ms)
- Teks terlalu kecil (< 11px)
- Placeholder sebagai pengganti label

---

## Lampiran — Token Ringkasan

```css
:root {
  /* Primary */
  --color-primary:        #F97316;
  --color-primary-hover:  #EA580C;
  --color-primary-light:  #FFF7ED;
  --color-primary-ring:   #FFEDD5;

  /* Neutral */
  --color-text-primary:   #111827;
  --color-text-body:      #374151;
  --color-text-muted:     #6B7280;
  --color-border:         #E5E7EB;
  --color-border-light:   #F3F4F6;
  --color-bg-page:        #F9FAFB;
  --color-bg-surface:     #FFFFFF;
  --color-bg-dark:        #111827;

  /* Radius */
  --radius-sm:   4px;
  --radius-md:   6px;
  --radius-base: 8px;
  --radius-lg:   12px;

  /* Spacing */
  --space-xs:   4px;
  --space-sm:   8px;
  --space-md:   12px;
  --space-lg:   16px;
  --space-xl:   24px;
  --space-2xl:  32px;
  --space-3xl:  48px;

  /* Typography */
  --font-sans:    'Inter', system-ui, sans-serif;
  --text-h1:      28px;
  --text-h2:      22px;
  --text-h3:      18px;
  --text-body:    15px;
  --text-small:   13px;
  --text-caption: 11px;
}
```

---

*Dokumen ini adalah living document — update sesuai kebutuhan tim produk.*
*Versi 1.0 · April 2026*
