/**
 * ╔══════════════════════════════════════════════════════════════════════════╗
 * ║  App.jsx — Dashboard Prediksi Risiko Stunting pada Neonatus            ║
 * ║  Revisi v2.0 — Component-Based Architecture                           ║
 * ║                                                                         ║
 * ║  Peneliti : Putu Dodik Sukma Indranata (NIM: 2429101021)              ║
 * ║  Program  : Magister Ilmu Komputer — Pascasarjana Undiksha            ║
 * ║                                                                         ║
 * ║  Stack    : React 18 + Vite + TailwindCSS + Recharts + Lucide React   ║
 * ║                                                                         ║
 * ║  STRUKTUR KOMPONEN:                                                     ║
 * ║  ├── App (root + router state)                                         ║
 * ║  ├── GlobalStyles                                                       ║
 * ║  ├── Navbar                                                             ║
 * ║  ├── Footer                                                             ║
 * ║  ├── UI Primitives                                                      ║
 * ║  │   ├── SectionCard                                                    ║
 * ║  │   ├── IconBadge                                                      ║
 * ║  │   ├── StatCard                                                       ║
 * ║  │   ├── MedicalLoader                                                  ║
 * ║  │   ├── ErrorState                                                     ║
 * ║  │   └── CustomTooltip                                                  ║
 * ║  ├── Domain Components                                                  ║
 * ║  │   ├── ConfusionMatrix                                                ║
 * ║  │   ├── MetricTable                                                    ║
 * ║  │   ├── ComparisonChart                                                ║
 * ║  │   ├── CVDetailRings                                                  ║
 * ║  │   ├── PredictionForm                                                 ║
 * ║  │   └── PredictionResult                                               ║
 * ║  ├── Pages                                                              ║
 * ║  │   ├── PageMateriTesis     (Menu 1 — default)                        ║
 * ║  │   ├── PageDashboard       (Menu 2)                                  ║
 * ║  │   └── PagePrediksi        (Menu 3)                                  ║
 * ║  └── Hooks                                                              ║
 * ║      └── useFetch                                                       ║
 * ╚══════════════════════════════════════════════════════════════════════════╝
 */

import { useState, useEffect, useCallback } from "react";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  Legend, ResponsiveContainer, RadarChart, PolarGrid,
  PolarAngleAxis, PolarRadiusAxis, Radar,
} from "recharts";
import {
  Stethoscope, Activity, HeartPulse, Microscope, Brain,
  FileText, BarChart3, ChevronRight, Baby, Ruler, Weight,
  Droplets, Users, Calendar, CheckCircle2,
  XCircle, FlaskConical, ShieldCheck,
  GraduationCap, BookOpen, Target, Layers, Dna, Syringe,
  ClipboardList, TrendingUp, Zap, CircleDot, Menu, X,
  Send, AlertTriangle, Info, Sparkles, RotateCcw,
} from "lucide-react";


/* ================================================================
   CONSTANTS
   ================================================================ */
const API_BASE = "http://localhost:8000";

const NAV_ITEMS = [
  { key: "materi",    label: "Materi & Metodologi", icon: FileText },
  { key: "dashboard", label: "Dashboard Visualisasi", icon: BarChart3 },
  { key: "prediksi",  label: "Uji Coba Prediksi", icon: Sparkles },
];

const ALGO_COLORS = {
  knn: { fill: "#06b6d4", name: "KNN",          tw: "cyan",    twBorder: "border-cyan-200",    twBg: "bg-cyan-50",    twText: "text-cyan-700",    twBar: "bg-cyan-400" },
  nb:  { fill: "#f59e0b", name: "Naïve Bayes",   tw: "amber",   twBorder: "border-amber-200",   twBg: "bg-amber-50",   twText: "text-amber-700",   twBar: "bg-amber-400" },
  svm: { fill: "#10b981", name: "SVM",            tw: "emerald", twBorder: "border-emerald-200", twBg: "bg-emerald-50", twText: "text-emerald-700", twBar: "bg-emerald-400" },
};

const FEATURES_META = [
  { id: "umur",            label: "Umur Ibu",          unit: "tahun", min: 14, max: 55,  step: 1,   default: 25,   icon: Calendar,  color: "teal",    desc: "Usia ibu saat hamil. Kehamilan pada usia <20 tahun (terlalu muda) berisiko karena tubuh ibu masih dalam fase pertumbuhan biologis, sehingga terjadi kompetisi nutrisi antara ibu dan janin. Usia >35 tahun (terlalu tua) dikaitkan dengan penurunan fungsi fisiologis reproduksi dan peningkatan risiko komplikasi kehamilan yang berdampak pada pertumbuhan janin (Susanto & Hebert, 2021; Annisa et al., 2022)." },
  { id: "paritas",         label: "Paritas",           unit: "—",     min: 0,  max: 15,  step: 1,   default: 1,    icon: Users,     color: "cyan",    desc: "Jumlah persalinan hidup sebelumnya. Ibu dengan paritas tinggi (multiparitas) mengalami deplesi cadangan nutrisi kumulatif — setiap kehamilan menguras zat besi, kalsium, dan folat. Tanpa pemulihan memadai, kehamilan berikutnya berisiko menghasilkan bayi BBLR yang rentan stunting (Ringgo et al., 2022)." },
  { id: "jarak_kehamilan", label: "Jarak Kehamilan",   unit: "tahun", min: 0,  max: 20,  step: 1,   default: 3,    icon: Calendar,  color: "emerald", desc: "Interval antar kehamilan. Jarak <2 tahun tidak memberikan waktu bagi tubuh ibu untuk memulihkan kondisi fisiologis dan cadangan nutrisi pasca-kehamilan sebelumnya. WHO merekomendasikan jarak minimal 24 bulan untuk meminimalkan risiko Intrauterine Growth Restriction (IUGR) dan BBLR (Milda & Dhini, 2021)." },
  { id: "tinggi_badan",    label: "Tinggi Badan",      unit: "cm",    min: 120,max: 200, step: 1,   default: 155,  icon: Ruler,     color: "blue",    desc: "Tinggi badan ibu mencerminkan status gizi kumulatif sejak masa kanak-kanak. Ibu dengan TB <150 cm secara genetik dan fisiologis memiliki kapasitas rahim yang lebih terbatas, meningkatkan risiko melahirkan bayi dengan panjang badan lahir rendah — prediktor kuat stunting pada balita (Rustiyani, 2020; Elis, 2022)." },
  { id: "berat_badan",     label: "Berat Badan",       unit: "kg",    min: 30, max: 150, step: 1,   default: 52,   icon: Weight,    color: "teal",    desc: "Berat badan saat hamil menggambarkan kecukupan asupan energi dan protein. Kenaikan BB yang tidak sesuai standar IOM (Institute of Medicine) — baik kurang maupun berlebih — berkorelasi dengan luaran kehamilan suboptimal. BB rendah meningkatkan risiko BBLR, sedangkan obesitas meningkatkan risiko preeklamsia (Mira et al., 2023)." },
  { id: "lila",            label: "LiLA",              unit: "cm",    min: 15, max: 45,  step: 0.1, default: 24.5, icon: CircleDot, color: "amber",   desc: "Lingkar Lengan Atas (LiLA) merupakan indikator skrining Kekurangan Energi Kronis (KEK) yang paling praktis di Puskesmas. Ambang batas KEK: LiLA <23,5 cm. Ibu hamil KEK mengalami defisiensi makronutrien kronis yang menghambat transfer nutrisi transplasental ke janin, mengakibatkan pertumbuhan intrauterin terhambat (Remensiwaty & Magdalena, 2023)." },
  { id: "hb",              label: "Hemoglobin (Hb)",   unit: "g/dL",  min: 5,  max: 20,  step: 0.1, default: 11.2, icon: Droplets,  color: "rose",    desc: "Kadar Hemoglobin mengukur kapasitas darah mengangkut oksigen. Anemia (Hb <11 g/dL) pada kehamilan — umumnya akibat defisiensi besi — mengurangi oksigenasi jaringan plasenta dan janin. Hipoksia janin kronis mengganggu proliferasi sel dan sintesis protein, mengakibatkan restriksi pertumbuhan linier yang berujung pada stunting (Nabila et al., 2024; Nina et al., 2022)." },
];


