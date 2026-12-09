# Using ChronoManifest in WordPress

You can embed **ChronoManifest** in any WordPress site using one of three approaches, depending on whether you want a zero-plugin embed, a reusable Gutenberg block & shortcode plugin, or fully self-hosted local assets.

---

## Method 1: Zero-Plugin Embed (Custom HTML Block — Fastest)

Works immediately on both **WordPress.org** (self-hosted) and **WordPress.com** sites that permit `<iframe>` tags.

1. In the WordPress Block Editor (Gutenberg), add a **Custom HTML** block.
2. Paste the responsive embed snippet below (swap `?preset=ancient-egypt` for `?manifest=https://your-site.org/wp-content/uploads/timeline.json` to load your own data):

```html
<div style="width: 100%; max-width: 100%; margin: 1.5rem 0;">
  <iframe
    src="https://micropasts.github.io/chrono-manifest/?preset=ancient-egypt&theme=light&accent=emerald&ingest=0&tour=0"
    title="Ancient & Historical Egypt — ChronoManifest Timeline"
    style="width: 100%; height: 680px; min-height: 540px; border: 0; border-radius: 12px; display: block;"
    loading="lazy"
    allow="fullscreen"
  ></iframe>
</div>
```

> **Tip:** To load a **remote IIIF Manifest, Linked Art JSON-LD, Linked Places GeoJSON, CSV, or exported ChronoManifest JSON**, pass `?manifest=<URL-encoded-link>&ingest=0&tour=0`.

---

## Method 2: Install the Included WordPress Plugin (Recommended)

This folder includes a complete, zero-build WordPress plugin in [`chrono-manifest-wp/`](./chrono-manifest-wp/) that adds:

- A **ChronoManifest Viewer** Gutenberg block (with live sidebar controls for URL, preset, theme, accent color, height, and read-only mode)
- A **`[chrono_manifest]`** shortcode for Classic Editor, Elementor, Divi, or PHP theme templates
- **Shadow DOM (`<chrono-manifest>`) embedding by default**, preventing WordPress themes (Twenty Twenty-Four/Five, Astra, Divi, Elementor) from breaking viewer styles — with a one-click switch to **Responsive Iframe** mode
- Conditional ES module loading (only loads the viewer script on posts/pages that actually include a timeline)
- A **Settings → ChronoManifest** admin screen to customize default URLs, theme, accent, and optional Administrator `.json` / `.geojson` Media Library uploads

### Installation

1. Zip the [`chrono-manifest-wp/`](./chrono-manifest-wp/) directory:
   ```bash
   cd examples/wordpress
   zip -r chrono-manifest-wp.zip chrono-manifest-wp
   ```
2. In WordPress Admin, go to **Plugins → Add New Plugin → Upload Plugin**.
3. Upload `chrono-manifest-wp.zip` and click **Activate Plugin**.
4. *(Optional)* Configure site-wide defaults under **Settings → ChronoManifest**.

### Gutenberg Block Usage

1. Edit any Post or Page and click **`+`** → search for **ChronoManifest Viewer**.
2. Set the block alignment to **Wide width** or **Full width** for the best map + timeline proportions.
3. In the right-hand Block Inspector:
   - Choose **Shadow DOM Web Component** (recommended) or **Responsive Iframe**.
   - Paste any **Dataset URL** (from your WordPress Media Library, IIIF server, Getty Linked Art, or GitHub) **or** choose one of the built-in heritage presets.
   - Pick **Light** or **Dark** theme, an accent preset or brand hex color (e.g. `#8b1e3f`), and keep **Disable "Ingest Data" UI** enabled for curated public exhibitions.

### Shortcode Usage (`[chrono_manifest]`)

**Embed a built-in heritage preset:**

```text
[chrono_manifest preset="ancient-egypt" theme="light" accent="amber" height="680px"]
```

**Embed an exported ChronoManifest JSON file uploaded to your WordPress Media Library:**

```text
[chrono_manifest url="https://example.org/wp-content/uploads/2026/04/my-excavation.chronomanifest.json" title="Excavation Archive" theme="light" accent="#8b1e3f" disable_ingest="true" show_export="false"]
```

**Embed a live IIIF Presentation v3 Manifest with `navPlace`:**

