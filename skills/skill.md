---
name: chronomanifest-stitcher
description: Stitches together a synchronized, multi-modal ChronoManifest web application combining MapLibre GL JS (OpenFreeMap API-key-free vector tiles), a sliding Tailwind CSS v4 timeline with Light/Dark theming, @micropasts/iiif-viewer, @micropasts/glb-model-viewer, @micropasts/linked-art-viewer, @micropasts/provenance-timeline, AV players with WebVTT captions, multi-source data ingestion (IIIF Presentation 2/3 with GeoJSON & WKT navPlace, CSV, Normalized JSON, and Linked Art JSON-LD), incremental timeline building, JSON export, and GitHub Pages static builds.
---

# ChronoManifest Multi-Modal Application Stitcher

Use this skill when asked to build, scaffold, or integrate a spatio-temporal archival viewer ("ChronoManifest") that synchronizes a sliding timeline and MapLibre map with MicroPasts cultural heritage viewers (`@micropasts/iiif-viewer`, `@micropasts/glb-model-viewer`, `@micropasts/linked-art-viewer`, `@micropasts/provenance-timeline`), Audio/Video streams, and heterogeneous cultural heritage data sources (IIIF Manifests, CSV, Normalized JSON, Linked Art JSON-LD).

---

## 1. Core Architecture, Layout & Theming Contract

Always structure the application as a full-viewport (`h-dvh w-screen overflow-hidden flex flex-col`, using dynamic viewport height `100dvh` + `viewport-fit=cover` and `pb-[env(safe-area-inset-bottom)]` on the timeline footer so mobile browser bars never clip the bottom timeline) Tailwind CSS v4 workspace supporting synchronized **Light and Dark themes**, divided into three zones:

- **Tailwind CSS v4 Class-Based Dark Mode:**
  - Declare `@custom-variant dark (&:where(.dark, .dark *));` in `src/index.css`.
  - Default to `'dark'`, persist user choice in `localStorage` (`chronomanifest:theme`), toggle `.dark` on `document.documentElement`, and propagate the active `theme` (`'dark' | 'light'`) into every embedded viewer (`IIIFViewer.setTheme`, `GlbModelViewer`, `LinkedArtViewer.setTheme`, `ProvenanceTimeline.setTheme`, and MapLibre basemap/popups).

1. **Top Header Bar (`h-14 shrink-0`):**
   - Application title, record count badge, active dataset subtitle, live active-item modality badge (`IIIF | 3D | AV | CSV | LINKED-ART | MAP`), Light/Dark theme toggle button, **Ingest Data** modal trigger, **Export JSON** download button, and toggle button for the slide-over **Manifest & Provenance Summary Drawer**.
2. **Split-Screen Main Stage (`flex-1 min-h-0 overflow-hidden lg:grid lg:grid-cols-12`):**
   - **Mobile & Tablet (`< lg`) Graceful Tab Switcher:** Never stack the Polymorphic Media Stage and MapLibre map vertically inside a fixed `h-screen` grid on small screens (which squishes the map into an unusable sliver). Instead, render a compact `lg:hidden` segmented **Media Stage | Spatial Map** tab bar so each panel occupies 100% of the main stage height when active, and trigger `map.resize()` + `map.jumpTo(activeItem.location)` (and `window.dispatchEvent(new Event('resize'))` for media viewers) when toggling panes.
   - **Left/Center Polymorphic Media Stage (`lg:col-span-7`):** Dynamically switches or mounts the active renderer based on `item.media.type`:
     - `iiif` → `@micropasts/iiif-viewer`
     - `3d` → `@micropasts/glb-model-viewer`
     - `linked-art` → tabbed pane combining `@micropasts/linked-art-viewer` (Graph/Tree/JSON/N-Quads), `@micropasts/provenance-timeline` (chain of custody & gap detection), and a structured Summary Card
     - `av` → HTML5 `<video>`/`<audio>` with WebVTT `<track>` captions, `#t=start,end` fragment seeking, and interactive transcript cues
     - `map` / CSV → structured archival metadata card
   - **Right Spatial Stage (`lg:col-span-5`):** Live MapLibre GL JS instance with OpenFreeMap API-key-free vector basemaps (`Dark`, `Positron`, `Liberty`), 2.5D pitch toggle (`55°` vs `0°`), full-stage **Fullscreen** toggle (`Maximize` / `Minimize`), distinct **Fit Bounds** button (`LocateFixed` — never use a 4-corner bracket icon next to Fullscreen), chronological `LineString` trajectory, clickable site `Polygon` footprints, color-coded DOM markers, and adaptive light/dark popups.
