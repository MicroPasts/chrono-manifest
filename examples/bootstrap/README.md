# Using ChronoManifest with Bootstrap 5

This directory provides ready-to-run examples for integrating **`@micropasts/chrono-manifest`** into **Bootstrap 5** websites and React apps without CSS conflicts.

## Why Use `<chrono-manifest>` (Shadow DOM) with Bootstrap 5?

Bootstrap 5 ships its own global CSS Reboot and utility classes (`.btn`, `.card`, `.modal`, `.nav`), while ChronoManifest's React stylesheet (`@micropasts/chrono-manifest/style.css`) ships Tailwind CSS v4 Preflight and utilities.

Importing the **Shadow DOM Web Component** (`@micropasts/chrono-manifest/web-component`) avoids every cascade conflict automatically:

- **Bootstrap CSS cannot leak into ChronoManifest** — map controls, timeline cards, and the 3D/IIIF/Linked Art stages keep their exact styling and WCAG focus rings.
- **ChronoManifest's Tailwind CSS cannot leak into Bootstrap** — your Bootstrap navbar, cards, modals, and typography remain completely untouched.
- **Bidirectional theming** — sync Bootstrap 5.3's `data-bs-theme="light|dark"` attribute with `<chrono-manifest>` via the `theme` attribute and composed `chrono-theme-change` event, and pass Bootstrap's primary color (`accent="#0d6efd"`).

---

## Included Files

1. **[`index.html`](./index.html)** — Full interactive Bootstrap 5.3 exhibition page (run locally via `npm run dev` at `http://127.0.0.1:5173/examples/bootstrap/index.html`):
   - Bootstrap 5 Navbar with dataset switcher, accent color picker, and Light/Dark theme sync (`data-bs-theme` ↔ `chrono-theme-change`).
   - Responsive Bootstrap grid (`col-lg-9` viewer + `col-lg-3` live active-record Card & Event Bus log fed by `chrono-select` and `chrono-dataset-change`).
   - Bootstrap Modal displaying the selected record's raw JSON.
   - Bootstrap Tabs comparing the **Shadow DOM Web Component** and a zero-JS **Bootstrap `.ratio` `<iframe>` embed**.
2. **[`standalone-cdn.html`](./standalone-cdn.html)** — Zero-build single HTML file you can deploy to any static web server using Bootstrap 5.3 CDN + `https://esm.sh/@micropasts/chrono-manifest/web-component`.

---

## Quick Start (Local Demo)

From the repository root:

```bash
npm install
npm run dev
```

Open:

```text
http://127.0.0.1:5173/examples/bootstrap/index.html
```

---

## Quick Start (React + Vite + Bootstrap 5)

If your app already uses React and Bootstrap 5 (`npm install bootstrap @micropasts/chrono-manifest`), import the Shadow DOM web component rather than `@micropasts/chrono-manifest/style.css` so Tailwind Preflight never overrides Bootstrap Reboot:

```tsx
import { useEffect, useRef, useState } from 'react';
import 'bootstrap/dist/css/bootstrap.min.css';
import '@micropasts/chrono-manifest/web-component';
import type { ChronoManifestElement, TimelineItem } from '@micropasts/chrono-manifest/web-component';

export function BootstrapExhibitionPage({ dataUrl }: { dataUrl: string }) {
  const viewerRef = useRef<ChronoManifestElement | null>(null);
  const [theme, setTheme] = useState<'light' | 'dark'>('light');
  const [selected, setSelected] = useState<TimelineItem | null>(null);

  useEffect(() => {
    document.documentElement.setAttribute('data-bs-theme', theme);
  }, [theme]);

  useEffect(() => {
    const el = viewerRef.current;
    if (!el) return;

    const onSelect = (e: Event) => {
      const detail = (e as CustomEvent<{ item: TimelineItem }>).detail;
      setSelected(detail.item);
    };
    const onTheme = (e: Event) => {
      setTheme((e as CustomEvent<'light' | 'dark'>).detail);
    };

    el.addEventListener('chrono-select', onSelect);
    el.addEventListener('chrono-theme-change', onTheme);
    return () => {
      el.removeEventListener('chrono-select', onSelect);
      el.removeEventListener('chrono-theme-change', onTheme);
    };
  }, []);

  return (
    <div className="container-xl py-4">
      <div className="d-flex justify-content-between align-items-center mb-3">
        <h1 className="h4 mb-0">{selected?.title ?? 'Museum Collection'}</h1>
        <button
          type="button"
          className="btn btn-sm btn-outline-secondary"
          onClick={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
        >
          Toggle {theme === 'dark' ? 'Light' : 'Dark'} Mode
        </button>
      </div>

      <div className="card shadow-sm border-0">
        <div className="card-body p-2">
          <chrono-manifest
            ref={viewerRef}
            style={{ height: '680px' }}
            initial-url={dataUrl}
            theme={theme}
            accent="#0d6efd"
            disable-ingest
          />
        </div>
      </div>
    </div>
  );
}
```
