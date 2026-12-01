/**
 * Uploads a PDF to archive.org through its S3-style API, straight from the browser.
 *
 * Only the request headers that were verified against the real archive.org from a browser are used here
 * (authorization, content-type and the x-archive-* set below). Adding a new header can make the browser's
 * cross-site check fail, so do not add one without testing it first.
 */
// The VITE_TEST_* variables exist only so automated tests can point these at a local stand-in.
// They are never set for the real build, which always talks to the real addresses.
const S3_HOST: string = import.meta.env.VITE_TEST_S3_HOST ?? 'https://s3.us.archive.org';
const ARCHIVE_HOST: string = import.meta.env.VITE_TEST_ARCHIVE_HOST ?? 'https://archive.org';

export type UploadErrorKind = 'auth' | 'busy' | 'network' | 'cancelled' | 'other';

export class UploadError extends Error {
  kind: UploadErrorKind;
  constructor(message: string, kind: UploadErrorKind) {
    super(message);
    this.kind = kind;
  }
}

export interface UploadArgs {
  file: File;
  identifier: string;
  filename: string;
  /** ASCII only. */
  title: string;
  accessKey: string;
  secretKey: string;
  onProgress: (loaded: number, total: number) => void;
  signal: AbortSignal;
}

export function uploadToArchive(a: UploadArgs): Promise<void> {
  return new Promise<void>((resolve, reject) => {
    if (a.signal.aborted) return reject(new UploadError('Upload cancelled.', 'cancelled'));

    const xhr = new XMLHttpRequest();
    xhr.open('PUT', `${S3_HOST}/${encodeURIComponent(a.identifier)}/${encodeURIComponent(a.filename)}`);
    xhr.setRequestHeader('authorization', `LOW ${a.accessKey}:${a.secretKey}`);
    xhr.setRequestHeader('content-type', 'application/pdf');
    xhr.setRequestHeader('x-archive-auto-make-bucket', '1');
    xhr.setRequestHeader('x-archive-meta-mediatype', 'texts');
    xhr.setRequestHeader('x-archive-meta-title', a.title);
    xhr.setRequestHeader('x-archive-meta-collection', 'opensource');
    xhr.setRequestHeader('x-archive-queue-derive', '1');
    xhr.setRequestHeader('x-archive-size-hint', String(a.file.size));

    xhr.upload.onprogress = (e) => {
      if (e.lengthComputable) a.onProgress(e.loaded, e.total);
    };
    xhr.onload = () => {
      const s = xhr.status;
      if (s >= 200 && s < 300) {
        a.onProgress(a.file.size, a.file.size);
        return resolve();
      }
      if (s === 403 || s === 401)
        return reject(new UploadError('archive.org refused the upload. The access key or secret key is wrong, or the item name already belongs to another account.', 'auth'));
      if (s === 500 || s === 502 || s === 503 || s === 504)
        return reject(new UploadError('archive.org is busy right now. Wait a minute and press Retry.', 'busy'));
      reject(new UploadError(`archive.org answered with an unexpected error (${s}). ${String(xhr.responseText).slice(0, 200)}`, 'other'));
    };
    xhr.onerror = () =>
      reject(new UploadError('The connection to archive.org failed or was interrupted. Check your internet connection and press Retry.', 'network'));
    xhr.onabort = () => reject(new UploadError('Upload cancelled.', 'cancelled'));

    a.signal.addEventListener('abort', () => xhr.abort(), { once: true });
    xhr.send(a.file);
  });
}

export type IdCheck = 'free' | 'taken' | 'unknown';

/**
 * Asks archive.org whether an item with this identifier already exists.
 * "unknown" means the answer could not be read (offline, or blocked); the upload itself is still safe,
 * because archive.org refuses to write into an item that belongs to another account.
 */
export async function checkArchiveId(identifier: string): Promise<IdCheck> {
  try {
    const res = await fetch(`${ARCHIVE_HOST}/metadata/${encodeURIComponent(identifier)}`, { cache: 'no-store' });
    if (!res.ok) return 'unknown';
    const data: unknown = await res.json();
    return data && typeof data === 'object' && Object.keys(data).length > 0 ? 'taken' : 'free';
  } catch {
    return 'unknown';
  }
}