```text
[chrono_manifest url="https://iiif.io/api/cookbook/recipe/0240-navPlace-on-canvases/manifest.json" format="iiif" title="IIIF navPlace Example" theme="dark" accent="sky"]
```

**Embed via Responsive Iframe mode (zero host-page JS):**

```text
[chrono_manifest mode="iframe" preset="british-museum" item="bm-03-rosetta-stone-iiif" theme="light" height="700px"]
```

### Shortcode Attribute Reference

| Attribute | Default | Description |
| :--- | :--- | :--- |
| `mode` | `web-component` | `web-component` (Shadow DOM `<chrono-manifest>`) or `iframe` (hosted viewer embed). |
| `url` | `""` | Remote or WordPress Media Library URL to a ChronoManifest JSON, IIIF Manifest, Linked Art JSON-LD, Linked Places GeoJSON, or CSV file. |
| `preset` | `ancient-egypt` *(when `url` is empty)* | Built-in preset slug: `ancient-egypt`, `british-museum`, `historic-england`, `museum-atlas`, `roman-nomisma`, `early-monasteries`, `showcase`. |
| `format` | `auto` | Optional format hint: `auto`, `iiif`, `linked-art`, `linked-places`, `csv`, `json`. |
| `title` / `subtitle` | Dataset default | Overrides the header title and subtitle. |
| `theme` | `light` | Initial color theme (`light` or `dark`). |
| `accent` | `indigo` | Preset (`indigo`, `emerald`, `amber`, `rose`, `sky`, `violet`, `teal`, `slate`) or hex color (`#8b1e3f`). |
| `height` | `680px` | Viewer CSS height (e.g. `640px`, `75vh`). Minimum `540px` recommended. |
| `item` | First record | ID of the `TimelineItem` to focus on load. |
| `filter` | `all` | Initial media-type filter (`all`, `iiif`, `3d`, `av`, `map`, `linked-art`). |
| `disable_ingest` | `true` | Hides the **Ingest Data** button and modal for read-only public posts. |
| `show_export` | `true` | Shows or hides the **Export JSON** button. |
| `show_theme_toggle` | `true` | Shows or hides the Light/Dark toggle in the viewer header. |
| `drawer_open` | `false` | Opens the Manifest & Provenance drawer on startup when `true`. |
| `font_sans` | Theme default | Custom CSS font family for the Shadow DOM viewer (e.g. `'Georgia', serif`). |
| `radius` | Theme default | Custom border radius (e.g. `0.5rem`). |

---

## Method 3: Self-Hosting Assets in WordPress (No External CDN)

If your institution's Content Security Policy (CSP) blocks third-party JavaScript CDNs (`esm.sh`), you have two self-hosted options:

1. **Self-host the static ChronoManifest viewer (`docs/`)**:
   - Run `npm run build:docs` in this repository.
   - Upload the generated `docs/` directory to a folder on your web server (e.g. `https://your-museum.org/chrono-manifest/`).
   - In WordPress Admin → **Settings → ChronoManifest**, set **Default Embed Mode** to **Responsive Iframe** and **Hosted Viewer Base URL** to `https://your-museum.org/chrono-manifest/`.
2. **Bundle the Web Component into a custom WordPress plugin/theme with Vite**:
   - Install `@micropasts/chrono-manifest` in your WordPress block/theme build pipeline (`npm install @micropasts/chrono-manifest react react-dom`).
   - Bundle a single entry file containing `import '@micropasts/chrono-manifest/web-component';` into `build/chrono-manifest-wc.js`.
   - Point **Settings → ChronoManifest → Web Component Module URL** to `https://your-museum.org/wp-content/themes/your-theme/build/chrono-manifest-wc.js`.

### Uploading Timeline Files & CORS Tips

- **Same-origin Media Library files** (`https://your-site.org/wp-content/uploads/...json`) work automatically with `<chrono-manifest>` (no extra CORS headers required). Enable **Settings → ChronoManifest → Allow Administrators to upload .json and .geojson** if WordPress blocks JSON uploads.
- **Cross-origin IIIF Manifests, `.glb` models, or JSON files** hosted on a separate museum repository must return `Access-Control-Allow-Origin: *` (or your WordPress domain) so the browser can fetch them.
- **Content Security Policy (CSP)**: MapLibre GL JS creates a same-origin `blob:` worker by default; ensure your CSP includes `worker-src 'self' blob:` (or switch to `mode="iframe"`).
