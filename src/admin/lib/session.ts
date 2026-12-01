/** Sign-in details live only in this browser tab (sessionStorage) and vanish when the tab is closed. */
export interface Credentials {
  token: string;
  accessKey: string;
  secretKey: string;
}

const KEY = 'anuranan-publisher-session';

export function loadCredentials(): Credentials | null {
  try {
    const raw = sessionStorage.getItem(KEY);
    if (!raw) return null;
    const c = JSON.parse(raw) as Partial<Credentials>;
    return c.token && c.accessKey && c.secretKey ? (c as Credentials) : null;
  } catch {
    return null;
  }
}

export function saveCredentials(c: Credentials): void {
  try {
    sessionStorage.setItem(KEY, JSON.stringify(c));
  } catch {
    /* Storage blocked: the details simply stay in memory for this page view. */
  }
}

export function clearCredentials(): void {
  try {
    sessionStorage.removeItem(KEY);
  } catch {
    /* nothing to clear */
  }
}
