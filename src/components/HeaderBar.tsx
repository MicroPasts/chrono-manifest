import React from 'react';
import { Clock, Database, Download, Moon, PanelRight, Sun, Upload } from 'lucide-react';
import {
  MEDIA_TYPE_COLORS,
  getItemBadgeKind,
  type AppTheme,
  type ChronoDataset,
  type TimelineItem,
} from '../types';

interface HeaderBarProps {
  dataset: ChronoDataset;
  activeItem: TimelineItem | null;
  drawerOpen: boolean;
  theme: AppTheme;
  onToggleTheme: () => void;
  onToggleDrawer: () => void;
  onOpenIngest: () => void;
  onExportJson: () => void;
}

export const HeaderBar: React.FC<HeaderBarProps> = ({
  dataset,
  activeItem,
  drawerOpen,
  theme,
  onToggleTheme,
  onToggleDrawer,
  onOpenIngest,
  onExportJson,
}) => {
  const badge = getItemBadgeKind(activeItem);
  const badgeStyle = activeItem ? MEDIA_TYPE_COLORS[activeItem.media.type] : MEDIA_TYPE_COLORS.map;

  return (
    <header className="h-14 shrink-0 flex items-center justify-between gap-3 border-b border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-slate-950/95 px-4 backdrop-blur-md transition-colors">
      {/* Brand + Dataset Subtitle */}
      <div className="flex min-w-0 items-center gap-3">
        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-indigo-500 to-sky-500 text-white shadow-[0_0_16px_rgba(99,102,241,0.35)]">
          <Clock className="h-4 w-4" />
        </div>
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <h1 className="text-sm font-bold tracking-tight text-slate-900 dark:text-white">
              ChronoManifest
            </h1>
            <span className="hidden sm:inline-flex items-center gap-1 rounded-full border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-900 px-2 py-0.5 font-mono text-[10px] text-slate-600 dark:text-slate-400">
              <Database className="h-2.5 w-2.5 text-indigo-500 dark:text-indigo-400" />
              {dataset.items.length} records
            </span>
          </div>
          <p
            className="truncate text-[11px] text-slate-500 dark:text-slate-400"
            title={`${dataset.title} — ${dataset.subtitle}`}
          >
            <span className="font-medium text-slate-700 dark:text-slate-300">{dataset.title}</span>
            <span className="mx-1.5 text-slate-300 dark:text-slate-600">·</span>
            <span>{dataset.subtitle}</span>
          </p>
        </div>
      </div>

      {/* Right Controls: Active-Item Badge + Theme Toggle + Ingest Trigger + Provenance Drawer Toggle */}
      <div className="flex shrink-0 items-center gap-2">
        {activeItem && (
          <div
            title={`Active modality: ${badge}`}
            className={`hidden md:flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-bold tracking-wider uppercase ${badgeStyle.bg} ${badgeStyle.text} ${badgeStyle.border}`}
          >
            <span
              className="h-1.5 w-1.5 rounded-full animate-pulse"
              style={{ backgroundColor: badgeStyle.hex }}
            />
            <span>{badge}</span>
          </div>
        )}

        <button
          type="button"
          onClick={onToggleTheme}
          title={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
          aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
          className="flex items-center gap-1.5 rounded-lg border border-slate-300 dark:border-slate-700/90 bg-slate-100 dark:bg-slate-900 px-2.5 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 transition hover:border-slate-400 dark:hover:border-slate-500 hover:bg-slate-200 dark:hover:bg-slate-800 hover:text-slate-950 dark:hover:text-white"
        >
          {theme === 'dark' ? (
            <>
              <Sun className="h-3.5 w-3.5 text-amber-400" />
              <span className="hidden xl:inline">Light</span>
            </>
          ) : (
            <>
              <Moon className="h-3.5 w-3.5 text-indigo-600" />
              <span className="hidden xl:inline">Dark</span>
            </>
          )}
        </button>

        <button
          type="button"
          onClick={onOpenIngest}
          className="flex items-center gap-1.5 rounded-lg border border-indigo-500/60 bg-indigo-600/10 dark:bg-indigo-500/15 px-3 py-1.5 text-xs font-medium text-indigo-700 dark:text-indigo-200 transition hover:bg-indigo-600/20 dark:hover:bg-indigo-500/25 hover:text-indigo-900 dark:hover:text-white"
        >
          <Upload className="h-3.5 w-3.5" />
          <span>Ingest Data</span>
        </button>

        <button
          type="button"
          onClick={onExportJson}
          disabled={dataset.items.length === 0}
          title="Export current timeline as normalized ChronoManifest JSON"
          aria-label="Export current timeline as JSON"
          className="flex items-center gap-1.5 rounded-lg border border-slate-300 dark:border-slate-700/90 bg-white dark:bg-slate-900 px-2.5 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 transition hover:border-slate-400 dark:hover:border-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-950 dark:hover:text-white disabled:opacity-40"
        >
          <Download className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
          <span className="hidden lg:inline">Export JSON</span>
        </button>

        <button
          type="button"
          onClick={onToggleDrawer}
          aria-expanded={drawerOpen}
          title="Toggle Manifest & Provenance Summary Drawer"
          className={`flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition ${
            drawerOpen
              ? 'border-indigo-500 bg-indigo-600 text-white shadow-[0_0_14px_rgba(99,102,241,0.35)]'
              : 'border-slate-300 dark:border-slate-700/90 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:border-slate-400 dark:hover:border-slate-500 hover:text-slate-950 dark:hover:text-white'
          }`}
        >
          <PanelRight className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">Manifest &amp; Provenance</span>
        </button>
      </div>
    </header>
  );
};
