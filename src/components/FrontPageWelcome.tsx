import { RefObject } from 'react';
import {
  AlertCircle,
  ArrowRight,
  Award,
  CheckCircle2,
  ClipboardList,
  CookingPot,
  Eye,
  Music,
  Trophy,
  Utensils,
  VolumeX,
} from 'lucide-react';

interface FrontPageWelcomeProps {
  studentName: string;
  studentClass: string;
  profileError: string | null;
  nameInputRef: RefObject<HTMLInputElement | null>;
  classInputRef: RefObject<HTMLInputElement | null>;
  bgmEnabled: boolean;
  muted: boolean;
  audioUnlocked: boolean;
  onChangeName: (value: string) => void;
  onChangeClass: (value: string) => void;
  onToggleMusic: () => void;
  onPeekScene: () => void;
  onStartGame: () => void;
  onOpenLeaderboard: () => void;
  onOpenCertificate: () => void;
}

function CafeChefCrestIllustration() {
  return (
    <svg
      viewBox="0 0 180 156"
      className="w-28 h-24 sm:w-36 sm:h-32 shrink-0 select-none"
      aria-hidden="true"
    >
      {/* Warm Golden Plate Backdrop */}
      <circle cx="90" cy="80" r="64" fill="#fef3c7" stroke="#d97706" strokeWidth="3" />
      <circle cx="90" cy="80" r="55" fill="#fffbeb" stroke="#f59e0b" strokeWidth="1.5" strokeDasharray="5 4" />

      {/* Crossed Wooden Spoon & Whisk Behind Chef */}
      <g stroke="#92400e" strokeWidth="4" strokeLinecap="round">
        <line x1="36" y1="126" x2="144" y2="38" />
        <line x1="144" y1="126" x2="36" y2="38" />
      </g>
      <ellipse cx="144" cy="38" rx="9" ry="6" transform="rotate(-38 144 38)" fill="#b45309" />
      <circle cx="36" cy="38" r="6.5" fill="#047857" />

      {/* Emerald Chef Apron Shoulders */}
      <path
        d="M52 132 C54 106, 68 98, 90 98 C112 98, 126 106, 128 132 Z"
        fill="#047857"
        stroke="#064e3b"
        strokeWidth="2.5"
        strokeLinejoin="round"
      />
      <path d="M77 100 L90 116 L103 100" fill="#ffffff" stroke="#064e3b" strokeWidth="2" />

      {/* Chef Head */}
      <circle cx="90" cy="80" r="22" fill="#fed7aa" stroke="#7c2d12" strokeWidth="2.2" />
      {/* Rosy Cheeks & Friendly Smile */}
      <circle cx="79" cy="83" r="2.6" fill="#fb7185" opacity="0.55" />
      <circle cx="101" cy="83" r="2.6" fill="#fb7185" opacity="0.55" />
      <circle cx="83" cy="77" r="2.2" fill="#1e293b" />
      <circle cx="97" cy="77" r="2.2" fill="#1e293b" />
      <path d="M84 85 Q90 91 96 85" fill="none" stroke="#7c2d12" strokeWidth="2.2" strokeLinecap="round" />

      {/* Crisp Tall Chef Toque */}
      <path
        d="M66 64 C56 62, 54 47, 65 42 C68 29, 82 24, 90 28 C98 24, 112 29, 115 42 C126 47, 124 62, 114 64 Z"
        fill="#ffffff"
        stroke="#0f172a"
        strokeWidth="2.5"
        strokeLinejoin="round"
      />
      <rect x="68" y="61" width="44" height="10" rx="2.5" fill="#047857" stroke="#064e3b" strokeWidth="1.8" />
      <line x1="77" y1="43" x2="78" y2="58" stroke="#cbd5e1" strokeWidth="2" strokeLinecap="round" />
      <line x1="90" y1="39" x2="90" y2="58" stroke="#cbd5e1" strokeWidth="2" strokeLinecap="round" />
      <line x1="103" y1="43" x2="102" y2="58" stroke="#cbd5e1" strokeWidth="2" strokeLinecap="round" />

      {/* Three Achievement Stars at Bottom */}
      {[
        [68, 138],
        [90, 143],
        [112, 138],
      ].map(([cx, cy], idx) => (
        <polygon
          key={idx}
          points={`${cx},${cy - 6} ${cx + 1.8},${cy - 1.8} ${cx + 6},${cy - 1.2} ${cx + 2.9},${cy + 1.5} ${cx + 3.7},${cy + 5.5} ${cx},${cy + 3.4} ${cx - 3.7},${cy + 5.5} ${cx - 2.9},${cy + 1.5} ${cx - 6},${cy - 1.2} ${cx - 1.8},${cy - 1.8}`}
          fill="#f59e0b"
          stroke="#92400e"
          strokeWidth="1"
        />
      ))}
    </svg>
  );
}

