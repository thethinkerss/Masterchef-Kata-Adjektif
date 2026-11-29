import { CheckCircle2, Clock, X } from 'lucide-react';
import { GamePhase, LevelScoreSummary } from '../types/game';

interface ProgressBoardModalProps {
  open: boolean;
  phase: GamePhase;
  scores: {
    level1: LevelScoreSummary;
    level2: LevelScoreSummary;
    level3: LevelScoreSummary;
  };
  onClose: () => void;
}

export function ProgressBoardModal({
  open,
  phase,
  scores,
  onClose,
}: ProgressBoardModalProps) {
  if (!open) return null;

  const phaseOrder: GamePhase[] = [
    'UTAMA',
    'TAHAP_1',
    'BABAK_1',
    'TAHAP_2',
    'BABAK_2',
    'TAHAP_3',
    'BABAK_3',
  ];
  const currentIdx = phaseOrder.indexOf(phase);

  const rows = [
    {
      level: 'Tahap 1: Padanan Bahan Masakan',
      chefStep: 'Cef Ambil Pesanan Pelanggan',
      done: currentIdx >= phaseOrder.indexOf('BABAK_1'),
      active: phase === 'TAHAP_1',
      score: `${scores.level1.correct} / ${scores.level1.total}`,
    },
    {
      level: 'Tahap 2: Bakul Bentuk, Warna, Perasaan & Waktu',
      chefStep: 'Cef Sediakan Makanan di Dapur',
      done: currentIdx >= phaseOrder.indexOf('BABAK_2'),
      active: phase === 'TAHAP_2',
      score: `${scores.level2.correct} / ${scores.level2.total}`,
    },
    {
      level: 'Tahap 3: Isi Tempat Kosong dalam Ayat',
      chefStep: 'Cef Hantar Pesanan Kepada Pelanggan',
      done: currentIdx >= phaseOrder.indexOf('BABAK_3'),
      active: phase === 'TAHAP_3',
      score: `${scores.level3.correct} / ${scores.level3.total}`,
    },
  ];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60"
      role="dialog"
      aria-modal="true"
      aria-labelledby="papan-kemajuan-title"
    >
      <div className="bg-white border border-slate-200 rounded-2xl max-w-2xl w-full shadow-xl overflow-hidden">
        <div className="flex items-center justify-between gap-4 px-6 py-4 border-b border-slate-200">
          <div>
            <p className="text-xs font-medium text-emerald-800">
              Rekod Pencapaian Murid
            </p>
            <h2 id="papan-kemajuan-title" className="text-xl font-bold text-slate-900">
              Papan Kemajuan Dapur Kata
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center justify-center w-9 h-9 rounded-lg text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-colors"
            aria-label="Tutup papan kemajuan"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        <div className="p-6 space-y-4">
          {rows.map((row) => (
            <div
              key={row.level}
              className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-xl border border-slate-200 bg-slate-50"
            >
              <div className="space-y-1">
                <p className="text-sm font-bold text-slate-900">{row.level}</p>
                <p className="text-xs text-slate-600">
                  Kemajuan Cef: <span className="font-medium text-slate-800">{row.chefStep}</span>
                </p>
              </div>

              <div className="flex items-center gap-4 shrink-0">
                <span className="text-sm font-bold font-mono-nums text-slate-900">
                  {row.score}
                </span>

                {row.done ? (
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-800">
                    <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                    <span>Selesai</span>
                  </span>
                ) : row.active ? (
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-800">
                    <Clock className="w-4 h-4" aria-hidden="true" />
                    <span>Sedang Berjalan</span>
                  </span>
                ) : (
                  <span className="text-xs font-medium text-slate-500">Belum Mula</span>
                )}
              </div>
            </div>
          ))}
        </div>

        <div className="px-6 py-4 border-t border-slate-200 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-sm font-semibold text-white bg-emerald-700 hover:bg-emerald-800 rounded-lg transition-colors"
          >
            Kembali
          </button>
        </div>
      </div>
    </div>
  );
}