/* ================================================================
   HOOKS
   ================================================================ */
function useFetch(endpoint) {
  const [data, setData]       = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError]     = useState(null);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    fetch(`${API_BASE}${endpoint}`)
      .then(r => { if (!r.ok) throw new Error(`HTTP ${r.status}`); return r.json(); })
      .then(json => { if (!cancelled) { setData(json); setLoading(false); } })
      .catch(err => { if (!cancelled) { setError(err.message); setLoading(false); } });
    return () => { cancelled = true; };
  }, [endpoint]);

  return { data, loading, error };
}


/* ================================================================
   GLOBAL STYLES
   ================================================================ */
function GlobalStyles() {
  return (
    <style>{`
      @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:ital,wght@0,300;0,400;0,500;0,600;0,700;0,800&family=JetBrains+Mono:wght@400;500;600&display=swap');
      body { font-family: 'Plus Jakarta Sans', system-ui, sans-serif; }
      .font-mono { font-family: 'JetBrains Mono', monospace; }
      @keyframes fadeIn {
        from { opacity: 0; transform: translateY(16px); }
        to   { opacity: 1; transform: translateY(0); }
      }
      .animate-fadeIn { animation: fadeIn 0.5s ease-out forwards; }
      @keyframes ecgPulse {
        0%   { left: 0; opacity: 0.9; }
        100% { left: calc(100% - 12px); opacity: 0.4; }
      }
      @keyframes slideRight {
        0%   { stroke-dashoffset: 400; }
        100% { stroke-dashoffset: 0; }
      }
      .prose p { margin-bottom: 0.8rem; color: #475569; line-height: 1.8; font-size: 0.875rem; }
      .prose strong { color: #1e293b; font-weight: 600; }
      .prose em { color: #0d9488; }
    `}</style>
  );
}


/* ================================================================
   UI PRIMITIVES
   ================================================================ */
function SectionCard({ children, className = "" }) {
  return (
    <div className={`bg-white rounded-2xl shadow-sm border border-slate-100 hover:shadow-md hover:border-slate-200/80 transition-all duration-300 ${className}`}>
      {children}
    </div>
  );
}

function IconBadge({ icon: Icon, size = "md", color = "teal" }) {
  const sizes = { sm: "w-8 h-8", md: "w-10 h-10", lg: "w-12 h-12" };
  const iconSz = { sm: "w-4 h-4", md: "w-5 h-5", lg: "w-6 h-6" };
  const colors = {
    teal: "bg-teal-50 border-teal-200 text-teal-600",       cyan: "bg-cyan-50 border-cyan-200 text-cyan-600",
    emerald: "bg-emerald-50 border-emerald-200 text-emerald-600", rose: "bg-rose-50 border-rose-200 text-rose-500",
    amber: "bg-amber-50 border-amber-200 text-amber-600",   blue: "bg-blue-50 border-blue-200 text-blue-600",
    slate: "bg-slate-50 border-slate-200 text-slate-600",
  };
  return (
    <div className={`${sizes[size]} rounded-xl border flex items-center justify-center shrink-0 ${colors[color]}`}>
      <Icon className={iconSz[size]} />
    </div>
  );
}

function StatCard({ label, value, sub, icon: Icon, color = "teal" }) {
  return (
    <div className="bg-white rounded-2xl border border-slate-100 p-5 hover:shadow-md hover:border-slate-200 transition-all duration-300 hover:-translate-y-0.5">
      <div className="flex items-start justify-between mb-3">
        <IconBadge icon={Icon} size="md" color={color} />
        <span className="text-[11px] text-slate-400 font-medium uppercase tracking-wider">{label}</span>
      </div>
      <p className="text-2xl font-bold text-slate-800 tracking-tight leading-none">{value}</p>
      <p className="text-xs text-slate-400 mt-1.5">{sub}</p>
    </div>
  );
}

function MedicalLoader({ text = "Memuat data..." }) {
  return (
    <div className="flex flex-col items-center justify-center py-20 gap-5">
      <div className="relative w-48 h-16">
        <svg viewBox="0 0 200 60" className="w-full h-full" style={{ filter: "drop-shadow(0 0 8px rgba(20,184,166,0.4))" }}>
          <polyline fill="none" stroke="#14b8a6" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"
            strokeDasharray="400" points="0,30 30,30 40,30 50,10 60,50 70,20 80,35 90,30 120,30 130,30 140,10 150,50 160,20 170,35 180,30 200,30">
            <animate attributeName="stroke-dashoffset" from="400" to="0" dur="1.5s" repeatCount="indefinite" />
          </polyline>
        </svg>
        <div className="absolute top-1/2 -translate-y-1/2 w-3 h-3 rounded-full bg-teal-400 shadow-lg shadow-teal-400/50"
             style={{ animation: "ecgPulse 1.5s ease-in-out infinite" }} />
      </div>
      <p className="text-slate-500 text-sm font-medium tracking-wide">{text}</p>
    </div>
  );
}

function ErrorState({ message }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 gap-4">
      <div className="w-16 h-16 rounded-2xl bg-rose-50 border border-rose-200 flex items-center justify-center">
        <XCircle className="w-8 h-8 text-rose-500" />
      </div>
      <p className="text-slate-700 font-semibold">Gagal Terhubung ke Server</p>
      <p className="text-slate-400 text-sm max-w-sm text-center">
        {message}. Pastikan FastAPI berjalan di <code className="bg-slate-100 px-1.5 py-0.5 rounded text-xs font-mono text-teal-700">localhost:8000</code>
      </p>
    </div>
  );
}

function CustomTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-white rounded-xl shadow-xl border border-slate-200 px-4 py-3 text-sm">
      <p className="font-semibold text-slate-700 mb-1.5">{label}</p>
      {payload.map((e, i) => (
        <div key={i} className="flex items-center gap-2 text-xs">
          <span className="w-2.5 h-2.5 rounded-full" style={{ background: e.color }} />
          <span className="text-slate-500">{e.name}:</span>
          <span className="font-bold font-mono text-slate-800">{(e.value * 100).toFixed(2)}%</span>
        </div>
      ))}
    </div>
  );
}


/* ================================================================
   NAVBAR
   ================================================================ */
