import React, { useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  FileSpreadsheet,
  FileUp,
  Globe,
  Layers,
  Loader2,
  PlusCircle,
  Sparkles,
  X,
} from 'lucide-react';
import type { ChronoDataset, MediaType, TimelineItem } from '../types';
import {
  formatDateRange,
  inferMediaType,
  ingestFromUrl,
  ingestPayload,
  parseFlexibleDate,
  parseWktSpatial,
  type IngestOptions,
} from '../adapters';
import { SAMPLE_RAW_PAYLOADS, loadPresetDataset, type PresetKey } from '../data/presets';

interface IngestionModalProps {
  open: boolean;
  onClose: () => void;
  onDatasetLoaded: (dataset: ChronoDataset, mode?: 'replace' | 'append') => void;
}

type ModalTab = 'presets' | 'paste' | 'url' | 'add' | 'file';

export const IngestionModal: React.FC<IngestionModalProps> = ({
  open,
  onClose,
  onDatasetLoaded,
}) => {
  const [tab, setTab] = useState<ModalTab>('presets');
  const [ingestMode, setIngestMode] = useState<'replace' | 'append'>('replace');
  const [formatHint, setFormatHint] = useState<IngestOptions['formatHint']>('auto');
  const [pasteText, setPasteText] = useState<string>(SAMPLE_RAW_PAYLOADS.iiif);
  const [remoteUrl, setRemoteUrl] = useState<string>(
    'https://iiif.io/api/cookbook/recipe/0009-book-1/manifest.json',
  );
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Add Single Item form state
  const [singleTitle, setSingleTitle] = useState('');
  const [singleType, setSingleType] = useState<MediaType | 'auto'>('auto');
  const [singleUrl, setSingleUrl] = useState('');
  const [singleTargetId, setSingleTargetId] = useState('');
  const [singleStart, setSingleStart] = useState('1900');
  const [singleEnd, setSingleEnd] = useState('');
  const [singleLat, setSingleLat] = useState('');
  const [singleLng, setSingleLng] = useState('');
  const [singleWkt, setSingleWkt] = useState('');
  const [singleSummary, setSingleSummary] = useState('');

  if (!open) return null;

  const handleLoadPreset = (key: PresetKey) => {
    setError(null);
    try {
      const ds = loadPresetDataset(key);
      onDatasetLoaded(ds, 'replace');
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    }
  };

  const handlePasteIngest = () => {
    setError(null);
    try {
      const ds = ingestPayload(pasteText, { formatHint });
      onDatasetLoaded(ds, ingestMode);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    }
  };

  const handleUrlIngest = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const ds = await ingestFromUrl(remoteUrl, formatHint);
      onDatasetLoaded(ds, ingestMode);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setLoading(false);
    }
  };

  const handleAddSingleItem = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!singleTitle.trim()) {
      setError('Please enter a title for the timeline item.');
      return;
    }

    const parsedStart = parseFlexibleDate(singleStart);
    if (!parsedStart) {
      setError('Please enter a valid start date (e.g. 1892, 1892-06-15, or 450 BCE).');
      return;
    }
    const parsedEnd = singleEnd.trim() ? parseFlexibleDate(singleEnd) : null;

    let location: TimelineItem['location'];
    let footprint: TimelineItem['footprint'];

    if (singleWkt.trim()) {
      const wktSpatial = parseWktSpatial(singleWkt.trim());
      location = wktSpatial.location;
      footprint = wktSpatial.footprint;
    }

    const latNum = singleLat.trim() !== '' ? Number(singleLat) : NaN;
    const lngNum = singleLng.trim() !== '' ? Number(singleLng) : NaN;
    if (Number.isFinite(latNum) && Number.isFinite(lngNum)) {
      location = { lng: lngNum, lat: latNum, zoom: 14, pitch: 55 };
    }

    const resolvedType: MediaType =
      singleType === 'auto' ? inferMediaType(undefined, singleUrl) : singleType;

    const endMs =
      parsedEnd && parsedEnd.start > parsedStart.start ? parsedEnd.start : parsedStart.end;

    const newItem: TimelineItem = {
      id: `custom-${Date.now()}`,
      title: singleTitle.trim(),
      displayDate:
        parsedStart && !parsedEnd
          ? parsedStart.displayDate
          : formatDateRange(parsedStart.start, endMs),
      start: parsedStart.start,
      end: endMs,
      summary: singleSummary.trim() || undefined,
      location,
      footprint,
      media: {
        type: resolvedType,
        sourceUrl: singleUrl.trim(),
        targetId: singleTargetId.trim() || undefined,
      },
      raw: {
        __sourceFormat: resolvedType === 'linked-art' ? 'linked-art' : 'json',
        ...(resolvedType === 'linked-art'
          ? {
              '@context': 'https://linked.art/ns/v1/linked-art.json',
              id: singleUrl.trim() || `urn:chronomanifest:item:${Date.now()}`,
              type: 'HumanMadeObject',
              _label: singleTitle.trim(),
            }
          : {}),
        ...(singleWkt.trim() ? { navPlaceWkt: singleWkt.trim() } : {}),
      },
    };

    const singleDataset: ChronoDataset = {
      id: `custom-${Date.now()}`,
      title: 'Custom Multi-Modal Timeline',
      subtitle: '1 record',
      format: 'mixed',
      items: [newItem],
    };

    // Always append by default from the Add Item form unless Replace is explicitly chosen
    onDatasetLoaded(singleDataset, ingestMode);
    setSingleTitle('');
    setSingleUrl('');
    setSingleTargetId('');
    setSingleSummary('');
    onClose();
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError(null);
    try {
      const text = await file.text();
      const guessedFormat: IngestOptions['formatHint'] = file.name.toLowerCase().endsWith('.csv')
        ? 'csv'
        : 'auto';
      const ds = ingestPayload(text, {
        title: file.name.replace(/\.(json|jsonld|csv)$/i, ''),
        formatHint: guessedFormat,
      });
      onDatasetLoaded(ds, ingestMode);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div onClick={onClose} className="fixed inset-0 bg-slate-950/75 backdrop-blur-xs" />

      <div
        role="dialog"
        aria-modal="true"
        aria-label="Dataset Ingestion Modal"
        className="relative z-10 flex max-h-[88vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 shadow-2xl"
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 px-5 py-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-500/15 dark:bg-indigo-500/20 text-indigo-600 dark:text-indigo-300 border border-indigo-500/40">
              <Layers className="h-4 w-4" />
            </div>
            <div>
              <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
                Ingest Cultural Heritage Dataset
              </h2>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                Supports IIIF Presentation 2/3, Linked Art JSON-LD, CSV, Normalized JSON, or adding items one by one
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-500 dark:text-slate-400 transition hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Tabs */}
        <div className="flex items-center justify-between gap-2 border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/60 px-5 pt-2">
          <div className="flex items-center gap-1 overflow-x-auto no-scrollbar">
            {(
              [
                { id: 'presets', label: 'Presets', icon: Sparkles },
                { id: 'paste', label: 'Paste Set', icon: FileSpreadsheet },
                { id: 'url', label: 'Fetch URL', icon: Globe },
                { id: 'add', label: 'Add Item', icon: PlusCircle },
                { id: 'file', label: 'Upload', icon: FileUp },
              ] as const
            ).map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                type="button"
                onClick={() => {
                  setTab(id);
                  if (id === 'add') setIngestMode('append');
                  setError(null);
                }}
                className={`flex shrink-0 items-center gap-1.5 border-b-2 px-3 py-2 text-xs font-medium transition ${
                  tab === id
                    ? 'border-indigo-500 dark:border-indigo-400 text-slate-950 dark:text-white'
                    : 'border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                <span>{label}</span>
              </button>
            ))}
          </div>

          {/* Replace vs Append Mode Toggle (shown on Paste, URL, Add Item, File) */}
          {tab !== 'presets' && (
            <div
              role="group"
              aria-label="Import mode"
              className="mb-1.5 flex shrink-0 items-center rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 p-0.5 text-[10px] font-semibold"
            >
              <button
                type="button"
                onClick={() => setIngestMode('replace')}
                className={`rounded-md px-2 py-0.5 transition ${
                  ingestMode === 'replace'
                    ? 'bg-indigo-600 text-white'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                Replace
              </button>
              <button
                type="button"
                onClick={() => setIngestMode('append')}
                className={`rounded-md px-2 py-0.5 transition ${
                  ingestMode === 'append'
                    ? 'bg-indigo-600 text-white'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                Append
              </button>
            </div>
          )}
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {error && (
            <div className="flex items-start gap-2 rounded-xl border border-rose-500/40 bg-rose-50 dark:bg-rose-500/10 p-3 text-xs text-rose-700 dark:text-rose-200">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600 dark:text-rose-400" />
              <span>{error}</span>
            </div>
          )}

          {tab === 'presets' && (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {[
                {
                  key: 'museumAtlas' as const,
                  badge: '21 ENTRIES · MUSEUM & PAS',
                  color: 'text-rose-700 dark:text-rose-300 border-rose-500/40 bg-rose-500/10',
                  title: 'Museum 3D, IIIF, MicroPasts & PAS Atlas',
                  desc: '21 curated entries (1600 BCE–2026): MicroPasts/Cairo/BM GLB scans, Bodleian/V&A/Wellcome/Rosetta IIIF, live Getty Linked Art & PAS finds.',
                },
                {
                  key: 'showcase' as const,
                  badge: 'ALL 5 MODALITIES',
                  color: 'text-indigo-700 dark:text-indigo-300 border-indigo-500/40 bg-indigo-500/10',
                  title: 'Mediterranean & London Showcase',
                  desc: 'Synchronized tour combining IIIF v3, 3D GLB meshes, AV + WebVTT, CSV trench log, and Linked Art.',
                },
                {
                  key: 'iiif' as const,
                  badge: 'IIIF v3 ADAPTER',
                  color: 'text-sky-700 dark:text-sky-300 border-sky-500/40 bg-sky-500/10',
                  title: 'IIIF v3 Archival Expedition Ledger',
                  desc: 'Multi-canvas manifest with per-canvas navDate and GeoJSON navPlace Point/Polygon footprints.',
                },
                {
                  key: 'iiifWkt' as const,
                  badge: 'IIIF WKT navPlace',
                  color: 'text-cyan-700 dark:text-cyan-300 border-cyan-500/40 bg-cyan-500/10',
                  title: 'Laocoön — IIIF v3 with WKT navPlace',
                  desc: 'Live ImageService3 canvases (Getty Center & National Gallery of Art) parsed from WKT POLYGON & POINT navPlace.',
                },
                {
                  key: 'linkedArt' as const,
                  badge: 'LINKED ART JSON-LD',
                  color: 'text-amber-700 dark:text-amber-300 border-amber-500/40 bg-amber-500/10',
                  title: 'CIDOC-CRM Linked Art Collection',
                  desc: 'Tests WKT POINT/POLYGON parsing and automatic routing to 3D GLB, IIIF, and Linked Art cards.',
                },
                {
                  key: 'csv' as const,
                  badge: 'CSV TABULAR ADAPTER',
                  color: 'text-emerald-700 dark:text-emerald-300 border-emerald-500/40 bg-emerald-500/10',
                  title: 'British Archaeological Sites (CSV)',
                  desc: 'Quoted CSV fields with automatic media type inference (.json → IIIF, .glb → 3D, .mp4 → AV).',
                },
                {
                  key: 'json' as const,
                  badge: 'NORMALIZED JSON',
                  color: 'text-violet-700 dark:text-violet-300 border-violet-500/40 bg-violet-500/10',
                  title: 'Direct TimelineItem[] Wrapper',
                  desc: 'Tests direct normalized JSON ingestion with polygon footprints, IIIF, and 3D GLB items.',
                },
              ].map((preset) => (
                <button
                  key={preset.key}
                  type="button"
                  onClick={() => handleLoadPreset(preset.key)}
                  className="group flex flex-col rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/70 p-4 text-left transition hover:border-indigo-500/70 hover:bg-white dark:hover:bg-slate-900 shadow-xs"
                >
                  <span
                    className={`self-start rounded border px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wider ${preset.color}`}
                  >
                    {preset.badge}
                  </span>
                  <div className="mt-2 text-sm font-semibold text-slate-900 dark:text-white group-hover:text-indigo-700 dark:group-hover:text-indigo-200">
                    {preset.title}
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                    {preset.desc}
                  </p>
                </button>
              ))}
            </div>
          )}

          {tab === 'paste' && (
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
                  <span>Load sample into editor:</span>
                  {(
                    [
                      { k: 'iiif', label: 'IIIF' },
                      { k: 'iiifWktNavPlace', label: 'IIIF WKT' },
                      { k: 'linkedArt', label: 'Linked Art' },
                      { k: 'csv', label: 'CSV' },
                      { k: 'json', label: 'JSON' },
                    ] as const
                  ).map((btn) => (
                    <button
                      key={btn.k}
                      type="button"
                      onClick={() => {
                        setPasteText(SAMPLE_RAW_PAYLOADS[btn.k]);
                        setFormatHint('auto');
                        setError(null);
                      }}
                      className="rounded-md border border-slate-300 dark:border-slate-700 bg-slate-100 dark:bg-slate-900 px-2 py-0.5 text-[11px] text-slate-700 dark:text-slate-300 hover:border-indigo-500 hover:text-slate-950 dark:hover:text-white"
                    >
                      {btn.label}
                    </button>
                  ))}
                </div>

                <select
                  value={formatHint}
                  onChange={(e) => setFormatHint(e.target.value as IngestOptions['formatHint'])}
                  className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1 text-xs text-slate-800 dark:text-slate-200 focus:border-indigo-500 focus:outline-none"
                >
                  <option value="auto">Auto-detect format</option>
                  <option value="iiif">IIIF Presentation 2/3</option>
                  <option value="linked-art">Linked Art JSON-LD</option>
                  <option value="csv">CSV Tabular</option>
                  <option value="json">Normalized JSON</option>
                </select>
              </div>

              <textarea
                value={pasteText}
                onChange={(e) => setPasteText(e.target.value)}
                rows={11}
                spellCheck={false}
                placeholder="Paste IIIF Manifest JSON, Linked Art JSON-LD, mixed CSV rows, or TimelineItem[] JSON..."
                className="w-full rounded-xl border border-slate-300 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/90 p-3 font-mono text-xs text-slate-900 dark:text-slate-200 focus:border-indigo-500 focus:outline-none"
              />

              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] text-slate-500 dark:text-slate-400">
                  Tip: Switch to <strong>Append</strong> above to merge multiple pasted sources into one timeline.
                </span>
                <button
                  type="button"
                  onClick={handlePasteIngest}
                  className="inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-indigo-600 px-4 py-2 text-xs font-semibold text-white shadow-lg transition hover:bg-indigo-500"
                >
                  <CheckCircle2 className="h-4 w-4" />
                  {ingestMode === 'append' ? 'Append to Timeline' : 'Replace Timeline'}
                </button>
              </div>
            </div>
          )}

          {tab === 'url' && (
            <form onSubmit={handleUrlIngest} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                  Remote Manifest / Linked Art / CSV / JSON URL (CORS-enabled)
                </label>
                <input
                  type="url"
                  required
                  value={remoteUrl}
                  onChange={(e) => setRemoteUrl(e.target.value)}
                  placeholder="https://iiif.io/api/cookbook/recipe/0009-book-1/manifest.json"
                  className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3.5 py-2.5 font-mono text-xs text-slate-900 dark:text-slate-100 focus:border-indigo-500 focus:outline-none"
                />
              </div>

              <div className="flex flex-wrap gap-2 text-[11px] text-slate-500 dark:text-slate-400">
                <span>Quick CORS test URLs:</span>
                <button
                  type="button"
                  onClick={() =>
                    setRemoteUrl('https://iiif.io/api/cookbook/recipe/0009-book-1/manifest.json')
                  }
                  className="underline decoration-slate-400 dark:decoration-slate-600 hover:text-sky-600 dark:hover:text-sky-300"
                >
                  IIIF Cookbook Book
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setRemoteUrl(
                      'https://iiif.bodleian.ox.ac.uk/iiif/manifest/e32a277e-91e2-4a6d-8ba6-cc4bad230410.json',
                    )
                  }
                  className="underline decoration-slate-400 dark:decoration-slate-600 hover:text-sky-600 dark:hover:text-sky-300"
                >
                  Bodleian Library MS (IIIF)
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setRemoteUrl(
                      'https://iiif.io/api/cookbook/recipe/0240-navPlace-on-canvases/manifest.json',
                    )
                  }
                  className="underline decoration-slate-400 dark:decoration-slate-600 hover:text-sky-600 dark:hover:text-sky-300"
                >
                  IIIF navPlace (Laocoön)
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setRemoteUrl('https://iiif.io/api/cookbook/recipe/0005-image-service/manifest.json')
                  }
                  className="underline decoration-slate-400 dark:decoration-slate-600 hover:text-sky-600 dark:hover:text-sky-300"
                >
                  IIIF ImageService3
                </button>
              </div>

              <div className="flex justify-end">
                <button
                  type="submit"
                  disabled={loading}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-indigo-500 disabled:opacity-50"
                >
                  {loading ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Globe className="h-4 w-4" />
                  )}
                  <span>
                    {loading
                      ? 'Fetching & Normalizing…'
                      : ingestMode === 'append'
                        ? 'Fetch & Append'
                        : 'Fetch & Replace'}
                  </span>
                </button>
              </div>
            </form>
          )}

          {tab === 'add' && (
            <form onSubmit={handleAddSingleItem} className="space-y-3">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div className="sm:col-span-2">
                  <label className="block text-[11px] font-medium text-slate-700 dark:text-slate-300 mb-1">
                    Title *
                  </label>
                  <input
                    type="text"
                    required
                    value={singleTitle}
                    onChange={(e) => setSingleTitle(e.target.value)}
                    placeholder="e.g., Garlanded Coffin Scan or Archival Folio"
                    className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3 py-2 text-xs text-slate-900 dark:text-slate-100 focus:border-indigo-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-medium text-slate-700 dark:text-slate-300 mb-1">
                    Resource Type
                  </label>
                  <select
                    value={singleType}
                    onChange={(e) => setSingleType(e.target.value as MediaType | 'auto')}
                    className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-2 text-xs text-slate-900 dark:text-slate-100 focus:border-indigo-500 focus:outline-none"
                  >
                    <option value="auto">Auto-detect from URL</option>
                    <option value="iiif">IIIF Manifest</option>
                    <option value="3d">3D Model (.glb / .gltf)</option>
                    <option value="av">Audio / Video (AV)</option>
                    <option value="linked-art">Linked Art (JSON-LD)</option>
                    <option value="map">Map / CSV Point</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div className="sm:col-span-2">
                  <label className="block text-[11px] font-medium text-slate-700 dark:text-slate-300 mb-1">
                    Resource URL (IIIF manifest, .glb, .mp4/.mp3, or Linked Art URI)
                  </label>
                  <input
                    type="text"
                    value={singleUrl}
                    onChange={(e) => setSingleUrl(e.target.value)}
                    placeholder="https://.../manifest.json or https://.../model.glb"
                    className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3 py-2 font-mono text-xs text-slate-900 dark:text-slate-100 focus:border-indigo-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-medium text-slate-700 dark:text-slate-300 mb-1">
                    Target / Fragment (optional)
                  </label>
                  <input
                    type="text"
                    value={singleTargetId}
                    onChange={(e) => setSingleTargetId(e.target.value)}
                    placeholder="#xywh=... or #t=0,10"
                    className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3 py-2 font-mono text-xs text-slate-900 dark:text-slate-100 focus:border-indigo-500 focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                <div>
                  <label className="block text-[11px] font-medium text-slate-700 dark:text-slate-300 mb-1">
                    Start Date *
                  </label>
                  <input
                    type="text"
                    required
                    value={singleStart}
                    onChange={(e) => setSingleStart(e.target.value)}
                    placeholder="1892 or 450 BCE"
                    className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3 py-2 font-mono text-xs text-slate-900 dark:text-slate-100 focus:border-indigo-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-medium text-slate-700 dark:text-slate-300 mb-1">
                    End Date
                  </label>
                  <input
                    type="text"
                    value={singleEnd}
                    onChange={(e) => setSingleEnd(e.target.value)}
                    placeholder="1896 (optional)"
                    className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3 py-2 font-mono text-xs text-slate-900 dark:text-slate-100 focus:border-indigo-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-medium text-slate-700 dark:text-slate-300 mb-1">
                    Latitude
                  </label>
                  <input
                    type="text"
                    value={singleLat}
                    onChange={(e) => setSingleLat(e.target.value)}
                    placeholder="30.0478"
                    className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3 py-2 font-mono text-xs text-slate-900 dark:text-slate-100 focus:border-indigo-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-medium text-slate-700 dark:text-slate-300 mb-1">
                    Longitude
                  </label>
                  <input
                    type="text"
                    value={singleLng}
                    onChange={(e) => setSingleLng(e.target.value)}
                    placeholder="31.2336"
                    className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3 py-2 font-mono text-xs text-slate-900 dark:text-slate-100 focus:border-indigo-500 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-medium text-slate-700 dark:text-slate-300 mb-1">
                  WKT navPlace / Polygon Footprint (optional)
                </label>
                <input
                  type="text"
                  value={singleWkt}
                  onChange={(e) => setSingleWkt(e.target.value)}
                  placeholder="POINT(31.2336 30.0478) or POLYGON((...))"
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3 py-2 font-mono text-xs text-slate-900 dark:text-slate-100 focus:border-indigo-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-[11px] font-medium text-slate-700 dark:text-slate-300 mb-1">
                  Summary (optional)
                </label>
                <textarea
                  rows={2}
                  value={singleSummary}
                  onChange={(e) => setSingleSummary(e.target.value)}
                  placeholder="Short description shown on the map popup and provenance drawer..."
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3 py-2 text-xs text-slate-900 dark:text-slate-100 focus:border-indigo-500 focus:outline-none"
                />
              </div>

              <div className="flex justify-end">
                <button
                  type="submit"
                  className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-4 py-2 text-xs font-semibold text-white shadow-lg transition hover:bg-indigo-500"
                >
                  <PlusCircle className="h-4 w-4" />
                  {ingestMode === 'append' ? 'Add Item to Timeline' : 'Start Timeline with Item'}
                </button>
              </div>
            </form>
          )}

          {tab === 'file' && (
            <label className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/50 p-10 text-center transition hover:border-indigo-500/70 hover:bg-slate-100 dark:hover:bg-slate-900">
              <FileUp className="h-8 w-8 text-indigo-600 dark:text-indigo-400" />
              <span className="mt-3 text-sm font-medium text-slate-900 dark:text-white">
                Click to select a local heritage data file ({ingestMode === 'append' ? 'Append' : 'Replace'})
              </span>
              <span className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                Accepts .json, .jsonld (IIIF / Linked Art / Normalized), and .csv
              </span>
              <input
                type="file"
                accept=".json,.jsonld,.csv,text/csv,application/json"
                onChange={handleFileUpload}
                className="hidden"
              />
            </label>
          )}
        </div>
      </div>
    </div>
  );
};
