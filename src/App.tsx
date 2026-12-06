import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { ParsedManifest } from '@micropasts/iiif-viewer';
import { AlertCircle, Loader2, X } from 'lucide-react';
import type {
  AppTheme,
  ChronoDataset,
  ChronoManifestProps,
  MediaType,
  TimelineItem,
} from './types';
import { DEFAULT_SHOWCASE_DATASET } from './data/presets';
import { downloadTimelineJSON, ingestFromUrl, resolveInitialDataset } from './adapters';
import { emitChronoSelect, onChronoSelect } from './events';
import { HeaderBar } from './components/HeaderBar';
import { PolymorphicStage } from './components/PolymorphicStage';
import { SpatialMap } from './components/SpatialMap';
import { SlidingTimeline } from './components/SlidingTimeline';
import { ProvenanceDrawer } from './components/ProvenanceDrawer';
import { IngestionModal } from './components/IngestionModal';

function pickInitialItem(
  items: TimelineItem[],
  initialItemId?: string,
  filter: MediaType | 'all' = 'all',
): TimelineItem | null {
  const pool = filter === 'all' ? items : items.filter((it) => it.media.type === filter);
  if (pool.length === 0) return null;
  if (initialItemId) {
    const match = pool.find((it) => it.id === initialItemId);
    if (match) return match;
  }
  return pool[0];
}

