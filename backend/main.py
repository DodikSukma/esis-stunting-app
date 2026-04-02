"""
╔══════════════════════════════════════════════════════════════════════╗
║  BACKEND — PREDIKSI RISIKO STUNTING PADA NEONATUS                  ║
║  FastAPI REST API                                                   ║
║                                                                     ║
║  Peneliti : Putu Dodik Sukma Indranata (NIM: 2429101021)           ║
║  Program  : Magister Ilmu Komputer — Pascasarjana Undiksha         ║
║                                                                     ║
║  Endpoints:                                                         ║
║    GET  /api/metrics           → Metrik komparasi 3 algoritma      ║
║    GET  /api/confusion-matrix  → Confusion matrix 3 algoritma      ║
║    POST /api/predict           → Prediksi risiko stunting          ║
║    GET  /api/model-info        → Informasi hyperparameter terbaik  ║
╚══════════════════════════════════════════════════════════════════════╝
"""

import os
import joblib
import numpy as np
import pandas as pd
from pathlib import Path
from contextlib import asynccontextmanager

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from typing import Dict, List, Optional


# ================================================================
# KONFIGURASI PATH
# ================================================================
BASE_DIR = Path(__file__).resolve().parent
MODELS_DIR = BASE_DIR / "models"


# ================================================================
# GLOBAL STATE — ditampung di dictionary agar bersih
# ================================================================
state: Dict = {
    "models": {},
    "label_encoder": None,
    "feature_names": None,
}


# ================================================================
# LIFESPAN — Load model saat server startup
# ================================================================
@asynccontextmanager
async def lifespan(app: FastAPI):
    """
    Memuat seluruh artefak .pkl saat server dimulai.
    Pendekatan lifespan (FastAPI ≥0.95) menggantikan @app.on_event
    yang sudah deprecated.
    """
    print("\n" + "=" * 60)
    print("  MEMUAT MODEL MACHINE LEARNING...")
    print("=" * 60)

    try:
        # --- Muat ketiga model pipeline (SMOTE + Scaler + Classifier) ---
        state["models"]["knn"] = joblib.load(MODELS_DIR / "model_knn_best.pkl")
        print("  ✅ Model KNN dimuat.")

        state["models"]["nb"] = joblib.load(MODELS_DIR / "model_nb_best.pkl")
        print("  ✅ Model Naïve Bayes dimuat.")

        state["models"]["svm"] = joblib.load(MODELS_DIR / "model_svm_best.pkl")
        print("  ✅ Model SVM dimuat.")

        # --- Muat LabelEncoder & nama fitur ---
        state["label_encoder"] = joblib.load(MODELS_DIR / "label_encoder.pkl")
        print("  ✅ Label Encoder dimuat.")

        state["feature_names"] = joblib.load(MODELS_DIR / "feature_names.pkl")
        print(f"  ✅ Feature names dimuat: {state['feature_names']}")

        print("=" * 60)
        print("  SEMUA MODEL BERHASIL DIMUAT — SERVER SIAP 🚀")
        print("=" * 60 + "\n")

    except FileNotFoundError as e:
        print(f"\n  ❌ GAGAL memuat model: {e}")
        print(f"     Pastikan file .pkl ada di: {MODELS_DIR}/")
        print("     Server tetap berjalan dengan data dummy.\n")

    yield  # Server berjalan di sini

    # Cleanup saat shutdown (opsional)
    state["models"].clear()
    print("\n🛑 Server dimatikan — model dibersihkan dari memori.")


# ================================================================
# INISIALISASI FASTAPI
# ================================================================
app = FastAPI(
    title="API Prediksi Risiko Stunting Neonatus",
    description=(
        "REST API untuk penelitian tesis: Analisis Komparatif "
        "KNN, Naïve Bayes, dan SVM dalam Prediksi Risiko Stunting "
        "pada Neonatus Berbasis Data Ibu Hamil."
    ),
    version="1.0.0",
    lifespan=lifespan,
)

# --- CORS Middleware ---
# Mengizinkan frontend HTML statis (file://) dan localhost
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],            # Untuk development; batasi di production
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# ================================================================
# PYDANTIC SCHEMAS
# ================================================================
class DataIbuHamil(BaseModel):
    """Schema input prediksi — 7 fitur ibu hamil."""
    umur: float = Field(..., ge=14, le=55, description="Usia ibu saat hamil (tahun)")
    paritas: float = Field(..., ge=0, le=15, description="Jumlah persalinan hidup sebelumnya")
    jarak_kehamilan: float = Field(..., ge=0, le=20, description="Jarak antar kehamilan (tahun)")
    tinggi_badan: float = Field(..., ge=120, le=200, description="Tinggi badan ibu (cm)")
    berat_badan: float = Field(..., ge=30, le=150, description="Berat badan saat hamil (kg)")
    lila: float = Field(..., ge=15, le=45, description="Lingkar Lengan Atas (cm)")
    hb: float = Field(..., ge=5, le=20, description="Kadar Hemoglobin (g/dL)")

    class Config:
        json_schema_extra = {
            "example": {
                "umur": 25,
                "paritas": 1,
                "jarak_kehamilan": 3,
                "tinggi_badan": 155,
                "berat_badan": 52,
                "lila": 24.5,
                "hb": 11.2,
            }
        }


