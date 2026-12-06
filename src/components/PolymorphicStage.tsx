import React from 'react';
import type { ParsedManifest } from '@micropasts/iiif-viewer';
import { Info } from 'lucide-react';
import {
  MEDIA_TYPE_COLORS,
  getItemBadgeKind,
  type AppTheme,
  type TimelineItem,
} from '../types';
import { IIIFStagePane } from './stage/IIIFStagePane';
import { GlbStagePane } from './stage/GlbStagePane';
import { AvStagePane } from './stage/AvStagePane';
import { MetadataStagePane } from './stage/MetadataStagePane';
import { LinkedArtStagePane } from './stage/LinkedArtStagePane';

interface PolymorphicStageProps {
  activeItem: TimelineItem | null;
  theme: AppTheme;
  onManifestLoaded: (manifest: ParsedManifest, raw: Record<string, unknown>) => void;
  onOpenProvenance: () => void;
}

export const PolymorphicStage: React.FC<PolymorphicStageProps> = ({
  activeItem,
  theme,
  onManifestLoaded,
  onOpenProvenance,
}) => {
  const mediaType = activeItem?.media.type;
  const badge = getItemBadgeKind(activeItem);
  const style = activeItem ? MEDIA_TYPE_COLORS[activeItem.media.type] : MEDIA_TYPE_COLORS.map;

  return (
    <section
      aria-label="Polymorphic Media Stage"
      className="relative flex h-full min-h-0 w-full flex-col overflow-hidden bg-slate-50 dark:bg-slate-950 transition-colors"
    >
      {/* Slim Active Stage Context Bar */}
      <div className="flex h-9 shrink-0 items-center justify-between gap-3 border-b border-slate-200 dark:border-slate-800/90 bg-slate-100/90 dark:bg-slate-900/70 px-3.5 transition-colors">
        <div className="flex min-w-0 items-center gap-2">
          {activeItem ? (
            <>
              <span
                className={`shrink-0 rounded border px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wider ${style.bg} ${style.text} ${style.border}`}
              >
                {badge}
              </span>
              <span className="truncate text-xs font-medium text-slate-900 dark:text-slate-100">
                {activeItem.title}
              </span>
              <span className="hidden md:inline shrink-0 font-mono text-[11px] text-slate-500 dark:text-slate-400">
                · {activeItem.displayDate}
              </span>
            </>
          ) : (
            <span className="text-xs text-slate-500 dark:text-slate-400">
              Select an archival record to inspect
            </span>
          )}
        </div>

        {activeItem && (
          <button
            type="button"
            onClick={onOpenProvenance}
            className="flex shrink-0 items-center gap-1 rounded-md border border-slate-300 dark:border-slate-700/80 bg-white dark:bg-slate-950/80 px-2 py-1 text-[11px] text-slate-700 dark:text-slate-300 transition hover:border-indigo-500/60 hover:text-slate-950 dark:hover:text-white"
          >
            <Info className="h-3 w-3 text-indigo-600 dark:text-indigo-400" />
            <span className="hidden sm:inline">Provenance</span>
          </button>
        )}
      </div>

      {/* Polymorphic Stage Viewport */}
      <div className="relative flex-1 min-h-0 overflow-hidden">
        {/* Persistent @micropasts/iiif-viewer mount */}
        <IIIFStagePane
          item={activeItem}
          visible={mediaType === 'iiif'}
          theme={theme}
          onManifestLoaded={onManifestLoaded}
        />

        {/* Persistent @micropasts/glb-model-viewer mount */}
        <GlbStagePane item={activeItem} visible={mediaType === '3d'} theme={theme} />

        {/* Persistent @micropasts/linked-art-viewer + @micropasts/provenance-timeline mount */}
        <LinkedArtStagePane
          item={activeItem}
          visible={mediaType === 'linked-art'}
          theme={theme}
          onOpenProvenance={onOpenProvenance}
        />

        {/* HTML5 AV + WebVTT Player */}
        {activeItem && mediaType === 'av' && <AvStagePane item={activeItem} />}

        {/* Structured Metadata Card for CSV / Map */}
        {activeItem && mediaType === 'map' && (
          <MetadataStagePane item={activeItem} onOpenProvenance={onOpenProvenance} />
        )}

        {/* Empty State */}
        {!activeItem && (
          <div className="flex h-full items-center justify-center p-6 text-sm text-slate-500">
            No items available in the active dataset.
          </div>
        )}
      </div>
    </section>
  );
};
