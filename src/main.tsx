import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import ReactDOM from 'react-dom/client';
import {
  ArrowRight,
  BookOpen,
  Boxes,
  Check,
  Code2,
  Compass,
  Copy,
  Globe2,
  Link2,
  Map,
  Play,
  Scan,
} from 'lucide-react';
import * as maplibregl from 'maplibre-gl';
import maplibreWorkerUrl from 'maplibre-gl/dist/maplibre-gl-worker.mjs?url';
import App from './App';
import { DEMO_PRESET_OPTIONS, type PresetKey } from './data/presets';
import {
  buildDeepLinkUrl,
  parseDeepLinkBoot,
  resolvePresetKeyFromDatasetId,
  type DeepLinkBootResult,
} from './demo/deepLink';
import { destroyDemoTour, startDemoTour } from './demo/tour';
import { Tooltip } from './components/Tooltip';
import type { AppTheme, ChronoDataset, ChronoManifestProps, ChronoPresetOption, TimelineItem } from './types';
import './index.css';
import './demo.css';

// In production builds, point MapLibre at the static emitted worker asset;
// in dev mode, let SpatialMap's built-in Blob worker (maplibreWorker.ts) run
// so Vite does not inject an extra HMR WebSocket into maplibre-gl-worker.mjs.
if (import.meta.env.PROD) {
  maplibregl.setWorkerUrl(new URL(maplibreWorkerUrl, window.location.href).href);
}

