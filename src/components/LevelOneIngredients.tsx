import { useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  EyeOff,
  GripVertical,
  Navigation,
} from 'lucide-react';
import { LEVEL_1_ITEMS } from '../data/dapurKataData';
import { IngredientId, Level1Item, LevelScoreSummary } from '../types/game';
import { playErrorTone, playSuccessChime } from '../utils/sound';
import { IngredientIcon } from './IngredientIcon';

const VISIT_LABELS = [
  'Pelanggan 1 (Meja 01)',
  'Pelanggan 3 (Meja 02)',
  'Pelanggan 5 (Meja 03)',
  'Pelanggan 2 (Meja 01)',
];

const INGREDIENT_COLORS: Record<IngredientId, { card: string }> = {
  cili_padi: {
    card: 'bg-rose-50 border-rose-200 hover:border-rose-400',
  },
  gula_melaka: {
    card: 'bg-amber-50 border-amber-200 hover:border-amber-400',
  },
  limau_nipis: {
    card: 'bg-lime-50 border-lime-300 hover:border-lime-500',
  },
  peria_katak: {
    card: 'bg-emerald-50 border-emerald-200 hover:border-emerald-400',
  },
  garam_bukit: {
    card: 'bg-sky-50 border-sky-200 hover:border-sky-400',
  },
  daun_pandan: {
    card: 'bg-teal-50 border-teal-200 hover:border-teal-400',
  },
  keropok_lekor: {
    card: 'bg-orange-50 border-orange-200 hover:border-orange-400',
  },
  sup_ayam: {
    card: 'bg-yellow-50 border-yellow-300 hover:border-yellow-500',
  },
};

const TARGET_CARD_NEUTRAL =
  'bg-indigo-50/70 border-indigo-300 hover:border-indigo-400';

interface LevelOneIngredientsProps {
  muted: boolean;
  chefArrived: boolean;
  onRequestAutoWalk: () => void;
  onProgress?: (matchedCount: number) => void;
  onComplete: (summary: LevelScoreSummary) => void;
}