function Navbar({ activePage, setActivePage }) {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <nav className="sticky top-0 z-50 bg-white/80 backdrop-blur-xl border-b border-slate-200/60">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-teal-500 to-cyan-600 flex items-center justify-center shadow-md shadow-teal-500/20">
              <HeartPulse className="w-5 h-5 text-white" strokeWidth={2.5} />
            </div>
            <div className="hidden sm:block">
              <p className="text-sm font-bold text-slate-800 leading-tight">Prediksi Stunting Neonatus</p>
              <p className="text-[10px] text-slate-400 leading-tight">Pascasarjana Undiksha — 2026</p>
            </div>
          </div>

          {/* Desktop Nav — 3 menu buttons */}
          <div className="hidden md:flex items-center gap-1">
            {NAV_ITEMS.map(item => (
              <button key={item.key} onClick={() => setActivePage(item.key)}
                className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-all duration-200 ${
                  activePage === item.key
                    ? "bg-teal-50 text-teal-700 shadow-sm border border-teal-100"
                    : "text-slate-500 hover:text-slate-700 hover:bg-slate-50"
                }`}>
                <item.icon className="w-4 h-4" />
                {item.label}
              </button>
            ))}
          </div>

          {/* Identity badges */}
          <div className="hidden lg:flex items-center gap-2">
            <span className="px-2.5 py-1 rounded-lg bg-slate-100 text-[11px] font-mono text-slate-500 border border-slate-200">Putu Dodik S.I.</span>
            <span className="px-2.5 py-1 rounded-lg bg-teal-50 text-[11px] font-medium text-teal-700 border border-teal-100">2429101021</span>
          </div>

          {/* Mobile burger */}
          <button onClick={() => setMobileOpen(!mobileOpen)} className="md:hidden p-2 rounded-lg hover:bg-slate-100 transition">
            {mobileOpen ? <X className="w-5 h-5 text-slate-600" /> : <Menu className="w-5 h-5 text-slate-600" />}
          </button>
        </div>

        {/* Mobile dropdown */}
        {mobileOpen && (
          <div className="md:hidden pb-4 space-y-1 border-t border-slate-100 pt-3">
            {NAV_ITEMS.map(item => (
              <button key={item.key}
                onClick={() => { setActivePage(item.key); setMobileOpen(false); }}
                className={`flex items-center gap-2.5 w-full px-4 py-2.5 rounded-xl text-sm font-medium transition-all ${
                  activePage === item.key ? "bg-teal-50 text-teal-700" : "text-slate-500 hover:bg-slate-50"
                }`}>
                <item.icon className="w-4 h-4" /> {item.label}
              </button>
            ))}
          </div>
        )}
      </div>
    </nav>
  );
}


/* ================================================================
   FOOTER
   ================================================================ */
function Footer() {
  return (
    <footer className="border-t border-slate-200 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5">
        <div className="flex flex-col sm:flex-row justify-between items-center gap-2 text-xs text-slate-400">
          <span>&copy; 2026 — Putu Dodik Sukma Indranata &bull; Program Pascasarjana Undiksha</span>
          <span className="font-mono text-[11px]">React + Vite + TailwindCSS + Recharts + FastAPI</span>
        </div>
      </div>
    </footer>
  );
}


/* ================================================================
   DOMAIN: COMPARISON CHART
   ================================================================ */
function ComparisonChart({ metricsData }) {
  const [chartType, setChartType] = useState("bar");

  const barData = [
    { metric: "Accuracy",  KNN: metricsData.knn.accuracy,  "Naïve Bayes": metricsData.nb.accuracy,  SVM: metricsData.svm.accuracy },
    { metric: "Precision", KNN: metricsData.knn.precision,  "Naïve Bayes": metricsData.nb.precision,  SVM: metricsData.svm.precision },
    { metric: "Recall",    KNN: metricsData.knn.recall,     "Naïve Bayes": metricsData.nb.recall,     SVM: metricsData.svm.recall },
    { metric: "F1-Score",  KNN: metricsData.knn.f1_score,   "Naïve Bayes": metricsData.nb.f1_score,   SVM: metricsData.svm.f1_score },
  ];

  const radarData = barData.map(d => ({ ...d, NB: d["Naïve Bayes"] }));

  return (
    <SectionCard className="p-6">
      <div className="flex items-center justify-between mb-5">
        <div>
          <h3 className="text-base font-bold text-slate-800">Perbandingan Kinerja Algoritma</h3>
          <p className="text-xs text-slate-400 mt-0.5">Evaluasi pada Test Set (20% data)</p>
        </div>
        <div className="flex gap-1">
          {["bar", "radar"].map(t => (
            <button key={t} onClick={() => setChartType(t)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all duration-200 ${
                chartType === t ? "bg-teal-50 text-teal-700 border border-teal-200" : "bg-slate-50 text-slate-400 border border-slate-100 hover:text-slate-600"
              }`}>
              {t === "bar" ? "Bar Chart" : "Radar"}
            </button>
          ))}
        </div>
      </div>
      <div style={{ height: 340 }}>
        <ResponsiveContainer width="100%" height="100%">
          {chartType === "bar" ? (
            <BarChart data={barData} barGap={4} barCategoryGap="22%">
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
              <XAxis dataKey="metric" tick={{ fontSize: 12, fill: "#64748b" }} axisLine={{ stroke: "#e2e8f0" }} tickLine={false} />
              <YAxis domain={[0.6, 1.0]} tick={{ fontSize: 11, fill: "#94a3b8" }} axisLine={false} tickLine={false} tickFormatter={v => `${(v * 100).toFixed(0)}%`} />
              <Tooltip content={<CustomTooltip />} cursor={{ fill: "rgba(148,163,184,0.06)" }} />
              <Legend iconType="circle" wrapperStyle={{ fontSize: 12, paddingTop: 8 }} />
              <Bar dataKey="KNN" fill={ALGO_COLORS.knn.fill} radius={[6, 6, 0, 0]} animationDuration={800} />
              <Bar dataKey="Naïve Bayes" fill={ALGO_COLORS.nb.fill} radius={[6, 6, 0, 0]} animationDuration={800} />
              <Bar dataKey="SVM" fill={ALGO_COLORS.svm.fill} radius={[6, 6, 0, 0]} animationDuration={800} />
            </BarChart>
          ) : (
            <RadarChart data={radarData} cx="50%" cy="50%" outerRadius="72%">
              <PolarGrid stroke="#e2e8f0" />
              <PolarAngleAxis dataKey="metric" tick={{ fontSize: 12, fill: "#64748b" }} />
              <PolarRadiusAxis angle={90} domain={[0.6, 1.0]} tick={{ fontSize: 10, fill: "#94a3b8" }} tickFormatter={v => `${(v * 100).toFixed(0)}%`} />
              <Radar name="KNN" dataKey="KNN" stroke={ALGO_COLORS.knn.fill} fill={ALGO_COLORS.knn.fill} fillOpacity={0.15} strokeWidth={2} />
              <Radar name="Naïve Bayes" dataKey="NB" stroke={ALGO_COLORS.nb.fill} fill={ALGO_COLORS.nb.fill} fillOpacity={0.15} strokeWidth={2} />
              <Radar name="SVM" dataKey="SVM" stroke={ALGO_COLORS.svm.fill} fill={ALGO_COLORS.svm.fill} fillOpacity={0.15} strokeWidth={2} />
              <Legend iconType="circle" wrapperStyle={{ fontSize: 12, paddingTop: 8 }} />
              <Tooltip content={<CustomTooltip />} />
            </RadarChart>
          )}
        </ResponsiveContainer>
      </div>
    </SectionCard>
  );
}


/* ================================================================
   DOMAIN: METRIC TABLE
   ================================================================ */
function MetricTable({ metricsData }) {
  return (
    <SectionCard className="p-6">
      <h3 className="text-base font-bold text-slate-800 mb-1">Tabel Evaluasi Metrik</h3>
      <p className="text-xs text-slate-400 mb-5">Stratified 10-Fold CV + Test Set</p>
      <div className="space-y-3">
        {Object.entries(ALGO_COLORS).map(([key, cfg]) => {
          const m = metricsData[key];
          if (!m) return null;
          return (
            <div key={key} className={`rounded-xl border ${cfg.twBorder} ${cfg.twBg}/30 p-4 hover:shadow-sm transition-all duration-200`}>
              <div className="flex items-center justify-between mb-2">
                <span className={`text-xs font-bold ${cfg.twText}`}>{cfg.name}</span>
                <span className="text-[10px] font-mono text-slate-400">CV: {(m.cv_mean * 100).toFixed(1)}% ±{(m.cv_std * 100).toFixed(1)}%</span>
              </div>
              <div className="grid grid-cols-4 gap-2 text-center mb-2">
                {[{ k: "accuracy", l: "Acc" }, { k: "precision", l: "Prec" }, { k: "recall", l: "Rec" }, { k: "f1_score", l: "F1" }].map(mt => (
                  <div key={mt.k}>
                    <p className="text-[9px] text-slate-400 uppercase tracking-wider">{mt.l}</p>
                    <p className="text-sm font-bold font-mono text-slate-700">{(m[mt.k] * 100).toFixed(1)}%</p>
                  </div>
                ))}
              </div>
              <div className="h-1.5 rounded-full bg-slate-200/50 overflow-hidden">
                <div className={`h-full rounded-full ${cfg.twBar}/60 transition-all duration-700`} style={{ width: `${(m.f1_score * 100).toFixed(0)}%` }} />
              </div>
            </div>
          );
        })}
      </div>
    </SectionCard>
  );
}


/* ================================================================
   DOMAIN: CONFUSION MATRIX
   ================================================================ */
