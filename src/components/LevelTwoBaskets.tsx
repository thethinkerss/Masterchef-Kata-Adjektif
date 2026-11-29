import { useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  EyeOff,
  GripVertical,
  Navigation,
  ShoppingBasket,
} from 'lucide-react';
import { LEVEL_2_BASKETS, LEVEL_2_ITEMS } from '../data/dapurKataData';
import { AdjectiveBasketType, Level2Item, LevelScoreSummary } from '../types/game';
import { playErrorTone, playSuccessChime } from '../utils/sound';

const BASKET_HEADER_STYLES: Record<
  AdjectiveBasketType,
  { headerBg: string; cardBg: string; border: string }
> = {
  bentuk: {
    headerBg: 'bg-sky-600 text-white',
    cardBg: 'bg-sky-50/90',
    border: 'border-sky-300',
  },
  warna: {
    headerBg: 'bg-amber-600 text-white',
    cardBg: 'bg-amber-50/90',
    border: 'border-amber-300',
  },
  perasaan: {
    headerBg: 'bg-rose-600 text-white',
    cardBg: 'bg-rose-50/90',
    border: 'border-rose-300',
  },
  waktu: {
    headerBg: 'bg-emerald-600 text-white',
    cardBg: 'bg-emerald-50/90',
    border: 'border-emerald-300',
  },
};

const WORD_TILE_STYLES = [
  'bg-sky-50 border-sky-300 text-sky-950 hover:bg-sky-100',
  'bg-amber-50 border-amber-300 text-amber-950 hover:bg-amber-100',
  'bg-rose-50 border-rose-300 text-rose-950 hover:bg-rose-100',
  'bg-emerald-50 border-emerald-300 text-emerald-950 hover:bg-emerald-100',
];

interface LevelTwoBasketsProps {
  muted: boolean;
  chefArrived: boolean;
  onRequestAutoWalk: () => void;
  onProgress?: (placedCount: number) => void;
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

export function LevelTwoBaskets({
  muted,
  chefArrived,
  onRequestAutoWalk,
  onProgress,
  onComplete,
}: LevelTwoBasketsProps) {
  const orderedBatches = useMemo(() => {
    const shapes = shuffleArray(LEVEL_2_ITEMS.filter((i) => i.basket === 'bentuk'));
    const colors = shuffleArray(LEVEL_2_ITEMS.filter((i) => i.basket === 'warna'));
    const feelings = shuffleArray(LEVEL_2_ITEMS.filter((i) => i.basket === 'perasaan'));
    const times = shuffleArray(LEVEL_2_ITEMS.filter((i) => i.basket === 'waktu'));
    const batch0 = shuffleArray([shapes[0], colors[0], feelings[0], times[0]]);
    const batch1 = shuffleArray([shapes[1], colors[1], feelings[1], times[1]]);
    const batch2 = shuffleArray([shapes[2], colors[2], feelings[2], times[2]]);
    return [batch0, batch1, batch2];
  }, []);

  const [placedMap, setPlacedMap] = useState<Record<string, AdjectiveBasketType>>({});
  const [selectedWordId, setSelectedWordId] = useState<string | null>(null);
  const [draggedWordId, setDraggedWordId] = useState<string | null>(null);
  const [hoverBasket, setHoverBasket] = useState<AdjectiveBasketType | null>(null);
  const [attempts, setAttempts] = useState(0);
  const [failedWordIds, setFailedWordIds] = useState<string[]>([]);
  const [firstTryCorrectIds, setFirstTryCorrectIds] = useState<string[]>([]);
  const [minimized, setMinimized] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);

  const placedCount = Object.keys(placedMap).length;
  const isAllPlaced = placedCount === LEVEL_2_ITEMS.length;
  const phaseIndex = Math.min(Math.floor(placedCount / 4), 2);
  const activeBatchWords = orderedBatches[phaseIndex].filter((w) => !placedMap[w.id]);

  const stationNames = [
    'Stesen 1: Rak Ambil Bahan',
    'Stesen 2: Papan Pemotong',
    'Stesen 3: Dapur Memasak',
  ];

  const evaluatePlacement = (wordId: string, targetBasket: AdjectiveBasketType) => {
    const wordObj: Level2Item | undefined = LEVEL_2_ITEMS.find((w) => w.id === wordId);
    if (!wordObj || placedMap[wordId]) return;

    setAttempts((prev) => prev + 1);

    if (wordObj.basket === targetBasket) {
      playSuccessChime(muted);
      const nextPlaced = { ...placedMap, [wordId]: targetBasket };
      setPlacedMap(nextPlaced);
      onProgress?.(Object.keys(nextPlaced).length);
      if (!failedWordIds.includes(wordId)) {
        setFirstTryCorrectIds((prev) => [...prev, wordId]);
      }
      setSelectedWordId(null);
      setDraggedWordId(null);
      setFeedback({
        type: 'success',
        message: `Tepat! "${wordObj.word}" ialah Kata Adjektif ${
          targetBasket.charAt(0).toUpperCase() + targetBasket.slice(1)
        }. Contoh: ${wordObj.sampleSentence}`,
      });
    } else {
      playErrorTone(muted);
      if (!failedWordIds.includes(wordId)) {
        setFailedWordIds((prev) => [...prev, wordId]);
      }
      const basketDef = LEVEL_2_BASKETS.find((b) => b.id === targetBasket);
      setFeedback({
        type: 'error',
        message: `Kurang tepat. "${wordObj.word}" bukan tergolong dalam ${basketDef?.title}. Cuba lagi.`,
      });
    }
  };

