import React, { useEffect } from 'react';
import ReactDOM from 'react-dom/client';
import { BookOpen, Compass } from 'lucide-react';
import * as maplibregl from 'maplibre-gl';
import maplibreWorkerUrl from 'maplibre-gl/dist/maplibre-gl-worker.mjs?url';
import App from './App';
import {
  DEFAULT_SHOWCASE_DATASET,
  DEMO_LOGO,
  DEMO_PASTE_SAMPLES,
  DEMO_PRESET_OPTIONS,
  DEMO_SAMPLE_URLS,
  loadPresetDataset,
  type PresetKey,
} from './data/presets';
import { destroyDemoTour, hasSeenDemoTour, startDemoTour } from './demo/tour';
import { Tooltip } from './components/Tooltip';
import type { ChronoManifestProps, MediaType } from './types';
import './index.css';
import './demo.css';

maplibregl.setWorkerUrl(new URL(maplibreWorkerUrl, window.location.href).href);

declare global {
  interface Window {
    __CHRONOMANIFEST_CONFIG__?: ChronoManifestProps;
  }
}

const VALID_PRESET_KEYS = new Set<PresetKey>([
  'showcase',
  'museumAtlas',
  'britishMuseum',
  'historicEngland',
  'iiif',
  'iiifWkt',
  'linkedArt',
  'csv',
  'json',
]);

function parseBooleanParam(value: string | null): boolean | undefined {
  if (value === null) return undefined;
  const normalized = value.trim().toLowerCase();
  if (normalized === '1' || normalized === 'true' || normalized === 'yes' || normalized === 'on') {
    return true;
  }
  if (normalized === '0' || normalized === 'false' || normalized === 'no' || normalized === 'off') {
    return false;
  }
  return undefined;
}

function readBootProps(): { props: ChronoManifestProps; tourParam: string | null } {
  const globalConfig = window.__CHRONOMANIFEST_CONFIG__ ?? {};
  const params = new URLSearchParams(window.location.search);

  const urlParam = params.get('url') || params.get('manifest') || params.get('data') || undefined;
  const presetParam = params.get('preset') as PresetKey | null;
  const formatParam = params.get('format') as ChronoManifestProps['formatHint'] | null;
  const filterParam = params.get('filter') as (MediaType | 'all') | null;
  const titleParam = params.get('title') || undefined;
  const subtitleParam = params.get('subtitle') || undefined;
  const itemParam = params.get('item') || undefined;
  const themeParam = params.get('theme');
  const tourParam = params.get('tour');
  const validTheme = themeParam === 'light' || themeParam === 'dark' ? themeParam : undefined;

  const showIngestParam = parseBooleanParam(params.get('ingest') ?? params.get('showIngest'));
  const disableIngestParam = parseBooleanParam(params.get('disableIngest'));
  const showExportParam = parseBooleanParam(params.get('export') ?? params.get('showExport'));
  const showThemeToggleParam = parseBooleanParam(
    params.get('themeToggle') ?? params.get('showThemeToggle'),
  );

  const presetDataset =
    presetParam && VALID_PRESET_KEYS.has(presetParam)
      ? loadPresetDataset(presetParam)
      : undefined;

  return {
    tourParam,
    props: {
      initialData: DEFAULT_SHOWCASE_DATASET,
      presets: DEMO_PRESET_OPTIONS,
      pasteSamples: DEMO_PASTE_SAMPLES,
      sampleUrls: DEMO_SAMPLE_URLS,
      logo: DEMO_LOGO,
      fullViewport: true,
      syncDocumentTheme: true,
      ...globalConfig,
      ...(presetDataset ? { initialData: presetDataset } : {}),
      ...(urlParam ? { initialUrl: urlParam } : {}),
      ...(formatParam ? { formatHint: formatParam } : {}),
      ...(filterParam ? { initialFilter: filterParam } : {}),
      ...(titleParam ? { title: titleParam } : {}),
      ...(subtitleParam ? { subtitle: subtitleParam } : {}),
      ...(itemParam ? { initialItemId: itemParam } : {}),
      ...(validTheme ? { initialTheme: validTheme } : {}),
      ...(showIngestParam !== undefined ? { showIngest: showIngestParam } : {}),
      ...(disableIngestParam !== undefined ? { disableIngest: disableIngestParam } : {}),
      ...(showExportParam !== undefined ? { showExport: showExportParam } : {}),
      ...(showThemeToggleParam !== undefined ? { showThemeToggle: showThemeToggleParam } : {}),
    },
  };
}

