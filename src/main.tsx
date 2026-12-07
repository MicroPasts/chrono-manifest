import React from 'react';
import ReactDOM from 'react-dom/client';
import * as maplibregl from 'maplibre-gl';
import maplibreWorkerUrl from 'maplibre-gl/dist/maplibre-gl-worker.mjs?url';
import App from './App';
import type { ChronoManifestProps, MediaType } from './types';
import './index.css';

maplibregl.setWorkerUrl(new URL(maplibreWorkerUrl, window.location.href).href);

declare global {
  interface Window {
    __CHRONOMANIFEST_CONFIG__?: ChronoManifestProps;
  }
}

function readBootProps(): ChronoManifestProps {
  const globalConfig = window.__CHRONOMANIFEST_CONFIG__ ?? {};
  const params = new URLSearchParams(window.location.search);

  const urlParam = params.get('url') || params.get('manifest') || params.get('data') || undefined;
  const formatParam = params.get('format') as ChronoManifestProps['formatHint'] | null;
  const filterParam = params.get('filter') as (MediaType | 'all') | null;
  const titleParam = params.get('title') || undefined;
  const subtitleParam = params.get('subtitle') || undefined;
  const itemParam = params.get('item') || undefined;
  const themeParam = params.get('theme');
  const validTheme = themeParam === 'light' || themeParam === 'dark' ? themeParam : undefined;

  return {
    ...globalConfig,
    ...(urlParam ? { initialUrl: urlParam } : {}),
    ...(formatParam ? { formatHint: formatParam } : {}),
    ...(filterParam ? { initialFilter: filterParam } : {}),
    ...(titleParam ? { title: titleParam } : {}),
    ...(subtitleParam ? { subtitle: subtitleParam } : {}),
    ...(itemParam ? { initialItemId: itemParam } : {}),
    ...(validTheme ? { initialTheme: validTheme } : {}),
  };
}

const bootProps = readBootProps();

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App {...bootProps} />
  </React.StrictMode>,
);