3. **Bottom Sliding Timeline (`h-52 shrink-0`):**
   - Transport controls (`Prev`, `Auto-Play` guided tour, `Next`), media-type filter pills with live counts, zoom `-`/`+` scale controls, fixed center indigo playhead needle, dynamic decade/year ruler ticks, duration bars (`start` to `end`) with AV progress overlay, and staggered event cards with pointer drag-to-scroll inertia physics.

---

## 2. Normalized `TimelineItem`, `ChronoDataset` & `ChronoManifestProps` Schema

All ingested data (IIIF, CSV, JSON, Linked Art) MUST be normalized into this unified TypeScript structure before rendering:

```ts
export type MediaType = 'iiif' | '3d' | 'av' | 'map' | 'linked-art';
export type AppTheme = 'dark' | 'light';
export type SelectSource = 'timeline' | 'scrub' | 'map' | 'stage' | 'av';

export interface TimelineItem {
  id: string;
  title: string;
  displayDate: string;          // Human-readable date or range (e.g., "1889 – 1894")
  start: number;                // Unix timestamp in milliseconds
  end?: number;                 // Optional end timestamp (ms) for duration bars
  summary?: string;
  location?: {
    lng: number;
    lat: number;
    zoom?: number;
    pitch?: number;
    bearing?: number;
  };
  footprint?: number[][];       // Optional GeoJSON Polygon ring [[lng, lat], ...]
  media: {
    type: MediaType;
    sourceUrl: string;          // IIIF Manifest URL, .glb/.gltf URL, AV URL, or Linked Art URI
    targetId?: string;          // Specific IIIF Canvas ID, #xywh region, or #t=start,end fragment
    rights?: string;
    requiredStatement?: string;
    vttUrl?: string;
    vttContent?: string;
    posterUrl?: string;
    mimeType?: string;
  };
  raw?: Record<string, any>;    // Original source payload for Provenance Drawer, 3D paradata & Linked Art viewers
}

export interface ChronoDataset {
  id: string;
  title: string;
  subtitle: string;
  format: 'mixed' | 'iiif' | 'linked-art' | 'csv' | 'json';
  items: TimelineItem[];
}

export type InitialDataInput = ChronoDataset | TimelineItem[] | Record<string, any> | string;

export interface ChronoManifestProps {
  initialData?: InitialDataInput;
  initialUrl?: string;
  formatHint?: 'auto' | 'iiif' | 'linked-art' | 'csv' | 'json';
  title?: string;
  subtitle?: string;
  initialItemId?: string;
  initialFilter?: MediaType | 'all';
  initialDrawerOpen?: boolean;
  initialTheme?: AppTheme;
  onSelectItem?: (item: TimelineItem, source: SelectSource) => void;
  onDatasetChange?: (dataset: ChronoDataset) => void;
  onError?: (error: Error) => void;
}
```

### Instantiation & Bootstrapping
- Provide `resolveInitialDataset(initialData, fallbackDataset, options)` so `<ChronoManifest initialData={...} />` normalizes any of the four formats synchronously before first render without flashing the fallback preset.
- Keep all interactive controls (**Ingest Data** modal, **Export JSON**, **Manifest & Provenance** drawer) active even when instantiated with props.
- In `src/main.tsx`, support standalone URL query params (`?manifest=` / `?url=` / `?data=`, `?format=`, `?title=`, `?subtitle=`, `?item=`, `?filter=`, `?theme=`) and `window.__CHRONOMANIFEST_CONFIG__` so static GitHub Pages deployments can be configured via URL or inline script.

---

## 3. Component Integration Rules (`@micropasts/*` & MapLibre)