export function App({
  initialData,
  initialUrl,
  formatHint = 'auto',
  title,
  subtitle,
  initialItemId,
  initialFilter = 'all',
  initialDrawerOpen = false,
  initialTheme,
  onSelectItem,
  onDatasetChange,
  onError,
}: ChronoManifestProps = {}) {
  const onSelectItemRef = useRef(onSelectItem);
  const onDatasetChangeRef = useRef(onDatasetChange);
  const onErrorRef = useRef(onError);
  onSelectItemRef.current = onSelectItem;
  onDatasetChangeRef.current = onDatasetChange;
  onErrorRef.current = onError;

  const [theme, setTheme] = useState<AppTheme>(() => {
    if (initialTheme === 'light' || initialTheme === 'dark') return initialTheme;
    if (typeof window !== 'undefined') {
      const saved = window.localStorage.getItem('chronomanifest:theme');
      if (saved === 'light' || saved === 'dark') return saved;
    }
    return 'dark';
  });

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
    try {
      window.localStorage.setItem('chronomanifest:theme', theme);
    } catch {
      // Ignore storage restrictions
    }
  }, [theme]);

  const [bootError, setBootError] = useState<string | null>(null);
  const [urlLoading, setUrlLoading] = useState<boolean>(Boolean(initialUrl));

  const [dataset, setDataset] = useState<ChronoDataset>(() => {
    try {
      return resolveInitialDataset(initialData, DEFAULT_SHOWCASE_DATASET, {
        formatHint,
        title,
        subtitle,
      });
    } catch (err) {
      const errorObj = err instanceof Error ? err : new Error(String(err));
      setBootError(errorObj.message);
      onError?.(errorObj);
      return DEFAULT_SHOWCASE_DATASET;
    }
  });

  const [activeFilter, setActiveFilter] = useState<MediaType | 'all'>(initialFilter);
  const [activeItem, setActiveItem] = useState<TimelineItem | null>(() =>
    pickInitialItem(dataset.items, initialItemId, initialFilter),
  );
  const [drawerOpen, setDrawerOpen] = useState<boolean>(initialDrawerOpen);
  const [ingestOpen, setIngestOpen] = useState<boolean>(false);
  const [liveIiifManifest, setLiveIiifManifest] = useState<ParsedManifest | null>(null);

  const filteredItems = useMemo(() => {
    if (activeFilter === 'all') return dataset.items;
    return dataset.items.filter((item) => item.media.type === activeFilter);
  }, [dataset.items, activeFilter]);

  // Apply updated initialData prop when passed dynamically by a host application
  const isFirstDataRenderRef = useRef(true);
  useEffect(() => {
    if (isFirstDataRenderRef.current) {
      isFirstDataRenderRef.current = false;
      return;
    }
    if (initialData === undefined) return;
    try {
      const next = resolveInitialDataset(initialData, DEFAULT_SHOWCASE_DATASET, {
        formatHint,
        title,
        subtitle,
      });
      setBootError(null);
      applyLoadedDataset(next, initialItemId, initialFilter);
    } catch (err) {
      const errorObj = err instanceof Error ? err : new Error(String(err));
      setBootError(errorObj.message);
      onErrorRef.current?.(errorObj);
    }
  }, [initialData, formatHint, title, subtitle, initialItemId, initialFilter]);

  // Fetch initialUrl on mount / when initialUrl changes
  useEffect(() => {
    if (!initialUrl) {
      setUrlLoading(false);
      return;
    }
    let cancelled = false;
    setUrlLoading(true);
    setBootError(null);

    ingestFromUrl(initialUrl, formatHint)
      .then((loaded) => {
        if (cancelled) return;
        const overridden: ChronoDataset = {
          ...loaded,
          title: title ?? loaded.title,
          subtitle: subtitle ?? loaded.subtitle,
        };
        applyLoadedDataset(overridden, initialItemId, initialFilter);
      })
      .catch((err) => {
        if (cancelled) return;
        const errorObj = err instanceof Error ? err : new Error(String(err));
        setBootError(errorObj.message);
        onErrorRef.current?.(errorObj);
      })
      .finally(() => {
        if (!cancelled) setUrlLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [initialUrl, formatHint, title, subtitle, initialItemId, initialFilter]);

  // Listen to global bidirectional event bus
  useEffect(() => {
    return onChronoSelect(({ item, source }) => {
      setActiveItem(item);
      onSelectItemRef.current?.(item, source);
    });
  }, []);

  const applyLoadedDataset = (
    nextDataset: ChronoDataset,
    targetItemId?: string,
    targetFilter: MediaType | 'all' = 'all',
  ) => {
    setDataset(nextDataset);
    setActiveFilter(targetFilter);
    setLiveIiifManifest(null);
    const chosen = pickInitialItem(nextDataset.items, targetItemId, targetFilter);
    setActiveItem(chosen);
    onDatasetChangeRef.current?.(nextDataset);
    if (chosen) {
      requestAnimationFrame(() => {
        emitChronoSelect(chosen, 'timeline');
      });
    }
  };

  // Ensure activeItem stays valid when filter changes
  const handleFilterChange = (nextFilter: MediaType | 'all') => {
    setActiveFilter(nextFilter);
    const nextList =
      nextFilter === 'all'
        ? dataset.items
        : dataset.items.filter((it) => it.media.type === nextFilter);
    if (nextList.length === 0) {
      setActiveItem(null);
      return;
    }
    if (!activeItem || !nextList.some((it) => it.id === activeItem.id)) {
      emitChronoSelect(nextList[0], 'timeline');
    }
  };

  // Load or append a newly ingested dataset from the Ingestion Modal
  const handleDatasetLoaded = (nextDataset: ChronoDataset, mode: 'replace' | 'append' = 'replace') => {
    setBootError(null);
    if (mode === 'append') {
      const existingIds = new Set(dataset.items.map((it) => it.id));
      const incoming = nextDataset.items.map((it, idx) =>
        existingIds.has(it.id) ? { ...it, id: `${it.id}-${Date.now()}-${idx}` } : it,
      );
      const mergedItems = [...dataset.items, ...incoming].sort((a, b) => a.start - b.start);
      const merged: ChronoDataset = {
        ...dataset,
        format: 'mixed',
        subtitle: `Custom Multi-Modal Timeline · ${mergedItems.length} ${mergedItems.length === 1 ? 'record' : 'records'}`,
        items: mergedItems,
      };
      applyLoadedDataset(merged, incoming[0]?.id);
      return;
    }
    applyLoadedDataset(nextDataset);
  };

  const handleManifestLoaded = useCallback((manifest: ParsedManifest) => {
    setLiveIiifManifest(manifest);
  }, []);

  return (
    <div className="h-screen w-screen overflow-hidden flex flex-col bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100 transition-colors">
      {/* Zone 1: Top Header Bar (h-14 shrink-0) */}
      <HeaderBar
        dataset={dataset}
        activeItem={activeItem}
        drawerOpen={drawerOpen}
        theme={theme}
        onToggleTheme={() => setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'))}
        onToggleDrawer={() => setDrawerOpen((prev) => !prev)}
        onOpenIngest={() => setIngestOpen(true)}
        onExportJson={() => downloadTimelineJSON(dataset)}
      />

      {/* Non-blocking status banners for initialUrl loading or initialData/URL errors */}
      {urlLoading && (
        <div className="flex shrink-0 items-center justify-center gap-2 border-b border-indigo-200 dark:border-indigo-500/30 bg-indigo-50 dark:bg-indigo-950/60 px-4 py-1.5 text-xs text-indigo-800 dark:text-indigo-200">
          <Loader2 className="h-3.5 w-3.5 animate-spin text-indigo-600 dark:text-indigo-400" />
          <span>Fetching and normalizing dataset from {initialUrl}…</span>
        </div>
      )}

      {bootError && (
        <div className="flex shrink-0 items-center justify-between gap-2 border-b border-rose-200 dark:border-rose-500/40 bg-rose-50 dark:bg-rose-950/70 px-4 py-1.5 text-xs text-rose-800 dark:text-rose-200">
          <div className="flex items-center gap-2 min-w-0">
            <AlertCircle className="h-3.5 w-3.5 shrink-0 text-rose-600 dark:text-rose-400" />
            <span className="truncate">Initial data error: {bootError}</span>
          </div>
          <button
            type="button"
            onClick={() => setBootError(null)}
            className="rounded p-0.5 text-rose-600 dark:text-rose-300 hover:bg-rose-200/60 dark:hover:bg-rose-900/60"
            aria-label="Dismiss error"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      {/* Zone 2: Split-Screen Main Stage (flex-1 grid grid-cols-1 lg:grid-cols-12 min-h-0) */}
      <main className="flex-1 grid grid-cols-1 lg:grid-cols-12 min-h-0 overflow-hidden">
        {/* Left/Center Polymorphic Media Stage (lg:col-span-7) */}
        <div className="lg:col-span-7 min-h-0 h-full overflow-hidden">
          <PolymorphicStage
            activeItem={activeItem}
            theme={theme}
            onManifestLoaded={handleManifestLoaded}
            onOpenProvenance={() => setDrawerOpen(true)}
          />
        </div>

        {/* Right Spatial Stage (lg:col-span-5) */}
        <div className="lg:col-span-5 min-h-0 h-full overflow-hidden">
          <SpatialMap items={filteredItems} activeItem={activeItem} theme={theme} />
        </div>
      </main>

      {/* Zone 3: Bottom Sliding Timeline (h-52 shrink-0) */}
      <SlidingTimeline
        allItems={dataset.items}
        filteredItems={filteredItems}
        activeItem={activeItem}
        activeFilter={activeFilter}
        onFilterChange={handleFilterChange}
      />

      {/* Slide-over Manifest & Provenance Summary Drawer */}
      <ProvenanceDrawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        item={activeItem}
        theme={theme}
        liveIiifManifest={liveIiifManifest}
      />

      {/* Multi-Source Dataset Ingestion Modal */}
      <IngestionModal
        open={ingestOpen}
        onClose={() => setIngestOpen(false)}
        onDatasetLoaded={handleDatasetLoaded}
      />
    </div>
  );
}

export const ChronoManifest = App;
export default App;