declare global {
  interface Window {
    __CHRONOMANIFEST_CONFIG__?: ChronoManifestProps;
  }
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

function resolveInitialTheme(initialTheme?: AppTheme): AppTheme {
  if (initialTheme === 'light' || initialTheme === 'dark') return initialTheme;
  if (typeof window !== 'undefined') {
    try {
      const saved = window.localStorage.getItem('chronomanifest:theme');
      if (saved === 'light' || saved === 'dark') return saved;
    } catch {
      // Ignore storage restrictions
    }
  }
  return 'dark';
}

const DemoShell: React.FC<{ boot: DeepLinkBootResult }> = ({ boot }) => {
  const guideHref = resolveGuideHref();
  const activePresetRef = useRef<PresetKey | null>(boot.activePresetKey);
  const pendingPresetRef = useRef<PresetKey | null>(null);
  const activeItemIdRef = useRef<string | null>(boot.props.initialItemId ?? null);
  const activeThemeRef = useRef<AppTheme>(resolveInitialTheme(boot.props.initialTheme));

  const [linkCopied, setLinkCopied] = useState(false);
  const [installCopied, setInstallCopied] = useState(false);
  const [liveAnnouncement, setLiveAnnouncement] = useState('');

  const syncBrowserUrl = useCallback(
    (
      presetKey: PresetKey | null | undefined,
      itemId: string | null | undefined,
      theme: AppTheme | null | undefined = activeThemeRef.current,
      clearRemoteUrl = false,
    ) => {
      if (typeof window === 'undefined' || !window.history?.replaceState) return;
      try {
        const nextUrl = buildDeepLinkUrl({
          currentHref: window.location.href,
          presetKey,
          itemId,
          theme,
          clearRemoteUrl,
        });
        if (nextUrl !== window.location.href) {
          window.history.replaceState(null, '', nextUrl);
        }
      } catch {
        // Ignore restricted history environments (e.g. sandboxed srcdoc iframes)
      }
    },
    [],
  );

  // Wrap preset loaders so switching to ANY preset immediately records its canonical deep-link slug
  const trackedPresets: ChronoPresetOption[] = useMemo(() => {
    const sourcePresets = boot.props.presets ?? DEMO_PRESET_OPTIONS;
    return sourcePresets.map((preset) => ({
      ...preset,
      load: () => {
        pendingPresetRef.current = preset.id as PresetKey;
        return preset.load();
      },
    }));
  }, [boot.props.presets]);

  const handleDatasetChange = useCallback(
    (dataset: ChronoDataset) => {
      const nextPreset =
        pendingPresetRef.current ?? resolvePresetKeyFromDatasetId(dataset.id);
      pendingPresetRef.current = null;
      activePresetRef.current = nextPreset;
      const firstItemId = dataset.items[0]?.id ?? null;
      activeItemIdRef.current = firstItemId;
      syncBrowserUrl(nextPreset, firstItemId, activeThemeRef.current, nextPreset !== null);
      boot.props.onDatasetChange?.(dataset);
    },
    [boot.props, syncBrowserUrl],
  );

  const handleSelectItem = useCallback(
    (item: TimelineItem, source: Parameters<NonNullable<ChronoManifestProps['onSelectItem']>>[1]) => {
      activeItemIdRef.current = item.id;
      syncBrowserUrl(activePresetRef.current, item.id, activeThemeRef.current);
      boot.props.onSelectItem?.(item, source);
    },
    [boot.props, syncBrowserUrl],
  );

  const handleThemeChange = useCallback(
    (nextTheme: AppTheme) => {
      activeThemeRef.current = nextTheme;
      syncBrowserUrl(activePresetRef.current, activeItemIdRef.current, nextTheme);
      boot.props.onThemeChange?.(nextTheme);
    },
    [boot.props, syncBrowserUrl],
  );

  const handleLocaleChange = useCallback(
    (nextLocale: string) => {
      if (typeof window !== 'undefined' && window.history?.replaceState) {
        const nextUrl = buildDeepLinkUrl({
          currentHref: window.location.href,
          lang: nextLocale,
        });
        if (nextUrl !== window.location.href) {
          window.history.replaceState(null, '', nextUrl);
        }
      }
      boot.props.onLocaleChange?.(nextLocale);
    },
    [boot.props],
  );

  const handleCopyDeepLink = async () => {
    const shareUrl = buildDeepLinkUrl({
      currentHref: window.location.href,
      presetKey: activePresetRef.current,
      itemId: activeItemIdRef.current,
      theme: activeThemeRef.current,
    });
    try {
      if (window.history?.replaceState && shareUrl !== window.location.href) {
        window.history.replaceState(null, '', shareUrl);
      }
      await navigator.clipboard.writeText(shareUrl);
      setLinkCopied(true);
      setLiveAnnouncement('Deep link to active timeline copied to clipboard.');
      window.setTimeout(() => setLinkCopied(false), 2000);
    } catch {
      // Fallback prompt if clipboard API is unavailable
      setLiveAnnouncement('Share URL updated in browser address bar.');
    }
  };

  const handleCopyInstall = async () => {
    try {
      await navigator.clipboard.writeText('npm install @micropasts/chrono-manifest');
      setInstallCopied(true);
      window.setTimeout(() => setInstallCopied(false), 2000);
    } catch {
      setLiveAnnouncement('Install command copied in the page.');
    }
  };

  useEffect(() => {
    const forceTour = boot.tourParam === '1' || boot.tourParam === 'true';
    const suppressTour = boot.tourParam === '0' || boot.tourParam === 'false';
    // The landing page stays at the top by default. Start the tour only when
    // explicitly requested; targeted onboarding later scrolls to the viewer.
    const shouldAutoStart = forceTour && !suppressTour;

    if (!shouldAutoStart) return;

    const timer = window.setTimeout(() => {
      startDemoTour();
    }, 650);

    return () => {
      window.clearTimeout(timer);
      destroyDemoTour();
    };
  }, [boot.hasExplicitDeepLink, boot.tourParam]);

  return (
    <main className="demo-landing">
      <div role="status" aria-live="polite" aria-atomic="true" className="sr-only">
        {liveAnnouncement}
      </div>
      <section className="demo-hero">
        <div className="demo-hero-glow demo-hero-glow-one" />
        <div className="demo-hero-glow demo-hero-glow-two" />
        <nav className="demo-nav" aria-label="Demo navigation">
          <a className="demo-brand" href="#" aria-label="ChronoManifest home">
            <img
              className="demo-brand-mark"
              src={`${import.meta.env.BASE_URL}images/micropasts-logo.webp`}
              alt=""
              aria-hidden="true"
            />
            <span>ChronoManifest</span>
          </a>
          <div className="demo-nav-links">
            <a href="#features">Features</a>
            <a href="#demo-playground">Live demo</a>
            <a href={guideHref}>Documentation</a>
            <a href="https://github.com/MicroPasts/chrono-manifest">GitHub</a>
          </div>
          <a className="demo-nav-cta" href="#demo-playground">
            Try the viewer <ArrowRight aria-hidden="true" />
          </a>
        </nav>

        <div className="demo-hero-grid">
          <div className="demo-hero-copy">
            <p className="demo-eyebrow"><Globe2 aria-hidden="true" /> Open-source tools for cultural heritage</p>
            <h1>Explore your collections <span>across time and place</span></h1>
            <p className="demo-lede">
              Connect timelines, maps and rich archival media in one synchronized viewer.
              Bring IIIF, 3D, audio, video, CSV and Linked Art data into a shared cultural narrative.
            </p>
            <div className="demo-cta-row">
              <a className="demo-primary-cta" href="#demo-playground">
                <Play aria-hidden="true" fill="currentColor" /> Try the viewer
              </a>
              <a className="demo-secondary-cta" href={`${guideHref}#installation-quick-start`}>
                Use it in your project <ArrowRight aria-hidden="true" />
              </a>
            </div>
            <div className="demo-install">
              <Code2 aria-hidden="true" />
              <code>npm install @micropasts/chrono-manifest</code>
              <button type="button" onClick={handleCopyInstall} aria-label="Copy install command">
                {installCopied ? <Check aria-hidden="true" /> : <Copy aria-hidden="true" />}
              </button>
            </div>
            <ul className="demo-pills" aria-label="Supported formats">
              <li>IIIF Presentation</li>
              <li>GLB &amp; glTF</li>
              <li>Audio &amp; video</li>
              <li>Linked Places</li>
              <li>Linked Art</li>
            </ul>
          </div>

          <div className="demo-preview" aria-hidden="true">
            <div className="demo-preview-topbar">
              <span><i /> Mediterranean &amp; London Archival Dossier</span>
              <span className="demo-preview-status">Live collection</span>
            </div>
            <div className="demo-preview-body">
              <div className="demo-preview-map">
                <div className="demo-map-grid" />
                <svg viewBox="0 0 520 250" preserveAspectRatio="none">
                  <path d="M35 190 C120 60, 190 205, 270 105 S430 55, 490 145" />
                </svg>
                {[15, 34, 58, 79].map((left, index) => (
                  <span key={left} className="demo-map-pin" style={{ left: `${left}%`, top: `${[68, 25, 44, 55][index]}%` }}>
                    {index + 1}
                  </span>
                ))}
              </div>
              <div className="demo-preview-record">
                <div className="demo-record-art"><Scan /></div>
                <span>IIIF · 1858–1862</span>
                <strong>Giza Necropolis</strong>
                <p>Folio, photographic plate and geographic survey record.</p>
                <div className="demo-record-progress"><i /></div>
              </div>
            </div>
            <div className="demo-preview-timeline">
              <span>1840</span><i /><i /><i /><i /><i /><span>1940</span>
            </div>
          </div>
        </div>
      </section>

      <section id="features" className="demo-feature-section">
        <div className="demo-section-heading">
          <p className="demo-section-kicker">One collection, every modality</p>
          <h2>Connected records, richer interpretation</h2>
          <p>ChronoManifest keeps the timeline, spatial context and active record synchronized as your audience explores.</p>
        </div>
        <div className="demo-feature-grid">
          <article><Map aria-hidden="true" /><h3>Collections in time and place</h3><p>Move through records on a chronological timeline while maps, footprints and locations follow the selection.</p></article>
          <article><Boxes aria-hidden="true" /><h3>Many media, one interface</h3><p>Inspect IIIF resources, 3D models, linked data, video and audio without leaving the archival context.</p></article>
          <article><Globe2 aria-hidden="true" /><h3>Multilingual by design</h3><p>Coordinate viewer controls with ten interface languages, including right-to-left Arabic support.</p></article>
        </div>
      </section>

      <section id="demo-playground" className="demo-playground-section">
        <div className="demo-section-heading">
          <p className="demo-section-kicker">Interactive playground</p>
          <h2>Try ChronoManifest</h2>
          <p>Choose a curated collection, select a record, and watch the map, timeline and media stage move together.</p>
        </div>
        <div className="demo-app-frame">
          <App
            {...boot.props}
            fullViewport={false}
            presets={trackedPresets}
            onDatasetChange={handleDatasetChange}
            onSelectItem={handleSelectItem}
            onThemeChange={handleThemeChange}
            onLocaleChange={handleLocaleChange}
            headerActions={
              <>
            <Tooltip content="Copy shareable deep link to this timeline and active record" placement="bottom" align="start">
              <button
                type="button"
                data-tour="share-button"
                onClick={handleCopyDeepLink}
                aria-label="Copy deep link to current timeline"
                className="flex min-h-8 min-w-8 items-center justify-center gap-1.5 rounded-lg border border-slate-300 dark:border-slate-700/90 bg-slate-100 dark:bg-slate-900 px-2 lg:px-2.5 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 transition hover:border-indigo-400 dark:hover:border-indigo-500 hover:bg-indigo-50 dark:hover:bg-indigo-950/50 hover:text-indigo-700 dark:hover:text-indigo-200"
              >
                {linkCopied ? (
                  <>
                    <Check className="h-3.5 w-3.5 shrink-0 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
                    <span className="hidden lg:inline text-emerald-700 dark:text-emerald-300">Copied</span>
                  </>
                ) : (
                  <>
                    <Link2 className="h-3.5 w-3.5 shrink-0 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
                    <span className="hidden lg:inline">Share</span>
                  </>
                )}
              </button>
            </Tooltip>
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
        </div>
      </section>

      <section className="demo-final-cta">
        <div>
          <p className="demo-section-kicker">Add time and place to your collection</p>
          <h2>Build a connected archival experience</h2>
          <p>Embed ChronoManifest in React, as a web component, or in a CMS with your own data and branding.</p>
        </div>
        <div className="demo-cta-row">
          <a className="demo-primary-cta" href={guideHref}>Read the integration guide <ArrowRight aria-hidden="true" /></a>
          <a className="demo-secondary-cta" href="https://github.com/MicroPasts/chrono-manifest">View source on GitHub</a>
        </div>
      </section>
      <footer className="demo-footer">
        <span>ChronoManifest by MicroPasts</span>
        <span>Open source · Built for interoperable cultural heritage</span>
      </footer>
    </main>
  );
};

const boot = parseDeepLinkBoot(
  window.location.search,
  window.location.hash,
  window.__CHRONOMANIFEST_CONFIG__ ?? {},
);

// The demo is a landing page, so browser history/hash restoration must not
// jump users past the hero when they reload or revisit it.
if (typeof window !== 'undefined') {
  window.history.scrollRestoration = 'manual';
  const anchor = window.location.hash;
  if (anchor === '#features' || anchor === '#demo-playground') {
    const topUrl = new URL(window.location.href);
    topUrl.hash = '';
    window.history.replaceState(window.history.state, '', topUrl);
  }
  window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
  window.requestAnimationFrame(() => window.scrollTo({ top: 0, left: 0, behavior: 'auto' }));
}

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <DemoShell boot={boot} />
  </React.StrictMode>,
);
