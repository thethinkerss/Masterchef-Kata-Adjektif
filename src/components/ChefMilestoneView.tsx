import { useState } from 'react';
import {
  ArrowRight,
  Award,
  BookOpenCheck,
  Check,
  CheckCircle2,
  RotateCcw,
  Trophy,
} from 'lucide-react';
import { CHEF_MILESTONES } from '../data/dapurKataData';
import { LevelScoreSummary } from '../types/game';
import { formatDurationMalay, getCertificateTierInfo } from '../utils/leaderboardStorage';

interface ChefMilestoneViewProps {
  milestoneKey: 'BABAK_1' | 'BABAK_2' | 'BABAK_3';
  scores: {
    level1: LevelScoreSummary;
    level2: LevelScoreSummary;
    level3: LevelScoreSummary;
  };
  durationSeconds?: number;
  studentName?: string;
  studentClass?: string;
  onUpdateStudent?: (name: string, className: string) => void;
  isSavedToLeaderboard?: boolean;
  onSaveToLeaderboard?: (name: string, className: string) => void;
  onOpenLeaderboard?: () => void;
  onOpenCertificate?: (name: string, className: string) => void;
  onContinue: () => void;
}

export function ChefMilestoneView({
  milestoneKey,
  scores,
  durationSeconds = 0,
  studentName = '',
  studentClass = '1 Amanah',
  onUpdateStudent,
  isSavedToLeaderboard = false,
  onSaveToLeaderboard,
  onOpenLeaderboard,
  onOpenCertificate,
  onContinue,
}: ChefMilestoneViewProps) {
  const data = CHEF_MILESTONES[milestoneKey];
  const [nameInput, setNameInput] = useState(studentName);
  const [classInput, setClassInput] = useState(studentClass);

  const totalEarned =
    scores.level1.correct + scores.level2.correct + scores.level3.correct;
  const totalMax =
    scores.level1.total + scores.level2.total + scores.level3.total;
  const totalAttempts =
    scores.level1.attempts + scores.level2.attempts + scores.level3.attempts;
  const accuracyPercent =
    totalAttempts > 0 ? Math.min(100, Math.round((totalEarned / totalAttempts) * 100)) : 100;
  const certTier = getCertificateTierInfo(totalEarned, totalMax);

  return (
    <section className="bg-white/95 border border-slate-200 rounded-2xl p-5 sm:p-7 shadow-xl max-w-4xl w-full max-h-[calc(100vh-110px)] overflow-y-auto">
      <div className="space-y-5">
        {/* Header & Chef Story */}
        <div className="flex flex-col md:flex-row md:items-start justify-between gap-4 pb-4 border-b border-slate-200">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-emerald-800">
              <span>Kemajuan Cef {data.stepNumber} daripada 3</span>
              <span aria-hidden="true">·</span>
              <span className="text-slate-600">{data.subtitle}</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 leading-tight">
              {data.title}
            </h2>
            <p className="text-sm sm:text-base text-slate-700 leading-relaxed max-w-2xl">
              {data.chefDialogue}
            </p>
          </div>

          <div className="bg-slate-50 border border-slate-200 rounded-xl p-3.5 md:w-64 shrink-0 space-y-2">
            <h3 className="text-xs font-bold text-slate-900">{data.orderTicketTitle}</h3>
            <ul className="space-y-1.5">
              {data.orderItems.map((item) => (
                <li key={item} className="flex items-start gap-2 text-xs text-slate-700">
                  <Check
                    className="w-3.5 h-3.5 text-emerald-700 shrink-0 mt-0.5"
                    aria-hidden="true"
                  />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Post-Level Learning Notes (Nota Apa yang Murid Pelajari) */}
        <div className="bg-emerald-50/70 border border-emerald-200 rounded-xl p-4 sm:p-5 space-y-3">
          <div className="flex items-start gap-2.5">
            <BookOpenCheck
              className="w-5 h-5 text-emerald-800 shrink-0 mt-0.5"
              aria-hidden="true"
            />
            <div>
              <h3 className="text-base font-bold text-emerald-950">
                {data.learningNoteTitle}
              </h3>
              <p className="text-xs sm:text-sm text-emerald-900 mt-0.5 leading-relaxed">
                {data.learningNoteSummary}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-1">
            {data.learningPoints.map((pt) => (
              <div
                key={pt.heading}
                className="bg-white border border-emerald-200/80 rounded-xl p-3.5 space-y-1.5"
              >
                <p className="text-sm font-bold text-slate-900">{pt.heading}</p>
                <p className="text-xs text-slate-600 leading-relaxed">{pt.description}</p>
                <p className="text-xs text-slate-800">
                  <span className="font-semibold text-emerald-800">Kata dikuasai: </span>
                  {pt.words.join(' · ')}
                </p>
                <p className="text-xs text-slate-600 bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5">
                  <span className="font-semibold text-slate-800">Contoh: </span>
                  {pt.example}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Final Stage Summary, Leaderboard Save & e-Sijil */}
        {milestoneKey === 'BABAK_3' && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="bg-slate-50 border border-slate-200 rounded-xl p-3">
                <p className="text-xs text-slate-500">Markah Akhir</p>
                <p className="text-lg font-bold text-slate-900 font-mono-nums mt-0.5">
                  {totalEarned}/{totalMax}
                </p>
              </div>
              <div className="bg-slate-50 border border-slate-200 rounded-xl p-3">
                <p className="text-xs text-slate-500">Ketepatan</p>
                <p className="text-lg font-bold text-emerald-700 font-mono-nums mt-0.5">
                  {accuracyPercent}%
                </p>
              </div>
              <div className="bg-slate-50 border border-slate-200 rounded-xl p-3">
                <p className="text-xs text-slate-500">Masa Tamat</p>
                <p className="text-lg font-bold text-slate-900 font-mono-nums mt-0.5">
                  {formatDurationMalay(durationSeconds)}
                </p>
              </div>
              <div className="bg-slate-50 border border-slate-200 rounded-xl p-3">
                <p className="text-xs text-slate-500">Tahap e-Sijil</p>
                <p className="text-sm font-bold text-emerald-800 mt-1">
                  {certTier.title}
                </p>
              </div>
            </div>

            <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-end gap-3">
                <div className="flex-1">
                  <label
                    htmlFor="babak3-name"
                    className="block text-xs font-semibold text-slate-700 mb-1"
                  >
                    Nama Murid (untuk Papan Pendahulu &amp; e-Sijil)
                  </label>
                  <input
                    id="babak3-name"
                    type="text"
                    value={nameInput}
                    onChange={(e) => {
                      setNameInput(e.target.value);
                      onUpdateStudent?.(e.target.value, classInput);
                    }}
                    placeholder="Contoh: Aisyah Humaira"
                    className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-emerald-700"
                  />
                </div>
                <div className="sm:w-44">
                  <label
                    htmlFor="babak3-class"
                    className="block text-xs font-semibold text-slate-700 mb-1"
                  >
                    Kelas
                  </label>
                  <input
                    id="babak3-class"
                    type="text"
                    value={classInput}
                    onChange={(e) => {
                      setClassInput(e.target.value);
                      onUpdateStudent?.(nameInput, e.target.value);
                    }}
                    placeholder="Contoh: 1 Amanah"
                    className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-emerald-700"
                  />
                </div>
                <button
                  type="button"
                  onClick={() =>
                    onSaveToLeaderboard?.(
                      nameInput.trim() || 'Murid Dapur Kata',
                      classInput.trim() || '1 Amanah',
                    )
                  }
                  disabled={isSavedToLeaderboard}
                  className={`inline-flex items-center justify-center gap-1.5 px-4 py-2 text-sm font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                    isSavedToLeaderboard
                      ? 'bg-emerald-100 text-emerald-900 border border-emerald-300'
                      : 'bg-amber-600 hover:bg-amber-700 text-white'
                  }`}
                >
                  {isSavedToLeaderboard ? (
                    <>
                      <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                      <span>Disimpan</span>
                    </>
                  ) : (
                    <>
                      <Trophy className="w-4 h-4" aria-hidden="true" />
                      <span>Simpan ke Papan Pendahulu</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Footer Actions */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-200">
          <div className="text-xs text-slate-600">
            {milestoneKey === 'BABAK_1' && (
              <span>
                Skor Tahap 1:{' '}
                <strong className="text-slate-900 font-mono-nums">
                  {scores.level1.correct}/{scores.level1.total}
                </strong>
              </span>
            )}
            {milestoneKey === 'BABAK_2' && (
              <span>
                Skor Tahap 2:{' '}
                <strong className="text-slate-900 font-mono-nums">
                  {scores.level2.correct}/{scores.level2.total}
                </strong>
              </span>
            )}
            {milestoneKey === 'BABAK_3' && (
              <div className="flex flex-wrap items-center gap-2">
                {onOpenCertificate && (
                  <button
                    type="button"
                    onClick={() =>
                      onOpenCertificate(
                        nameInput.trim() || 'Murid Dapur Kata',
                        classInput.trim() || '1 Amanah',
                      )
                    }
                    className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-semibold text-emerald-900 bg-emerald-50 hover:bg-emerald-100 border border-emerald-300 rounded-lg transition-colors whitespace-nowrap"
                  >
                    <Award className="w-4 h-4" aria-hidden="true" />
                    <span>Lihat &amp; Muat Turun e-Sijil</span>
                  </button>
                )}
                {onOpenLeaderboard && (
                  <button
                    type="button"
                    onClick={onOpenLeaderboard}
                    className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors whitespace-nowrap"
                  >
                    <Trophy className="w-4 h-4" aria-hidden="true" />
                    <span>Papan Pendahulu</span>
                  </button>
                )}
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={onContinue}
            className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-emerald-700 hover:bg-emerald-800 rounded-lg transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700"
          >
            {milestoneKey === 'BABAK_3' ? (
              <>
                <RotateCcw className="w-4 h-4" aria-hidden="true" />
                <span>{data.nextButtonLabel}</span>
              </>
            ) : (
              <>
                <span>{data.nextButtonLabel}</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </>
            )}
          </button>
        </div>
      </div>
    </section>
  );
}