class HasilPrediksi(BaseModel):
    """Schema output prediksi."""
    model: str
    prediksi: str
    probabilitas: Dict[str, float]
    confidence: float
    interpretasi: str


# ================================================================
# DATA METRIK — Baca dari hasil_komparasi.csv atau gunakan dummy
# ================================================================
def _load_metrics() -> Dict:
    """
    Membaca hasil_komparasi.csv jika tersedia.
    Jika tidak, gunakan data dummy realistis.
    """
    csv_path = MODELS_DIR / "hasil_komparasi.csv"

    if csv_path.exists():
        df = pd.read_csv(csv_path)
        # Normalisasi nama kolom
        df.columns = df.columns.str.strip()

        metrics = {}
        algo_map = {"KNN": "knn", "Naïve Bayes": "nb", "SVM": "svm"}

        for _, row in df.iterrows():
            algo_name = row["Algoritma"]
            key = algo_map.get(algo_name, algo_name.lower())
            metrics[key] = {
                "nama": algo_name,
                "accuracy": round(float(row.get("Accuracy", 0)), 4),
                "precision": round(float(row.get("Precision (Weighted)", 0)), 4),
                "recall": round(float(row.get("Recall (Weighted)", 0)), 4),
                "f1_score": round(float(row.get("F1-Score (Weighted)", 0)), 4),
                "cv_mean": round(float(row.get("Mean CV Accuracy", 0)), 4),
                "cv_std": round(float(row.get("Std CV Accuracy", 0)), 4),
            }
        return metrics

    # ── Data dummy realistis (ganti dengan data asli Anda) ──
    return {
        "knn": {
            "nama": "K-Nearest Neighbors",
            "accuracy": 0.9184,
            "precision": 0.9201,
            "recall": 0.9184,
            "f1_score": 0.9178,
            "cv_mean": 0.9050,
            "cv_std": 0.0312,
        },
        "nb": {
            "nama": "Naïve Bayes",
            "accuracy": 0.8730,
            "precision": 0.8785,
            "recall": 0.8730,
            "f1_score": 0.8712,
            "cv_mean": 0.8640,
            "cv_std": 0.0285,
        },
        "svm": {
            "nama": "Support Vector Machine",
            "accuracy": 0.9328,
            "precision": 0.9345,
            "recall": 0.9328,
            "f1_score": 0.9319,
            "cv_mean": 0.9215,
            "cv_std": 0.0298,
        },
    }


def _load_confusion_matrices() -> Dict:
    """
    Confusion matrix 3×3 untuk masing-masing model.
    Kelas: [Berpotensi Stunting, Sehat, Stunting] — urutan LabelEncoder.
    Ganti angka ini dengan output asli dari notebook Tahap 1 Anda.
    """
    return {
        "kelas": ["Berpotensi Stunting", "Sehat", "Stunting"],
        "knn": {
            "matrix": [
                [18, 4, 1],
                [2, 88, 1],
                [3, 1, 17]
            ]
        },
        "nb": {
            "matrix": [
                [15, 6, 2],
                [3, 86, 2],
                [4, 2, 15]
            ]
        },
        "svm": {
            "matrix": [
                [20, 2, 1],
                [1, 89, 1],
                [2, 1, 18]
            ]
        },
    }


# ================================================================
# ENDPOINT: GET /api/metrics
# ================================================================
@app.get("/api/metrics", tags=["Evaluasi"])
async def get_metrics():
    """
    Mengembalikan metrik evaluasi (Accuracy, Precision, Recall,
    F1-Score, CV Mean/Std) untuk ketiga algoritma.
    """
    return {
        "status": "success",
        "data": _load_metrics(),
        "keterangan": {
            "accuracy": "Proporsi prediksi benar dari seluruh data uji",
            "precision": "Ketepatan prediksi positif (weighted average)",
            "recall": "Kemampuan mendeteksi kasus positif (weighted average)",
            "f1_score": "Harmonic mean dari precision dan recall",
            "cv_mean": "Rata-rata akurasi Stratified 10-Fold Cross-Validation",
            "cv_std": "Standar deviasi akurasi antar fold",
        },
    }


# ================================================================
# ENDPOINT: GET /api/confusion-matrix
# ================================================================
@app.get("/api/confusion-matrix", tags=["Evaluasi"])
async def get_confusion_matrix():
    """
    Mengembalikan confusion matrix 3×3 untuk masing-masing model.
    Format: matriks[baris=aktual][kolom=prediksi].
    """
    return {
        "status": "success",
        "data": _load_confusion_matrices(),
        "keterangan": "Baris = kelas aktual, Kolom = kelas prediksi",
    }


