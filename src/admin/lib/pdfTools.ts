/**
 * Reads a magazine PDF in the browser: counts the pages and draws page 1 as a cover image.
 *
 * pdf.js is loaded only when this is called, so ordinary visitors to the site never download it.
 * Large files are never read into memory as a whole: pdf.js asks for byte ranges and we answer
 * with File.slice(), so a 1 GB PDF costs about as much memory as a small one.
 */
import type { PDFDocumentProxy } from 'pdfjs-dist';

export interface PdfReadResult {
  pageCount: number;
  /** JPEG of page 1, or null when the page could not be drawn. */
  cover: Blob | null;
  /** Human-readable reason when something could not be read. */
  warning?: string;
}

const COVER_WIDTH = 800;
const JPEG_QUALITY = 0.88;
/** Above this size we do not fall back to reading the entire file into memory. */
const MAX_WHOLE_FILE_FALLBACK = 450 * 1024 * 1024;

async function loadPdfjs() {
  const [pdfjs, worker] = await Promise.all([
    import('pdfjs-dist'),
    import('pdfjs-dist/build/pdf.worker.min.mjs?url'),
  ]);
  pdfjs.GlobalWorkerOptions.workerSrc = worker.default;
  return pdfjs;
}

/** True when the first kilobyte contains the "%PDF-" marker every PDF file starts with. */
export async function looksLikePdf(file: File): Promise<boolean> {
  const head = await file.slice(0, 1024).arrayBuffer();
  return new TextDecoder('latin1').decode(head).includes('%PDF-');
}

async function openDocument(file: File): Promise<PDFDocumentProxy> {
  const pdfjs = await loadPdfjs();

  // Preferred: range reads straight from the file on disk.
  try {
    const initial = new Uint8Array(await file.slice(0, 65536).arrayBuffer());
    class FileTransport extends pdfjs.PDFDataRangeTransport {
      requestDataRange(begin: number, end: number) {
        void file
          .slice(begin, end)
          .arrayBuffer()
          .then((buf) => this.onDataRange(begin, new Uint8Array(buf)));
      }
    }
    const transport = new FileTransport(file.size, initial);
    return await pdfjs.getDocument({
      range: transport,
      disableAutoFetch: true,
      disableStream: true,
    }).promise;
  } catch (err) {
    // A password-protected or damaged file will fail the same way again, so report it.
    const name = (err as { name?: string })?.name;
    if (name === 'PasswordException' || name === 'InvalidPDFException' || file.size > MAX_WHOLE_FILE_FALLBACK) throw err;
  }

  // Fallback for moderate files: read the whole thing once.
  const data = new Uint8Array(await file.arrayBuffer());
  return pdfjs.getDocument({ data }).promise;
}

const toJpeg = (canvas: HTMLCanvasElement) =>
  new Promise<Blob>((resolve, reject) =>
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('The browser could not create the image.'))), 'image/jpeg', JPEG_QUALITY),
  );

function explain(err: unknown): string {
  const name = (err as { name?: string })?.name;
  if (name === 'PasswordException') return 'This PDF is password-protected, so the cover and page count could not be read. Remove the password and try again.';
  if (name === 'InvalidPDFException') return 'This file is damaged or is not a valid PDF.';
  return 'The cover and page count could not be read from this PDF.';
}

export async function readPdf(file: File): Promise<PdfReadResult> {
  let doc: PDFDocumentProxy;
  try {
    doc = await openDocument(file);
  } catch (err) {
    return { pageCount: 0, cover: null, warning: explain(err) };
  }

  try {
    const pageCount = doc.numPages;
    try {
      const page = await doc.getPage(1);
      const natural = page.getViewport({ scale: 1 });
      const viewport = page.getViewport({ scale: COVER_WIDTH / natural.width });
      const canvas = document.createElement('canvas');
      canvas.width = Math.ceil(viewport.width);
      canvas.height = Math.ceil(viewport.height);
      const canvasContext = canvas.getContext('2d');
      if (!canvasContext) throw new Error('Canvas is not available.');
      await page.render({ canvas, canvasContext, viewport, background: '#ffffff' }).promise;
      page.cleanup();
      return { pageCount, cover: await toJpeg(canvas) };
    } catch {
      return { pageCount, cover: null, warning: 'Page 1 could not be drawn. Please choose a cover image yourself.' };
    }
  } finally {
    void doc.loadingTask.destroy();
  }
}

/** Turns any PNG / JPG / WebP picked by the editor into a web-sized JPEG. */
export async function imageToJpeg(file: File): Promise<Blob> {
  let bitmap: ImageBitmap;
  try {
    bitmap = await createImageBitmap(file);
  } catch {
    throw new Error('That image could not be read. Please choose a PNG or JPG file.');
  }
  try {
    const scale = Math.min(1, COVER_WIDTH / bitmap.width);
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(bitmap.width * scale));
    canvas.height = Math.max(1, Math.round(bitmap.height * scale));
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Canvas is not available.');
    ctx.fillStyle = '#ffffff'; // JPEG has no transparency
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    return await toJpeg(canvas);
  } finally {
    bitmap.close();
  }
}