### A. `@micropasts/iiif-viewer` Integration
- Import `IIIFViewer` from `@micropasts/iiif-viewer` and instantiate `new IIIFViewer(containerEl, options)` inside a persistent `IIIFStagePane`.
- Pass `theme`, `height: '100%'`, `showUrlInput: false`, `showSidebar: false`, and OpenFreeMap `mapStyle` / `baseMaps`.
- When `item.media.type === 'iiif'`:
  - Call `viewer.loadManifest(item.media.sourceUrl)` (skip re-fetch when the same manifest URL is already loaded).
  - If `loadManifest()` fails and `item.raw.__rawManifest` exists (pasted inline manifest), fall back to `viewer.setManifest(item.raw.__rawManifest)`.
  - Parse `item.media.targetId` into canvas URI + optional `#xywh=x,y,w,h` spatial selector and call `viewer.goToCanvas(canvasIndex, xywh ? { focusRegion: xywh } : undefined)`.
  - Use `onManifestLoad(parsedManifest, raw)` to populate the slide-over **Manifest & Provenance Summary Drawer** with live `label`, `summary`, `rights`, `attribution`, and `metadata`.
  - Sync theme changes via `viewer.setTheme(theme)`.
- Always verify sample IIIF manifests include a real CORS-enabled IIIF Image API tile service (`info.json`), e.g. Bodleian Library (`e32a277e-91e2-4a6d-8ba6-cc4bad230410.json`), IIIF Cookbook `0009-book-1`, `0005-image-service`, or `0240-navPlace-on-canvases` (avoid static-PNG-only recipes like `0001-mvm-image`).

### B. `@micropasts/glb-model-viewer` Integration
- Import `defineGlbModelViewer` from `@micropasts/glb-model-viewer/web-component` to register the Shadow-DOM `<glb-model-viewer>` custom element (preventing Tailwind CSS collisions with the host app).
- Configure via `el.setAttribute('model-url', sourceUrl)` and `el.props = { modelUrl, title, subtitle, initialTheme, initialBackground, showHeader: true, showBottomToolbar: true, showScaleBar: true, showParadata: true, desktopRailControls: true, knownMaxDimensionMm, paradata, logo, onLoad }`.
  - Note: `logo` renders inside the viewer's built-in `TopBar`, so set `showHeader: true` when displaying a brand logo.
- Dock ChronoManifest's Camera presets (`Top`, `Isometric`, `Detail`), Wireframe, and Lighting toggles in a `shrink-0` bar **above** the `<glb-model-viewer>` container (rather than floating over `top-3 left-3`) so they never overlap the TopBar or logo.
- **React 19 / StrictMode Unmount Safety:** `<glb-model-viewer>` creates an internal React root in `connectedCallback()` and calls `reactRoot.unmount()` synchronously in `disconnectedCallback()`. In `useEffect` cleanup, NEVER clear `wrapper.innerHTML = ''` synchronously—instead hide `el.style.display = 'none'` and defer `el.remove()` inside `window.setTimeout(() => { if (el.isConnected) el.remove(); }, 0)` so the nested root unmounts safely after React finishes committing.
- Attach a `ResizeObserver` and dispatch `window.dispatchEvent(new Event('resize'))` when switching from hidden to visible so the WebGL canvas resizes cleanly.

### C. `@micropasts/linked-art-viewer` & `@micropasts/provenance-timeline` Integration
- Import `LinkedArtViewer` + `@micropasts/linked-art-viewer/style.css` and `ProvenanceTimeline` + `@micropasts/provenance-timeline/style.css` (add TypeScript declarations in `src/types/micropasts.d.ts` since neither package ships `.d.ts` files).
- Strip internal `__*` keys (such as `__sourceFormat`) via `extractCleanLinkedArtJson(item)` before passing data to `setData()`, falling back to `loadUrl(sourceUrl)` when only a URI is provided.
- **Dedicated `LinkedArtStagePane` (`media.type === 'linked-art'`):** Mount three tabs wired to `chronomanifest:select`:
  1. **Linked Art Graph** (`@micropasts/linked-art-viewer` — D3 force-directed CIDOC-CRM graph, Node Inspector, collapsible tree, raw JSON, RDF N-Quads).
  2. **Provenance Timeline** (`@micropasts/provenance-timeline` — `produced_by` → `changed_ownership_through` → `current_owner` with `showGaps: true`).
  3. **Summary Card** (`MetadataStagePane`).
