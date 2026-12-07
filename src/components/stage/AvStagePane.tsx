import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Captions, Headphones, PlayCircle, Volume2 } from 'lucide-react';
import type { TimelineItem } from '../../types';
import { emitAvProgress } from '../../events';
import { Tooltip } from '../Tooltip';

interface AvStagePaneProps {
  item: TimelineItem;
}

interface ParsedCue {
  start: number;
  end: number;
  text: string;
}

function parseVttTimestamp(ts: string): number {
  const parts = ts.trim().split(':').map(Number);
  if (parts.length === 3) return parts[0] * 3600 + parts[1] * 60 + parts[2];
  if (parts.length === 2) return parts[0] * 60 + parts[1];
  return Number(parts[0]) || 0;
}

function parseVttCues(vttText?: string): ParsedCue[] {
  if (!vttText) return [];
  const cues: ParsedCue[] = [];
  const blocks = vttText.replace(/\r\n/g, '\n').split(/\n{2,}/);
  for (const block of blocks) {
    const lines = block.trim().split('\n');
    const timeIdx = lines.findIndex((l) => l.includes('-->'));
    if (timeIdx === -1) continue;
    const [startRaw, endRaw] = lines[timeIdx].split('-->');
    const text = lines.slice(timeIdx + 1).join(' ').trim();
    if (text) {
      cues.push({
        start: parseVttTimestamp(startRaw),
        end: parseVttTimestamp(endRaw),
        text,
      });
    }
  }
  return cues;
}

function parseTemporalFragment(targetId?: string): { start?: number; end?: number } {
  if (!targetId) return {};
  const match = targetId.match(/t=([\d.]+)(?:,([\d.]+))?/i);
  if (!match) return {};
  return {
    start: Number(match[1]),
    end: match[2] ? Number(match[2]) : undefined,
  };
}

function isAudioUrl(url: string, mimeType?: string): boolean {
  if (mimeType?.toLowerCase().startsWith('audio/')) return true;
  if (mimeType?.toLowerCase().startsWith('video/')) return false;
  const clean = url.split('#')[0].split('?')[0].toLowerCase();
  return /\.(mp3|wav|ogg|m4a|flac|aac)$/.test(clean);
}

