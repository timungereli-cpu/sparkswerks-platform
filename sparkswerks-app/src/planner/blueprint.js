// Turning an uploaded blueprint (a PDF page or an image) into a picture the
// planner can draw under the plan. The PDF reader is large, so it is only
// loaded the first time someone opens a PDF.

import { useEffect, useState } from 'react';
import { deleteFile, getFile, putFile } from '../lib/fileStore.js';

export const BLUEPRINT_ACCEPT = 'application/pdf,image/*';
export const MAX_BLUEPRINT_BYTES = 40 * 1024 * 1024;
// Long side of the stored picture, in pixels. Enough to read a large sheet when zoomed in.
const MAX_SIDE = 3200;

let pdfjsPromise = null;
const loadPdfjs = () => {
  if (!pdfjsPromise) {
    pdfjsPromise = (async () => {
      const pdfjs = await import('pdfjs-dist/legacy/build/pdf.min.mjs');
      const { default: PdfWorker } = await import('pdfjs-dist/legacy/build/pdf.worker.min.mjs?worker&inline');
      pdfjs.GlobalWorkerOptions.workerPort = new PdfWorker();
      return pdfjs;
    })();
    pdfjsPromise.catch(() => { pdfjsPromise = null; });
  }
  return pdfjsPromise;
};

export const isPdfFile = (file) => file.type === 'application/pdf' || /\.pdf$/i.test(file.name || '');
export const isImageFile = (file) => String(file.type || '').startsWith('image/');

// Opens a PDF and reports how many pages it has. Keep the returned `doc` to render a page.
export const openPdf = async (file) => {
  const pdfjs = await loadPdfjs();
  const doc = await pdfjs.getDocument({
    data: new Uint8Array(await file.arrayBuffer()),
    // The app may run where it cannot fetch extra files or compile code at run time.
    useWasm: false,
    useWorkerFetch: false,
    isEvalSupported: false,
    useSystemFonts: true,
    verbosity: 0, // report errors only
  }).promise;
  return { doc, pages: doc.numPages };
};

const blankCanvas = (w, h) => {
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.round(w));
  canvas.height = Math.max(1, Math.round(h));
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  return { canvas, ctx };
};

export const renderPdfPage = async (doc, pageNumber, maxSide = MAX_SIDE) => {
  const page = await doc.getPage(pageNumber);
  const base = page.getViewport({ scale: 1 });
  const scale = Math.min(maxSide / Math.max(base.width, base.height), 4);
  const viewport = page.getViewport({ scale });
  const { canvas, ctx } = blankCanvas(viewport.width, viewport.height);
  await page.render({ canvas, canvasContext: ctx, viewport }).promise;
  return canvas;
};

const loadImage = (file) =>
  new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => { URL.revokeObjectURL(url); resolve(img); };
    img.onerror = () => { URL.revokeObjectURL(url); reject(new Error('That image could not be read.')); };
    img.src = url;
  });

export const renderImage = async (file, maxSide = MAX_SIDE) => {
  const img = await loadImage(file);
  const w = img.naturalWidth, h = img.naturalHeight;
  const scale = Math.min(1, maxSide / Math.max(w, h));
  const { canvas, ctx } = blankCanvas(w * scale, h * scale);
  ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
  return canvas;
};

export const canvasToBlob = (canvas, type = 'image/jpeg', quality = 0.9) =>
  new Promise((resolve, reject) => canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error('The picture could not be saved.'))), type, quality));

// A small preview for the upload window.
export const canvasPreview = (canvas, side = 360) => {
  const scale = Math.min(1, side / Math.max(canvas.width, canvas.height));
  const { canvas: small, ctx } = blankCanvas(canvas.width * scale, canvas.height * scale);
  ctx.drawImage(canvas, 0, 0, small.width, small.height);
  return small.toDataURL('image/jpeg', 0.8);
};

// Scale calibration: the user clicks two points a known distance apart. Returns
// the blueprint's new scale and position so that distance is right and the
// first point stays where it is.
export const calibrate = (blueprint, p1, p2, feet, pixelsPerFoot) => {
  const drawn = Math.hypot(p2.x - p1.x, p2.y - p1.y);
  if (!(drawn > 0) || !(feet > 0)) return null;
  const factor = (feet * pixelsPerFoot) / drawn;
  return {
    scale: blueprint.scale * factor,
    x: p1.x - (p1.x - blueprint.x) * factor,
    y: p1.y - (p1.y - blueprint.y) * factor,
  };
};

// ---------- stored blueprint pictures ----------
// The picture is kept with the app's other files on this device. The planner
// draws it from an object URL, made once per picture and reused.

const urls = new Map(); // fileId -> URL, or '' when the picture is no longer on the device
const loading = new Map();

export const loadBlueprintUrl = (fileId) => {
  if (!fileId) return Promise.resolve('');
  if (urls.has(fileId)) return Promise.resolve(urls.get(fileId));
  if (!loading.has(fileId)) {
    loading.set(fileId, getFile(fileId).catch(() => null).then((blob) => {
      const url = blob ? URL.createObjectURL(blob) : '';
      urls.set(fileId, url);
      loading.delete(fileId);
      return url;
    }));
  }
  return loading.get(fileId);
};

// The URL if it is ready, otherwise '' (and it starts loading; `onReady` runs when it arrives).
export const blueprintUrlNow = (fileId, onReady) => {
  if (!fileId) return '';
  if (urls.has(fileId)) return urls.get(fileId);
  loadBlueprintUrl(fileId).then((url) => { if (url && onReady) onReady(); });
  return '';
};

// undefined while loading, '' when the picture is missing, otherwise its URL.
export const useBlueprintUrl = (fileId) => {
  const [, tick] = useState(0);
  useEffect(() => {
    let live = true;
    if (fileId && !urls.has(fileId)) loadBlueprintUrl(fileId).then(() => { if (live) tick((n) => n + 1); });
    return () => { live = false; };
  }, [fileId]);
  return fileId ? urls.get(fileId) : '';
};

// Saves a picture. Resolves true when it is safely on the device, false when only in memory.
export const storeBlueprint = async (fileId, blob) => {
  const kept = await putFile(fileId, blob);
  urls.set(fileId, URL.createObjectURL(blob));
  return kept;
};

export const forgetBlueprint = async (fileId) => {
  const url = urls.get(fileId);
  if (url) URL.revokeObjectURL(url);
  urls.delete(fileId);
  await deleteFile(fileId);
};