export function FrontPageWelcome({
  studentName,
  studentClass,
  profileError,
  nameInputRef,
  classInputRef,
  bgmEnabled,
  muted,
  audioUnlocked,
  onChangeName,
  onChangeClass,
  onToggleMusic,
  onPeekScene,
  onStartGame,
  onOpenLeaderboard,
  onOpenCertificate,
}: FrontPageWelcomeProps) {
  const musicActive = bgmEnabled && !muted;
  const musicLabel = !musicActive
    ? 'Muzik Tenang: Senyap'
    : audioUnlocked
      ? 'Muzik Tenang: Hidup'
      : 'Mainkan Muzik Tenang';

  return (
    <div className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center p-3 sm:p-5 bg-slate-950/25">
      <section className="pointer-events-auto relative bg-[#fffdf8]/95 border border-amber-200/90 rounded-2xl shadow-2xl max-w-4xl w-full max-h-[calc(100%-12px)] overflow-y-auto">
        {/* Bistro Awning Top Accent */}
        <div
          className="h-3.5 w-full rounded-t-2xl overflow-hidden grid grid-cols-12"
          aria-hidden="true"
        >
          {Array.from({ length: 12 }).map((_, idx) => (
            <div
              key={idx}
              className={
                idx % 2 === 0
                  ? 'bg-emerald-700 h-full'
                  : 'bg-amber-400 h-full'
              }
            />
          ))}
        </div>

        <div className="p-5 sm:p-7 space-y-5">
          {/* Hero Header with Custom Chef Crest */}
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
              <CafeChefCrestIllustration />

              <div className="space-y-1.5 max-w-xl">
                <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-slate-600">
                  <span className="text-emerald-800 font-bold">
                    Bahasa Melayu Tingkatan 1
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>DSKP Malaysia (KSSM)</span>
                  <span aria-hidden="true">·</span>
                  <span>Kafe 3D Interaktif</span>
                </div>

                <h1 className="text-2xl sm:text-4xl font-bold text-slate-900 leading-tight">
                  Selamat Datang ke Masterchef Kata Adjektif
                </h1>

                <p className="text-sm text-slate-700 leading-relaxed">
                  Jadilah Cef Cilik Bahasa Melayu! Pandu cef mengelilingi kafe 3D, layan
                  pelanggan, siapkan hidangan kata adjektif, dan raih e-Sijil rasmi anda.
                </p>
              </div>
            </div>

            <div className="flex flex-wrap lg:flex-col items-stretch gap-2 shrink-0">
              <button
                type="button"
                onClick={onPeekScene}
                className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-slate-800 bg-white hover:bg-slate-100 border border-slate-300 rounded-lg transition-colors whitespace-nowrap"
              >
                <Eye className="w-4 h-4 text-emerald-700" aria-hidden="true" />
                <span>Teroka Kafe 3D</span>
              </button>

              <button
                type="button"
                onClick={onToggleMusic}
                className={`inline-flex items-center justify-center gap-1.5 px-3.5 py-2 text-xs font-semibold border rounded-lg transition-colors whitespace-nowrap ${
                  musicActive
                    ? 'bg-emerald-50 text-emerald-900 border-emerald-300 hover:bg-emerald-100'
                    : 'bg-slate-100 text-slate-700 border-slate-300 hover:bg-slate-200'
                }`}
              >
                {musicActive ? (
                  <Music className="w-4 h-4 text-emerald-700" aria-hidden="true" />
                ) : (
                  <VolumeX className="w-4 h-4 text-slate-500" aria-hidden="true" />
                )}
                <span>{musicLabel}</span>
              </button>
            </div>
          </div>

          {/* Registration Card (Kad Daftar Cef) */}
          <div className="bg-gradient-to-br from-emerald-50 via-white to-amber-50 border border-emerald-200 rounded-xl p-4 sm:p-5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-sm sm:text-base font-bold text-slate-900">
                Pendaftaran Cef Sebelum Memulakan Misi
              </h2>
              <span className="text-xs font-medium text-slate-600">
                Maklumat dipaparkan pada Papan Pendahulu &amp; e-Sijil
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-end">
              <div className="sm:col-span-5">
                <label
                  htmlFor="home-student-name"
                  className="block text-xs font-bold text-slate-800 mb-1"
                >
                  Nama Murid <span className="text-rose-600">*</span> (Wajib Diisi)
                </label>
                <input
                  ref={nameInputRef}
                  id="home-student-name"
                  type="text"
                  required
                  value={studentName}
                  onChange={(e) => onChangeName(e.target.value)}
                  placeholder="Contoh: Muhammad Amirul"
                  className={`w-full px-3 py-2.5 text-sm bg-white border rounded-lg focus:outline-none transition-colors ${
                    profileError && !studentName.trim()
                      ? 'border-rose-500 ring-2 ring-rose-200'
                      : 'border-slate-300 focus:border-emerald-700'
                  }`}
                />
              </div>

              <div className="sm:col-span-3">
                <label
                  htmlFor="home-student-class"
                  className="block text-xs font-bold text-slate-800 mb-1"
                >
                  Kelas <span className="text-rose-600">*</span> (Wajib)
                </label>
                <input
                  ref={classInputRef}
                  id="home-student-class"
                  type="text"
                  required
                  value={studentClass}
                  onChange={(e) => onChangeClass(e.target.value)}
                  placeholder="Contoh: 1 Amanah"
                  className={`w-full px-3 py-2.5 text-sm bg-white border rounded-lg focus:outline-none transition-colors ${
                    profileError && !studentClass.trim()
                      ? 'border-rose-500 ring-2 ring-rose-200'
                      : 'border-slate-300 focus:border-emerald-700'
                  }`}
                />
              </div>

              <div className="sm:col-span-4 flex flex-wrap sm:flex-nowrap items-center gap-2">
                <button
                  type="button"
                  onClick={onStartGame}
                  className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-emerald-700 hover:bg-emerald-800 rounded-lg shadow-sm transition-colors whitespace-nowrap"
                >
                  <span>Mulakan Misi</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>

                <button
                  type="button"
                  onClick={onOpenLeaderboard}
                  aria-label="Buka Papan Pendahulu"
                  className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 text-xs font-semibold text-slate-800 bg-white hover:bg-amber-50 border border-slate-300 rounded-lg transition-colors whitespace-nowrap"
                >
                  <Trophy className="w-4 h-4 text-amber-600" aria-hidden="true" />
                  <span className="sm:hidden lg:inline">Kedudukan</span>
                </button>
              </div>
            </div>

            {profileError && (
              <div
                role="alert"
                className="flex items-center gap-2 text-xs font-semibold text-rose-800 bg-rose-50 border border-rose-200 rounded-lg px-3 py-2"
              >
                <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" aria-hidden="true" />
                <span>{profileError}</span>
              </div>
            )}
          </div>

          {/* Colorful 3-Mission Roadmap */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
            <article className="bg-emerald-50/90 border border-emerald-200 rounded-xl p-4 space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-emerald-800">
                  Misi 1 · Bahan Masakan
                </span>
                <ClipboardList className="w-4 h-4 text-emerald-700" aria-hidden="true" />
              </div>
              <h3 className="text-base font-bold text-slate-900">
                Tentukan Kata Adjektif
              </h3>
              <p className="text-xs text-slate-700 leading-relaxed">
                Gerakkan cef ke meja pelanggan &amp; seret 8 bahan ke kata adjektif yang betul.
              </p>
            </article>

            <article className="bg-amber-50/90 border border-amber-200 rounded-xl p-4 space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-amber-800">
                  Misi 2 · 4 Bakul Kategori
                </span>
                <CookingPot className="w-4 h-4 text-amber-700" aria-hidden="true" />
              </div>
              <h3 className="text-base font-bold text-slate-900">
                Ambil, Potong &amp; Masak
              </h3>
              <p className="text-xs text-slate-700 leading-relaxed">
                Asingkan 12 kata Bentuk, Warna, Perasaan &amp; Waktu di 3 stesen dapur kafe.
              </p>
            </article>

            <article className="bg-sky-50/90 border border-sky-200 rounded-xl p-4 space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-sky-800">
                  Misi 3 · Lengkapkan Ayat
                </span>
                <Utensils className="w-4 h-4 text-sky-700" aria-hidden="true" />
              </div>
              <h3 className="text-base font-bold text-slate-900">
                Hantar Pesanan &amp; e-Sijil
              </h3>
              <p className="text-xs text-slate-700 leading-relaxed">
                Taip jawapan untuk 6 pelanggan; e-Sijil automatik terpapar selepas tamat semua misi!
              </p>
            </article>
          </div>

          {/* Award Tiers & Quick Links Footer */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-2.5 border-t border-slate-200 text-xs text-slate-600">
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={onOpenCertificate}
                className="inline-flex items-center gap-1.5 font-semibold text-emerald-800 hover:underline"
              >
                <Award className="w-4 h-4 text-amber-600" aria-hidden="true" />
                <span>Peringkat Anugerah: Chef Junior · Chef Hebat · Masterchef Kata Adjektif</span>
              </button>
            </div>
            <span className="inline-flex items-center gap-1 text-slate-600">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700" aria-hidden="true" />
              <span>100% Bahasa Melayu Malaysia (DSKP Tingkatan 1)</span>
            </span>
          </div>
        </div>
      </section>
    </div>
  );
}
