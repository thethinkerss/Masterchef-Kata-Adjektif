import { FormEvent, useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  EyeOff,
  HelpCircle,
  Navigation,
} from 'lucide-react';
import { LEVEL_3_QUESTIONS } from '../data/dapurKataData';
import { LevelScoreSummary } from '../types/game';
import { playErrorTone, playSuccessChime } from '../utils/sound';

const CUSTOMER_LABELS = [
  'Pelanggan 1 · Meja 01',
  'Pelanggan 2 · Meja 01',
  'Pelanggan 3 · Meja 02',
  'Pelanggan 4 · Meja 02',
  'Pelanggan 5 · Meja 03',
  'Pelanggan 6 · Meja 03',
];

const QUESTION_CARD_THEMES = [
  'from-sky-50 via-white to-teal-50 border-sky-300',
  'from-rose-50 via-white to-amber-50 border-rose-300',
  'from-amber-50 via-white to-yellow-50 border-amber-300',
  'from-indigo-50 via-white to-sky-50 border-indigo-300',
  'from-pink-50 via-white to-rose-50 border-pink-300',
  'from-emerald-50 via-white to-lime-50 border-emerald-300',
];

interface LevelThreeSentencesProps {
  muted: boolean;
  chefArrived: boolean;
  onRequestAutoWalk: () => void;
  onProgress?: (solvedCount: number) => void;
  onQuestionChange?: (index: number) => void;
  onComplete: (summary: LevelScoreSummary) => void;
}

