# 🏥 Prediksi Risiko Stunting pada Neonatus — Web Dashboard

> **Tesis Magister Ilmu Komputer**  
> Analisis Komparatif Algoritma K-Nearest Neighbors (KNN), Naïve Bayes, dan Support Vector Machine (SVM)  
> dalam Prediksi Risiko Stunting pada Neonatus Berbasis Data Ibu Hamil

**Peneliti:** Putu Dodik Sukma Indranata (NIM: 2429101021)  
**Institusi:** Program Pascasarjana — Universitas Pendidikan Ganesha  
**Pembimbing I:** Dr. Ir. I Made Gede Sunarya, S.Kom., M.Cs.  
**Pembimbing II:** Dr. Putu Hendra Suputra, S.Kom., M.Cs.

---

## 📁 Struktur Direktori

```
tesis-stunting-app/
│
├── backend/
│   ├── main.py                  ← Server FastAPI (REST API)
│   └── models/                  ← Folder untuk file .pkl
│       ├── model_knn_best.pkl
│       ├── model_nb_best.pkl
│       ├── model_svm_best.pkl
│       ├── label_encoder.pkl
│       ├── feature_names.pkl
│       └── hasil_komparasi.csv
│
├── frontend/
│   └── index.html               ← Single Page Application (Dashboard)
│
├── requirements.txt             ← Dependensi Python
├── README.md                    ← Dokumentasi ini
└── venv/                        ← Virtual environment (dibuat saat setup)
```

---

## ⚙️ Panduan Setup & Menjalankan Aplikasi

### Prasyarat

- **Python 3.9+** (disarankan 3.10 atau 3.11)
- **pip** (package manager Python)
- **Browser modern** (Chrome, Firefox, Edge)
- **File `.pkl`** hasil training dari notebook Tahap 1

---

### Langkah 1 — Clone / Download Proyek

Letakkan folder `tesis-stunting-app/` di lokasi yang mudah diakses.

```bash
cd tesis-stunting-app
```

---

### Langkah 2 — Buat Virtual Environment

#### Windows (Command Prompt)
```cmd
python -m venv venv
venv\Scripts\activate
```

#### Windows (PowerShell)
```powershell
python -m venv venv
.\venv\Scripts\Activate.ps1
```

#### macOS / Linux
```bash
python3 -m venv venv
source venv/bin/activate
```

Setelah aktif, Anda akan melihat `(venv)` di awal baris terminal.

---

### Langkah 3 — Install Dependensi

```bash
pip install -r requirements.txt
```

Verifikasi instalasi:
```bash
python -c "import fastapi; import sklearn; import imblearn; print('Semua library OK!')"
```

---

### Langkah 4 — Tempatkan File Model (.pkl)

Salin file-file berikut dari hasil training notebook Tahap 1
ke dalam folder `backend/models/`:

```
backend/models/
├── model_knn_best.pkl         ← Pipeline KNN (SMOTE + Scaler + KNN)
├── model_nb_best.pkl          ← Pipeline NB (SMOTE + Scaler + GaussianNB)
├── model_svm_best.pkl         ← Pipeline SVM (SMOTE + Scaler + SVM)
├── label_encoder.pkl          ← LabelEncoder untuk decode prediksi
├── feature_names.pkl          ← Daftar 7 nama fitur
└── hasil_komparasi.csv        ← Tabel metrik evaluasi (opsional)
```

> **Penting:** Jika file `hasil_komparasi.csv` tersedia, endpoint
> `/api/metrics` akan membaca data langsung dari file tersebut.
> Jika tidak, API akan menggunakan data dummy yang sudah
> disediakan di kode — Anda bisa menggantinya nanti.

---

### Langkah 5 — Jalankan Server Backend (FastAPI)

```bash
cd backend
uvicorn main:app --reload --host 0.0.0.0 --port 8000
```

Anda akan melihat output:
```
  MEMUAT MODEL MACHINE LEARNING...
  ✅ Model KNN dimuat.
  ✅ Model Naïve Bayes dimuat.
  ✅ Model SVM dimuat.
  ✅ Label Encoder dimuat.
  ✅ Feature names dimuat: ['Umur', 'Paritas', ...]
  SEMUA MODEL BERHASIL DIMUAT — SERVER SIAP 🚀

INFO:     Uvicorn running on http://0.0.0.0:8000
```

**Verifikasi API:**
- Buka browser → `http://localhost:8000` → pesan selamat datang
- Buka `http://localhost:8000/docs` → Swagger UI (dokumentasi interaktif)
- Buka `http://localhost:8000/api/metrics` → JSON metrik evaluasi

