import { Award, Trash2, Trophy, X } from 'lucide-react';
import { LeaderboardEntry } from '../types/game';
import { formatDurationMalay, getMasteryTier } from '../utils/leaderboardStorage';

interface LeaderboardModalProps {
  open: boolean;
  entries: LeaderboardEntry[];
  highlightId?: string | null;
  onSelectCertificate: (entry: LeaderboardEntry) => void;
  onClearAll: () => void;
  onClose: () => void;
}

export function LeaderboardModal({
  open,
  entries,
  highlightId,
  onSelectCertificate,
  onClearAll,
  onClose,
}: LeaderboardModalProps) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60"
      role="dialog"
      aria-modal="true"
      aria-labelledby="leaderboard-title"
    >
      <div className="bg-white border border-slate-200 rounded-2xl max-w-4xl w-full max-h-[88vh] flex flex-col shadow-xl overflow-hidden">
        <div className="flex items-center justify-between gap-4 px-6 py-4 border-b border-slate-200">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-50 border border-amber-200 flex items-center justify-center text-amber-700 shrink-0">
              <Trophy className="w-5 h-5" aria-hidden="true" />
            </div>
            <div>
              <p className="text-xs font-medium text-emerald-800">
                Rekod Markah Terbaik · Bahasa Melayu Tingkatan 1
              </p>
              <h2 id="leaderboard-title" className="text-xl font-bold text-slate-900">
                Papan Pendahulu Dapur Kata
              </h2>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center justify-center w-9 h-9 rounded-lg text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-colors"
            aria-label="Tutup papan pendahulu"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        <div className="overflow-y-auto p-6 flex-1">
          {entries.length === 0 ? (
            <div className="bg-slate-50 border border-slate-200 rounded-2xl p-8 text-center space-y-2">
              <Trophy className="w-10 h-10 text-slate-400 mx-auto" aria-hidden="true" />
              <p className="text-base font-bold text-slate-900">
                Belum Ada Rekod dalam Papan Pendahulu
              </p>
              <p className="text-sm text-slate-600 max-w-md mx-auto">
                Selesaikan ketiga-tiga tahap permainan Dapur Kata dan simpan keputusan anda
                untuk disenaraikan dalam Papan Pendahulu serta menerima e-Sijil.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto border border-slate-200 rounded-xl">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-600">
                    <th className="py-3 px-4">Kedudukan</th>
                    <th className="py-3 px-4">Nama Murid</th>
                    <th className="py-3 px-4">Kelas</th>
                    <th className="py-3 px-4 text-right">Markah</th>
                    <th className="py-3 px-4 text-right">Ketepatan</th>
                    <th className="py-3 px-4 text-right">Masa</th>
                    <th className="py-3 px-4">Penguasaan</th>
                    <th className="py-3 px-4 text-right">e-Sijil</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {entries.map((entry, idx) => {
                    const isHighlighted = highlightId === entry.id;
                    const rank = idx + 1;
                    return (
                      <tr
                        key={entry.id}
                        className={
                          isHighlighted
                            ? 'bg-emerald-50/70 font-medium'
                            : 'hover:bg-slate-50/80'
                        }
                      >
                        <td className="py-3 px-4 font-mono-nums font-bold text-slate-900">
                          #{rank}
                        </td>
                        <td className="py-3 px-4 text-slate-900 font-semibold">
                          {entry.studentName}
                        </td>
                        <td className="py-3 px-4 text-slate-600">{entry.className}</td>
                        <td className="py-3 px-4 text-right font-mono-nums font-bold text-slate-900">
                          {entry.totalScore}/{entry.maxScore}
                        </td>
                        <td className="py-3 px-4 text-right font-mono-nums text-emerald-800 font-semibold">
                          {entry.accuracyPercent}%
                        </td>
                        <td className="py-3 px-4 text-right font-mono-nums text-slate-600">
                          {formatDurationMalay(entry.durationSeconds)}
                        </td>
                        <td className="py-3 px-4 text-slate-700 font-medium">
                          {getMasteryTier(entry.totalScore, entry.maxScore)}
                        </td>
                        <td className="py-3 px-4 text-right">
                          <button
                            type="button"
                            onClick={() => onSelectCertificate(entry)}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-emerald-800 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 rounded-lg transition-colors whitespace-nowrap"
                          >
                            <Award className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>Lihat e-Sijil</span>
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div className="px-6 py-4 border-t border-slate-200 flex items-center justify-between gap-3">
          {entries.length > 0 ? (
            <button
              type="button"
              onClick={onClearAll}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-rose-700 hover:bg-rose-50 rounded-lg transition-colors"
            >
              <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Kosongkan Rekod</span>
            </button>
          ) : (
            <div />
          )}

          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-sm font-semibold text-white bg-emerald-700 hover:bg-emerald-800 rounded-lg transition-colors"
          >
            Tutup
          </button>
        </div>
      </div>
    </div>
  );
}