export function LevelThreeSentences({
  muted,
  chefArrived,
  onRequestAutoWalk,
  onProgress,
  onQuestionChange,
  onComplete,
}: LevelThreeSentencesProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [typedValue, setTypedValue] = useState('');
  const [showClue, setShowClue] = useState(false);
  const [questionStatus, setQuestionStatus] = useState<'idle' | 'correct' | 'error'>(
    'idle',
  );
  const [attempts, setAttempts] = useState(0);
  const [failedCurrentQuestion, setFailedCurrentQuestion] = useState(false);
  const [firstTryScore, setFirstTryScore] = useState(0);
  const [solvedCount, setSolvedCount] = useState(0);
  const [minimized, setMinimized] = useState(false);

  const currentQuestion = LEVEL_3_QUESTIONS[currentIndex];
  const isLastQuestion = currentIndex === LEVEL_3_QUESTIONS.length - 1;
  const activeCustomerLabel =
    CUSTOMER_LABELS[currentIndex] ?? `Pelanggan ${currentIndex + 1}`;
  const cardTheme =
    QUESTION_CARD_THEMES[currentIndex % QUESTION_CARD_THEMES.length];

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (questionStatus === 'correct' || !chefArrived) return;

    const normalized = typedValue.trim().toLowerCase();
    if (!normalized) return;

    setAttempts((prev) => prev + 1);

    if (currentQuestion.acceptedAnswers.includes(normalized)) {
      playSuccessChime(muted);
      setQuestionStatus('correct');
      const nextSolved = solvedCount + 1;
      setSolvedCount(nextSolved);
      onProgress?.(nextSolved);
      if (!failedCurrentQuestion) {
        setFirstTryScore((prev) => prev + 1);
      }
    } else {
      playErrorTone(muted);
      setFailedCurrentQuestion(true);
      setQuestionStatus('error');
    }
  };

  const handleNext = () => {
    if (isLastQuestion) {
      onComplete({
        correct: firstTryScore,
        total: LEVEL_3_QUESTIONS.length,
        attempts,
      });
      return;
    }

    const nextIdx = currentIndex + 1;
    setCurrentIndex(nextIdx);
    onQuestionChange?.(nextIdx);
    setTypedValue('');
    setShowClue(false);
    setQuestionStatus('idle');
    setFailedCurrentQuestion(false);
    setMinimized(false);
  };

  const revealFirstLetter = `${currentQuestion.primaryAnswer[0]} ${'_ '.repeat(
    currentQuestion.primaryAnswer.length - 1,
  ).trim()} (${currentQuestion.primaryAnswer.length} huruf)`;

  if (!chefArrived && questionStatus !== 'correct') {
    return (
      <div className="pointer-events-auto bg-gradient-to-r from-sky-50 to-indigo-50 border-2 border-sky-400 rounded-2xl p-3.5 shadow-lg max-w-md w-full">
        <div className="flex items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="text-[11px] font-bold text-sky-800">
              Tahap 3 · Pelanggan {currentIndex + 1}/6
            </p>
            <p className="text-sm font-bold text-slate-900 truncate">
              Gerakkan cef ke {activeCustomerLabel}
            </p>
            <p className="text-xs text-slate-700 mt-0.5">
              Hampiri gelang emas di meja pelanggan untuk memunculkan soalan ayat.
            </p>
          </div>
          <button
            type="button"
            onClick={onRequestAutoWalk}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-sky-600 hover:bg-sky-700 rounded-lg transition-colors whitespace-nowrap shrink-0"
          >
            <Navigation className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Pergi ke Pelanggan</span>
          </button>
        </div>
      </div>
    );
  }

  if (minimized && questionStatus !== 'correct') {
    return (
      <button
        type="button"
        onClick={() => setMinimized(false)}
        className="pointer-events-auto inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold text-white bg-sky-600 hover:bg-sky-700 rounded-xl shadow-lg transition-colors"
      >
        <span>Buka Soalan Tahap 3 ({currentIndex + 1}/6)</span>
      </button>
    );
  }

  return (
    <section className="pointer-events-auto bg-white border-2 border-sky-200 rounded-2xl shadow-xl w-full md:w-[460px] lg:w-[500px] max-h-[calc(100vh-140px)] overflow-y-auto">
      {/* Vibrant Sky-Indigo Header */}
      <div className="bg-gradient-to-r from-sky-600 to-indigo-600 text-white px-5 py-4 rounded-t-xl flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-semibold text-sky-100">
            Tahap 3 · {activeCustomerLabel}
          </p>
          <h2 className="text-lg sm:text-xl font-bold leading-snug">
            Isi Tempat Kosong Kata Adjektif
          </h2>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <span className="text-sm font-bold font-mono-nums bg-white/20 px-2.5 py-1 rounded-lg">
            {currentIndex + 1}/{LEVEL_3_QUESTIONS.length}
          </span>
          {questionStatus !== 'correct' && (
            <button
              type="button"
              onClick={() => setMinimized(true)}
              title="Lihat suasana kafe 3D"
              className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold text-sky-950 bg-white/90 hover:bg-white rounded-lg transition-colors"
            >
              <EyeOff className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Kafe 3D</span>
            </button>
          )}
        </div>
      </div>

      <div className="p-4 sm:p-5 space-y-4">
        {/* Stepper Bar */}
        <div className="grid grid-cols-6 gap-1.5" aria-label="Kemajuan soalan tahap 3">
          {LEVEL_3_QUESTIONS.map((q, idx) => {
            const isDone = idx < solvedCount;
            const isCurrent = idx === currentIndex;
            return (
              <div
                key={q.id}
                className={`h-2 rounded-full transition-colors ${
                  isDone
                    ? 'bg-emerald-500'
                    : isCurrent
                      ? 'bg-amber-500'
                      : 'bg-slate-200'
                }`}
              />
            );
          })}
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className={`bg-gradient-to-br ${cardTheme} border-2 rounded-xl p-4 space-y-3`}>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-bold text-indigo-800">
                {currentQuestion.categoryHint}
              </span>

              <button
                type="button"
                onClick={() => setShowClue((prev) => !prev)}
                className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold text-amber-900 bg-amber-100 hover:bg-amber-200 rounded-lg transition-colors"
              >
                <HelpCircle className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{showClue ? 'Tutup Petunjuk' : 'Beri Petunjuk'}</span>
              </button>
            </div>

            <div className="text-base sm:text-lg font-medium text-slate-900 leading-relaxed">
              <span>{currentQuestion.beforeBlank} </span>
              <input
                type="text"
                value={typedValue}
                onChange={(e) => {
                  setTypedValue(e.target.value);
                  if (questionStatus === 'error') {
                    setQuestionStatus('idle');
                  }
                }}
                disabled={questionStatus === 'correct'}
                placeholder="taip jawapan..."
                aria-label="Isi tempat kosong kata adjektif"
                autoComplete="off"
                autoCapitalize="none"
                autoFocus
                className={`inline-block w-36 sm:w-44 px-2.5 py-0.5 mx-1 text-center font-bold border-b-2 rounded-t-md bg-white focus:outline-none transition-colors ${
                  questionStatus === 'correct'
                    ? 'border-emerald-600 text-emerald-800 bg-emerald-50'
                    : questionStatus === 'error'
                      ? 'border-rose-600 text-rose-900 bg-rose-50'
                      : 'border-indigo-400 text-slate-900 focus:border-indigo-700'
                }`}
              />
              <span> {currentQuestion.afterBlank}</span>
            </div>

            {showClue && (
              <div className="bg-white border border-amber-200 rounded-lg p-3 text-xs text-slate-700 space-y-1">
                <p>
                  <span className="font-bold text-amber-900">Maksud: </span>
                  {currentQuestion.meaningClue}
                </p>
                <p className="font-mono-nums text-slate-600">
                  Huruf pertama: <strong className="text-slate-900">{revealFirstLetter}</strong>
                </p>
              </div>
            )}
          </div>

          {questionStatus === 'error' && (
            <div
              role="status"
              aria-live="polite"
              className="flex items-start gap-2.5 p-3 rounded-xl border bg-rose-50 border-rose-300 text-rose-950 text-xs sm:text-sm"
            >
              <AlertCircle className="w-4 h-4 text-rose-700 shrink-0 mt-0.5" aria-hidden="true" />
              <div>
                <span className="font-bold mr-1">Belum Tepat:</span>
                <span>
                  Perkataan tersebut belum sesuai dengan konteks ayat. Cuba taip semula atau
                  klik &ldquo;Beri Petunjuk&rdquo;.
                </span>
              </div>
            </div>
          )}

          {questionStatus === 'correct' && (
            <div
              role="status"
              aria-live="polite"
              className="flex items-start gap-2.5 p-3 rounded-xl border bg-emerald-50 border-emerald-300 text-emerald-950 text-xs sm:text-sm"
            >
              <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" aria-hidden="true" />
              <div>
                <span className="font-bold mr-1">Jawapan Tepat:</span>
                <span>{currentQuestion.explanation}</span>
              </div>
            </div>
          )}

          <div className="flex items-center justify-between gap-3">
            <p className="text-[11px] text-slate-500">Ejaan Bahasa Melayu baku.</p>

            {questionStatus !== 'correct' ? (
              <button
                type="submit"
                disabled={!typedValue.trim()}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-300 disabled:text-slate-500 rounded-lg transition-colors whitespace-nowrap shrink-0"
              >
                <span>Semak Jawapan</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={handleNext}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-semibold text-white bg-emerald-700 hover:bg-emerald-800 rounded-lg transition-colors whitespace-nowrap shrink-0"
              >
                <span>
                  {isLastQuestion ? 'Hantar Semua Pesanan' : 'Pelanggan Seterusnya'}
                </span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
            )}
          </div>
        </form>
      </div>
    </section>
  );
}
