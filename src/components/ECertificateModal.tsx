import { useState } from 'react';
import { Award, Download, Lock, Trophy, X } from 'lucide-react';
import { LeaderboardEntry } from '../types/game';
import {
  CertificateTierInfo,
  formatDurationMalay,
  getCertificateTierInfo,
  getScorePercent,
} from '../utils/leaderboardStorage';

interface ECertificateModalProps {
  open: boolean;
  entry: LeaderboardEntry | null;
  onUpdateStudentDetails?: (name: string, className: string) => void;
  onOpenLeaderboard?: () => void;
  onClose: () => void;
}

function formatDateMalay(iso: string): string {
  try {
    const date = new Date(iso);
    return date.toLocaleDateString('ms-MY', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });
  } catch {
    return new Date().toLocaleDateString('ms-MY');
  }
}

function ChefCrestLogo({ tier }: { tier: CertificateTierInfo }) {
  const starCount = tier.id === 'masterchef' ? 3 : tier.id === 'hebat' ? 2 : 1;
  const primary = tier.frameColorHex;
  const accent = tier.accentColorHex;

  return (
    <svg
      viewBox="0 0 140 120"
      className="w-24 h-20 mx-auto"
      aria-label={`Logo rasmi ${tier.title}`}
    >
      {/* Laurel Wreath Arc */}
      <path
        d="M26 84 C16 62, 22 36, 40 24"
        fill="none"
        stroke={accent}
        strokeWidth="3.5"
        strokeLinecap="round"
      />
      <path
        d="M114 84 C124 62, 118 36, 100 24"
        fill="none"
        stroke={accent}
        strokeWidth="3.5"
        strokeLinecap="round"
      />
      {[
        [24, 72, -35],
        [21, 56, -15],
        [26, 40, 10],
        [116, 72, 35],
        [119, 56, 15],
        [114, 40, -10],
      ].map(([lx, ly, rot], idx) => (
        <ellipse
          key={idx}
          cx={lx}
          cy={ly}
          rx="6"
          ry="3"
          transform={`rotate(${rot} ${lx} ${ly})`}
          fill={accent}
        />
      ))}

      {/* Crossed Culinary Spoon & Fork Behind Emblem */}
      <g stroke={primary} strokeWidth="3.5" strokeLinecap="round" fill="none">
        <line x1="36" y1="92" x2="104" y2="34" />
        <line x1="104" y1="92" x2="36" y2="34" />
      </g>
      <circle cx="104" cy="34" r="6" fill={accent} stroke={primary} strokeWidth="2" />
      <circle cx="36" cy="34" r="5" fill={accent} stroke={primary} strokeWidth="2" />

      {/* Central Shield Medallion */}
      <circle cx="70" cy="60" r="34" fill="#fffef8" stroke={primary} strokeWidth="3.5" />
      <circle cx="70" cy="60" r="29" fill="none" stroke={accent} strokeWidth="1.5" />

      {/* Chef Hat (Toque) */}
      <path
        d="M52 57 C46 57, 43 49, 49 44 C51 36, 61 33, 70 36 C79 33, 89 36, 91 44 C97 49, 94 57, 88 57 Z"
        fill="#ffffff"
        stroke={primary}
        strokeWidth="2.6"
        strokeLinejoin="round"
      />
      <rect
        x="53"
        y="57"
        width="34"
        height="13"
        rx="2.5"
        fill={primary}
      />
      <line x1="59" y1="45" x2="60" y2="55" stroke={accent} strokeWidth="1.8" strokeLinecap="round" />
      <line x1="70" y1="42" x2="70" y2="55" stroke={accent} strokeWidth="1.8" strokeLinecap="round" />
      <line x1="81" y1="45" x2="80" y2="55" stroke={accent} strokeWidth="1.8" strokeLinecap="round" />

      {/* Tier Stars */}
      {Array.from({ length: starCount }).map((_, idx) => {
        const offsetX = (idx - (starCount - 1) / 2) * 16;
        const cx = 70 + offsetX;
        const cy = 104;
        return (
          <polygon
            key={idx}
            points={`${cx},${cy - 7} ${cx + 2.2},${cy - 2.2} ${cx + 7},${cy - 1.5} ${cx + 3.4},${cy + 1.8} ${cx + 4.3},${cy + 6.5} ${cx},${cy + 4.1} ${cx - 4.3},${cy + 6.5} ${cx - 3.4},${cy + 1.8} ${cx - 7},${cy - 1.5} ${cx - 2.2},${cy - 2.2}`}
            fill={accent}
            stroke={primary}
            strokeWidth="0.9"
          />
        );
      })}
    </svg>
  );
}