---

### Langkah 6 — Buka Frontend (Dashboard)

Buka file `frontend/index.html` langsung di browser:

#### Opsi A: Double-click
Cukup klik dua kali file `frontend/index.html` di file explorer.

#### Opsi B: Terminal
```bash
# Windows
start frontend\index.html

# macOS
open frontend/index.html

# Linux
xdg-open frontend/index.html
```

#### Opsi C: Live Server (VS Code)
1. Install extension **Live Server** di VS Code
2. Klik kanan `frontend/index.html` → "Open with Live Server"

Dashboard akan otomatis mengambil data dari `http://localhost:8000`.

---

## 🔌 Endpoint API

| Method | Endpoint | Deskripsi |
|--------|----------|-----------|
| `GET` | `/` | Pesan selamat datang |
| `GET` | `/docs` | Swagger UI (dokumentasi interaktif) |
| `GET` | `/api/metrics` | Metrik evaluasi 3 algoritma |
| `GET` | `/api/confusion-matrix` | Confusion matrix 3×3 per model |
| `GET` | `/api/model-info` | Informasi penelitian & model |
| `POST` | `/api/predict?model_choice=svm` | Prediksi risiko stunting |

### Contoh Request Prediksi (cURL)

```bash
curl -X POST "http://localhost:8000/api/predict?model_choice=svm" \
     -H "Content-Type: application/json" \
     -d '{
           "umur": 22,
           "paritas": 0,
           "jarak_kehamilan": 0,
           "tinggi_badan": 148,
           "berat_badan": 45,
           "lila": 22.5,
           "hb": 9.5
         }'
```

---

## 🎨 Fitur Dashboard

| Fitur | Deskripsi |
|-------|-----------|
| **Stats Strip** | Ringkasan dataset, model terbaik, dan metode validasi |
| **Grouped Bar Chart** | Perbandingan Accuracy, Precision, Recall, F1-Score |
| **Radar Chart** | Profil kinerja multidimensi ketiga algoritma |
| **Tabel Metrik** | Detail CV mean ± std dan metrik per algoritma |
| **Confusion Matrix** | Visualisasi 3×3 interaktif dengan warna intensitas |
| **Form Prediksi** | Input 7 fitur ibu hamil → prediksi real-time |
| **Interpretasi Klinis** | Penjelasan hasil prediksi sesuai konteks kesehatan |

---

## 🔧 Mengganti Data Dummy dengan Data Asli

### Metrik Evaluasi
Letakkan file `hasil_komparasi.csv` (output notebook Tahap 1) di `backend/models/`.
Format kolom yang diharapkan:

```csv
Algoritma,Accuracy,Precision (Weighted),Recall (Weighted),F1-Score (Weighted),Mean CV Accuracy,Std CV Accuracy
KNN,0.9184,0.9201,0.9184,0.9178,0.9050,0.0312
Naïve Bayes,0.8730,0.8785,0.8730,0.8712,0.8640,0.0285
SVM,0.9328,0.9345,0.9328,0.9319,0.9215,0.0298
```

### Confusion Matrix
Edit fungsi `_load_confusion_matrices()` di `backend/main.py` —
ganti angka matriks dengan output dari notebook Anda.

---

## ❓ Troubleshooting

| Masalah | Solusi |
|---------|--------|
| `ModuleNotFoundError: No module named 'imblearn'` | Pastikan `pip install imbalanced-learn` di venv yang sama |
| Dashboard kosong / error fetch | Pastikan server FastAPI berjalan di port 8000 |
| CORS error di console browser | Middleware CORS sudah dikonfigurasi untuk `allow_origins=["*"]` |
| Model gagal dimuat | Periksa file `.pkl` ada di `backend/models/` |
| `TypeError` saat prediksi | Pastikan versi `scikit-learn` dan `imbalanced-learn` sama dengan saat training |

---

## 📚 Teknologi yang Digunakan

| Komponen | Teknologi |
|----------|-----------|
| **Backend** | Python 3.x, FastAPI, Uvicorn, Scikit-learn, Imbalanced-learn, Joblib |
| **Frontend** | HTML5, TailwindCSS (CDN), Chart.js, Vanilla JavaScript |
| **ML Pipeline** | StandardScaler + SMOTE + (KNN / GaussianNB / SVM) via `imblearn.pipeline` |
| **Validasi** | Stratified 10-Fold Cross-Validation + GridSearchCV |

---

*© 2026 — Putu Dodik Sukma Indranata | Program Pascasarjana Undiksha*
