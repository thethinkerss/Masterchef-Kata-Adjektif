import { LeaderboardEntry, StudentProfile } from '../types/game';

const LEADERBOARD_KEY = 'dapur_kata_leaderboard_v1';
const PROFILE_KEY = 'dapur_kata_student_profile_v1';

export function loadStudentProfile(): StudentProfile {
  try {
    const raw = localStorage.getItem(PROFILE_KEY);
    if (!raw) return { name: '', className: '' };
    const parsed = JSON.parse(raw) as Partial<StudentProfile>;
    return {
      name: typeof parsed.name === 'string' ? parsed.name : '',
      className: typeof parsed.className === 'string' ? parsed.className : '',
    };
  } catch {
    return { name: '', className: '' };
  }
}

export function saveStudentProfile(profile: StudentProfile): void {
  try {
    localStorage.setItem(PROFILE_KEY, JSON.stringify(profile));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function sortLeaderboard(entries: LeaderboardEntry[]): LeaderboardEntry[] {
  return [...entries].sort((a, b) => {
    if (b.totalScore !== a.totalScore) return b.totalScore - a.totalScore;
    if (b.accuracyPercent !== a.accuracyPercent) {
      return b.accuracyPercent - a.accuracyPercent;
    }
    return a.durationSeconds - b.durationSeconds;
  });
}

export function loadLeaderboard(): LeaderboardEntry[] {
  try {
    const raw = localStorage.getItem(LEADERBOARD_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return sortLeaderboard(parsed as LeaderboardEntry[]);
  } catch {
    return [];
  }
}

export function saveLeaderboardEntry(entry: LeaderboardEntry): LeaderboardEntry[] {
  const existing = loadLeaderboard();
  const filtered = existing.filter((e) => e.id !== entry.id);
  const next = sortLeaderboard([entry, ...filtered]).slice(0, 50);
  try {
    localStorage.setItem(LEADERBOARD_KEY, JSON.stringify(next));
  } catch {
    // Ignore storage quota errors gracefully
  }
  return next;
}

export function clearLeaderboard(): void {
  try {
    localStorage.removeItem(LEADERBOARD_KEY);
  } catch {
    // Ignore storage errors
  }
}

export function formatDurationMalay(totalSeconds: number): string {
  const safe = Math.max(0, Math.round(totalSeconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  if (mins === 0) return `${secs}s`;
  return `${mins}m ${secs.toString().padStart(2, '0')}s`;
}

export interface CertificateTierInfo {
  id: 'junior' | 'hebat' | 'masterchef';
  title: 'Chef Junior' | 'Chef Hebat' | 'Masterchef Kata Adjektif';
  certHeading: string;
  rangeLabel: string;
  encouragement: string;
  sealTop: string;
  sealBottom: string;
  frameColorHex: string;
  accentColorHex: string;
  badgeTextColorHex: string;
}

export function getScorePercent(totalScore: number, maxScore: number): number {
  if (maxScore <= 0) return 0;
  return Math.min(100, Math.max(0, Math.round((totalScore / maxScore) * 100)));
}

export function getCertificateTierInfo(
  totalScore: number,
  maxScore: number,
): CertificateTierInfo {
  const pct = getScorePercent(totalScore, maxScore);
  if (pct >= 85) {
    return {
      id: 'masterchef',
      title: 'Masterchef Kata Adjektif',
      certHeading: 'SIJIL KECEMERLANGAN · MASTERCHEF KATA ADJEKTIF',
      rangeLabel: 'Markah Tinggi (85% – 100%)',
      encouragement:
        'Pencapaian luar biasa! Anda menguasai penggunaan Kata Adjektif Bahasa Melayu Tingkatan 1 pada tahap tertinggi.',
      sealTop: 'MASTER',
      sealBottom: 'CHEF',
      frameColorHex: '#047857',
      accentColorHex: '#d97706',
      badgeTextColorHex: '#b45309',
    };
  }
  if (pct >= 60) {
    return {
      id: 'hebat',
      title: 'Chef Hebat',
      certHeading: 'SIJIL PENGHARGAAN · CHEF HEBAT',
      rangeLabel: 'Markah Sederhana (60% – 84%)',
      encouragement:
        'Tahniah atas usaha yang membanggakan! Anda menunjukkan penguasaan Kata Adjektif yang baik di kafe Dapur Kata.',
      sealTop: 'CHEF',
      sealBottom: 'HEBAT',
      frameColorHex: '#0f766e',
      accentColorHex: '#0284c7',
      badgeTextColorHex: '#0369a1',
    };
  }
  return {
    id: 'junior',
    title: 'Chef Junior',
    certHeading: 'SIJIL PENGIKTIRAFAN · CHEF JUNIOR',
    rangeLabel: 'Markah Rendah (Di Bawah 60%)',
    encouragement:
      'Syabas kerana berjaya menamatkan kesemua tahap! Teruskan berlatih untuk meraih gelaran Chef Hebat dan Masterchef.',
    sealTop: 'CHEF',
    sealBottom: 'JUNIOR',
    frameColorHex: '#334155',
    accentColorHex: '#64748b',
    badgeTextColorHex: '#475569',
  };
}

export function getMasteryTier(scoreOrPercent: number, maxScore?: number): string {
  const pct =
    maxScore !== undefined ? getScorePercent(scoreOrPercent, maxScore) : scoreOrPercent;
  return getCertificateTierInfo(pct, 100).title;
}