function resolveGuideHref(): string {
  if (typeof window === 'undefined') return './guide/index.html';
  const { pathname } = window.location;
  if (pathname.endsWith('/')) return `${pathname}guide/index.html`;
  if (/\.html?$/i.test(pathname)) {
    return `${pathname.slice(0, pathname.lastIndexOf('/') + 1)}guide/index.html`;
  }
  return `${pathname}/guide/index.html`;
}

const DemoShell: React.FC<{ bootProps: ChronoManifestProps; tourParam: string | null }> = ({
  bootProps,
  tourParam,
}) => {
  const guideHref = resolveGuideHref();
  useEffect(() => {
    const forceTour = tourParam === '1' || tourParam === 'true';
    const suppressTour = tourParam === '0' || tourParam === 'false';
    const shouldAutoStart =
      forceTour || (!suppressTour && !bootProps.initialUrl && !hasSeenDemoTour());

    if (!shouldAutoStart) return;

    const timer = window.setTimeout(() => {
      startDemoTour();
    }, 650);

    return () => {
      window.clearTimeout(timer);
      destroyDemoTour();
    };
  }, [bootProps.initialUrl, tourParam]);

  return (
    <App
      {...bootProps}
      headerActions={
        <>
          <Tooltip content="Open ChronoManifest documentation guide" placement="bottom" align="start">
            <a
              href={guideHref}
              data-tour="docs-link"
              aria-label="Open ChronoManifest documentation guide"
              className="flex min-h-8 min-w-8 items-center justify-center gap-1.5 rounded-lg border border-slate-300 dark:border-slate-700/90 bg-slate-100 dark:bg-slate-900 px-2 lg:px-2.5 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 transition hover:border-indigo-400 dark:hover:border-indigo-500 hover:bg-indigo-50 dark:hover:bg-indigo-950/50 hover:text-indigo-700 dark:hover:text-indigo-200"
            >
              <BookOpen className="h-3.5 w-3.5 shrink-0 text-sky-600 dark:text-sky-400" aria-hidden="true" />
              <span className="hidden lg:inline">Docs</span>
            </a>
          </Tooltip>
          <Tooltip content="Start interactive guided tour of ChronoManifest" placement="bottom" align="center">
            <button
              type="button"
              data-tour="tour-button"
              onClick={() => startDemoTour()}
              aria-label="Start interactive guided tour"
              className="flex min-h-8 min-w-8 items-center justify-center gap-1.5 rounded-lg border border-slate-300 dark:border-slate-700/90 bg-slate-100 dark:bg-slate-900 px-2 lg:px-2.5 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 transition hover:border-indigo-400 dark:hover:border-indigo-500 hover:bg-indigo-50 dark:hover:bg-indigo-950/50 hover:text-indigo-700 dark:hover:text-indigo-200"
            >
              <Compass className="h-3.5 w-3.5 shrink-0 text-indigo-600 dark:text-indigo-400" aria-hidden="true" />
              <span className="hidden lg:inline">Tour</span>
            </button>
          </Tooltip>
        </>
      }
    />
  );
};

const { props: bootProps, tourParam } = readBootProps();

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <DemoShell bootProps={bootProps} tourParam={tourParam} />
  </React.StrictMode>,
);
