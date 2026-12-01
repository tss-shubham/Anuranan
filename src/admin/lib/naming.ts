import type { Edition } from '../../data/magazineData';

export const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
] as const;

export const pad2 = (n: number) => String(n).padStart(2, '0');

/** Everything that is derived from volume + issue, in one place. */
export function namesFor(volume: number, issue: number, month: string, year: number) {
  return {
    editionId: `vol-${volume}-iss-${issue}`,
    jsonPath: `src/content/editions/vol-${volume}-iss-${issue}.json`,
    archiveId: `anuranan-volume-${volume}-issue-${pad2(issue)}`,
    pdfName: `Anuranan-Volume-${volume}-Issue-${pad2(issue)}.pdf`,
    coverFile: `volume-${volume}-issue-${pad2(issue)}-cover.jpg`,
    coverRepoPath: `public/covers/volume-${volume}-issue-${pad2(issue)}-cover.jpg`,
    coverWebPath: `/covers/volume-${volume}-issue-${pad2(issue)}-cover.jpg`,
    // ASCII only: HTTP header values cannot carry other characters.
    archiveTitle: `Anuranan Volume ${volume} Issue ${pad2(issue)} (${month} ${year})`,
    label: `Volume ${volume} · Issue ${pad2(issue)}`,
  };
}

/** archive.org identifiers: letters, digits, "_", "-", "."; must start with a letter or digit; max 100 characters. */
export const isValidArchiveId = (s: string) => /^[A-Za-z0-9][A-Za-z0-9._-]{0,99}$/.test(s);

/**
 * Suggests the next edition after the newest one, following the June / December rhythm:
 * after an issue 1 comes issue 2 of the same volume (six months later); after issue 2 comes issue 1 of the next volume.
 */
export function suggestNext(latest: Edition | undefined, now = new Date()) {
  if (!latest) return { volume: 1, issue: 1, month: 'June', year: now.getFullYear() };
  const monthIdx = MONTHS.indexOf(latest.month as (typeof MONTHS)[number]);
  const nextMonthIdx = (monthIdx + 6) % 12;
  const year = latest.year + (monthIdx + 6 >= 12 ? 1 : 0);
  return latest.issue === 1
    ? { volume: latest.volume, issue: 2, month: MONTHS[nextMonthIdx], year }
    : { volume: latest.volume + 1, issue: 1, month: MONTHS[nextMonthIdx], year };
}

export const formatBytes = (n: number) =>
  n >= 1e9 ? `${(n / 1e9).toFixed(2)} GB` : n >= 1e6 ? `${(n / 1e6).toFixed(1)} MB` : `${Math.max(1, Math.round(n / 1e3))} KB`;

export const formatDuration = (sec: number) => {
  if (!Number.isFinite(sec) || sec < 0) return '';
  if (sec < 60) return `${Math.ceil(sec)} s`;
  const m = Math.floor(sec / 60);
  return m < 60 ? `${m} min ${Math.round(sec % 60)} s` : `${Math.floor(m / 60)} h ${m % 60} min`;
};