- **Provenance Drawer Integration:** Whenever ANY active item contains Linked Art JSON-LD in `item.raw` (even if its primary stage routed to `3d`, `iiif`, or `av`), embed `@micropasts/provenance-timeline` directly in the drawer alongside an **Open Linked Art Graph Modal** button powered by `new LinkedArtViewer(host, { modal: true, ... })`.
- Sync theme changes via `viewer.setTheme(theme)` and `timeline.setTheme(theme)`.

### D. MapLibre GL JS Resilience, OpenFreeMap Layers & Accessible Controls
- Use **API-key-free OpenFreeMap vector styles** (no API key, no registration, 3D buildings in 2.5D mode):
  - Dark: `https://tiles.openfreemap.org/styles/dark`
  - Positron (Light): `https://tiles.openfreemap.org/styles/positron`
  - Liberty (OSM + 3D buildings): `https://tiles.openfreemap.org/styles/liberty`
- Import `maplibre-gl` as a namespace (`import * as maplibregl from 'maplibre-gl'`) and explicitly bind the worker URL so it works in Vite dev, production, and GitHub Pages subpaths:
  ```ts
  import maplibreWorkerUrl from 'maplibre-gl/dist/maplibre-gl-worker.mjs?url';
  maplibregl.setWorkerUrl(
    typeof window !== 'undefined'
      ? new URL(maplibreWorkerUrl, window.location.href).href
      : maplibreWorkerUrl,
  );
  ```
- Pass `collectResourceTiming: false` and `transformRequest: (url: string) => ({ url })` to prevent sandboxed `blob:` iframe `SecurityError`.
- Re-attach custom GeoJSON trajectory & footprint sources/layers on `map.on('style.load')` whenever the basemap switches.
- **Accessible Contrast Over Light & Dark Basemaps:**
  - Never use low-opacity pastel pills (`bg-indigo-500/20 text-indigo-200`) over map tiles—they become unreadable on `Positron` and `Liberty`. Use high-opacity `bg-slate-950/95 text-slate-100 border-slate-600/90` for inactive HUD controls and solid `bg-indigo-600 text-white border-indigo-400` for active toggles (`Dark`/`Positron`/`Liberty`, `2.5D · 55°`, `Fullscreen`).
  - Style `.maplibregl-ctrl-group`, `.maplibregl-ctrl-attrib`, and `.maplibregl-ctrl-attrib a` with high-contrast dark surfaces and light text; on `.maplibregl-ctrl-attrib-button` use a light background (`#f1f5f9`) with `filter: invert(1)` so its dark SVG `i` icon inverts cleanly to white-on-dark.
- Target the full `<section>` wrapper for **Fullscreen** (`requestFullscreen` / `webkitRequestFullscreen`) and call `map.resize()` on `fullscreenchange`.

---

## 4. Data Ingestion Adapters, Incremental Building & Export

Implement modular, pure-TypeScript adapters in `src/adapters/`:

1. **IIIF Presentation 2.0 & 3.0 (`parseIIIF`):**
   - Extract `navDate` (fallback to `metadata` date fields) and `navPlace` via `extractNavPlaceSpatial()`, supporting **both GeoJSON-LD** (`Point`, `Polygon`, `MultiPolygon`, `LineString`, `Feature`, `FeatureCollection`) **and WKT `navPlace`** (direct WKT string, `wkt`, `defined_by`, `properties.wkt`, or `features[].defined_by`). Store extracted WKT in `raw.navPlaceWkt` for display in the Provenance Drawer.
   - Map each Canvas to a `TimelineItem` with `media.type = 'iiif'` and `media.targetId = canvas.id` (or `#xywh=` annotation target).
2. **Linked Art JSON-LD (`parseLinkedArt`):**
   - Detect `@context` containing `linked.art` or CIDOC-CRM types (`HumanMadeObject`, `Activity`, `DigitalObject`, `Place`, etc.); support single objects, arrays, `orderedItems`, and `@graph`.
   - Extract title (`_label` / `identified_by` `Name`), timespan (`begin_of_the_begin` / `end_of_the_end`), spatial (`took_place_at` / `current_location` WKT `defined_by` or GeoJSON), and route media (`iiif.io/api/presentation` → `iiif`, `model/gltf-binary` or `.glb`/`.gltf` → `3d`, `audio/*`/`video/*` → `av`, else `linked-art`).
