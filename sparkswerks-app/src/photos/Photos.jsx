import React, { useEffect, useRef, useState } from 'react';
import { Camera, ChevronLeft, ChevronRight, Download, ImagePlus, Trash2, X } from 'lucide-react';
import { saveToDevice } from '../lib/documents.js';
import { PHOTO_ACCEPT, addPhotos, addedMessage, closePhoto, getPhoto, getPhotoUi, photoBlob, photoUrl, photoWhen, photosFor, removePhoto, updatePhoto, usePhotos, viewPhoto } from '../lib/photos.js';

const pick = 'inline-flex items-center gap-1.5 px-3 py-2 rounded-md text-sm font-bold border cursor-pointer whitespace-nowrap focus-within:ring-2 focus-within:ring-blue-500/40';

// One thumbnail. Opens the viewer when tapped.
export function PhotoThumb({ photo, index, locked = false, size = 'w-20 h-20 sm:w-24 sm:h-24' }) {
  const url = photoUrl(photo.id);
  return (
    <button
      type="button" onClick={() => viewPhoto(photo.id, locked)} data-photo={photo.id}
      aria-label={`Photo ${index + 1}${photo.caption ? `: ${photo.caption}` : ''}`} title={photo.caption || photoWhen(photo)}
      className={`relative shrink-0 ${size} rounded-md overflow-hidden border border-slate-300 bg-slate-100 hover:ring-2 hover:ring-blue-400 focus:outline-none focus:ring-2 focus:ring-blue-500`}
    >
      {url ? <img src={url} alt="" className="w-full h-full object-cover" /> : <span className="absolute inset-0 flex items-center justify-center text-[10px] text-slate-500 px-1 text-center">{url === '' ? 'Not on this device' : 'Loading…'}</span>}
      {photo.caption && <span className="absolute inset-x-0 bottom-0 bg-black/60 text-white text-[10px] leading-tight px-1 py-0.5 truncate text-left">{photo.caption}</span>}
    </button>
  );
}

// The photos of one owner (a room or a worksheet), with buttons to take or upload more.
// "Take photo" opens the camera on a phone or tablet; on a computer it opens the file picker.
export default function PhotoStrip({ owner, label = 'Photos', showToast, locked = false }) {
  usePhotos();
  const [busy, setBusy] = useState('');
  const list = photosFor(owner);

  const add = async (e) => {
    const files = Array.from(e.target.files || []);
    e.target.value = ''; // so the same picture can be chosen again
    if (!files.length) return;
    setBusy(files.length === 1 ? 'Adding photo…' : `Adding 1 of ${files.length}…`);
    const result = await addPhotos(owner, files, (n, total) => { if (total > 1) setBusy(`Adding ${n} of ${total}…`); });
    setBusy('');
    if (showToast) showToast(addedMessage(result));
  };

  return (
    <div className="bg-slate-50 p-3 rounded border border-slate-200" data-testid="photo-strip" data-owner={owner}>
      <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
        <h4 className="text-xs font-bold text-slate-700 flex items-center gap-1"><Camera size={12} /> {label} <span className="font-normal text-slate-500" data-testid="photo-count">({list.length})</span></h4>
        {!locked && (
          <div className="flex flex-wrap gap-2">
            <label className={`${pick} bg-blue-600 border-blue-600 text-white hover:bg-blue-700 ${busy ? 'opacity-60 pointer-events-none' : ''}`}>
              <Camera size={15} /> Take photo
              <input type="file" accept={PHOTO_ACCEPT} capture="environment" className="sr-only" onChange={add} disabled={!!busy} data-testid="photo-camera" />
            </label>
            <label className={`${pick} bg-white border-slate-300 text-slate-700 hover:bg-slate-50 ${busy ? 'opacity-60 pointer-events-none' : ''}`}>
              <ImagePlus size={15} /> Upload
              <input type="file" accept={PHOTO_ACCEPT} multiple className="sr-only" onChange={add} disabled={!!busy} data-testid="photo-upload" />
            </label>
          </div>
        )}
      </div>
      {busy && <p className="text-xs font-bold text-blue-700 mb-2" role="status">{busy}</p>}
      {list.length === 0 ? (
        <p className="text-xs text-slate-500">{locked ? 'No photos.' : 'No photos yet. Take one with the camera or upload from the device.'}</p>
      ) : (
        <div className="flex flex-wrap gap-2">{list.map((p, i) => <PhotoThumb key={p.id} photo={p} index={i} locked={locked} />)}</div>
      )}
    </div>
  );
}

// Photos laid out for a printed report: larger, with captions underneath.
export function PhotoPrintGrid({ owner }) {
  usePhotos();
  const list = photosFor(owner);
  if (!list.length) return null;
  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 mt-2" data-testid="report-photos">
      {list.map((p, i) => {
        const url = photoUrl(p.id);
        return (
          <figure key={p.id} className="break-inside-avoid m-0">
            {url ? <img src={url} alt={p.caption || `Photo ${i + 1}`} className="w-full aspect-[4/3] object-cover rounded border border-slate-300" /> : <div className="w-full aspect-[4/3] rounded border border-slate-300 bg-slate-100 flex items-center justify-center text-[10px] text-slate-500">{url === '' ? 'Photo not on this device' : 'Loading…'}</div>}
            <figcaption className="text-[11px] text-slate-600 mt-0.5 leading-tight">{p.caption || photoWhen(p)}</figcaption>
          </figure>
        );
      })}
    </div>
  );
}