function shuffleArray<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function LevelOneIngredients({
  muted,
  chefArrived,
  onRequestAutoWalk,
  onProgress,
  onComplete,
}: LevelOneIngredientsProps) {
  const shuffledIngredients = useMemo(() => shuffleArray(LEVEL_1_ITEMS), []);
  const shuffledAdjectives = useMemo(() => shuffleArray(LEVEL_1_ITEMS), []);

  const [matchedIds, setMatchedIds] = useState<IngredientId[]>([]);
  const [selectedId, setSelectedId] = useState<IngredientId | null>(null);
  const [draggedId, setDraggedId] = useState<IngredientId | null>(null);
  const [hoverAdjectiveId, setHoverAdjectiveId] = useState<IngredientId | null>(null);
  const [attempts, setAttempts] = useState(0);
  const [firstTryCorrect, setFirstTryCorrect] = useState<IngredientId[]>([]);
  const [failedOnceIds, setFailedOnceIds] = useState<IngredientId[]>([]);
  const [minimized, setMinimized] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);

  const isAllMatched = matchedIds.length === LEVEL_1_ITEMS.length;
  const currentVisitIndex = Math.min(Math.floor(matchedIds.length / 2), 3);
  const currentCustomerLabel = VISIT_LABELS[currentVisitIndex];

  const batchStart = currentVisitIndex * 2;
  const currentBatch = shuffledIngredients.slice(batchStart, batchStart + 2);
  const remainingInBatch = currentBatch.filter((item) => !matchedIds.includes(item.id));
  const targetAdjectivesForBatch = useMemo(
    () =>
      shuffledAdjectives.filter((adj) =>
        currentBatch.some((b) => b.id === adj.id),
      ),
    [shuffledAdjectives, batchStart],
  );

  const evaluateDrop = (ingredientId: IngredientId, targetAdjectiveItem: Level1Item) => {
    if (matchedIds.includes(targetAdjectiveItem.id)) return;

    setAttempts((prev) => prev + 1);

    if (ingredientId === targetAdjectiveItem.id) {
      playSuccessChime(muted);
      const nextMatched = [...matchedIds, ingredientId];
      setMatchedIds(nextMatched);
      onProgress?.(nextMatched.length);
      if (!failedOnceIds.includes(ingredientId)) {
        setFirstTryCorrect((prev) => [...prev, ingredientId]);
      }
      setSelectedId(null);
      setDraggedId(null);
      setFeedback({
        type: 'success',
        message: `Betul! ${targetAdjectiveItem.explanation}`,
      });
    } else {
      playErrorTone(muted);
      if (!failedOnceIds.includes(targetAdjectiveItem.id)) {
        setFailedOnceIds((prev) => [...prev, targetAdjectiveItem.id]);
      }
      const draggedItem = LEVEL_1_ITEMS.find((i) => i.id === ingredientId);
      setFeedback({
        type: 'error',
        message: `Belum tepat. "${draggedItem?.name}" tidak berpadanan dengan kata adjektif "${targetAdjectiveItem.adjective}". Sila cuba lagi.`,
      });
    }
  };

  if (!isAllMatched && !chefArrived) {
    return (
      <div className="pointer-events-auto bg-gradient-to-r from-amber-50 to-orange-50 border-2 border-amber-400 rounded-2xl p-3.5 shadow-lg max-w-md w-full">
        <div className="flex items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="text-[11px] font-bold text-amber-800">
              Tahap 1 · Pesanan {currentVisitIndex + 1}/4 ({matchedIds.length}/8 bahan)
            </p>
            <p className="text-sm font-bold text-slate-900 truncate">
              Gerakkan cef ke {currentCustomerLabel}
            </p>
            <p className="text-xs text-slate-700 mt-0.5">
              Guna WASD, anak panah, klik lantai, atau pad arah ke gelang emas.
            </p>
          </div>
          <button
            type="button"
            onClick={onRequestAutoWalk}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-amber-600 hover:bg-amber-700 rounded-lg transition-colors whitespace-nowrap shrink-0"
          >
            <Navigation className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Pergi ke Pelanggan</span>
          </button>
        </div>
      </div>
    );
  }

  if (minimized && !isAllMatched) {
    return (
      <button
        type="button"
        onClick={() => setMinimized(false)}
        className="pointer-events-auto inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-700 rounded-xl shadow-lg transition-colors"
      >
        <span>Buka Soalan Tahap 1 ({matchedIds.length}/8)</span>
      </button>
    );
  }

  return (
    <section className="pointer-events-auto bg-white border-2 border-emerald-200 rounded-2xl shadow-xl w-full md:w-[460px] lg:w-[500px] max-h-[calc(100vh-140px)] overflow-y-auto">
      {/* Vibrant Gradient Header */}
      <div className="bg-gradient-to-r from-emerald-600 to-teal-600 text-white px-5 py-4 rounded-t-xl flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-semibold text-emerald-100">
            Tahap 1 · Pesanan {currentVisitIndex + 1}/4 · {currentCustomerLabel}
          </p>
          <h2 className="text-lg sm:text-xl font-bold leading-snug">
            Padankan Bahan dengan Kata Adjektif
          </h2>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <span className="text-sm font-bold font-mono-nums bg-white/20 px-2.5 py-1 rounded-lg">
            {matchedIds.length}/{LEVEL_1_ITEMS.length}
          </span>
          {!isAllMatched && (
            <button
              type="button"
              onClick={() => setMinimized(true)}
              title="Lihat suasana kafe 3D"
              className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold text-emerald-950 bg-white/90 hover:bg-white rounded-lg transition-colors"
            >
              <EyeOff className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Kafe 3D</span>
            </button>
          )}
        </div>
      </div>

      <div className="p-4 sm:p-5 space-y-4">
        {feedback && (
          <div
            role="status"
            aria-live="polite"
            className={`flex items-start gap-2.5 p-3 rounded-xl border text-xs sm:text-sm ${
              feedback.type === 'success'
                ? 'bg-emerald-50 border-emerald-300 text-emerald-950'
                : 'bg-rose-50 border-rose-300 text-rose-950'
            }`}
          >
            {feedback.type === 'success' ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" aria-hidden="true" />
            ) : (
              <AlertCircle className="w-4 h-4 text-rose-700 shrink-0 mt-0.5" aria-hidden="true" />
            )}
            <div>
              <span className="font-bold mr-1">
                {feedback.type === 'success' ? 'Tepat:' : 'Cuba Semula:'}
              </span>
              <span>{feedback.message}</span>
            </div>
          </div>
        )}

        {isAllMatched ? (
          <div className="bg-gradient-to-br from-emerald-50 to-teal-50 border border-emerald-300 rounded-xl p-5 text-center space-y-3">
            <CheckCircle2 className="w-9 h-9 text-emerald-700 mx-auto" aria-hidden="true" />
            <p className="text-base font-bold text-emerald-950">
              Semua pesanan bahan masakan telah berjaya dipadankan!
            </p>
            <p className="text-xs sm:text-sm text-emerald-900">
              Teruskan untuk menyaksikan cef mengesahkan pesanan pelanggan dan membaca
              nota pembelajaran Tahap 1.
            </p>
            <button
              type="button"
              onClick={() =>
                onComplete({
                  correct: firstTryCorrect.length,
                  total: LEVEL_1_ITEMS.length,
                  attempts,
                })
              }
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-emerald-700 hover:bg-emerald-800 rounded-lg transition-colors whitespace-nowrap"
            >
              <span>Cef Ambil Pesanan Pelanggan</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="space-y-2">
              <h3 className="text-xs font-bold text-slate-800">
                1. Seret atau klik bahan masakan ({remainingInBatch.length} berbaki)
              </h3>
              <div className="grid grid-cols-1 gap-2">
                {remainingInBatch.map((item) => {
                  const isSelected = selectedId === item.id;
                  const palette = INGREDIENT_COLORS[item.id];
                  return (
                    <div
                      key={item.id}
                      draggable
                      onDragStart={(e) => {
                        setDraggedId(item.id);
                        setSelectedId(item.id);
                        e.dataTransfer.setData('text/plain', item.id);
                        e.dataTransfer.effectAllowed = 'move';
                      }}
                      onDragEnd={() => {
                        setDraggedId(null);
                        setHoverAdjectiveId(null);
                      }}
                      onClick={() =>
                        setSelectedId((prev) => (prev === item.id ? null : item.id))
                      }
                      role="button"
                      tabIndex={0}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          setSelectedId((prev) => (prev === item.id ? null : item.id));
                        }
                      }}
                      aria-pressed={isSelected}
                      className={`flex items-center gap-3 p-2.5 rounded-xl border-2 cursor-grab active:cursor-grabbing transition-all select-none ${
                        isSelected
                          ? 'bg-amber-100 border-amber-500 shadow-sm ring-2 ring-amber-400/50'
                          : palette.card
                      }`}
                    >
                      <GripVertical className="w-4 h-4 text-slate-500 shrink-0" aria-hidden="true" />
                      <div className="w-10 h-10 rounded-lg bg-white border border-slate-200 flex items-center justify-center shrink-0">
                        <IngredientIcon id={item.id} className="w-8 h-8" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-bold text-slate-900 truncate">
                          {item.name}
                        </p>
                        <p className="text-xs text-slate-600 truncate">{item.subtitle}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="space-y-2">
              <h3 className="text-xs font-bold text-slate-800">
                2. Lepaskan pada kad kata adjektif yang betul
              </h3>
              <div className="grid grid-cols-2 gap-2.5">
                {targetAdjectivesForBatch.map((target) => {
                  const isMatched = matchedIds.includes(target.id);
                  const isHovered = hoverAdjectiveId === target.id;

                  return (
                    <div
                      key={target.id}
                      onDragOver={(e) => {
                        if (!isMatched) {
                          e.preventDefault();
                          e.dataTransfer.dropEffect = 'move';
                          setHoverAdjectiveId(target.id);
                        }
                      }}
                      onDragLeave={() => setHoverAdjectiveId(null)}
                      onDrop={(e) => {
                        e.preventDefault();
                        setHoverAdjectiveId(null);
                        const droppedId = (e.dataTransfer.getData('text/plain') ||
                          draggedId) as IngredientId;
                        if (droppedId) {
                          evaluateDrop(droppedId, target);
                        }
                      }}
                      onClick={() => {
                        if (!isMatched && selectedId) {
                          evaluateDrop(selectedId, target);
                        }
                      }}
                      role="button"
                      tabIndex={isMatched ? -1 : 0}
                      onKeyDown={(e) => {
                        if ((e.key === 'Enter' || e.key === ' ') && !isMatched && selectedId) {
                          e.preventDefault();
                          evaluateDrop(selectedId, target);
                        }
                      }}
                      aria-label={`Kata adjektif ${target.adjective}, ${
                        isMatched ? 'sudah dipadankan' : 'belum dipadankan'
                      }`}
                      className={`rounded-xl border-2 p-3 transition-all min-h-[100px] flex flex-col justify-between ${
                        isMatched
                          ? 'bg-emerald-100/90 border-emerald-500'
                          : isHovered
                            ? 'bg-amber-100 border-amber-500 border-dashed scale-[1.02]'
                            : selectedId
                              ? `${TARGET_CARD_NEUTRAL} border-dashed hover:scale-[1.01] cursor-pointer`
                              : `${TARGET_CARD_NEUTRAL} border-dashed`
                      }`}
                    >
                      <div className="flex items-start justify-between gap-1">
                        <div>
                          <p
                            className={`text-[11px] font-semibold ${
                              isMatched ? 'text-emerald-800' : 'text-indigo-800'
                            }`}
                          >
                            {target.categoryLabel}
                          </p>
                          <p className="text-base font-bold text-slate-900 mt-0.5">
                            {target.adjective}
                          </p>
                        </div>
                        {isMatched && (
                          <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" aria-hidden="true" />
                        )}
                      </div>

                      {isMatched ? (
                        <div className="mt-2 pt-2 border-t border-emerald-300 flex items-center gap-2">
                          <IngredientIcon id={target.id} className="w-6 h-6 shrink-0" />
                          <span className="text-xs font-bold text-slate-900 truncate">
                            {target.name}
                          </span>
                        </div>
                      ) : (
                        <p className="mt-2 text-[11px] font-medium text-slate-600">
                          {selectedId ? 'Klik untuk padankan' : 'Seret bahan ke sini'}
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