# ================================================================
# ENDPOINT: POST /api/predict
# ================================================================
@app.post("/api/predict", response_model=List[HasilPrediksi], tags=["Prediksi"])
async def predict(data: DataIbuHamil, model_choice: str = "svm"):
    """
    Memprediksi risiko stunting neonatus berdasarkan data ibu hamil.

    Parameter:
    - **data**: 7 fitur ibu hamil (JSON body)
    - **model_choice**: "knn", "nb", atau "svm" (query param, default: svm)
    """
    # Validasi model
    if model_choice not in state["models"]:
        raise HTTPException(
            status_code=400,
            detail=f"Model '{model_choice}' tidak tersedia. Pilih: knn, nb, atau svm.",
        )

    # Konversi input ke DataFrame sesuai urutan fitur
    input_array = pd.DataFrame(
        [[data.umur, data.paritas, data.jarak_kehamilan,
          data.tinggi_badan, data.berat_badan, data.lila, data.hb]],
        columns=state["feature_names"],
    )

    results = []

    # Prediksi menggunakan model yang dipilih (atau semua)
    models_to_run = (
        state["models"] if model_choice == "all"
        else {model_choice: state["models"][model_choice]}
    )

    nama_map = {"knn": "K-Nearest Neighbors", "nb": "Naïve Bayes", "svm": "Support Vector Machine"}

    for key, model in models_to_run.items():
        pred_encoded = model.predict(input_array)[0]
        pred_label = state["label_encoder"].inverse_transform([pred_encoded])[0]

        # Probabilitas per kelas
        try:
            proba = model.predict_proba(input_array)[0]
            prob_dict = {
                state["label_encoder"].inverse_transform([i])[0]: round(float(p), 4)
                for i, p in enumerate(proba)
            }
            confidence = round(float(max(proba)), 4)
        except Exception:
            prob_dict = {pred_label: 1.0}
            confidence = 1.0

        # Interpretasi klinis
        if pred_label == "Stunting":
            interpretasi = (
                "⚠️ RISIKO TINGGI — Neonatus diprediksi berisiko stunting. "
                "Diperlukan intervensi gizi dan pemantauan pertumbuhan intensif "
                "sejak hari pertama kehidupan."
            )
        elif pred_label == "Berpotensi Stunting":
            interpretasi = (
                "🔶 WASPADA — Neonatus berpotensi mengalami stunting. "
                "Disarankan pemantauan pertumbuhan berkala dan edukasi gizi "
                "kepada ibu untuk pencegahan dini."
            )
        else:
            interpretasi = (
                "✅ NORMAL — Neonatus diprediksi dalam kondisi sehat. "
                "Tetap lakukan pemantauan tumbuh kembang rutin sesuai "
                "jadwal posyandu."
            )

        results.append(HasilPrediksi(
            model=nama_map.get(key, key),
            prediksi=pred_label,
            probabilitas=prob_dict,
            confidence=confidence,
            interpretasi=interpretasi,
        ))

    return results


# ================================================================
# ENDPOINT: GET /api/model-info
# ================================================================
@app.get("/api/model-info", tags=["Informasi"])
async def get_model_info():
    """
    Mengembalikan informasi umum tentang model dan penelitian.
    """
    return {
        "judul_penelitian": (
            "Analisis Komparatif Algoritma K-Nearest Neighbors (KNN), "
            "Naïve Bayes, dan Support Vector Machine (SVM) dalam Prediksi "
            "Risiko Stunting pada Neonatus Berbasis Data Ibu Hamil"
        ),
        "peneliti": "Putu Dodik Sukma Indranata",
        "nim": "2429101021",
        "institusi": "Program Pascasarjana — Universitas Pendidikan Ganesha",
        "fitur_input": [
            {"nama": "Umur", "satuan": "tahun", "deskripsi": "Usia ibu saat hamil"},
            {"nama": "Paritas", "satuan": "-", "deskripsi": "Jumlah persalinan hidup sebelumnya"},
            {"nama": "Jarak Kehamilan", "satuan": "tahun", "deskripsi": "Interval antar kehamilan"},
            {"nama": "Tinggi Badan", "satuan": "cm", "deskripsi": "Tinggi badan ibu"},
            {"nama": "Berat Badan", "satuan": "kg", "deskripsi": "Berat badan saat hamil"},
            {"nama": "LiLA", "satuan": "cm", "deskripsi": "Lingkar Lengan Atas"},
            {"nama": "Hb", "satuan": "g/dL", "deskripsi": "Kadar Hemoglobin"},
        ],
        "kelas_target": ["Sehat", "Berpotensi Stunting", "Stunting"],
        "algoritma": ["K-Nearest Neighbors (KNN)", "Naïve Bayes (GaussianNB)", "Support Vector Machine (SVM)"],
        "metode_validasi": "Stratified 10-Fold Cross-Validation + GridSearchCV",
        "preprocessing": "StandardScaler + SMOTE (dalam ImbPipeline)",
    }


# ================================================================
# ROOT
# ================================================================
@app.get("/", tags=["Root"])
async def root():
    return {
        "pesan": "Selamat datang di API Prediksi Risiko Stunting Neonatus",
        "dokumentasi": "/docs",
        "versi": "1.0.0",
    }


# ================================================================
# ENTRY POINT
# ================================================================
if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