// The full-size viewer. Rendered once at the top of the app so it can open over any
// screen, including the Worksheets and Home Files overlays.
export function PhotoHost({ showToast }) {
  usePhotos();
  const ui = getPhotoUi();
  const photo = ui.viewing ? getPhoto(ui.viewing) : null;
  const [confirming, setConfirming] = useState(false);
  const siblings = photo ? photosFor(photo.owner) : [];
  const at = photo ? siblings.findIndex((p) => p.id === photo.id) : -1;
  const go = (step) => { const next = siblings[at + step]; if (next) { setConfirming(false); viewPhoto(next.id, ui.locked); } };

  useEffect(() => {
    if (!photo) return undefined;
    // Caught before the screens underneath see it, so Escape closes only the photo.
    const onKey = (e) => {
      const typing = /^(INPUT|TEXTAREA)$/.test(e.target.tagName);
      if (e.key === 'Escape') { e.stopPropagation(); e.preventDefault(); if (typing) e.target.blur(); else closePhoto(); }
      else if (!typing && e.key === 'ArrowLeft') { e.stopPropagation(); go(-1); }
      else if (!typing && e.key === 'ArrowRight') { e.stopPropagation(); go(1); }
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  });
  useEffect(() => { setConfirming(false); }, [ui.viewing]);
  // Focus moves into the viewer when it opens and back to where it was when it closes.
  const open = !!photo;
  const closeRef = useRef(null);
  useEffect(() => {
    if (!open) return undefined;
    const before = document.activeElement;
    if (closeRef.current) closeRef.current.focus();
    return () => { if (before && before.isConnected && before.focus) before.focus(); };
  }, [open]);

  if (!photo) return null;
  const url = photoUrl(photo.id);
  const download = async () => {
    const blob = await photoBlob(photo.id);
    if (!blob) return showToast('This photo is no longer stored on this device');
    const name = `${(photo.caption || 'photo').replace(/[^\w -]+/g, '').trim().slice(0, 40) || 'photo'}.jpg`;
    const result = await saveToDevice(blob, name);
    if (result === 'blocked') showToast('Downloading is blocked inside this preview. It works once the app runs on its own website.');
    return undefined;
  };
  const iconBtn = 'p-2 rounded-full hover:bg-slate-700 disabled:opacity-30 disabled:hover:bg-transparent';

  return (
    <div className="no-print fixed inset-0 z-[95] bg-slate-900/95 flex flex-col animate-in fade-in" role="dialog" aria-modal="true" aria-label="Photo" style={{ colorScheme: 'light' }} data-testid="photo-viewer">
      <div className="shrink-0 bg-slate-800 text-white px-3 sm:px-6 py-2.5 flex items-center gap-2">
        <div className="min-w-0 flex-1">
          <div className="font-bold text-sm">Photo {at + 1} of {siblings.length}</div>
          <div className="text-xs text-slate-300 truncate">{photoWhen(photo)}</div>
        </div>
        <button type="button" className={iconBtn} onClick={download} disabled={!url} aria-label="Download photo"><Download size={18} /></button>
        {!ui.locked && !confirming && <button type="button" className={`${iconBtn} text-red-300`} onClick={() => setConfirming(true)} aria-label="Delete photo"><Trash2 size={18} /></button>}
        {confirming && (
          <span className="flex items-center gap-1.5 text-xs">
            Delete?
            <button type="button" className="px-2.5 py-1.5 rounded-md font-bold bg-red-600 hover:bg-red-700" onClick={() => { removePhoto(photo.id); showToast('Photo deleted'); }} data-testid="photo-delete-confirm">Delete</button>
            <button type="button" className="px-2.5 py-1.5 rounded-md font-bold border border-slate-500 hover:bg-slate-700" onClick={() => setConfirming(false)}>Keep</button>
          </span>
        )}
        <button type="button" ref={closeRef} onClick={closePhoto} aria-label="Close photo" className={iconBtn}><X size={20} /></button>
      </div>
      <div className="flex-1 min-h-0 flex items-center justify-center gap-1 p-2 sm:p-3">
        <button type="button" className={`${iconBtn} text-white shrink-0`} onClick={() => go(-1)} disabled={at <= 0} aria-label="Previous photo"><ChevronLeft size={26} /></button>
        <div className="flex-1 min-w-0 h-full flex items-center justify-center">
          {url ? <img src={url} alt={photo.caption || 'Photo'} className="max-w-full max-h-full object-contain rounded shadow-xl bg-white" data-testid="photo-full" /> : <p className="bg-white rounded-lg p-6 text-sm text-slate-700 max-w-sm text-center">{url === '' ? 'This photo is no longer stored on this device.' : 'Opening…'}</p>}
        </div>
        <button type="button" className={`${iconBtn} text-white shrink-0`} onClick={() => go(1)} disabled={at >= siblings.length - 1} aria-label="Next photo"><ChevronRight size={26} /></button>
      </div>
      <div className="shrink-0 bg-slate-800 px-3 sm:px-6 py-2.5">
        {ui.locked ? (
          <p className="text-sm text-white min-h-[1.25rem]">{photo.caption || <span className="text-slate-400">No caption</span>}</p>
        ) : (
          <input
            id="photo-caption" value={photo.caption} onChange={(e) => updatePhoto(photo.id, { caption: e.target.value })} maxLength={140}
            placeholder="Add a caption: what this shows" aria-label="Caption"
            className="w-full px-3 py-2 rounded-md text-base sm:text-sm bg-white text-slate-900 placeholder:text-slate-400 border border-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        )}
      </div>
    </div>
  );
}