  if (!isAllPlaced && !chefArrived) {
    return (
      <div className="pointer-events-auto bg-gradient-to-r from-amber-50 to-orange-50 border-2 border-amber-400 rounded-2xl p-3.5 shadow-lg max-w-md w-full">
        <div className="flex items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="text-[11px] font-bold text-amber-800">
              Tahap 2 · Fasa {phaseIndex + 1}/3 ({placedCount}/12 kata)
            </p>
            <p className="text-sm font-bold text-slate-900 truncate">
              Gerakkan cef ke {stationNames[phaseIndex]}
            </p>
            <p className="text-xs text-slate-700 mt-0.5">
              Bawa cef ke gelang emas di dapur untuk memunculkan 4 kad kata adjektif.
            </p>
          </div>
          <button
            type="button"
            onClick={onRequestAutoWalk}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-amber-600 hover:bg-amber-700 rounded-lg transition-colors whitespace-nowrap shrink-0"
          >
            <Navigation className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Pergi ke Stesen</span>
          </button>
        </div>
      </div>
    );
  }

  if (minimized && !isAllPlaced) {
    return (
      <button
        type="button"
        onClick={() => setMinimized(false)}
        className="pointer-events-auto inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold text-white bg-amber-600 hover:bg-amber-700 rounded-xl shadow-lg transition-colors"
      >
        <span>Buka Soalan Tahap 2 ({placedCount}/12)</span>
      </button>
    );
  }