function CornerFlourish({
  color,
  className,
}: {
  color: string;
  className?: string;
}) {
  return (
    <svg viewBox="0 0 64 64" className={`w-10 h-10 ${className ?? ''}`} aria-hidden="true">
      <path
        d="M6 54 L6 14 C6 8, 8 6, 14 6 L54 6"
        fill="none"
        stroke={color}
        strokeWidth="3"
        strokeLinecap="round"
      />
      <path
        d="M14 44 L14 18 C14 15, 15 14, 18 14 L44 14"
        fill="none"
        stroke={color}
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      <circle cx="14" cy="14" r="3" fill={color} />
    </svg>
  );
}

function drawStarCanvas(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  outerR: number,
  innerR: number,
  fillColor: string,
  strokeColor: string,
) {
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const r = i % 2 === 0 ? outerR : innerR;
    const angle = (Math.PI / 5) * i - Math.PI / 2;
    const x = cx + Math.cos(angle) * r;
    const y = cy + Math.sin(angle) * r;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
  ctx.fillStyle = fillColor;
  ctx.fill();
  ctx.strokeStyle = strokeColor;
  ctx.lineWidth = 1.5;
  ctx.stroke();
}

function drawChefLogoCanvas(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  tier: CertificateTierInfo,
) {
  const primary = tier.frameColorHex;
  const accent = tier.accentColorHex;

  // Laurel arcs
  ctx.strokeStyle = accent;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(cx, cy, 62, Math.PI * 0.72, Math.PI * 1.25);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(cx, cy, 62, -Math.PI * 0.25, Math.PI * 0.28);
  ctx.stroke();

  // Crossed utensils
  ctx.strokeStyle = primary;
  ctx.lineWidth = 4.5;
  ctx.beginPath();
  ctx.moveTo(cx - 42, cy + 38);
  ctx.lineTo(cx + 42, cy - 38);
  ctx.moveTo(cx + 42, cy + 38);
  ctx.lineTo(cx - 42, cy - 38);
  ctx.stroke();

  // Central shield medallion
  ctx.fillStyle = '#fffef8';
  ctx.beginPath();
  ctx.arc(cx, cy, 44, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = primary;
  ctx.lineWidth = 4.5;
  ctx.stroke();

  ctx.strokeStyle = accent;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(cx, cy, 37, 0, Math.PI * 2);
  ctx.stroke();

  // Chef Hat (Toque)
  ctx.fillStyle = '#ffffff';
  ctx.strokeStyle = primary;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(cx - 14, cy - 11, 11, Math.PI * 0.5, Math.PI * 1.7);
  ctx.arc(cx, cy - 19, 13, Math.PI * 1.05, Math.PI * 1.95);
  ctx.arc(cx + 14, cy - 11, 11, -Math.PI * 0.7, Math.PI * 0.5);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Hat band
  ctx.fillStyle = primary;
  ctx.fillRect(cx - 20, cy - 1, 40, 15);

  // Pleat lines
  ctx.strokeStyle = accent;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(cx - 10, cy - 16);
  ctx.lineTo(cx - 9, cy - 4);
  ctx.moveTo(cx, cy - 20);
  ctx.lineTo(cx, cy - 4);
  ctx.moveTo(cx + 10, cy - 16);
  ctx.lineTo(cx + 9, cy - 4);
  ctx.stroke();

  // Stars below crest
  const starCount = tier.id === 'masterchef' ? 3 : tier.id === 'hebat' ? 2 : 1;
  for (let i = 0; i < starCount; i++) {
    const sx = cx + (i - (starCount - 1) / 2) * 24;
    drawStarCanvas(ctx, sx, cy + 54, 9, 4.2, accent, primary);
  }
}

function downloadCertificatePng(entry: LeaderboardEntry, name: string, className: string) {
  const tier = getCertificateTierInfo(entry.totalScore, entry.maxScore);
  const canvas = document.createElement('canvas');
  canvas.width = 1600;
  canvas.height = 1130;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  // Warm parchment radial gradient background
  const bgGrad = ctx.createRadialGradient(800, 540, 120, 800, 565, 960);
  bgGrad.addColorStop(0, '#fffef9');
  bgGrad.addColorStop(0.65, '#fcf7e8');
  bgGrad.addColorStop(1, '#f4ebd0');
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, 1600, 1130);

  // Subtle geometric guilloche watermark rings in background
  ctx.strokeStyle = 'rgba(180, 130, 50, 0.06)';
  ctx.lineWidth = 2;
  for (let r = 180; r <= 420; r += 60) {
    ctx.beginPath();
    ctx.arc(800, 565, r, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Decorative corner triangles
  ctx.fillStyle = tier.frameColorHex;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(185, 0);
  ctx.lineTo(0, 185);
  ctx.closePath();
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(1600, 1130);
  ctx.lineTo(1415, 1130);
  ctx.lineTo(1600, 945);
  ctx.closePath();
  ctx.fill();

  // Triple formal certificate borders
  ctx.strokeStyle = tier.frameColorHex;
  ctx.lineWidth = 10;
  ctx.strokeRect(38, 38, 1524, 1054);

  ctx.strokeStyle = tier.accentColorHex;
  ctx.lineWidth = 3.5;
  ctx.strokeRect(58, 58, 1484, 1014);

  ctx.strokeStyle = 'rgba(15, 23, 42, 0.14)';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(72, 72, 1456, 986);

  // Chef Logo Crest at Top Center
  drawChefLogoCanvas(ctx, 800, 152, tier);

  // Header Kicker
  ctx.textAlign = 'center';
  ctx.fillStyle = tier.frameColorHex;
  ctx.font = 'bold 21px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(
    'AKADEMI KAFE 3D DAPUR KATA · DSKP BAHASA MELAYU TINGKATAN 1',
    800,
    248,
  );

  // Main Title
  ctx.fillStyle = '#0f172a';
  ctx.font = 'bold 58px "Fraunces", Georgia, serif';
  ctx.fillText(tier.title.toUpperCase(), 800, 316);

  // Subtitle
  ctx.fillStyle = tier.badgeTextColorHex;
  ctx.font = 'bold 24px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(tier.certHeading, 800, 358);

  // Divider line
  ctx.strokeStyle = tier.accentColorHex;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(460, 384);
  ctx.lineTo(1140, 384);
  ctx.stroke();

  // Presentation copy
  ctx.fillStyle = '#475569';
  ctx.font = '24px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('Dengan sukacitanya sijil digital rasmi ini dianugerahkan kepada', 800, 440);

  // Student Name
  ctx.fillStyle = '#0f172a';
  ctx.font = 'bold 56px "Fraunces", Georgia, serif';
  ctx.fillText(name.trim() || 'Murid Dapur Kata', 800, 514);

  // Name underline
  ctx.strokeStyle = tier.accentColorHex;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(360, 540);
  ctx.lineTo(1240, 540);
  ctx.stroke();

  // Class
  ctx.fillStyle = '#1e293b';
  ctx.font = 'bold 26px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(`Kelas: ${className.trim() || '1 Amanah'}`, 800, 586);

  // Achievement Body
  ctx.fillStyle = '#334155';
  ctx.font = '23px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(
    'kerana telah berjaya menamatkan ketiga-tiga tahap permainan 3D Kata Adjektif Dapur Kata.',
    800,
    642,
  );
  ctx.fillStyle = '#475569';
  ctx.font = '21px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(tier.encouragement, 800, 680);

  // Score Summary Boxes
  const scorePct = getScorePercent(entry.totalScore, entry.maxScore);
  const metrics = [
    { label: 'MARKAH', val: `${entry.totalScore} / ${entry.maxScore} (${scorePct}%)` },
    { label: 'KETEPATAN', val: `${entry.accuracyPercent}%` },
    { label: 'ANUGERAH SIJIL', val: tier.title.toUpperCase() },
    { label: 'MASA TAMAT', val: formatDurationMalay(entry.durationSeconds) },
  ];

  const boxWidth = 295;
  const gap = 20;
  const startX = 800 - (boxWidth * 4 + gap * 3) / 2;
  metrics.forEach((m, idx) => {
    const bx = startX + idx * (boxWidth + gap);
    const by = 724;
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(bx, by, boxWidth, 108);
    ctx.strokeStyle = tier.accentColorHex;
    ctx.lineWidth = 2;
    ctx.strokeRect(bx, by, boxWidth, 108);

    ctx.fillStyle = '#64748b';
    ctx.font = 'bold 15px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(m.label, bx + boxWidth / 2, by + 35);

    ctx.fillStyle = '#0f172a';
    ctx.font =
      idx === 2
        ? 'bold 19px "Plus Jakarta Sans", sans-serif'
        : 'bold 28px "JetBrains Mono", monospace';
    ctx.fillText(m.val, bx + boxWidth / 2, by + 80);
  });

  // Ribbon Tails behind Seal
  ctx.fillStyle = tier.frameColorHex;
  ctx.beginPath();
  ctx.moveTo(772, 965);
  ctx.lineTo(754, 1048);
  ctx.lineTo(780, 1030);
  ctx.lineTo(796, 1048);
  ctx.closePath();
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(828, 965);
  ctx.lineTo(804, 1048);
  ctx.lineTo(820, 1030);
  ctx.lineTo(846, 1048);
  ctx.closePath();
  ctx.fill();

  // Official Tier Seal Circle
  ctx.fillStyle = tier.accentColorHex;
  ctx.beginPath();
  ctx.arc(800, 945, 56, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = tier.frameColorHex;
  ctx.lineWidth = 4;
  ctx.stroke();

  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(800, 945, 46, 0, Math.PI * 2);
  ctx.stroke();

  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 18px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(tier.sealTop, 800, 940);
  ctx.font = 'bold 16px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(tier.sealBottom, 800, 966);

  // Left Footer Date & Code
  ctx.textAlign = 'left';
  ctx.fillStyle = '#334155';
  ctx.font = 'bold 20px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(`Tarikh: ${formatDateMalay(entry.completedAt)}`, 135, 955);
  ctx.fillStyle = '#64748b';
  ctx.font = '18px "JetBrains Mono", monospace';
  ctx.fillText(`No. Siri: DK-${entry.id.slice(-6).toUpperCase()}`, 135, 990);

  // Right Footer Calligraphic Signature & Title
  ctx.strokeStyle = '#0f172a';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(1225, 920);
  ctx.bezierCurveTo(1265, 882, 1295, 938, 1340, 898);
  ctx.bezierCurveTo(1375, 868, 1395, 930, 1445, 902);
  ctx.stroke();

  ctx.strokeStyle = '#334155';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(1160, 945);
  ctx.lineTo(1465, 945);
  ctx.stroke();

  ctx.textAlign = 'right';
  ctx.fillStyle = '#0f172a';
  ctx.font = 'bold 20px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('Penyelaras Bahasa Melayu Tingkatan 1', 1465, 976);
  ctx.fillStyle = '#64748b';
  ctx.font = '18px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('Akademi Kafe 3D Dapur Kata', 1465, 1004);

  const safeSlug = (name.trim() || 'murid')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-');
  const link = document.createElement('a');
  link.download = `e-Sijil-${tier.id}-${safeSlug}.png`;
  link.href = canvas.toDataURL('image/png');
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

export function ECertificateModal({
  open,
  entry,
  onUpdateStudentDetails,
  onOpenLeaderboard,
  onClose,
}: ECertificateModalProps) {
  const [editName, setEditName] = useState('');
  const [editClass, setEditClass] = useState('');
  const [lastEntryId, setLastEntryId] = useState<string | null>(null);

  if (entry && entry.id !== lastEntryId) {
    setLastEntryId(entry.id);
    setEditName(entry.studentName);
    setEditClass(entry.className);
  }

  if (!open) return null;

  const displayName = editName || entry?.studentName || 'Murid Dapur Kata';
  const displayClass = editClass || entry?.className || '1 Amanah';
  const tier = entry ? getCertificateTierInfo(entry.totalScore, entry.maxScore) : null;
  const scorePct = entry ? getScorePercent(entry.totalScore, entry.maxScore) : 0;

  const outerFrameClass =
    tier?.id === 'masterchef'
      ? 'border-emerald-800'
      : tier?.id === 'hebat'
        ? 'border-teal-700'
        : 'border-slate-700';

  const innerFrameClass =
    tier?.id === 'masterchef'
      ? 'border-amber-500'
      : tier?.id === 'hebat'
        ? 'border-sky-500'
        : 'border-slate-400';

  const sealClass =
    tier?.id === 'masterchef'
      ? 'bg-amber-500 border-amber-700'
      : tier?.id === 'hebat'
        ? 'bg-sky-600 border-sky-800'
        : 'bg-slate-600 border-slate-800';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60"
      role="dialog"
      aria-modal="true"
      aria-labelledby="esijil-title"
    >
      <div className="bg-white border border-slate-200 rounded-2xl max-w-4xl w-full max-h-[90vh] flex flex-col shadow-xl overflow-hidden">
        <div className="flex items-center justify-between gap-4 px-6 py-4 border-b border-slate-200">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center justify-center text-emerald-700 shrink-0">
              <Award className="w-5 h-5" aria-hidden="true" />
            </div>
            <div>
              <p className="text-xs font-medium text-emerald-800">
                3 Tahap Sijil: Chef Junior · Chef Hebat · Masterchef Kata Adjektif
              </p>
              <h2 id="esijil-title" className="text-xl font-bold text-slate-900">
                e-Sijil Digital Dapur Kata
              </h2>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center justify-center w-9 h-9 rounded-lg text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-colors"
            aria-label="Tutup e-sijil"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        <div className="overflow-y-auto p-6 flex-1 space-y-5">
          {/* 3-Tier Explanation Strip */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs">
            {[
              {
                id: 'junior',
                title: 'Chef Junior',
                range: 'Markah Rendah (< 60%)',
                activeStyle: 'bg-slate-100 border-slate-400 text-slate-900',
              },
              {
                id: 'hebat',
                title: 'Chef Hebat',
                range: 'Markah Sederhana (60% – 84%)',
                activeStyle: 'bg-sky-50 border-sky-400 text-sky-950',
              },
              {
                id: 'masterchef',
                title: 'Masterchef Kata Adjektif',
                range: 'Markah Tinggi (85% – 100%)',
                activeStyle: 'bg-amber-50 border-amber-500 text-amber-950',
              },
            ].map((item) => {
              const isEarned = tier?.id === item.id;
              return (
                <div
                  key={item.id}
                  className={`rounded-xl border px-3.5 py-2.5 ${
                    isEarned
                      ? `${item.activeStyle} font-semibold shadow-xs`
                      : 'bg-slate-50 border-slate-200 text-slate-600'
                  }`}
                >
                  <p className="font-bold">{item.title}</p>
                  <p className="text-[11px] opacity-85 mt-0.5">{item.range}</p>
                </div>
              );
            })}
          </div>

          {!entry || !tier ? (
            <div className="bg-slate-50 border border-slate-200 rounded-2xl p-8 text-center space-y-3">
              <Lock className="w-10 h-10 text-slate-400 mx-auto" aria-hidden="true" />
              <h3 className="text-lg font-bold text-slate-900">
                e-Sijil Belum Dibuka
              </h3>
              <p className="text-sm text-slate-600 max-w-md mx-auto">
                Lengkapkan ketiga-tiga tahap permainan Dapur Kata untuk menerima salah
                satu daripada tiga e-Sijil (Chef Junior, Chef Hebat, atau Masterchef Kata
                Adjektif) mengikut markah anda.
              </p>
              {onOpenLeaderboard && (
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenLeaderboard();
                  }}
                  className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-emerald-800 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 rounded-lg transition-colors"
                >
                  <Trophy className="w-4 h-4" aria-hidden="true" />
                  <span>Buka Papan Pendahulu</span>
                </button>
              )}
            </div>
          ) : (
            <>
              {/* Editable Name & Class Strip */}
              <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label
                    htmlFor="cert-student-name"
                    className="block text-xs font-semibold text-slate-700 mb-1"
                  >
                    Nama pada e-Sijil
                  </label>
                  <input
                    id="cert-student-name"
                    type="text"
                    value={editName}
                    onChange={(e) => {
                      setEditName(e.target.value);
                      onUpdateStudentDetails?.(e.target.value, editClass);
                    }}
                    placeholder="Taip nama penuh murid..."
                    className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-emerald-700"
                  />
                </div>
                <div>
                  <label
                    htmlFor="cert-student-class"
                    className="block text-xs font-semibold text-slate-700 mb-1"
                  >
                    Kelas / Tingkatan
                  </label>
                  <input
                    id="cert-student-class"
                    type="text"
                    value={editClass}
                    onChange={(e) => {
                      setEditClass(e.target.value);
                      onUpdateStudentDetails?.(editName, e.target.value);
                    }}
                    placeholder="Contoh: 1 Amanah"
                    className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-emerald-700"
                  />
                </div>
              </div>

              {/* Ornate & Authentic Visual e-Sijil Preview */}
              <div
                className={`bg-gradient-to-br from-[#fffef9] via-[#fcf7e8] to-[#f4ebd0] border-[5px] ${outerFrameClass} rounded-xl p-2 shadow-md`}
              >
                <div
                  className={`relative border-2 ${innerFrameClass} rounded-lg p-6 sm:p-8 text-center space-y-4 overflow-hidden`}
                >
                  {/* Decorative Corner Filigrees */}
                  <CornerFlourish
                    color={tier.accentColorHex}
                    className="absolute top-2 left-2"
                  />
                  <CornerFlourish
                    color={tier.accentColorHex}
                    className="absolute top-2 right-2 rotate-90"
                  />
                  <CornerFlourish
                    color={tier.accentColorHex}
                    className="absolute bottom-2 left-2 -rotate-90"
                  />
                  <CornerFlourish
                    color={tier.accentColorHex}
                    className="absolute bottom-2 right-2 rotate-180"
                  />

                  {/* Official Chef Crest Logo */}
                  <ChefCrestLogo tier={tier} />

                  <p className="text-[11px] sm:text-xs font-bold tracking-wider text-emerald-900">
                    AKADEMI KAFE 3D DAPUR KATA · DSKP BAHASA MELAYU TINGKATAN 1
                  </p>

                  <div className="space-y-1">
                    <h3 className="text-2xl sm:text-4xl font-bold text-slate-900 font-display tracking-tight">
                      {tier.title.toUpperCase()}
                    </h3>
                    <p
                      className="text-xs sm:text-sm font-bold"
                      style={{ color: tier.badgeTextColorHex }}
                    >
                      {tier.certHeading}
                    </p>
                  </div>

                  <div className="w-48 h-0.5 bg-amber-400/70 mx-auto" />

                  <div className="space-y-1.5 py-1">
                    <p className="text-xs sm:text-sm text-slate-600">
                      Dengan sukacitanya sijil digital rasmi ini dianugerahkan kepada
                    </p>
                    <p className="text-2xl sm:text-3xl font-bold text-slate-900 font-display">
                      {displayName}
                    </p>
                    <p className="text-sm font-bold text-slate-800">
                      Kelas: {displayClass}
                    </p>
                  </div>

                  <p className="text-xs sm:text-sm text-slate-700 max-w-xl mx-auto leading-relaxed">
                    {tier.encouragement}
                  </p>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
                    <div className="bg-white/95 border border-amber-300/80 rounded-lg p-3 shadow-2xs">
                      <p className="text-[11px] font-semibold text-slate-500">Markah</p>
                      <p className="text-base sm:text-lg font-bold text-slate-900 font-mono-nums">
                        {entry.totalScore}/{entry.maxScore} ({scorePct}%)
                      </p>
                    </div>
                    <div className="bg-white/95 border border-amber-300/80 rounded-lg p-3 shadow-2xs">
                      <p className="text-[11px] font-semibold text-slate-500">Ketepatan</p>
                      <p className="text-base sm:text-lg font-bold text-emerald-700 font-mono-nums">
                        {entry.accuracyPercent}%
                      </p>
                    </div>
                    <div className="bg-white/95 border border-amber-300/80 rounded-lg p-3 shadow-2xs">
                      <p className="text-[11px] font-semibold text-slate-500">Anugerah Sijil</p>
                      <p className="text-sm font-bold text-slate-900 mt-0.5">
                        {tier.title}
                      </p>
                    </div>
                    <div className="bg-white/95 border border-amber-300/80 rounded-lg p-3 shadow-2xs">
                      <p className="text-[11px] font-semibold text-slate-500">Masa Tamat</p>
                      <p className="text-base sm:text-lg font-bold text-slate-900 font-mono-nums">
                        {formatDurationMalay(entry.durationSeconds)}
                      </p>
                    </div>
                  </div>

                  {/* Formal Footer with Ribbon Seal & Handwritten Signature */}
                  <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-5 border-t border-amber-300/60 text-xs text-slate-700">
                    <div className="text-center sm:text-left">
                      <p className="font-semibold">Tarikh: {formatDateMalay(entry.completedAt)}</p>
                      <p className="font-mono-nums text-[11px] text-slate-500 mt-0.5">
                        No. Siri: DK-{entry.id.slice(-6).toUpperCase()}
                      </p>
                    </div>

                    {/* Ribbon Seal */}
                    <div className="relative flex flex-col items-center shrink-0 pb-2">
                      <div
                        className={`w-16 h-16 rounded-full border-4 text-white flex flex-col items-center justify-center font-bold text-[10px] leading-tight shadow-sm ring-2 ring-white/80 ${sealClass}`}
                      >
                        <span>{tier.sealTop}</span>
                        <span>{tier.sealBottom}</span>
                      </div>
                      <div className="flex gap-2 -mt-2" aria-hidden="true">
                        <span
                          className="w-3 h-4 rounded-b-sm"
                          style={{ backgroundColor: tier.frameColorHex }}
                        />
                        <span
                          className="w-3 h-4 rounded-b-sm"
                          style={{ backgroundColor: tier.frameColorHex }}
                        />
                      </div>
                    </div>

                    <div className="text-center sm:text-right space-y-1">
                      <svg
                        viewBox="0 0 140 28"
                        className="w-28 h-6 mx-auto sm:ml-auto sm:mr-0 text-slate-800"
                        aria-hidden="true"
                      >
                        <path
                          d="M8 22 C24 4, 42 26, 62 10 C78 -2, 92 24, 112 12 C120 7, 128 16, 134 11"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2.2"
                          strokeLinecap="round"
                        />
                      </svg>
                      <div className="border-t border-slate-400 pt-1">
                        <p className="font-bold text-slate-900">
                          Penyelaras Bahasa Melayu Tingkatan 1
                        </p>
                        <p className="text-[11px] text-slate-500">
                          Akademi Kafe 3D Dapur Kata
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </>
          )}
        </div>

        <div className="px-6 py-4 border-t border-slate-200 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-sm font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors"
          >
            Tutup
          </button>

          {entry && (
            <button
              type="button"
              onClick={() => downloadCertificatePng(entry, displayName, displayClass)}
              className="inline-flex items-center gap-2 px-5 py-2 text-sm font-semibold text-white bg-emerald-700 hover:bg-emerald-800 rounded-lg transition-colors whitespace-nowrap"
            >
              <Download className="w-4 h-4" aria-hidden="true" />
              <span>Muat Turun e-Sijil (PNG)</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
