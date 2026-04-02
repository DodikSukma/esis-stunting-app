# 🏥 Panduan Setup React Frontend v2.0 — Prediksi Stunting Neonatus

> **Revisi v2.0** — Component-Based Architecture, 3 halaman, foto profil, penjelasan metodologi lengkap

---

## Arsitektur Komponen (20 komponen dalam 1 file)

```
App.jsx
├── GlobalStyles          ← Font imports & keyframes
├── Navbar                ← 3 menu: Materi, Dashboard, Uji Coba Prediksi
├── Footer
├── UI Primitives (7)
│   ├── SectionCard       ← Card wrapper reusable
│   ├── IconBadge         ← Ikon dalam badge berwarna
│   ├── StatCard          ← Kartu statistik ringkas
│   ├── MedicalLoader     ← Loading ECG animation
│   ├── ErrorState        ← Error display
│   ├── CustomTooltip     ← Tooltip Recharts
│   └── ExplanationCard   ← Card penjelasan metodologi
├── Domain Components (6)
│   ├── ComparisonChart   ← Bar/Radar chart (Recharts)
│   ├── MetricTable       ← Tabel metrik per algoritma
│   ├── ConfusionMatrix   ← Grid 3×3 interaktif
│   ├── CVDetailRings     ← Donut chart SVG animasi
│   ├── PredictionForm    ← Form 7 input + slider Hb
│   └── PredictionResult  ← Display hasil prediksi
├── Pages (3)
│   ├── PageMateriTesis   ← Menu 1 (default) — Landing page
│   ├── PageDashboard     ← Menu 2 — Visualisasi kinerja
│   └── PagePrediksi      ← Menu 3 — Uji coba prediksi baru
└── Hooks (1)
    └── useFetch          ← Custom hook untuk API calls
```

---

## Prasyarat

- **Node.js 18+** (`node -v`)
- **npm 9+** (`npm -v`)
- **Server FastAPI** berjalan di `localhost:8000`
- **File `profil.png`** (foto profil peneliti) — taruh di folder `public/`

---

## Setup Cepat (Copy-Paste)

```bash
# 1. Buat proyek Vite + React
npm create vite@latest tesis-stunting-frontend -- --template react
cd tesis-stunting-frontend

# 2. Install semua dependensi
npm install tailwindcss @tailwindcss/vite recharts lucide-react
```

---

## Konfigurasi

### File: `vite.config.js`

```js
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
  ],
})
```

### File: `src/index.css`

Ganti SELURUH isinya dengan:

```css
@import "tailwindcss";
```

### File: `src/App.jsx`

Ganti SELURUH isinya dengan kode dari file **App.jsx** yang telah dibuat.

### File: `public/profil.png`

Taruh foto profil peneliti (Putu Dodik S.I.) di folder `public/`.
Jika tidak ada, sistem akan menampilkan fallback avatar otomatis.

---

## Jalankan

```bash
npm run dev
```

Buka `http://localhost:5173/`

---

## Halaman yang Tersedia

| Menu | Halaman | Konten |
|------|---------|--------|
| 1 (default) | Materi & Metodologi | Hero + profil.png, latar belakang, 7 parameter + justifikasi klinis lengkap, pipeline KDD, penjelasan SMOTE/10-Fold/GridSearch, temuan utama |
| 2 | Dashboard Visualisasi | Stats, Bar/Radar chart, tabel metrik, confusion matrix 3×3, CV donut rings |
| 3 | Uji Coba Prediksi | Form 7 input, slider Hb + indikator anemia, pilih model, hasil + probabilitas + interpretasi klinis |

---

## Troubleshooting

| Masalah | Solusi |
|---------|--------|
| Tailwind classes tidak bekerja | Pastikan install `@tailwindcss/vite`, edit `vite.config.js`, `index.css` = `@import "tailwindcss"` |
| Foto profil tidak muncul | Taruh `profil.png` di folder `public/`, bukan `src/` |
| Dashboard kosong | Pastikan FastAPI berjalan di port 8000 |
| Prediksi gagal | Cek console browser untuk error, pastikan endpoint `/api/predict` aktif |

---

## Build Production

```bash
npm run build
# Output: dist/
```

---

*© 2026 — Putu Dodik Sukma Indranata | Program Pascasarjana Undiksha*