  return (
    <section className="pointer-events-auto bg-white border-2 border-amber-200 rounded-2xl shadow-xl w-full md:w-[500px] lg:w-[540px] max-h-[calc(100vh-140px)] overflow-y-auto">
      {/* Vibrant Warm Amber-Orange Header */}
      <div className="bg-gradient-to-r from-amber-500 to-orange-600 text-white px-5 py-4 rounded-t-xl flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-semibold text-amber-100">
            Tahap 2 · {stationNames[phaseIndex]}
          </p>
          <h2 className="text-lg sm:text-xl font-bold leading-snug">
            Asingkan Kata Adjektif ke Dalam Bakul
          </h2>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <span className="text-sm font-bold font-mono-nums bg-white/20 px-2.5 py-1 rounded-lg">
            {placedCount}/{LEVEL_2_ITEMS.length}
          </span>
          {!isAllPlaced && (
            <button
              type="button"
              onClick={() => setMinimized(true)}
              title="Lihat suasana kafe 3D"
              className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold text-amber-950 bg-white/90 hover:bg-white rounded-lg transition-colors"
            >
              <EyeOff className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Kafe 3D</span>
            </button>
          )}
        </div>
      </div>

      <div className="p-4 sm:p-5 space-y-4">
        {/* Compact 3-Step Station Strip */}
        <div className="grid grid-cols-3 gap-2">
          {[
            { step: 1, label: '1. Ambil Bahan', active: placedCount < 4, done: placedCount >= 4 },
            {
              step: 2,
              label: '2. Potong',
              active: placedCount >= 4 && placedCount < 8,
              done: placedCount >= 8,
            },
            {
              step: 3,
              label: '3. Memasak',
              active: placedCount >= 8 && placedCount < 12,
              done: placedCount >= 12,
            },
          ].map((kStep) => (
            <div
              key={kStep.step}
              className={`px-2.5 py-1.5 rounded-lg border text-[11px] text-center font-semibold ${
                kStep.done
                  ? 'bg-emerald-100 border-emerald-400 text-emerald-950'
                  : kStep.active
                    ? 'bg-amber-100 border-amber-400 text-amber-950'
                    : 'bg-slate-50 border-slate-200 text-slate-500'
              }`}
            >
              {kStep.label}
            </div>
          ))}
        </div>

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
                {feedback.type === 'success' ? 'Syabas:' : 'Cuba Lagi:'}
              </span>
              <span>{feedback.message}</span>
            </div>
          </div>
        )}

        {isAllPlaced ? (
          <div className="bg-gradient-to-br from-emerald-50 to-amber-50 border border-emerald-300 rounded-xl p-5 text-center space-y-3">
            <CheckCircle2 className="w-9 h-9 text-emerald-700 mx-auto" aria-hidden="true" />
            <p className="text-base font-bold text-emerald-950">
              Keempat-empat bakul kata adjektif telah penuh dengan tepat!
            </p>
            <p className="text-xs sm:text-sm text-emerald-900">
              Teruskan untuk melihat cef menyiapkan hidangan dan membaca nota
              pembelajaran Tahap 2.
            </p>
            <button
              type="button"
              onClick={() =>
                onComplete({
                  correct: firstTryCorrectIds.length,
                  total: LEVEL_2_ITEMS.length,
                  attempts,
                })
              }
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-emerald-700 hover:bg-emerald-800 rounded-lg transition-colors whitespace-nowrap"
            >
              <span>Cef Sediakan Makanan</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        ) : (
          <>
            <div>
              <h3 className="text-xs font-bold text-slate-800 mb-2">
                Seret atau klik kata ({activeBatchWords.length} berbaki di stesen ini)
              </h3>
              <div className="flex flex-wrap gap-2">
                {activeBatchWords.map((item, idx) => {
                  const isSelected = selectedWordId === item.id;
                  const tileColor = WORD_TILE_STYLES[idx % WORD_TILE_STYLES.length];
                  return (
                    <div
                      key={item.id}
                      draggable
                      onDragStart={(e) => {
                        setDraggedWordId(item.id);
                        setSelectedWordId(item.id);
                        e.dataTransfer.setData('text/plain', item.id);
                        e.dataTransfer.effectAllowed = 'move';
                      }}
                      onDragEnd={() => {
                        setDraggedWordId(null);
                        setHoverBasket(null);
                      }}
                      onClick={() =>
                        setSelectedWordId((prev) => (prev === item.id ? null : item.id))
                      }
                      role="button"
                      tabIndex={0}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          setSelectedWordId((prev) => (prev === item.id ? null : item.id));
                        }
                      }}
                      aria-pressed={isSelected}
                      className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border-2 text-sm font-bold cursor-grab active:cursor-grabbing transition-all select-none ${
                        isSelected
                          ? 'bg-amber-200 border-amber-600 text-amber-950 ring-2 ring-amber-400/60 scale-[1.03]'
                          : tileColor
                      }`}
                    >
                      <GripVertical className="w-3.5 h-3.5 opacity-60" aria-hidden="true" />
                      <span>{item.word}</span>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              {LEVEL_2_BASKETS.map((basket) => {
                const wordsInBasket = LEVEL_2_ITEMS.filter(
                  (item) => placedMap[item.id] === basket.id,
                );
                const isHovered = hoverBasket === basket.id;
                const isFull = wordsInBasket.length === 3;
                const bTheme = BASKET_HEADER_STYLES[basket.id];

                return (
                  <div
                    key={basket.id}
                    onDragOver={(e) => {
                      e.preventDefault();
                      e.dataTransfer.dropEffect = 'move';
                      setHoverBasket(basket.id);
                    }}
                    onDragLeave={() => setHoverBasket(null)}
                    onDrop={(e) => {
                      e.preventDefault();
                      setHoverBasket(null);
                      const droppedId = e.dataTransfer.getData('text/plain') || draggedWordId;
                      if (droppedId) {
                        evaluatePlacement(droppedId, basket.id);
                      }
                    }}
                    onClick={() => {
                      if (selectedWordId) {
                        evaluatePlacement(selectedWordId, basket.id);
                      }
                    }}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if ((e.key === 'Enter' || e.key === ' ') && selectedWordId) {
                        e.preventDefault();
                        evaluatePlacement(selectedWordId, basket.id);
                      }
                    }}
                    aria-label={`${basket.title}, ${wordsInBasket.length} daripada 3 kata`}
                    className={`rounded-xl border-2 overflow-hidden flex flex-col justify-between min-h-[150px] transition-all ${
                      isHovered
                        ? `${bTheme.cardBg} ${bTheme.border} border-dashed scale-[1.02]`
                        : selectedWordId && !isFull
                          ? `${bTheme.cardBg} ${bTheme.border} border-dashed cursor-pointer`
                          : `${bTheme.cardBg} ${bTheme.border}`
                    }`}
                  >
                    <div>
                      <div
                        className={`px-3 py-2 flex items-center justify-between gap-1.5 ${bTheme.headerBg}`}
                      >
                        <div className="flex items-center gap-1.5">
                          <ShoppingBasket className="w-4 h-4" aria-hidden="true" />
                          <h4 className="text-xs sm:text-sm font-bold">
                            {basket.title.replace('Kata Adjektif ', '')}
                          </h4>
                        </div>
                        <span className="text-xs font-bold font-mono-nums bg-white/20 px-1.5 py-0.5 rounded">
                          {wordsInBasket.length}/3
                        </span>
                      </div>

                      <p className="px-3 pt-2 text-[11px] text-slate-700 leading-snug">
                        {basket.shortDesc}
                      </p>
                    </div>

                    <div className="p-3 pt-2 space-y-1">
                      {wordsInBasket.length === 0 ? (
                        <p className="text-[11px] font-medium text-slate-600">
                          {selectedWordId ? 'Klik untuk masukkan' : 'Seret kata ke sini'}
                        </p>
                      ) : (
                        wordsInBasket.map((w) => (
                          <div
                            key={w.id}
                            className="flex items-center justify-between bg-white border border-slate-200 rounded-md px-2 py-1 text-xs font-bold text-slate-900 shadow-2xs"
                          >
                            <span>{w.word}</span>
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700" aria-hidden="true" />
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </>
        )}
      </div>
    </section>
  );
}
