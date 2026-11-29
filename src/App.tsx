import { useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  Eye,
  Music,
  RotateCcw,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { Cafe3DViewport } from './components/Cafe3DViewport';
import { ChefMilestoneView } from './components/ChefMilestoneView';
import { ECertificateModal } from './components/ECertificateModal';
import { FrontPageWelcome } from './components/FrontPageWelcome';
import { LeaderboardModal } from './components/LeaderboardModal';
import { LevelOneIngredients } from './components/LevelOneIngredients';
import { LevelThreeSentences } from './components/LevelThreeSentences';
import { LevelTwoBaskets } from './components/LevelTwoBaskets';
import { ProgressBoardModal } from './components/ProgressBoardModal';
import {
  LEVEL_1_ITEMS,
  LEVEL_2_ITEMS,
  LEVEL_3_QUESTIONS,
} from './data/dapurKataData';
import { GamePhase, LeaderboardEntry, LevelScoreSummary } from './types/game';
import {
  clearLeaderboard,
  loadLeaderboard,
  loadStudentProfile,
  saveLeaderboardEntry,
  saveStudentProfile,
} from './utils/leaderboardStorage';
import {
  getLastUnlockedAt,
  isAudioUnlocked,
  playArrivalBell,
  playMilestoneFanfare,
  stopBackgroundMusic,
  subscribeAudioUnlocked,
  syncBackgroundMusic,
  unlockAndStartMusic,
} from './utils/sound';

const INITIAL_SCORES = {
  level1: { correct: 0, total: LEVEL_1_ITEMS.length, attempts: 0 },
  level2: { correct: 0, total: LEVEL_2_ITEMS.length, attempts: 0 },
  level3: { correct: 0, total: LEVEL_3_QUESTIONS.length, attempts: 0 },
};

export default function App() {
  const [phase, setPhase] = useState<GamePhase>('UTAMA');
  const [scores, setScores] = useState(INITIAL_SCORES);
  const [level1Matched, setLevel1Matched] = useState(0);
  const [level2Placed, setLevel2Placed] = useState(0);
  const [level3Solved, setLevel3Solved] = useState(0);
  const [level3CurrentIndex, setLevel3CurrentIndex] = useState(0);
  const [chefArrived, setChefArrived] = useState(false);
  const [autoWalkSignal, setAutoWalkSignal] = useState(0);
  const [muted, setMuted] = useState(false);
  const [bgmEnabled, setBgmEnabled] = useState(true);
  const [audioUnlocked, setAudioUnlocked] = useState(false);
  const [gameRunKey, setGameRunKey] = useState(1);

  // Student profile (mandatory before playing), run timing, Leaderboard & e-Sijil state
  const [studentName, setStudentName] = useState(() => loadStudentProfile().name);
  const [studentClass, setStudentClass] = useState(() => loadStudentProfile().className);
  const [profileError, setProfileError] = useState<string | null>(null);
  const nameInputRef = useRef<HTMLInputElement | null>(null);
  const classInputRef = useRef<HTMLInputElement | null>(null);
  const certPopupTimerRef = useRef<number | null>(null);
  const prevArrivedRef = useRef(false);

  const [runStartTime, setRunStartTime] = useState<number>(() => Date.now());
  const [runDurationSeconds, setRunDurationSeconds] = useState(0);
  const [leaderboardEntries, setLeaderboardEntries] = useState<LeaderboardEntry[]>(() =>
    loadLeaderboard(),
  );
  const [latestCompletedEntry, setLatestCompletedEntry] =
    useState<LeaderboardEntry | null>(null);
  const [savedCurrentRunId, setSavedCurrentRunId] = useState<string | null>(null);
  const [certificateTargetEntry, setCertificateTargetEntry] =
    useState<LeaderboardEntry | null>(null);

  // Overlays & Modals
  const [progressModalOpen, setProgressModalOpen] = useState(false);
  const [leaderboardOpen, setLeaderboardOpen] = useState(false);
  const [certificateOpen, setCertificateOpen] = useState(false);
  const [peekScene, setPeekScene] = useState(false);

  const totalScore =
    scores.level1.correct + scores.level2.correct + scores.level3.correct;
  const maxPossibleScore =
    scores.level1.total + scores.level2.total + scores.level3.total;

  useEffect(() => {
    saveStudentProfile({ name: studentName, className: studentClass });
  }, [studentName, studentClass]);

  useEffect(() => {
    return subscribeAudioUnlocked(setAudioUnlocked);
  }, []);

  // Keep calm background music synchronized & unlock immediately on any user gesture
  useEffect(() => {
    syncBackgroundMusic(muted, bgmEnabled);

    const handleUserGesture = () => {
      void unlockAndStartMusic(muted, bgmEnabled);
    };

    window.addEventListener('pointerdown', handleUserGesture, { capture: true, passive: true });
    window.addEventListener('click', handleUserGesture, { capture: true, passive: true });
    window.addEventListener('touchstart', handleUserGesture, { capture: true, passive: true });
    window.addEventListener('keydown', handleUserGesture, { capture: true, passive: true });

    return () => {
      window.removeEventListener('pointerdown', handleUserGesture, { capture: true });
      window.removeEventListener('click', handleUserGesture, { capture: true });
      window.removeEventListener('touchstart', handleUserGesture, { capture: true });
      window.removeEventListener('keydown', handleUserGesture, { capture: true });
    };
  }, [muted, bgmEnabled]);

  useEffect(() => {
    return () => {
      stopBackgroundMusic();
      if (certPopupTimerRef.current !== null) {
        window.clearTimeout(certPopupTimerRef.current);
      }
    };
  }, []);

  // Gentle arrival bell when the Chef reaches a customer or station
  useEffect(() => {
    const isLevel = phase === 'TAHAP_1' || phase === 'TAHAP_2' || phase === 'TAHAP_3';
    if (isLevel && chefArrived && !prevArrivedRef.current) {
      playArrivalBell(muted);
    }
    prevArrivedRef.current = chefArrived;
  }, [chefArrived, phase, muted]);

  const toggleMusic = () => {
    const recentlyUnlocked = Date.now() - getLastUnlockedAt() < 450;
    if ((!isAudioUnlocked() || recentlyUnlocked) && bgmEnabled && !muted) {
      void unlockAndStartMusic(false, true);
      return;
    }

    setBgmEnabled((prev) => {
      const next = !prev;
      const nextMuted = next && muted ? false : muted;
      if (next && muted) {
        setMuted(false);
      }
      void unlockAndStartMusic(nextMuted, next);
      return next;
    });
  };

  const startFreshGame = () => {
    const trimmedName = studentName.trim();
    const trimmedClass = studentClass.trim();

    if (!trimmedName || !trimmedClass) {
      setPhase('UTAMA');
      setPeekScene(false);
      setProfileError(
        !trimmedName && !trimmedClass
          ? 'Sila isi Nama Murid dan Kelas terlebih dahulu sebelum bermain.'
          : !trimmedName
            ? 'Sila isi Nama Murid terlebih dahulu sebelum bermain.'
            : 'Sila isi Kelas anda terlebih dahulu sebelum bermain.',
      );
      window.setTimeout(() => {
        if (!trimmedName) {
          nameInputRef.current?.focus();
        } else {
          classInputRef.current?.focus();
        }
      }, 40);
      return;
    }

    if (certPopupTimerRef.current !== null) {
      window.clearTimeout(certPopupTimerRef.current);
      certPopupTimerRef.current = null;
    }

    setProfileError(null);
    setScores(INITIAL_SCORES);
    setLevel1Matched(0);
    setLevel2Placed(0);
    setLevel3Solved(0);
    setLevel3CurrentIndex(0);
    setChefArrived(false);
    setAutoWalkSignal(0);
    setPeekScene(false);
    setCertificateOpen(false);
    setLatestCompletedEntry(null);
    setSavedCurrentRunId(null);
    setRunStartTime(Date.now());
    setRunDurationSeconds(0);
    setGameRunKey((k) => k + 1);
    syncBackgroundMusic(muted, bgmEnabled);
    setPhase('TAHAP_1');
  };

  const handleLevel1Complete = (summary: LevelScoreSummary) => {
    setScores((prev) => ({ ...prev, level1: summary }));
    setLevel1Matched(LEVEL_1_ITEMS.length);
    setPeekScene(false);
    playMilestoneFanfare(muted);
    setPhase('BABAK_1');
  };

  const handleLevel2Complete = (summary: LevelScoreSummary) => {
    setScores((prev) => ({ ...prev, level2: summary }));
    setLevel2Placed(LEVEL_2_ITEMS.length);
    setPeekScene(false);
    playMilestoneFanfare(muted);
    setPhase('BABAK_2');
  };

  const handleLevel3Complete = (summary: LevelScoreSummary) => {
    const nextScores = { ...scores, level3: summary };
    setScores(nextScores);
    setLevel3Solved(LEVEL_3_QUESTIONS.length);
    setPeekScene(false);

    const elapsedSec = Math.max(1, Math.round((Date.now() - runStartTime) / 1000));
    setRunDurationSeconds(elapsedSec);

    const earned =
      nextScores.level1.correct +
      nextScores.level2.correct +
      nextScores.level3.correct;
    const totalAttempts =
      nextScores.level1.attempts +
      nextScores.level2.attempts +
      nextScores.level3.attempts;
    const accuracyPercent =
      totalAttempts > 0
        ? Math.min(100, Math.round((earned / totalAttempts) * 100))
        : 100;

    const generatedEntry: LeaderboardEntry = {
      id: `dk-${Date.now()}`,
      studentName: studentName.trim(),
      className: studentClass.trim(),
      totalScore: earned,
      maxScore: maxPossibleScore,
      accuracyPercent,
      level1Correct: nextScores.level1.correct,
      level2Correct: nextScores.level2.correct,
      level3Correct: nextScores.level3.correct,
      durationSeconds: elapsedSec,
      completedAt: new Date().toISOString(),
    };
    setLatestCompletedEntry(generatedEntry);

    const updated = saveLeaderboardEntry(generatedEntry);
    setLeaderboardEntries(updated);
    setSavedCurrentRunId(generatedEntry.id);
    setCertificateTargetEntry(generatedEntry);

    playMilestoneFanfare(muted);
    setPhase('BABAK_3');

    if (certPopupTimerRef.current !== null) {
      window.clearTimeout(certPopupTimerRef.current);
    }
    certPopupTimerRef.current = window.setTimeout(() => {
      setCertificateOpen(true);
      certPopupTimerRef.current = null;
    }, 450);
  };

  const handleSaveToLeaderboard = (name: string, className: string) => {
    setStudentName(name);
    setStudentClass(className);
    if (!latestCompletedEntry) return;
    const entryToSave: LeaderboardEntry = {
      ...latestCompletedEntry,
      studentName: name.trim() || latestCompletedEntry.studentName,
      className: className.trim() || latestCompletedEntry.className,
    };
    setLatestCompletedEntry(entryToSave);
    const updated = saveLeaderboardEntry(entryToSave);
    setLeaderboardEntries(updated);
    setSavedCurrentRunId(entryToSave.id);
  };

  const handleOpenCertificateForRun = (name?: string, className?: string) => {
    if (latestCompletedEntry) {
      const updated: LeaderboardEntry = {
        ...latestCompletedEntry,
        studentName: (name ?? studentName).trim() || latestCompletedEntry.studentName,
        className: (className ?? studentClass).trim() || latestCompletedEntry.className,
      };
      setLatestCompletedEntry(updated);
      setCertificateTargetEntry(updated);
    } else if (leaderboardEntries.length > 0) {
      setCertificateTargetEntry(leaderboardEntries[0]);
    } else {
      setCertificateTargetEntry(null);
    }
    setCertificateOpen(true);
  };

  const isMilestone =
    phase === 'BABAK_1' || phase === 'BABAK_2' || phase === 'BABAK_3';
  const isPlayingLevel =
    phase === 'TAHAP_1' || phase === 'TAHAP_2' || phase === 'TAHAP_3';

  const step1Done =
    phase === 'BABAK_1' ||
    phase === 'TAHAP_2' ||
    phase === 'BABAK_2' ||
    phase === 'TAHAP_3' ||
    phase === 'BABAK_3';
  const step2Done =
    phase === 'BABAK_2' || phase === 'TAHAP_3' || phase === 'BABAK_3';
  const step3Done = phase === 'BABAK_3';

  return (
    <div className="h-dvh w-screen overflow-hidden flex flex-col bg-slate-900 text-slate-900">
      {/* Compact 3-Zone Top Bar Contract */}
      <header className="bg-white border-b border-slate-200 z-30 shrink-0">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 py-2.5 flex items-center justify-between gap-8">
          <button
            type="button"
            onClick={() => {
              setPeekScene(false);
              setPhase('UTAMA');
            }}
            className="text-lg sm:text-xl font-bold tracking-tight text-slate-900 font-display whitespace-nowrap shrink-0 hover:text-emerald-800 transition-colors"
          >
            Dapur Kata
          </button>

          <nav
            aria-label="Navigasi utama"
            className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600"
          >
            <button
              type="button"
              onClick={() => {
                setPeekScene(false);
                setPhase('UTAMA');
              }}
              className={`hover:text-slate-900 transition-colors whitespace-nowrap shrink-0 ${
                phase === 'UTAMA'
                  ? 'text-emerald-800 font-semibold underline underline-offset-4'
                  : ''
              }`}
            >
              Utama
            </button>
            <button
              type="button"
              onClick={() => setLeaderboardOpen(true)}
              className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0"
            >
              Papan Pendahulu
            </button>
            <button
              type="button"
              onClick={() => handleOpenCertificateForRun()}
              className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0"
            >
              e-Sijil
            </button>
            <button
              type="button"
              onClick={() => setProgressModalOpen(true)}
              className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0"
            >
              Kemajuan
            </button>
          </nav>

          <div className="flex items-center gap-2 shrink-0">
            {phase === 'UTAMA' ? (
              <button
                type="button"
                onClick={startFreshGame}
                className="px-4 py-1.5 text-xs sm:text-sm font-semibold text-white bg-emerald-700 hover:bg-emerald-800 rounded-lg transition-colors whitespace-nowrap shrink-0"
              >
                Mula Bermain
              </button>
            ) : (
              <button
                type="button"
                onClick={startFreshGame}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs sm:text-sm font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-lg transition-colors whitespace-nowrap shrink-0"
              >
                <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Main Semula</span>
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Full-Viewport 3D Game Stage */}
      <main className="relative flex-1 min-h-0 w-full overflow-hidden">
        <Cafe3DViewport
          phase={phase}
          level1Matched={level1Matched}
          level2Placed={level2Placed}
          level3Solved={level3Solved}
          level3CurrentIndex={level3CurrentIndex}
          autoWalkSignal={autoWalkSignal}
          onArrivalChange={setChefArrived}
          hideWalkPad={isPlayingLevel && chefArrived}
          heightClass="h-full"
        />

        {/* Top-Left Compact Live Progress & Score HUD (under 3D status bar) */}
        {phase !== 'UTAMA' && (
          <div className="pointer-events-none absolute top-13 left-3 z-10 flex flex-wrap items-center gap-2">
            <div className="pointer-events-auto flex items-center gap-2.5 bg-white/95 border border-slate-200 rounded-xl px-3 py-1.5 shadow-xs text-xs">
              <span className="font-semibold text-emerald-800 truncate max-w-[120px]">
                {studentName}
              </span>
              <span className="text-slate-300" aria-hidden="true">
                ·
              </span>
              <div className="flex items-center gap-1.5">
                <span
                  className={
                    step1Done
                      ? 'font-bold text-emerald-700'
                      : phase === 'TAHAP_1'
                        ? 'font-bold text-amber-700'
                        : 'text-slate-400'
                  }
                >
                  T1
                </span>
                <span className="text-slate-300" aria-hidden="true">
                  /
                </span>
                <span
                  className={
                    step2Done
                      ? 'font-bold text-emerald-700'
                      : phase === 'TAHAP_2'
                        ? 'font-bold text-amber-700'
                        : 'text-slate-400'
                  }
                >
                  T2
                </span>
                <span className="text-slate-300" aria-hidden="true">
                  /
                </span>
                <span
                  className={
                    step3Done
                      ? 'font-bold text-emerald-700'
                      : phase === 'TAHAP_3'
                        ? 'font-bold text-amber-700'
                        : 'text-slate-400'
                  }
                >
                  T3
                </span>
              </div>

              <span className="text-slate-300" aria-hidden="true">
                ·
              </span>

              <span className="font-semibold text-slate-800 font-mono-nums">
                Markah: {totalScore}/{maxPossibleScore}
              </span>

              <span className="text-slate-300" aria-hidden="true">
                ·
              </span>

              <button
                type="button"
                onClick={toggleMusic}
                aria-label={bgmEnabled && !muted ? 'Matikan muzik latar' : 'Hidupkan muzik latar'}
                className="inline-flex items-center gap-1 text-slate-700 hover:text-emerald-800 transition-colors"
              >
                <Music
                  className={`w-3.5 h-3.5 ${bgmEnabled && !muted ? 'text-emerald-700' : 'text-slate-400'}`}
                  aria-hidden="true"
                />
                <span className="hidden sm:inline">
                  {bgmEnabled && !muted ? 'Muzik' : 'Muzik Mati'}
                </span>
              </button>

              <span className="text-slate-300" aria-hidden="true">
                ·
              </span>

              <button
                type="button"
                onClick={() => setMuted((m) => !m)}
                aria-label={muted ? 'Aktifkan bunyi permainan' : 'Senyapkan bunyi permainan'}
                className="inline-flex items-center gap-1 text-slate-700 hover:text-emerald-800 transition-colors"
              >
                {muted ? (
                  <VolumeX className="w-3.5 h-3.5 text-slate-500" aria-hidden="true" />
                ) : (
                  <Volume2 className="w-3.5 h-3.5 text-emerald-700" aria-hidden="true" />
                )}
                <span className="hidden sm:inline">{muted ? 'Senyap' : 'Bunyi'}</span>
              </button>
            </div>
          </div>
        )}

        {/* Home Screen Floating Overlay inside Full-Screen 3D World */}
        {phase === 'UTAMA' && !peekScene && (
          <FrontPageWelcome
            studentName={studentName}
            studentClass={studentClass}
            profileError={profileError}
            nameInputRef={nameInputRef}
            classInputRef={classInputRef}
            bgmEnabled={bgmEnabled}
            muted={muted}
            audioUnlocked={audioUnlocked}
            onChangeName={(val) => {
              setStudentName(val);
              if (profileError) setProfileError(null);
            }}
            onChangeClass={(val) => {
              setStudentClass(val);
              if (profileError) setProfileError(null);
            }}
            onToggleMusic={toggleMusic}
            onPeekScene={() => setPeekScene(true)}
            onStartGame={startFreshGame}
            onOpenLeaderboard={() => setLeaderboardOpen(true)}
            onOpenCertificate={() => handleOpenCertificateForRun()}
          />
        )}

        {/* Restore Home Panel button if user clicked "Teroka Kafe 3D" */}
        {phase === 'UTAMA' && peekScene && (
          <div className="pointer-events-none absolute top-3 right-3 z-20 flex items-center gap-2">
            <button
              type="button"
              onClick={toggleMusic}
              className="pointer-events-auto inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-slate-800 bg-white/95 hover:bg-white border border-slate-200 rounded-lg shadow-sm transition-colors"
            >
              <Music
                className={`w-3.5 h-3.5 ${bgmEnabled && !muted ? 'text-emerald-700' : 'text-slate-400'}`}
                aria-hidden="true"
              />
              <span>{bgmEnabled && !muted ? 'Muzik Hidup' : 'Muzik Mati'}</span>
            </button>
            <button
              type="button"
              onClick={() => setPeekScene(false)}
              className="pointer-events-auto px-3.5 py-2 text-xs font-semibold text-slate-800 bg-white/95 hover:bg-white border border-slate-200 rounded-lg shadow-sm transition-colors"
            >
              Papar Menu Utama
            </button>
            <button
              type="button"
              onClick={startFreshGame}
              className="pointer-events-auto inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-emerald-700 hover:bg-emerald-800 rounded-lg shadow-sm transition-colors"
            >
              <span>Mulakan Permainan</span>
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>
        )}

        {/* Docked In-Stage Game Question Overlay (No Page Scroll Needed!) */}
        {isPlayingLevel && (
          <div className="pointer-events-none absolute inset-0 z-20 p-3 flex flex-col justify-start items-end pt-24 md:pt-3">
            {phase === 'TAHAP_1' && (
              <LevelOneIngredients
                key={`l1-${gameRunKey}`}
                muted={muted}
                chefArrived={chefArrived}
                onRequestAutoWalk={() => setAutoWalkSignal((s) => s + 1)}
                onProgress={setLevel1Matched}
                onComplete={handleLevel1Complete}
              />
            )}

            {phase === 'TAHAP_2' && (
              <LevelTwoBaskets
                key={`l2-${gameRunKey}`}
                muted={muted}
                chefArrived={chefArrived}
                onRequestAutoWalk={() => setAutoWalkSignal((s) => s + 1)}
                onProgress={setLevel2Placed}
                onComplete={handleLevel2Complete}
              />
            )}

            {phase === 'TAHAP_3' && (
              <LevelThreeSentences
                key={`l3-${gameRunKey}`}
                muted={muted}
                chefArrived={chefArrived}
                onRequestAutoWalk={() => setAutoWalkSignal((s) => s + 1)}
                onProgress={setLevel3Solved}
                onQuestionChange={setLevel3CurrentIndex}
                onComplete={handleLevel3Complete}
              />
            )}
          </div>
        )}

        {/* Post-Level Milestone + Learning Notes Overlay */}
        {isMilestone && !peekScene && (
          <div className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center p-3 sm:p-6">
            <div className="pointer-events-auto relative w-full max-w-4xl flex flex-col items-end gap-2">
              <button
                type="button"
                onClick={() => setPeekScene(true)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-800 bg-white/95 hover:bg-white border border-slate-200 rounded-lg shadow-sm transition-colors"
              >
                <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Lihat Animasi Cef 3D</span>
              </button>

              {phase === 'BABAK_1' && (
                <ChefMilestoneView
                  milestoneKey="BABAK_1"
                  scores={scores}
                  onContinue={() => {
                    setPeekScene(false);
                    setPhase('TAHAP_2');
                  }}
                />
              )}

              {phase === 'BABAK_2' && (
                <ChefMilestoneView
                  milestoneKey="BABAK_2"
                  scores={scores}
                  onContinue={() => {
                    setPeekScene(false);
                    setPhase('TAHAP_3');
                  }}
                />
              )}

              {phase === 'BABAK_3' && (
                <ChefMilestoneView
                  milestoneKey="BABAK_3"
                  scores={scores}
                  durationSeconds={runDurationSeconds}
                  studentName={studentName}
                  studentClass={studentClass}
                  onUpdateStudent={(n, c) => {
                    setStudentName(n);
                    setStudentClass(c);
                  }}
                  isSavedToLeaderboard={Boolean(
                    latestCompletedEntry && savedCurrentRunId === latestCompletedEntry.id,
                  )}
                  onSaveToLeaderboard={handleSaveToLeaderboard}
                  onOpenLeaderboard={() => setLeaderboardOpen(true)}
                  onOpenCertificate={handleOpenCertificateForRun}
                  onContinue={startFreshGame}
                />
              )}
            </div>
          </div>
        )}

        {/* Restore Milestone Overlay if user peeked at 3D Chef celebration */}
        {isMilestone && peekScene && (
          <div className="pointer-events-none absolute top-3 right-3 z-20">
            <button
              type="button"
              onClick={() => setPeekScene(false)}
              className="pointer-events-auto inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-emerald-700 hover:bg-emerald-800 rounded-lg shadow-sm transition-colors"
            >
              <span>Buka Nota &amp; Keputusan</span>
            </button>
          </div>
        )}
      </main>

      <ProgressBoardModal
        open={progressModalOpen}
        phase={phase}
        scores={scores}
        onClose={() => setProgressModalOpen(false)}
      />
      <LeaderboardModal
        open={leaderboardOpen}
        entries={leaderboardEntries}
        highlightId={savedCurrentRunId}
        onSelectCertificate={(entry) => {
          setLeaderboardOpen(false);
          setCertificateTargetEntry(entry);
          setCertificateOpen(true);
        }}
        onClearAll={() => {
          clearLeaderboard();
          setLeaderboardEntries([]);
          setSavedCurrentRunId(null);
        }}
        onClose={() => setLeaderboardOpen(false)}
      />
      <ECertificateModal
        open={certificateOpen}
        entry={certificateTargetEntry}
        onUpdateStudentDetails={(name, cls) => {
          setStudentName(name);
          setStudentClass(cls);
        }}
        onOpenLeaderboard={() => setLeaderboardOpen(true)}
        onClose={() => setCertificateOpen(false)}
      />
    </div>
  );
}
