import React from 'react';
import {
  Calendar,
  Database,
  ExternalLink,
  FileJson,
  MapPin,
  Scale,
  ShieldCheck,
} from 'lucide-react';
import { MEDIA_TYPE_COLORS, getItemBadgeKind, type TimelineItem } from '../../types';

interface MetadataStagePaneProps {
  item: TimelineItem;
  onOpenProvenance: () => void;
}

function extractReadableFields(raw?: Record<string, any>): Array<{ key: string; value: string }> {
  if (!raw || typeof raw !== 'object') return [];
  const skip = new Set(['__sourceFormat', '@context', 'raw', 'items', 'representation', 'digitally_shown_by']);
  const rows: Array<{ key: string; value: string }> = [];

  for (const [key, val] of Object.entries(raw)) {
    if (skip.has(key) || val == null || val === '') continue;
    if (typeof val === 'string' || typeof val === 'number' || typeof val === 'boolean') {
      rows.push({ key, value: String(val) });
    } else if (Array.isArray(val)) {
      const labels = val
        .map((entry) =>
          typeof entry === 'string'
            ? entry
            : entry?._label || entry?.content || entry?.value || entry?.id || '',
        )
        .filter(Boolean);
      if (labels.length > 0) {
        rows.push({ key, value: labels.join(', ') });
      }
    } else if (typeof val === 'object') {
      const summary =
        val._label ||
        val.content ||
        val.type ||
        (val.begin_of_the_begin ? `${val.begin_of_the_begin} → ${val.end_of_the_end || ''}` : '');
      if (summary) rows.push({ key, value: String(summary) });
    }
  }
  return rows.slice(0, 14);
}

export const MetadataStagePane: React.FC<MetadataStagePaneProps> = ({
  item,
  onOpenProvenance,
}) => {
  const style = MEDIA_TYPE_COLORS[item.media.type];
  const badge = getItemBadgeKind(item);
  const fields = extractReadableFields(item.raw);
  const isHttpUrl = /^https?:\/\//i.test(item.media.sourceUrl);

  return (
    <div className="h-full w-full overflow-y-auto bg-gradient-to-br from-slate-50 via-white to-slate-100 dark:from-slate-950 dark:via-slate-900/80 dark:to-slate-950 p-6 transition-colors">
      <div className="mx-auto max-w-2xl space-y-5">
        {/* Hero Card */}
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/80 p-5 shadow-lg dark:shadow-2xl">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span
              className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider ${style.bg} ${style.text} ${style.border}`}
            >
              <Database className="h-3 w-3" />
              {badge === 'LINKED-ART' ? 'Linked Art · CIDOC-CRM' : badge === 'CSV' ? 'CSV Tabular Record' : 'Spatial Record'}
            </span>
            <span className="inline-flex items-center gap-1.5 font-mono text-xs text-slate-600 dark:text-slate-300">
              <Calendar className="h-3.5 w-3.5 text-indigo-600 dark:text-indigo-400" />
              {item.displayDate}
            </span>
          </div>

          <h2 className="mt-3 text-xl font-semibold tracking-tight text-slate-900 dark:text-white">
            {item.title}
          </h2>

          {item.summary && (
            <p className="mt-2.5 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              {item.summary}
            </p>
          )}

          {/* Spatial & Provenance Quick Chips */}
          <div className="mt-4 flex flex-wrap gap-2">
            {item.location && (
              <div className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/70 px-2.5 py-1.5 font-mono text-[11px] text-slate-700 dark:text-slate-300">
                <MapPin className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                {item.location.lat.toFixed(4)}° N, {item.location.lng.toFixed(4)}° E
              </div>
            )}
            {item.footprint && item.footprint.length >= 3 && (
              <div className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/70 px-2.5 py-1.5 font-mono text-[11px] text-slate-700 dark:text-slate-300">
                <Scale className="h-3.5 w-3.5 text-indigo-600 dark:text-indigo-400" />
                Polygon Footprint ({item.footprint.length} vertices)
              </div>
            )}
            {item.media.rights && (
              <div className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/70 px-2.5 py-1.5 text-[11px] text-slate-700 dark:text-slate-300">
                <ShieldCheck className="h-3.5 w-3.5 text-amber-600 dark:text-amber-400" />
                <span className="max-w-[240px] truncate">{item.media.rights}</span>
              </div>
            )}
          </div>

          {/* Actions */}
          <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-slate-200 dark:border-slate-800/90 pt-4">
            <button
              type="button"
              onClick={onOpenProvenance}
              aria-haspopup="dialog"
              className="inline-flex min-h-8 items-center gap-1.5 rounded-lg border border-indigo-500/60 bg-indigo-600/10 dark:bg-indigo-500/20 px-3 py-1.5 text-xs font-medium text-indigo-800 dark:text-indigo-200 transition hover:bg-indigo-600/20 dark:hover:bg-indigo-500/30"
            >
              <FileJson className="h-3.5 w-3.5" aria-hidden="true" />
              Inspect Full Provenance &amp; Raw JSON
            </button>

            {isHttpUrl && (
              <a
                href={item.media.sourceUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex min-h-8 items-center gap-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 transition hover:border-slate-400 dark:hover:border-slate-500 hover:text-slate-950 dark:hover:text-white"
              >
                <span>Open Source URI</span>
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            )}
          </div>
        </div>

        {/* Structured Attribute Table */}
        {fields.length > 0 && (
          <div className="overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/60 shadow-sm">
            <div className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/90 px-4 py-2.5 text-[11px] font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300">
              Structured Archival Attributes
            </div>
            <dl className="divide-y divide-slate-200 dark:divide-slate-800/70">
              {fields.map((row) => (
                <div
                  key={row.key}
                  className="grid grid-cols-1 gap-1 px-4 py-2.5 sm:grid-cols-3 sm:gap-3"
                >
                  <dt className="font-mono text-[11px] font-medium text-slate-600 dark:text-slate-300 break-all">
                    {row.key}
                  </dt>
                  <dd className="text-xs text-slate-800 dark:text-slate-200 sm:col-span-2 break-words">
                    {row.value}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        )}

        {item.media.requiredStatement && (
          <div className="rounded-xl border border-slate-200 dark:border-slate-800/80 bg-white dark:bg-slate-950/70 px-4 py-3 text-xs text-slate-600 dark:text-slate-400">
            {item.media.requiredStatement}
          </div>
        )}
      </div>
    </div>
  );
};
