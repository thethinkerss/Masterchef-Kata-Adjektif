import { CheckCircle2, ClipboardList, CookingPot, Utensils, Volume2, VolumeX } from 'lucide-react';
import { GamePhase } from '../types/game';

interface ChefProgressTrackerProps {
  phase: GamePhase;
  totalScore: number;
  maxPossibleScore: number;
  muted: boolean;
  onToggleMute: () => void;
}

export function ChefProgressTracker({
  phase,
  totalScore,
  maxPossibleScore,
  muted,
  onToggleMute,
}: ChefProgressTrackerProps) {
  const step1Done =
    phase === 'BABAK_1' ||
    phase === 'TAHAP_2' ||
    phase === 'BABAK_2' ||
    phase === 'TAHAP_3' ||
    phase === 'BABAK_3';

  const step2Done =
    phase === 'BABAK_2' || phase === 'TAHAP_3' || phase === 'BABAK_3';

  const step3Done = phase === 'BABAK_3';

  const steps = [
    {
      id: 1,
      levelTitle: 'Tahap 1: Bahan Masakan',
      chefMilestone: 'Cef Ambil Pesanan Pelanggan',
      icon: ClipboardList,
      isActive: phase === 'TAHAP_1' || phase === 'BABAK_1',
      isDone: step1Done,
    },
    {
      id: 2,
      levelTitle: 'Tahap 2: Bakul Kata Adjektif',
      chefMilestone: 'Cef Sediakan Makanan',
      icon: CookingPot,
      isActive: phase === 'TAHAP_2' || phase === 'BABAK_2',
      isDone: step2Done,
    },
    {
      id: 3,
      levelTitle: 'Tahap 3: Lengkapkan Ayat',
      chefMilestone: 'Cef Hantar Pesanan',
      icon: Utensils,
      isActive: phase === 'TAHAP_3' || phase === 'BABAK_3',
      isDone: step3Done,
    },
  ];

  return (
    <section
      aria-label="Penjejak kemajuan permainan cef"
      className="bg-white border border-slate-200 rounded-xl p-4 sm:p-5 shadow-xs"
    >
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 flex-1">
          {steps.map((step) => {
            const Icon = step.icon;
            const statusText = step.isDone
              ? 'Selesai'
              : step.isActive
                ? 'Sedang Berjalan'
                : 'Belum Mula';

            return (
              <div
                key={step.id}
                className={`flex items-start gap-3 p-3 rounded-lg border transition-colors ${
                  step.isDone
                    ? 'bg-emerald-50/70 border-emerald-200'
                    : step.isActive
                      ? 'bg-amber-50/60 border-amber-300'
                      : 'bg-slate-50 border-slate-200'
                }`}
              >
                <div
                  className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border ${
                    step.isDone
                      ? 'bg-emerald-700 border-emerald-700 text-white'
                      : step.isActive
                        ? 'bg-amber-600 border-amber-600 text-white'
                        : 'bg-white border-slate-200 text-slate-500'
                  }`}
                >
                  {step.isDone ? (
                    <CheckCircle2 className="w-5 h-5" aria-hidden="true" />
                  ) : (
                    <Icon className="w-5 h-5" aria-hidden="true" />
                  )}
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5 text-xs font-medium text-slate-600">
                    <span>{step.levelTitle}</span>
                    <span aria-hidden="true">·</span>
                    <span
                      className={
                        step.isDone
                          ? 'text-emerald-800 font-semibold'
                          : step.isActive
                            ? 'text-amber-800 font-semibold'
                            : 'text-slate-500'
                      }
                    >
                      {statusText}
                    </span>
                  </div>
                  <p className="mt-0.5 text-sm font-semibold text-slate-900 truncate">
                    {step.chefMilestone}
                  </p>
                </div>
              </div>
            );
          })}
        </div>

        <div className="flex items-center justify-between lg:justify-end gap-4 pt-3 lg:pt-0 border-t lg:border-t-0 lg:border-l border-slate-200 lg:pl-5 shrink-0">
          <div>
            <p className="text-xs font-medium text-slate-500">Markah Keseluruhan</p>
            <p className="text-xl font-bold text-slate-900 font-mono-nums">
              {totalScore} <span className="text-sm font-normal text-slate-500">/ {maxPossibleScore}</span>
            </p>
          </div>

          <button
            type="button"
            onClick={onToggleMute}
            className="inline-flex items-center gap-2 px-3 py-2 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700"
            aria-label={muted ? 'Aktifkan bunyi permainan' : 'Senyapkan bunyi permainan'}
          >
            {muted ? (
              <>
                <VolumeX className="w-4 h-4 text-slate-600" aria-hidden="true" />
                <span>Bunyi Mati</span>
              </>
            ) : (
              <>
                <Volume2 className="w-4 h-4 text-emerald-700" aria-hidden="true" />
                <span>Bunyi Hidup</span>
              </>
            )}
          </button>
        </div>
      </div>
    </section>
  );
}