function ConfusionMatrix({ matrix, kelas, title }) {
  if (!matrix || !kelas) return null;
  const maxVal = Math.max(...matrix.flat(), 1);

  return (
    <div>
      <h4 className="text-sm font-bold text-slate-700 mb-3 text-center">{title}</h4>
      <p className="text-[10px] text-slate-400 text-center mb-2 uppercase tracking-[0.2em]">Prediksi →</p>
      <div className="grid gap-1.5" style={{ gridTemplateColumns: `100px repeat(${kelas.length}, 1fr)` }}>
        <div />
        {kelas.map((k, i) => <div key={i} className="text-center text-[10px] font-semibold text-slate-500 py-1 truncate px-1">{k}</div>)}
        {matrix.map((row, i) => {
          const rowSum = row.reduce((a, b) => a + b, 0);
          return [
            <div key={`rl-${i}`} className="flex items-center justify-end pr-2 text-[10px] font-medium text-slate-500 truncate">{kelas[i]}</div>,
            ...row.map((val, j) => {
              const isDiag = i === j;
              const intensity = Math.max(0.12, val / maxVal);
              const pct = rowSum > 0 ? ((val / rowSum) * 100).toFixed(0) : 0;
              const bg = isDiag
                ? `rgba(20, 184, 166, ${intensity * 0.5})`
                : val === 0 ? "rgba(241, 245, 249, 0.5)" : `rgba(244, 63, 94, ${intensity * 0.35})`;
              const tc = isDiag ? "#115e59" : val === 0 ? "#cbd5e1" : "#9f1239";
              return (
                <div key={`c-${i}-${j}`} style={{ background: bg, color: tc }}
                  className="rounded-xl flex flex-col items-center justify-center py-3.5 cursor-default hover:scale-105 hover:shadow-lg transition-all duration-200"
                  title={`Aktual: ${kelas[i]} → Prediksi: ${kelas[j]}\nJumlah: ${val} (${pct}%)`}>
                  <span className="text-lg font-bold font-mono leading-none">{val}</span>
                  <span className="text-[9px] mt-0.5 opacity-60">{pct}%</span>
                </div>
              );
            })
          ];
        })}
      </div>
      <p className="text-[10px] text-slate-400 mt-2 uppercase tracking-[0.2em]">↑ Aktual</p>
    </div>
  );
}


/* ================================================================
   DOMAIN: CV DETAIL RINGS
   ================================================================ */
function CVDetailRings({ metricsData }) {
  return (
    <SectionCard className="p-6">
      <div className="flex items-center gap-3 mb-5">
        <IconBadge icon={Activity} color="teal" />
        <div>
          <h3 className="text-base font-bold text-slate-800">Detail Cross-Validation (10-Fold)</h3>
          <p className="text-xs text-slate-400">Rata-rata akurasi ± standar deviasi antar fold</p>
        </div>
      </div>
      <div className="grid sm:grid-cols-3 gap-4">
        {Object.entries(ALGO_COLORS).map(([key, cfg]) => {
          const m = metricsData[key];
          if (!m) return null;
          const mean = m.cv_mean * 100;
          const std = m.cv_std * 100;
          return (
            <div key={key} className={`rounded-xl bg-gradient-to-b from-${cfg.tw}-50 to-white border ${cfg.twBorder} p-5 text-center hover:shadow-md transition-all duration-200`}>
              <p className="text-sm font-bold text-slate-700 mb-3">{cfg.name}</p>
              <div className="relative w-28 h-28 mx-auto mb-3">
                <svg viewBox="0 0 100 100" className="w-full h-full -rotate-90">
                  <circle cx="50" cy="50" r="42" fill="none" stroke="#e2e8f0" strokeWidth="8" />
                  <circle cx="50" cy="50" r="42" fill="none" stroke={cfg.fill} strokeWidth="8" strokeLinecap="round"
                    strokeDasharray={`${mean * 2.64} ${264 - mean * 2.64}`}>
                    <animate attributeName="stroke-dasharray" from="0 264" to={`${mean * 2.64} ${264 - mean * 2.64}`} dur="1s" fill="freeze" />
                  </circle>
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className="text-xl font-bold font-mono text-slate-800">{mean.toFixed(1)}%</span>
                  <span className="text-[10px] text-slate-400">mean</span>
                </div>
              </div>
              <p className="text-xs text-slate-500">Std: <span className="font-mono font-bold text-slate-700">±{std.toFixed(2)}%</span></p>
            </div>
          );
        })}
      </div>
    </SectionCard>
  );
}


/* ================================================================
   DOMAIN: PREDICTION FORM
   ================================================================ */