export const AvStagePane: React.FC<AvStagePaneProps> = ({ item }) => {
  const mediaRef = useRef<HTMLVideoElement | HTMLAudioElement | null>(null);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [captionsEnabled, setCaptionsEnabled] = useState(true);
  const [vttBlobUrl, setVttBlobUrl] = useState<string | null>(null);

  const audioMode = isAudioUrl(item.media.sourceUrl, item.media.mimeType);
  const fragment = useMemo(() => parseTemporalFragment(item.media.targetId), [item.media.targetId]);
  const cues = useMemo(() => parseVttCues(item.media.vttContent), [item.media.vttContent]);

  // Build Blob URL for inline WebVTT captions
  useEffect(() => {
    if (!item.media.vttContent) {
      setVttBlobUrl(null);
      return;
    }
    const blob = new Blob([item.media.vttContent], { type: 'text/vtt' });
    const url = URL.createObjectURL(blob);
    setVttBlobUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [item.media.vttContent]);

  const trackSrc = item.media.vttUrl || vttBlobUrl || undefined;

  // Reset state when switching AV item
  useEffect(() => {
    setCurrentTime(0);
    setDuration(0);
  }, [item.id, item.media.sourceUrl]);

  const handleLoadedMetadata = (e: React.SyntheticEvent<HTMLMediaElement>) => {
    const el = e.currentTarget;
    setDuration(Number.isFinite(el.duration) ? el.duration : 0);
    if (fragment.start != null && fragment.start > 0 && fragment.start < el.duration) {
      el.currentTime = fragment.start;
    }
    if (el.textTracks && el.textTracks[0]) {
      el.textTracks[0].mode = captionsEnabled ? 'showing' : 'hidden';
    }
  };

  // AV timeupdate advances timeline playhead proportionally without interrupting playback
  const handleTimeUpdate = (e: React.SyntheticEvent<HTMLMediaElement>) => {
    const el = e.currentTarget;
    const ct = el.currentTime || 0;
    const dur = Number.isFinite(el.duration) && el.duration > 0 ? el.duration : 0;
    setCurrentTime(ct);
    if (dur > 0) {
      emitAvProgress({
        itemId: item.id,
        currentTime: ct,
        duration: dur,
        progress: Math.min(1, Math.max(0, ct / dur)),
      });
    }
  };

  const handleToggleCaptions = () => {
    const next = !captionsEnabled;
    setCaptionsEnabled(next);
    const el = mediaRef.current;
    if (el?.textTracks?.[0]) {
      el.textTracks[0].mode = next ? 'showing' : 'hidden';
    }
  };

  const activeCue = cues.find((c) => currentTime >= c.start && currentTime <= c.end);

  const fmtTime = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = Math.floor(secs % 60);
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  return (
    <div className="flex h-full w-full flex-col justify-between overflow-y-auto bg-gradient-to-b from-slate-50 via-white to-slate-100 dark:from-slate-950 dark:via-slate-900/90 dark:to-slate-950 p-5 transition-colors">
      {/* Media Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-200 dark:border-slate-800/80">
        <div className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-rose-500/40 bg-rose-500/15 text-rose-600 dark:text-rose-300">
            {audioMode ? <Headphones className="h-4 w-4" /> : <PlayCircle className="h-4 w-4" />}
          </div>
          <div>
            <div className="text-xs font-semibold text-slate-900 dark:text-white">{item.title}</div>
            <div className="font-mono text-[11px] text-slate-500 dark:text-slate-400">
              {item.displayDate}
              {item.media.targetId ? ` · Fragment ${item.media.targetId}` : ''}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <span className="font-mono text-[11px] text-slate-700 dark:text-slate-300">
            {fmtTime(currentTime)} / {duration > 0 ? fmtTime(duration) : '--:--'}
          </span>
          {trackSrc && (
            <Tooltip content="Toggle synchronized WebVTT captions and transcript" placement="bottom" align="end">
              <button
                type="button"
                aria-pressed={captionsEnabled}
                onClick={handleToggleCaptions}
                className={`flex min-h-7 items-center gap-1 rounded-md border px-2.5 py-1 text-[11px] font-medium transition ${
                  captionsEnabled
                    ? 'border-rose-500/60 bg-rose-500/15 dark:bg-rose-500/20 text-rose-800 dark:text-rose-200 font-semibold'
                    : 'border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:text-slate-950 dark:hover:text-white'
                }`}
              >
                <Captions className="h-3.5 w-3.5" aria-hidden="true" />
                <span>WebVTT {captionsEnabled ? 'ON' : 'OFF'}</span>
              </button>
            </Tooltip>
          )}
        </div>
      </div>

      <div role="status" aria-live="polite" aria-atomic="true" className="sr-only">
        {trackSrc ? `WebVTT captions ${captionsEnabled ? 'enabled' : 'disabled'}.` : ''}
      </div>

      {/* Player Surface */}
      <div className="my-4 flex flex-1 flex-col items-center justify-center">
        {audioMode ? (
          <div className="w-full max-w-xl rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/90 p-6 shadow-xl">
            <div className="mb-4 flex items-center justify-between">
              <div className="flex items-center gap-2 text-xs font-medium text-rose-700 dark:text-rose-300">
                <Volume2 className="h-4 w-4" aria-hidden="true" />
                <span>HTML5 Archival Audio Stream</span>
              </div>
              <span className="font-mono text-[10px] text-slate-600 dark:text-slate-400">
                Synced with timeline playhead
              </span>
            </div>
            <audio
              ref={(node) => {
                mediaRef.current = node;
              }}
              key={item.media.sourceUrl}
              aria-label={`Archival audio player: ${item.title}`}
              controls
              crossOrigin="anonymous"
              onLoadedMetadata={handleLoadedMetadata}
              onTimeUpdate={handleTimeUpdate}
              className="w-full"
            >
              <source src={item.media.sourceUrl} type={item.media.mimeType || undefined} />
              {trackSrc && (
                <track kind="captions" src={trackSrc} srcLang="en" label="English" default />
              )}
            </audio>
          </div>
        ) : (
          <div className="relative w-full max-w-2xl overflow-hidden rounded-xl border border-slate-200 dark:border-slate-800 bg-black shadow-2xl">
            <video
              ref={(node) => {
                mediaRef.current = node;
              }}
              key={item.media.sourceUrl}
              aria-label={`Archival video player: ${item.title}`}
              controls
              crossOrigin="anonymous"
              poster={item.media.posterUrl}
              onLoadedMetadata={handleLoadedMetadata}
              onTimeUpdate={handleTimeUpdate}
              className="max-h-[340px] w-full object-contain bg-black"
            >
              <source src={item.media.sourceUrl} type={item.media.mimeType || 'video/mp4'} />
              {trackSrc && (
                <track kind="captions" src={trackSrc} srcLang="en" label="English" default />
              )}
            </video>
          </div>
        )}

        {/* Active WebVTT Caption Readout */}
        {captionsEnabled && cues.length > 0 && (
          <div
            role="region"
            aria-label="Synchronized WebVTT transcript"
            className="mt-4 w-full max-w-2xl rounded-xl border border-slate-200 dark:border-slate-800/90 bg-white/90 dark:bg-slate-900/80 p-3.5 shadow-sm"
          >
            <div className="mb-2 flex items-center justify-between text-[10px] font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300">
              <span>Synchronized WebVTT Transcript</span>
              <span className="text-indigo-700 dark:text-indigo-300">Playhead Linked</span>
            </div>
            <div className="space-y-1.5">
              {cues.map((cue, idx) => {
                const isCurrent = activeCue === cue;
                return (
                  <button
                    key={idx}
                    type="button"
                    aria-current={isCurrent ? 'true' : undefined}
                    aria-label={`Jump to ${fmtTime(cue.start)}: ${cue.text}`}
                    onClick={() => {
                      if (mediaRef.current) {
                        mediaRef.current.currentTime = cue.start;
                      }
                    }}
                    className={`flex min-h-8 w-full items-start gap-2.5 rounded-lg px-2.5 py-1.5 text-left text-xs transition ${
                      isCurrent
                        ? 'bg-indigo-500/15 dark:bg-indigo-500/20 text-indigo-950 dark:text-white font-semibold border border-indigo-500/50'
                        : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/70 hover:text-slate-950 dark:hover:text-white border border-transparent'
                    }`}
                  >
                    <span className="mt-0.5 shrink-0 font-mono text-[10px] text-indigo-700 dark:text-indigo-300">
                      {fmtTime(cue.start)}
                    </span>
                    <span className="leading-relaxed">{cue.text}</span>
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Summary Footer */}
      {item.summary && (
        <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-400 border-t border-slate-200 dark:border-slate-800/80 pt-3">
          {item.summary}
        </p>
      )}
    </div>
  );
};
