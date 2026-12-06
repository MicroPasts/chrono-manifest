import React, { useEffect, useRef, useState } from 'react';
import {
  defineGlbModelViewer,
  type GlbModelViewerElement,
} from '@micropasts/glb-model-viewer/web-component';
import type { Paradata } from '@micropasts/glb-model-viewer';
import { Box, Eye, Grid3x3, Sun } from 'lucide-react';
import type { AppTheme, TimelineItem } from '../../types';
import { onChronoSelect } from '../../events';

defineGlbModelViewer();

interface GlbStagePaneProps {
  item: TimelineItem | null;
  visible: boolean;
  theme: AppTheme;
}

type CameraPreset = 'top' | 'iso' | 'front';

export const GlbStagePane: React.FC<GlbStagePaneProps> = ({ item, visible, theme }) => {
  const wrapperRef = useRef<HTMLDivElement | null>(null);
  const viewerElRef = useRef<GlbModelViewerElement | null>(null);
  const themeRef = useRef<AppTheme>(theme);
  themeRef.current = theme;

  const [activePreset, setActivePreset] = useState<CameraPreset>('iso');
  const [wireframeOn, setWireframeOn] = useState<boolean>(false);
  const [studioLightBoost, setStudioLightBoost] = useState<boolean>(false);
  const [modelStats, setModelStats] = useState<{ triangles?: number; vertices?: number } | null>(
    null,
  );
  const [active3dItem, setActive3dItem] = useState<TimelineItem | null>(
    item?.media.type === '3d' ? item : null,
  );

  // Helper to locate and invoke exposed controls inside <glb-model-viewer> shadow DOM
  const clickShadowControl = (matchers: RegExp[]): boolean => {
    const el = viewerElRef.current;
    const shadow = el?.shadowRoot;
    if (!shadow) return false;

    const buttons = Array.from(shadow.querySelectorAll('button'));
    for (const matcher of matchers) {
      const target = buttons.find((btn) => {
        const label = [
          btn.getAttribute('aria-label') || '',
          btn.getAttribute('title') || '',
          btn.textContent || '',
        ]
          .join(' ')
          .trim();
        return matcher.test(label);
      });
      if (target) {
        target.click();
        return true;
      }
    }
    return false;
  };

  const handleCameraPreset = (preset: CameraPreset) => {
    setActivePreset(preset);
    if (preset === 'top') {
      clickShadowControl([/\btop\b/i]);
    } else if (preset === 'iso') {
      clickShadowControl([/\biso/i, /isometric/i]);
    } else {
      // Detail / Front close view
      clickShadowControl([/\bfront\b/i, /\bside\b/i, /\bdetail\b/i]);
    }
  };

  const handleToggleWireframe = () => {
    setWireframeOn((prev) => !prev);
    clickShadowControl([/wireframe/i]);
  };

  const handleToggleLighting = () => {
    const next = !studioLightBoost;
    setStudioLightBoost(next);
    const shadow = viewerElRef.current?.shadowRoot;
    if (!shadow) return;
    // Try toggling shading mode or adjusting exposure slider inside the viewer's shadow DOM
    const rangeInputs = Array.from(shadow.querySelectorAll<HTMLInputElement>('input[type="range"]'));
    const exposureSlider = rangeInputs.find((inp) =>
      /exposure|light|intensity/i.test(
        `${inp.getAttribute('aria-label') || ''} ${inp.getAttribute('title') || ''} ${inp.name || ''}`,
      ),
    );
    if (exposureSlider) {
      const nextVal = next ? '1.6' : '1.0';
      const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')?.set;
      setter?.call(exposureSlider, nextVal);
      exposureSlider.dispatchEvent(new Event('input', { bubbles: true }));
      exposureSlider.dispatchEvent(new Event('change', { bubbles: true }));
    } else {
      clickShadowControl([/relief|sculpt|pbr|light/i]);
    }
  };

  const applyItemToElement = (target: TimelineItem) => {
    if (target.media.type !== '3d') return;
    setActive3dItem(target);
    setModelStats(null);
    setWireframeOn(false);
    setActivePreset('iso');

    const el = viewerElRef.current;
    if (!el) return;

    const paradata = (target.raw?.paradata as Paradata | undefined) ?? {
      title: target.title,
      recordId: target.id,
      objectMetadata: [
        { label: 'Date', value: target.displayDate },
        ...(target.location
          ? [
              {
                label: 'Coordinates',
                value: `${target.location.lat.toFixed(4)}, ${target.location.lng.toFixed(4)}`,
              },
            ]
          : []),
      ],
      labNotes: target.summary || undefined,
    };

    const knownMaxDimensionMm =
      typeof target.raw?.knownMaxDimensionMm === 'number'
        ? target.raw.knownMaxDimensionMm
        : null;

    el.setAttribute('model-url', target.media.sourceUrl);
    el.props = {
      modelUrl: target.media.sourceUrl,
      title: target.title,
      subtitle: target.displayDate,
      badge: '3D GLB',
      initialTheme: themeRef.current,
      initialBackground: themeRef.current === 'dark' ? '#090d16' : '#e2e8f0',
      showHeader: true,
      showBottomToolbar: true,
      showScaleBar: true,
      showReferenceObjects: true,
      showParadata: true,
      showTelemetry: true,
      showThemeToggle: false,
      enableMeasure: true,
      enableCalibrate: true,
      enableExport: true,
      enableFullscreen: true,
      knownMaxDimensionMm,
      desktopRailControls: true,
      paradata,
      logo: {
        src: 'https://micropasts.org/static/a6f6fbeb8c296b607de13a09a47603a7/cbcd2/MP_SOCIALMEDIA.webp',
        alt: 'MicroPasts',
        href: 'https://micropasts.org/',
        width: 36,
        height: 36,
      },
      onLoad: (stats) => {
        setModelStats({ triangles: stats.triangles, vertices: stats.vertices });
      },
    };
  };

  // Mount custom element once inside wrapper and bind ResizeObserver
  useEffect(() => {
    const wrapper = wrapperRef.current;
    if (!wrapper) return;

    const el = document.createElement('glb-model-viewer') as GlbModelViewerElement;
    el.style.width = '100%';
    el.style.height = '100%';
    el.style.display = 'block';
    wrapper.appendChild(el);
    viewerElRef.current = el;

    if (item && item.media.type === '3d') {
      applyItemToElement(item);
    }

    const ro = new ResizeObserver(() => {
      window.dispatchEvent(new Event('resize'));
    });
    ro.observe(wrapper);

    return () => {
      ro.disconnect();
      if (viewerElRef.current === el) {
        viewerElRef.current = null;
      }
      // Hide immediately, then remove asynchronously so <glb-model-viewer>'s
      // internal disconnectedCallback() -> reactRoot.unmount() never executes
      // synchronously during a parent React render/commit (e.g. StrictMode).
      el.style.display = 'none';
      window.setTimeout(() => {
        if (el.isConnected) {
          el.remove();
        }
      }, 0);
    };
  }, []);

  // Wire directly to chronomanifest:select event bus
  useEffect(() => {
    return onChronoSelect(({ item: selected }) => {
      if (selected.media.type === '3d') {
        applyItemToElement(selected);
      }
    });
  }, []);

  // Sync <glb-model-viewer> theme when ChronoManifest theme toggles
  const prevThemeRef = useRef<AppTheme>(theme);
  useEffect(() => {
    if (prevThemeRef.current === theme) return;
    prevThemeRef.current = theme;
    const el = viewerElRef.current;
    if (el && active3dItem) {
      el.props = {
        ...el.props,
        initialTheme: theme,
        initialBackground: theme === 'dark' ? '#090d16' : '#e2e8f0',
      };
      clickShadowControl([/theme|dark mode|light mode/i]);
    }
  }, [theme]);

  // Re-apply when item changes or when switching from hidden -> visible (trigger canvas resize!)
  useEffect(() => {
    if (visible && item && item.media.type === '3d') {
      if (active3dItem?.id !== item.id || active3dItem?.media.sourceUrl !== item.media.sourceUrl) {
        applyItemToElement(item);
      }
      // Ensure Three.js WebGL canvas resizes cleanly after becoming visible
      requestAnimationFrame(() => {
        window.dispatchEvent(new Event('resize'));
        setTimeout(() => window.dispatchEvent(new Event('resize')), 120);
      });
    }
  }, [item?.id, item?.media.sourceUrl, visible]);

  return (
    <div
      className={`relative h-full w-full flex-col bg-slate-100 dark:bg-slate-950 ${visible ? 'flex' : 'hidden'}`}
      aria-hidden={!visible}
    >
      {/* Docked Camera Presets & Wireframe / Lighting Controls (sits cleanly above the viewer TopBar & Logo) */}
      <div className="shrink-0 flex flex-wrap items-center gap-1.5 border-b border-slate-200 dark:border-slate-800/90 bg-white dark:bg-slate-950 px-3 py-1.5 transition-colors">
        <div className="flex items-center rounded-lg border border-slate-300 dark:border-slate-700/80 bg-slate-100 dark:bg-slate-900/90 p-0.5">
          <span className="flex items-center gap-1 px-2 text-[10px] font-semibold uppercase tracking-wider text-violet-700 dark:text-violet-300">
            <Eye className="h-3 w-3" />
            Camera
          </span>
          {(
            [
              { id: 'top', label: 'Top' },
              { id: 'iso', label: 'Isometric' },
              { id: 'front', label: 'Detail' },
            ] as Array<{ id: CameraPreset; label: string }>
          ).map((preset) => (
            <button
              key={preset.id}
              type="button"
              onClick={() => handleCameraPreset(preset.id)}
              className={`rounded-md px-2 py-0.5 text-[11px] font-medium transition ${
                activePreset === preset.id
                  ? 'bg-violet-600 text-white shadow-sm'
                  : 'text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-800 hover:text-slate-950 dark:hover:text-white'
              }`}
            >
              {preset.label}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={handleToggleWireframe}
          title="Toggle mesh wireframe overlay"
          className={`flex items-center gap-1 rounded-lg border px-2.5 py-1 text-[11px] font-medium transition ${
            wireframeOn
              ? 'border-violet-500 bg-violet-600 text-white'
              : 'border-slate-300 dark:border-slate-700/80 bg-slate-100 dark:bg-slate-900/90 text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-800 hover:text-slate-950 dark:hover:text-white'
          }`}
        >
          <Grid3x3 className="h-3.5 w-3.5" />
          Wireframe
        </button>

        <button
          type="button"
          onClick={handleToggleLighting}
          title="Toggle high-contrast studio lighting"
          className={`flex items-center gap-1 rounded-lg border px-2.5 py-1 text-[11px] font-medium transition ${
            studioLightBoost
              ? 'border-amber-500 bg-amber-600 text-white'
              : 'border-slate-300 dark:border-slate-700/80 bg-slate-100 dark:bg-slate-900/90 text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-800 hover:text-slate-950 dark:hover:text-white'
          }`}
        >
          <Sun className="h-3.5 w-3.5" />
          {studioLightBoost ? 'Lighting: Bright' : 'Lighting: Studio'}
        </button>

        {modelStats?.triangles != null && (
          <div className="ml-auto hidden sm:flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-900/80 px-2.5 py-1 font-mono text-[10px] text-slate-600 dark:text-slate-300">
            <Box className="h-3 w-3 text-violet-600 dark:text-violet-400" />
            <span>{modelStats.triangles.toLocaleString()} tris</span>
          </div>
        )}
      </div>

      {/* MicroPasts <glb-model-viewer> Web Component Mount */}
      <div ref={wrapperRef} className="min-h-0 flex-1 w-full" />
    </div>
  );
};