function PredictionForm({ onSubmit, loading }) {
  const [values, setValues] = useState(() =>
    Object.fromEntries(FEATURES_META.map(f => [f.id, f.default]))
  );
  const [model, setModel] = useState("svm");

  const update = (id, val) => setValues(prev => ({ ...prev, [id]: parseFloat(val) || 0 }));

  const handleSubmit = () => onSubmit(values, model);

  const handleReset = () => {
    setValues(Object.fromEntries(FEATURES_META.map(f => [f.id, f.default])));
    setModel("svm");
  };

  const hbVal = values.hb || 0;
  const hbStatus = hbVal < 11 ? { text: "Anemia (Hb < 11 g/dL) — risiko pertumbuhan janin terhambat", color: "text-rose-500" }
                 : hbVal < 12 ? { text: "Borderline — perhatikan asupan zat besi", color: "text-amber-500" }
                 : { text: "Normal", color: "text-emerald-500" };

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 gap-4">
        {FEATURES_META.filter(f => f.id !== "hb").map(f => (
          <div key={f.id}>
            <label className="block text-xs font-medium text-slate-600 mb-1.5">
              {f.label} <span className="text-slate-400">({f.unit})</span>
            </label>
            <input type="number" value={values[f.id]} min={f.min} max={f.max} step={f.step}
              onChange={e => update(f.id, e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-800 text-sm font-mono
                         focus:border-teal-400 focus:ring-2 focus:ring-teal-400/20 outline-none transition" />
          </div>
        ))}
      </div>

      {/* Hb with slider */}
      <div>
        <label className="block text-xs font-medium text-slate-600 mb-1.5">Hemoglobin (Hb) <span className="text-slate-400">(g/dL)</span></label>
        <div className="flex items-center gap-3">
          <input type="range" min="5" max="20" step="0.1" value={values.hb}
            onChange={e => update("hb", e.target.value)}
            className="flex-1 h-1.5 rounded-full appearance-none bg-slate-200 accent-teal-500 cursor-pointer
                       [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-4 [&::-webkit-slider-thumb]:h-4
                       [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-teal-500 [&::-webkit-slider-thumb]:border-2
                       [&::-webkit-slider-thumb]:border-white [&::-webkit-slider-thumb]:shadow-md" />
          <input type="number" value={values.hb} min="5" max="20" step="0.1"
            onChange={e => update("hb", e.target.value)}
            className="w-20 px-3 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-800 text-sm font-mono text-center
                       focus:border-teal-400 focus:ring-2 focus:ring-teal-400/20 outline-none transition" />
        </div>
        <p className={`text-xs mt-1.5 ${hbStatus.color}`}>{hbStatus.text}</p>
      </div>

      {/* Model select + buttons */}
      <div className="flex items-end gap-3">
        <div className="flex-1">
          <label className="block text-xs font-medium text-slate-600 mb-1.5">Model Algoritma</label>
          <select value={model} onChange={e => setModel(e.target.value)}
            className="w-full px-3 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-800 text-sm
                       focus:border-teal-400 focus:ring-2 focus:ring-teal-400/20 outline-none transition">
            <option value="svm">Support Vector Machine (SVM)</option>
            <option value="knn">K-Nearest Neighbors (KNN)</option>
            <option value="nb">Naïve Bayes (GaussianNB)</option>
          </select>
        </div>
        <button onClick={handleReset} title="Reset form"
          className="p-2.5 rounded-xl border border-slate-200 text-slate-400 hover:text-slate-600 hover:bg-slate-50 transition">
          <RotateCcw className="w-4 h-4" />
        </button>
        <button onClick={handleSubmit} disabled={loading}
          className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-teal-600 to-teal-500 hover:from-teal-500 hover:to-teal-400
                     text-white text-sm font-bold shadow-lg shadow-teal-500/20 transition-all duration-200 active:scale-95
                     disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2">
          {loading ? <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <Send className="w-4 h-4" />}
          {loading ? "Memproses..." : "Prediksi"}
        </button>
      </div>
    </div>
  );
}


/* ================================================================
   DOMAIN: PREDICTION RESULT
   ================================================================ */
function PredictionResult({ result }) {
  if (!result) return (
    <div className="flex items-center justify-center py-12 text-center">
      <div>
        <Baby className="w-12 h-12 mx-auto mb-3 text-slate-300" />
        <p className="text-sm text-slate-400">
          Masukkan data ibu hamil lalu klik <strong className="text-teal-600">Prediksi</strong>
        </p>
      </div>
    </div>
  );

  const styleMap = {
    "Sehat":                { gradient: "from-emerald-50 to-teal-50", border: "border-emerald-200", text: "text-emerald-700", badgeBg: "bg-emerald-100 text-emerald-800" },
    "Berpotensi Stunting":  { gradient: "from-amber-50 to-orange-50", border: "border-amber-200",   text: "text-amber-700",   badgeBg: "bg-amber-100 text-amber-800" },
    "Stunting":             { gradient: "from-rose-50 to-red-50",     border: "border-rose-200",     text: "text-rose-700",    badgeBg: "bg-rose-100 text-rose-800" },
  };
  const style = styleMap[result.prediksi] || styleMap["Sehat"];

  return (
    <div className="space-y-4 animate-fadeIn">
      {/* Main result */}
      <div className={`rounded-xl bg-gradient-to-br ${style.gradient} border ${style.border} p-5 text-center`}>
        <p className="text-[11px] uppercase tracking-widest text-slate-400 mb-1">Hasil Prediksi — {result.model}</p>
        <p className={`text-2xl font-bold ${style.text}`}>{result.prediksi}</p>
        <p className="text-xs text-slate-500 mt-1">Confidence: <span className="font-mono font-bold text-slate-800">{(result.confidence * 100).toFixed(1)}%</span></p>
      </div>

      {/* Probability bars */}
      <div className="space-y-2">
        <p className="text-[11px] uppercase tracking-widest text-slate-500">Probabilitas per Kelas</p>
        {Object.entries(result.probabilitas).sort((a, b) => b[1] - a[1]).map(([cls, p]) => {
          const s = styleMap[cls] || styleMap["Sehat"];
          return (
            <div key={cls} className="flex items-center gap-2">
              <span className="text-[11px] text-slate-400 w-32 text-right truncate">{cls}</span>
              <div className="flex-1 h-5 rounded-full bg-slate-100 overflow-hidden">
                <div className={`h-full rounded-full ${s.badgeBg} transition-all duration-700`} style={{ width: `${(p * 100).toFixed(0)}%` }} />
              </div>
              <span className={`text-xs font-mono font-bold ${s.text} w-14 text-right`}>{(p * 100).toFixed(1)}%</span>
            </div>
          );
        })}
      </div>

      {/* Interpretation */}
      <div className="rounded-xl bg-slate-50 border border-slate-200 p-4">
        <p className="text-[11px] uppercase tracking-widest text-slate-400 mb-1">Interpretasi Klinis</p>
        <p className="text-xs text-slate-600 leading-relaxed">{result.interpretasi}</p>
      </div>
    </div>
  );
}


/* ================================================================
   DOMAIN: EXPLANATION CARD (reusable for methodology details)
   ================================================================ */
function ExplanationCard({ icon: Icon, color, title, children }) {
  return (
    <div className={`rounded-xl bg-${color}-50/50 border border-${color}-100 p-5`}>
      <h4 className={`text-sm font-bold text-${color}-800 mb-2 flex items-center gap-2`}>
        <Icon className="w-4 h-4" /> {title}
      </h4>
      <div className={`text-xs text-${color}-700/80 leading-relaxed space-y-2`}>
        {children}
      </div>
    </div>
  );
}


/* ================================================================
   PAGE 1 — MATERI TESIS & METODOLOGI
   ================================================================ */
function PageMateriTesis() {
  return (
    <div className="space-y-8 animate-fadeIn">

      {/* ── Hero with Profile Image ── */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-teal-600 via-teal-700 to-cyan-800 p-8 md:p-12">
        <div className="absolute inset-0 opacity-[0.06]"
          style={{ backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='1'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")` }} />
        <div className="relative z-10 flex flex-col md:flex-row md:items-center gap-6">
          {/* Profile image */}
          <div className="shrink-0">
            <div className="w-28 h-28 md:w-32 md:h-32 rounded-2xl border-4 border-white/20 shadow-2xl overflow-hidden bg-teal-800">
              <img src="/Profil.png" alt="Foto Profil Peneliti"
                className="w-full h-full object-cover"
                onError={(e) => {
                  e.target.style.display = "none";
                  e.target.parentElement.innerHTML = `<div class="w-full h-full flex items-center justify-center bg-gradient-to-br from-teal-500 to-cyan-600"><svg class="w-12 h-12 text-white/60" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" /></svg></div>`;
                }} />
            </div>
          </div>
          {/* Text */}
          <div className="flex-1">
            <div className="flex flex-wrap items-center gap-2 mb-4">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 backdrop-blur-sm text-white/80 text-xs font-medium border border-white/10">
                <GraduationCap className="w-3.5 h-3.5" /> Tesis Magister Ilmu Komputer
              </span>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 backdrop-blur-sm text-white/80 text-xs font-medium border border-white/10">
                Pascasarjana Undiksha
              </span>
            </div>
            <h1 className="text-2xl md:text-3xl font-bold text-white leading-tight max-w-3xl mb-4">
              Analisis Komparatif Algoritma KNN, Naïve Bayes, dan SVM dalam Prediksi Risiko Stunting pada Neonatus Berbasis Data Ibu Hamil
            </h1>
            <div className="flex flex-wrap items-center gap-x-5 gap-y-1 text-sm text-teal-100/70">
              <span className="flex items-center gap-1.5"><Users className="w-4 h-4" /> Putu Dodik Sukma Indranata</span>
              <span className="font-mono text-xs">NIM: 2429101021</span>
            </div>
          </div>
        </div>
      </div>

      {/* ── Stats ── */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard icon={ClipboardList} label="Sampel Data" value="671" sub="Data ibu hamil & neonatus" color="teal" />
        <StatCard icon={Dna} label="Fitur Input" value="7" sub="Variabel prediktor kesehatan" color="cyan" />
        <StatCard icon={FlaskConical} label="Algoritma" value="3" sub="KNN, Naïve Bayes, SVM" color="emerald" />
        <StatCard icon={Target} label="Validasi" value="10-Fold" sub="Stratified Cross-Validation" color="blue" />
      </div>

      {/* ── Latar Belakang ── */}
      <SectionCard className="p-6 md:p-8">
        <div className="flex items-center gap-3 mb-5">
          <IconBadge icon={BookOpen} color="teal" />
          <div><h2 className="text-lg font-bold text-slate-800">Latar Belakang Penelitian</h2><p className="text-xs text-slate-400">Mengapa prediksi stunting pada neonatus penting?</p></div>
        </div>
        <div className="prose max-w-none">
          <p><strong>Stunting</strong> merupakan kondisi kekurangan gizi kronis yang menyebabkan gangguan pertumbuhan linier anak, ditandai dengan <em>z-score</em> Tinggi Badan menurut Umur (TB/U) &lt; −2 standar deviasi berdasarkan standar WHO. Stunting bukan sekadar masalah "pendek" secara fisik — dampaknya meliputi gangguan perkembangan kognitif, penurunan kemampuan belajar, rendahnya produktivitas kerja di masa dewasa, hingga peningkatan risiko penyakit degeneratif seperti diabetes melitus, hipertensi, dan penyakit kardiovaskular.</p>
          <p>Selama ini, deteksi stunting baru dilakukan pada fase <strong>balita</strong> ketika tanda-tanda fisik sudah terlihat jelas. Pendekatan ini bersifat <em>reaktif</em> karena proses gagal tumbuh sudah berlangsung lama dan dampaknya sulit diperbaiki secara optimal. Padahal, berbagai penelitian menunjukkan bahwa risiko stunting telah <strong>terbentuk sejak masa kehamilan</strong> — kondisi kesehatan dan status gizi ibu hamil memiliki peran menentukan terhadap pertumbuhan janin dan kondisi neonatus saat lahir.</p>
          <p><strong>Neonatus</strong> (bayi usia 0–28 hari) merupakan fase awal kehidupan yang mencerminkan hasil langsung proses pertumbuhan intrauterin. Bayi yang lahir dengan berat badan rendah (BBLR &lt; 2500 g) atau panjang badan di bawah standar memiliki risiko 2–3 kali lebih besar mengalami stunting pada usia balita. Dengan melakukan deteksi risiko pada fase ini — menggunakan data yang sudah tersedia dari pemeriksaan kehamilan rutin di Puskesmas — intervensi gizi dan kesehatan dapat dilakukan jauh lebih dini, terarah, dan efektif.</p>
          <p>Penelitian ini mengusulkan pendekatan <strong>preventif berbasis <em>machine learning</em></strong> yang memanfaatkan data rekam medis ibu hamil untuk memprediksi risiko stunting sejak fase neonatus. Pendekatan ini memungkinkan tenaga kesehatan melakukan skrining risiko secara objektif, cepat, dan konsisten — mengatasi keterbatasan penilaian manual yang subjektif dan tidak mampu menangkap interaksi kompleks antar variabel kesehatan.</p>
        </div>
      </SectionCard>

      {/* ── 7 Parameter ── */}
      <SectionCard className="p-6 md:p-8">
        <div className="flex items-center gap-3 mb-5">
          <IconBadge icon={Stethoscope} color="cyan" />
          <div><h2 className="text-lg font-bold text-slate-800">Parameter Rekam Medis Ibu Hamil</h2><p className="text-xs text-slate-400">7 variabel prediktor yang digunakan dalam model — beserta justifikasi klinis</p></div>
        </div>
        <div className="space-y-3">
          {FEATURES_META.map((f, i) => (
            <div key={i} className="rounded-xl border border-slate-100 bg-slate-50/50 p-4 hover:bg-white hover:shadow-sm hover:border-slate-200 transition-all duration-200">
              <div className="flex items-start gap-3">
                <IconBadge icon={f.icon} size="sm" color={f.color} />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <p className="text-sm font-bold text-slate-700">{f.label}</p>
                    <span className="text-[10px] text-slate-400 font-mono bg-slate-100 px-1.5 py-0.5 rounded">{f.unit}</span>
                  </div>
                  <p className="text-xs text-slate-500 leading-relaxed">{f.desc}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </SectionCard>

      {/* ── Metodologi ── */}
      <SectionCard className="p-6 md:p-8">
        <div className="flex items-center gap-3 mb-5">
          <IconBadge icon={Microscope} color="emerald" />
          <div><h2 className="text-lg font-bold text-slate-800">Metodologi Penelitian</h2><p className="text-xs text-slate-400">Kerangka KDD — dari data mentah hingga evaluasi model</p></div>
        </div>

        {/* Pipeline */}
        <div className="grid md:grid-cols-5 gap-3 mb-6">
          {[
            { step: "01", title: "Data Selection", desc: "Pemilihan 671 data ibu hamil dengan 7 variabel prediktor dari fasilitas pelayanan kesehatan", icon: ClipboardList, color: "teal" },
            { step: "02", title: "Preprocessing", desc: "Handling missing values, validasi tipe data, standarisasi fitur dengan StandardScaler", icon: Layers, color: "cyan" },
            { step: "03", title: "SMOTE", desc: "Oversampling kelas minoritas dalam pipeline cross-validation untuk mencegah data leakage", icon: Zap, color: "amber" },
            { step: "04", title: "Data Mining", desc: "Training KNN, Naïve Bayes, SVM dengan GridSearchCV hyperparameter tuning", icon: Brain, color: "emerald" },
            { step: "05", title: "Evaluasi", desc: "Stratified 10-Fold CV + metrik Accuracy, Precision, Recall, F1-Score, Confusion Matrix", icon: Target, color: "blue" },
          ].map((s, i) => (
            <div key={i} className="relative">
              <div className="rounded-xl border border-slate-100 bg-gradient-to-b from-white to-slate-50/50 p-4 h-full hover:shadow-md hover:border-teal-200 transition-all duration-200">
                <div className="flex items-center gap-2 mb-3">
                  <span className="text-[10px] font-bold text-teal-500 bg-teal-50 px-2 py-0.5 rounded-md">{s.step}</span>
                  <IconBadge icon={s.icon} size="sm" color={s.color} />
                </div>
                <h4 className="text-sm font-bold text-slate-700 mb-1">{s.title}</h4>
                <p className="text-[11px] text-slate-500 leading-relaxed">{s.desc}</p>
              </div>
              {i < 4 && <div className="hidden md:flex absolute top-1/2 -right-3 -translate-y-1/2 z-10"><ChevronRight className="w-5 h-5 text-teal-300" /></div>}
            </div>
          ))}
        </div>

        {/* Detailed methodology explanations */}
        <div className="grid md:grid-cols-2 gap-4 mb-4">
          <ExplanationCard icon={Syringe} color="teal" title="Mengapa StandardScaler?">
            <p>Setiap fitur <em>x<sub>j</sub></em> ditransformasi: <code className="bg-teal-100 px-1 rounded text-[11px]">z = (x − μ) / σ</code></p>
            <p><strong>Alasan penggunaan:</strong> KNN menghitung jarak Euclidean <code className="bg-teal-100 px-1 rounded text-[11px]">d = √Σ(xₐ − xᵦ)²</code> — tanpa standarisasi, variabel Tinggi Badan (rentang 137–165) akan mendominasi dibanding Paritas (0–5), meskipun keduanya sama-sama relevan secara klinis. SVM juga sensitif terhadap skala karena optimasi margin <code className="bg-teal-100 px-1 rounded text-[11px]">2/||w||</code> menggunakan gradient descent yang terdistorsi oleh perbedaan magnitude fitur. Standarisasi memastikan setiap variabel berkontribusi proporsional sesuai signifikansi klinis, bukan sekadar besaran numerik.</p>
          </ExplanationCard>

          <ExplanationCard icon={Zap} color="amber" title="Mengapa SMOTE?">
            <p>Dataset memiliki <strong>ketidakseimbangan kelas</strong>: Sehat (452 = 67,4%), Berpotensi Stunting (117 = 17,4%), Stunting (102 = 15,2%).</p>
            <p><strong>Dampak jika tidak ditangani:</strong> Model cenderung bias ke kelas mayoritas (Sehat) — sebuah classifier yang selalu memprediksi "Sehat" sudah mencapai akurasi 67,4% tanpa belajar apapun. Kelas minoritas (Stunting) yang justru paling penting untuk dideteksi akan terabaikan.</p>
            <p><strong>Cara kerja SMOTE:</strong> Menghasilkan sampel sintetis melalui interpolasi antar tetangga kelas minoritas: <code className="bg-amber-100 px-1 rounded text-[11px]">x_new = xᵢ + λ·(x_nn − xᵢ), λ ∈ [0,1]</code>. SMOTE diterapkan <strong>di dalam pipeline</strong> — hanya pada data training setiap fold CV — untuk mencegah <em>data leakage</em> yang menyebabkan estimasi kinerja terlalu optimis.</p>
          </ExplanationCard>
        </div>

        <div className="grid md:grid-cols-2 gap-4">
          <ExplanationCard icon={Target} color="blue" title="Mengapa Stratified 10-Fold CV?">
            <p><strong>Cross-Validation</strong> membagi data menjadi <em>k</em> bagian (fold), melatih model pada <em>k−1</em> fold dan menguji pada 1 fold sisanya, diulang <em>k</em> kali sehingga setiap data pernah menjadi data uji.</p>
            <p><strong>Mengapa 10 fold?</strong> Literatur machine learning (Kohavi, 1995; Hastie et al., 2009) menunjukkan bahwa <em>k=10</em> memberikan estimasi bias-variance tradeoff terbaik — cukup banyak data training per fold (~90%) untuk model belajar, dan cukup banyak fold untuk estimasi yang stabil. Nilai <em>k=5</em> terlalu rendah (high variance), <em>k=n</em> (LOOCV) terlalu mahal komputasi.</p>
            <p><strong>Mengapa Stratified?</strong> Pada data dengan kelas tidak seimbang, stratifikasi memastikan setiap fold mempertahankan proporsi kelas yang sama dengan dataset asli — mencegah fold yang tidak representatif (misal: fold tanpa sampel Stunting sama sekali).</p>
          </ExplanationCard>

          <ExplanationCard icon={FlaskConical} color="emerald" title="Mengapa GridSearchCV?">
            <p><strong>Hyperparameter tuning</strong> sangat menentukan performa model. Setiap algoritma memiliki parameter yang tidak bisa dipelajari dari data — harus ditentukan sebelum training:</p>
            <p><strong>KNN:</strong> Jumlah tetangga <em>k</em> (3–15), fungsi jarak (Euclidean/Manhattan), bobot (uniform/distance). Nilai <em>k</em> terlalu kecil → sensitif noise; terlalu besar → batas kelas kabur.</p>
            <p><strong>SVM:</strong> Parameter regulasisasi <em>C</em> (0.1–100), kernel (linear/RBF/poly), gamma. <em>C</em> kecil → underfitting; besar → overfitting. Kernel RBF mampu menangkap pola nonlinier.</p>
            <p><strong>GridSearchCV</strong> mengevaluasi <em>semua</em> kombinasi secara exhaustive, dikombinasikan dengan Stratified K-Fold, sehingga parameter terbaik terpilih berdasarkan validasi yang robust — bukan sekadar trial-and-error.</p>
          </ExplanationCard>
        </div>
      </SectionCard>

      {/* ── Tujuan Komparasi ── */}
      <SectionCard className="p-6 md:p-8">
        <div className="flex items-center gap-3 mb-5">
          <IconBadge icon={BarChart3} color="blue" />
          <div><h2 className="text-lg font-bold text-slate-800">Tujuan Analisis Komparatif</h2><p className="text-xs text-slate-400">Tiga pendekatan berbeda untuk masalah yang sama</p></div>
        </div>
        <div className="grid md:grid-cols-3 gap-4">
          {[
            { algo: "K-Nearest Neighbors", abbr: "KNN", approach: "Instance-Based Learning", desc: "Klasifikasi berdasarkan kedekatan jarak (kemiripan) antar data dalam ruang fitur. Mengidentifikasi k tetangga terdekat dan menentukan kelas berdasarkan voting mayoritas. Keunggulan: menangkap pola lokal dan kemiripan karakteristik antar ibu hamil.", icon: Users, color: "cyan" },
            { algo: "Naïve Bayes", abbr: "GaussianNB", approach: "Probabilistik (Teorema Bayes)", desc: "Menghitung probabilitas posterior P(C|X) berdasarkan Teorema Bayes dengan asumsi independensi kondisional antar fitur. Setiap fitur diasumsikan berdistribusi Gaussian per kelas. Keunggulan: efisien, stabil, dan mudah diinterpretasikan secara probabilistik.", icon: Brain, color: "amber" },
            { algo: "Support Vector Machine", abbr: "SVM", approach: "Margin Optimization + Kernel", desc: "Mencari hyperplane optimal dengan margin maksimum yang memisahkan kelas. Mampu menangkap pola nonlinier melalui fungsi kernel (RBF: K = exp(−γ||xᵢ − xⱼ||²)). Keunggulan: robust terhadap overfitting, kuat pada data berdimensi rendah–menengah.", icon: ShieldCheck, color: "emerald" },
          ].map((a, i) => (
            <div key={i} className="rounded-xl border border-slate-100 p-5 hover:border-slate-200 hover:shadow-sm transition-all duration-200">
              <div className="flex items-center gap-2.5 mb-3">
                <IconBadge icon={a.icon} size="sm" color={a.color} />
                <div><p className="text-sm font-bold text-slate-700">{a.algo}</p><p className="text-[10px] text-slate-400 font-mono">{a.abbr} — {a.approach}</p></div>
              </div>
              <p className="text-xs text-slate-500 leading-relaxed">{a.desc}</p>
            </div>
          ))}
        </div>
      </SectionCard>

      {/* ── Temuan Utama ── */}
      <SectionCard className="p-6 md:p-8">
        <div className="flex items-center gap-3 mb-5">
          <IconBadge icon={TrendingUp} color="emerald" />
          <div><h2 className="text-lg font-bold text-slate-800">Temuan Utama</h2><p className="text-xs text-slate-400">Ringkasan hasil analisis komparatif</p></div>
        </div>
        <div className="rounded-xl bg-gradient-to-r from-emerald-50 to-teal-50 border border-emerald-200 p-6 mb-5">
          <div className="flex items-start gap-4">
            <div className="w-14 h-14 rounded-2xl bg-white border border-emerald-200 flex items-center justify-center shrink-0 shadow-sm">
              <HeartPulse className="w-7 h-7 text-emerald-600" />
            </div>
            <div>
              <p className="text-base font-bold text-emerald-900 mb-1">Model Terbaik: Naïve Bayes — Akurasi 91,11%</p>
              <p className="text-sm text-emerald-800/70 leading-relaxed">
                Berdasarkan evaluasi pada test set dan Stratified 10-Fold Cross-Validation,
                algoritma <strong>Naïve Bayes (GaussianNB)</strong> menunjukkan kinerja paling
                optimal dengan akurasi tertinggi <strong>91,11%</strong>. Model ini juga menunjukkan
                keseimbangan yang baik antara Precision dan Recall pada ketiga kelas target.
              </p>
            </div>
          </div>
        </div>
        <div className="grid sm:grid-cols-3 gap-3">
          {[
            { algo: "KNN", acc: "88.15%", f1: "87.95%", best: false, icon: Users },
            { algo: "Naïve Bayes", acc: "91.11%", f1: "90.89%", best: true, icon: Brain },
            { algo: "SVM", acc: "89.63%", f1: "89.38%", best: false, icon: ShieldCheck },
          ].map((r, i) => (
            <div key={i} className={`rounded-xl border p-4 text-center transition-all duration-200 hover:shadow-sm ${r.best ? "bg-emerald-50/50 border-emerald-200" : "bg-white border-slate-100"}`}>
              {r.best && <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-700 text-[10px] font-bold mb-2"><CheckCircle2 className="w-3 h-3" /> TERBAIK</span>}
              <r.icon className={`w-6 h-6 mx-auto mb-2 ${r.best ? "text-emerald-600" : "text-slate-400"}`} />
              <p className="text-sm font-bold text-slate-700">{r.algo}</p>
              <div className="flex justify-center gap-4 mt-2 text-xs">
                <span className="text-slate-500">Acc: <strong className="text-slate-800 font-mono">{r.acc}</strong></span>
                <span className="text-slate-500">F1: <strong className="text-slate-800 font-mono">{r.f1}</strong></span>
              </div>
            </div>
          ))}
        </div>
        <p className="text-xs text-slate-400 mt-4 text-center italic">* Angka di atas merupakan placeholder — gantilah dengan hasil aktual dari notebook Tahap 1 Anda.</p>
      </SectionCard>

    </div>
  );
}


/* ================================================================
   PAGE 2 — DASHBOARD VISUALISASI
   ================================================================ */
function PageDashboard() {
  const { data: metricsRes, loading: ml, error: me } = useFetch("/api/metrics");
  const { data: cmRes, loading: cl, error: ce } = useFetch("/api/confusion-matrix");
  const [activeCM, setActiveCM] = useState("knn");

  const metricsData = metricsRes?.data;
  const cmData = cmRes?.data;

  if (ml || cl) return <MedicalLoader text="Mengambil data dari server..." />;
  if (me) return <ErrorState message={me} />;

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Stats */}
      {metricsData && (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard icon={ClipboardList} label="Dataset" value="671" sub="Data ibu hamil" color="teal" />
          <StatCard icon={Activity} label="KNN" value={`${(metricsData.knn.accuracy * 100).toFixed(1)}%`} sub="Akurasi test set" color="cyan" />
          <StatCard icon={Brain} label="Naïve Bayes" value={`${(metricsData.nb.accuracy * 100).toFixed(1)}%`} sub="Akurasi test set" color="amber" />
          <StatCard icon={ShieldCheck} label="SVM" value={`${(metricsData.svm.accuracy * 100).toFixed(1)}%`} sub="Akurasi test set" color="emerald" />
        </div>
      )}

      {/* Chart + Table */}
      {metricsData && (
        <div className="grid lg:grid-cols-5 gap-6">
          <div className="lg:col-span-3"><ComparisonChart metricsData={metricsData} /></div>
          <div className="lg:col-span-2"><MetricTable metricsData={metricsData} /></div>
        </div>
      )}

      {/* Confusion Matrix */}
      {cmData && (
        <SectionCard className="p-6">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-6 gap-3">
            <div>
              <h3 className="text-base font-bold text-slate-800">Confusion Matrix</h3>
              <p className="text-xs text-slate-400 mt-0.5">Baris = Aktual | Kolom = Prediksi</p>
            </div>
            <div className="flex gap-1.5">
              {[{ key: "knn", label: "KNN" }, { key: "nb", label: "Naïve Bayes" }, { key: "svm", label: "SVM" }].map(tab => (
                <button key={tab.key} onClick={() => setActiveCM(tab.key)}
                  className={`px-3.5 py-1.5 rounded-lg text-xs font-medium transition-all duration-200 ${
                    activeCM === tab.key ? "bg-teal-50 text-teal-700 border border-teal-200 shadow-sm" : "bg-slate-50 text-slate-400 border border-slate-100 hover:text-slate-600"
                  }`}>{tab.label}</button>
              ))}
            </div>
          </div>
          <div className="flex justify-center">
            <div className="w-full max-w-lg">
              <ConfusionMatrix matrix={cmData[activeCM]?.matrix} kelas={cmData.kelas}
                title={`Confusion Matrix — ${activeCM === "knn" ? "K-Nearest Neighbors" : activeCM === "nb" ? "Naïve Bayes" : "Support Vector Machine"}`} />
            </div>
          </div>
          <div className="flex justify-center gap-6 mt-5">
            <div className="flex items-center gap-2 text-xs text-slate-500"><div className="w-4 h-4 rounded bg-teal-400/40 border border-teal-300" /> Prediksi Benar</div>
            <div className="flex items-center gap-2 text-xs text-slate-500"><div className="w-4 h-4 rounded bg-rose-400/30 border border-rose-200" /> Prediksi Salah</div>
          </div>
        </SectionCard>
      )}

      {/* CV Detail */}
      {metricsData && <CVDetailRings metricsData={metricsData} />}
    </div>
  );
}


/* ================================================================
   PAGE 3 — UJI COBA PREDIKSI
   ================================================================ */
function PagePrediksi() {
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handlePredict = async (values, modelChoice) => {
    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const res = await fetch(`${API_BASE}/api/predict?model_choice=${modelChoice}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.detail || `HTTP ${res.status}`);
      }
      const data = await res.json();
      setResult(data[0]);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Header */}
      <SectionCard className="p-6">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center shadow-md shadow-amber-500/20">
            <Sparkles className="w-5 h-5 text-white" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-slate-800">Uji Coba Prediksi Data Baru</h2>
            <p className="text-sm text-slate-400">Masukkan data rekam medis ibu hamil untuk memprediksi risiko stunting pada neonatus</p>
          </div>
        </div>
      </SectionCard>

      {/* Info banner */}
      <div className="rounded-xl bg-teal-50 border border-teal-200 px-5 py-3 flex items-start gap-3">
        <Info className="w-5 h-5 text-teal-600 shrink-0 mt-0.5" />
        <div className="text-xs text-teal-700 leading-relaxed">
          <strong>Cara penggunaan:</strong> Isi ketujuh parameter data ibu hamil di bawah, pilih algoritma model yang ingin digunakan (SVM, KNN, atau Naïve Bayes),
          lalu tekan tombol <strong>Prediksi</strong>. Sistem akan mengirim data ke server FastAPI yang menjalankan model machine learning
          dan mengembalikan hasil prediksi beserta probabilitas per kelas dan interpretasi klinis.
          <strong> Pastikan server backend sudah berjalan di localhost:8000.</strong>
        </div>
      </div>

      {/* Form + Result */}
      <div className="grid lg:grid-cols-2 gap-6">
        <SectionCard className="p-6">
          <h3 className="text-base font-bold text-slate-800 mb-1">Input Data Ibu Hamil</h3>
          <p className="text-xs text-slate-400 mb-5">7 variabel prediktor sesuai penelitian</p>
          <PredictionForm onSubmit={handlePredict} loading={loading} />
        </SectionCard>

        <SectionCard className="p-6">
          <h3 className="text-base font-bold text-slate-800 mb-1">Hasil Prediksi</h3>
          <p className="text-xs text-slate-400 mb-5">Output model machine learning</p>
          {error ? (
            <div className="rounded-xl bg-rose-50 border border-rose-200 p-4 text-center">
              <AlertTriangle className="w-8 h-8 text-rose-400 mx-auto mb-2" />
              <p className="text-sm text-rose-700 font-medium">{error}</p>
              <p className="text-xs text-rose-500 mt-1">Pastikan server FastAPI aktif di localhost:8000</p>
            </div>
          ) : (
            <PredictionResult result={result} />
          )}
        </SectionCard>
      </div>

      {/* Feature reference */}
      <SectionCard className="p-6">
        <h3 className="text-base font-bold text-slate-800 mb-1">Referensi Ambang Batas Klinis</h3>
        <p className="text-xs text-slate-400 mb-4">Parameter risiko berdasarkan literatur kesehatan ibu hamil</p>
        <div className="grid sm:grid-cols-3 gap-3">
          <div className="rounded-xl bg-rose-50 border border-rose-100 p-4">
            <p className="text-xs font-bold text-rose-800 mb-1 flex items-center gap-1.5"><Ruler className="w-3.5 h-3.5" /> Tinggi Badan</p>
            <p className="text-[11px] text-rose-700/80">&lt; 150 cm → Risiko tinggi kelahiran BBLR dan stunting (Rustiyani, 2020)</p>
          </div>
          <div className="rounded-xl bg-amber-50 border border-amber-100 p-4">
            <p className="text-xs font-bold text-amber-800 mb-1 flex items-center gap-1.5"><CircleDot className="w-3.5 h-3.5" /> LiLA</p>
            <p className="text-[11px] text-amber-700/80">&lt; 23,5 cm → Kekurangan Energi Kronis / KEK (Kemenkes, 2020)</p>
          </div>
          <div className="rounded-xl bg-cyan-50 border border-cyan-100 p-4">
            <p className="text-xs font-bold text-cyan-800 mb-1 flex items-center gap-1.5"><Droplets className="w-3.5 h-3.5" /> Hemoglobin</p>
            <p className="text-[11px] text-cyan-700/80">&lt; 11 g/dL → Anemia kehamilan, risiko hipoksia janin (Nabila et al., 2024)</p>
          </div>
        </div>
      </SectionCard>
    </div>
  );
}


/* ================================================================
   ROOT APP
   ================================================================ */
export default function App() {
  const [activePage, setActivePage] = useState("materi");

  return (
    <div className="min-h-screen bg-slate-50">
      <GlobalStyles />
      <Navbar activePage={activePage} setActivePage={setActivePage} />
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 pb-16">
        {activePage === "materi"    && <PageMateriTesis />}
        {activePage === "dashboard" && <PageDashboard />}
        {activePage === "prediksi"  && <PagePrediksi />}
      </main>
      <Footer />
    </div>
  );
}