3. **CSV Tabular Data (`parseCSV`):**
   - RFC-4180 quoted CSV parser with case-insensitive header aliases (`id`, `title`, `start`, `end`, `lat`, `lng`, `type`, `url`/`sourceUrl`, `targetId`, `summary`, `footprint`/`wkt`, `rights`, `requiredStatement`). Infer `media.type` from `type` or URL extension; tag `raw.__sourceFormat = 'csv'`.
4. **Normalized JSON (`parseNormalizedJSON`) & Flexible Dates (`parseFlexibleDate`):**
   - Accept `TimelineItem[]` or `{ title, subtitle?, items }` with ISO dates, plain years, year ranges (`"1889 – 1894"`), BCE years (`"450 BCE"`), and epoch ms.
5. **Incremental Multi-Modal Timeline Building (`IngestionModal`):**
   - Provide a **`Replace` / `Append`** toggle across **Paste Set**, **Fetch URL**, **Add Item**, and **Upload** so curators can combine multiple IIIF manifests, Linked Art records, CSV files, and single resources incrementally (deduplicating IDs and re-sorting chronologically).
   - Provide an **Add Item** single-resource builder form supporting auto-detected URL types, start/end dates, lat/lng, and WKT `POINT`/`POLYGON`.
6. **Timeline JSON Export (`src/adapters/export.ts`):**
   - Provide `buildExportableDataset()`, `serializeTimelineJSON(dataset, { pretty?, includeRaw? })`, and `downloadTimelineJSON(dataset, { filename?, pretty?, includeRaw? })` that sort items chronologically, strip internal `__rawManifest` caches, and round-trip cleanly back through `ingestPayload()`. Wire to an **Export JSON** button in the top header bar.

---

## 5. Bidirectional Event Bus (Loop Prevention)

Synchronize all components via `window` custom events (`chronomanifest:select` carrying `{ item, source }` and `chronomanifest:av-progress` carrying `{ itemId, currentTime, duration, progress }`), where `source` is `'timeline' | 'scrub' | 'map' | 'stage' | 'av'`:

- `source !== 'map'`: Call `map.flyTo({ center: [lng, lat], zoom, pitch, bearing })` and open the MapLibre Popup.
- `source === 'map'`: Smoothly center the timeline track on the selected card (`viewport.scrollTo({ behavior: 'smooth' })`) without calling `map.flyTo` again.
- `source === 'scrub'`: Update the active stage viewer and map without re-triggering timeline scroll.
- `chronomanifest:av-progress`: Advance the timeline playhead proportionally across the active AV item's duration bar without interrupting `<audio>`/`<video>` playback.

---

## 6. Vite, Testing & GitHub Pages Build Checklist

When scaffolding or maintaining a Vite/React/TypeScript ChronoManifest project:

1. **Prevent `browserslist` Sandbox `EPERM` 500 Errors:**
   - Add `"browserslist": ["last 2 versions", "not dead"]` to `package.json` AND configure `react({ babel: { browserslistConfigFile: false } })` in `vite.config.ts` so `vite:react-babel` never walks up past the project root.
2. **Prevent MapLibre Worker & OpenSeadragon ESM Errors in Vite Dev:**
   - Configure `optimizeDeps: { exclude: ['maplibre-gl', '@micropasts/iiif-viewer'], include: ['openseadragon', 'three'] }` in `vite.config.ts` so MapLibre and IIIF worker URLs stay intact while UMD/CJS `openseadragon` is pre-bundled with a valid ESM `default` export.
3. **GitHub Pages Static Deployment Scripts:**
   - Add `"build:docs": "tsc && vite build --base=./ --outDir docs --emptyOutDir && touch docs/.nojekyll"` and `"preview:docs": "vite preview --outDir docs"` to `package.json`.
4. **Automated Verification:**
   - Write Vitest unit tests covering `parseIIIF` (v2, v3, GeoJSON & WKT `navPlace`), `parseLinkedArt` (WKT & media routing), `parseCSV`, `parseNormalizedJSON`, `resolveInitialDataset`, `serializeTimelineJSON` round-tripping, and all built-in sample presets.
   - Verify `npm test`, `npm run build`, and `npm run build:docs` all pass with zero TypeScript or bundler errors.
