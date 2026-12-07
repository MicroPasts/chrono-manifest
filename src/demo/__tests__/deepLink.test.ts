// @vitest-environment node
import { describe, expect, it } from 'vitest';
import {
  buildDeepLinkUrl,
  getPresetSlug,
  parseDeepLinkBoot,
  resolvePresetKey,
  resolvePresetKeyFromDatasetId,
} from '../deepLink';

describe('Standalone Deep Linking (deepLink.ts)', () => {
  it('resolves camelCase, kebab-case, snake_case, and short preset aliases', () => {
    expect(resolvePresetKey('historic-england')).toBe('historicEngland');
    expect(resolvePresetKey('historicEngland')).toBe('historicEngland');
    expect(resolvePresetKey('HE')).toBe('historicEngland');
    expect(resolvePresetKey('british-museum')).toBe('britishMuseum');
    expect(resolvePresetKey('bm')).toBe('britishMuseum');
    expect(resolvePresetKey('museum-atlas')).toBe('museumAtlas');
    expect(resolvePresetKey('pas')).toBe('museumAtlas');
    expect(resolvePresetKey('iiif-wkt')).toBe('iiifWkt');
    expect(resolvePresetKey('linked-art')).toBe('linkedArt');
    expect(resolvePresetKey('unknown-slug')).toBeNull();

    expect(getPresetSlug('historicEngland')).toBe('historic-england');
    expect(getPresetSlug('britishMuseum')).toBe('british-museum');
    expect(resolvePresetKeyFromDatasetId('historic-england-heritage-timeline')).toBe('historicEngland');
  });

  it('boots directly into a deep-linked preset, item, drawer, and read-only ingest lockdown', () => {
    const boot = parseDeepLinkBoot(
      '?preset=british-museum&item=bm-03-rosetta-stone-iiif&ingest=0&export=0&drawer=1&theme=light',
    );

    expect(boot.hasExplicitDeepLink).toBe(true);
    expect(boot.activePresetKey).toBe('britishMuseum');
    expect(boot.props.initialItemId).toBe('bm-03-rosetta-stone-iiif');
    expect(boot.props.showIngest).toBe(false);
    expect(boot.props.showExport).toBe(false);
    expect(boot.props.initialDrawerOpen).toBe(true);
    expect(boot.props.initialTheme).toBe('light');
    expect((boot.props.initialData as { id?: string }).id).toBe('british-museum-history-timeline');
  });

  it('supports hash-encoded deep links (#preset=historic-england&item=...) as fallback', () => {
    const boot = parseDeepLinkBoot(
      '',
      '#preset=historic-england&item=he-04-raf-stonehenge-aerial-iiif&disableIngest=1',
    );

    expect(boot.hasExplicitDeepLink).toBe(true);
    expect(boot.activePresetKey).toBe('historicEngland');
    expect(boot.props.initialItemId).toBe('he-04-raf-stonehenge-aerial-iiif');
    expect(boot.props.disableIngest).toBe(true);
  });

  it('builds shareable deep-link URLs preserving flags while updating preset, item, and light/dark theme', () => {
    const next = buildDeepLinkUrl({
      currentHref: 'https://micropasts.github.io/chrono-manifest/?theme=dark&ingest=0&timeline=bm',
      presetKey: 'historicEngland',
      itemId: 'he-04-raf-stonehenge-aerial-iiif',
      theme: 'light',
      clearRemoteUrl: true,
    });

    const parsed = new URL(next);
    expect(parsed.searchParams.get('preset')).toBe('historic-england');
    expect(parsed.searchParams.get('item')).toBe('he-04-raf-stonehenge-aerial-iiif');
    expect(parsed.searchParams.get('theme')).toBe('light');
    expect(parsed.searchParams.get('ingest')).toBe('0');
    expect(parsed.searchParams.get('timeline')).toBeNull();

    // Toggling back to dark updates ?theme=dark while clearing preset removes ?preset=
    const custom = buildDeepLinkUrl({
      currentHref: next,
      presetKey: null,
      itemId: 'custom-1',
      theme: 'dark',
    });
    expect(new URL(custom).searchParams.get('preset')).toBeNull();
    expect(new URL(custom).searchParams.get('item')).toBe('custom-1');
    expect(new URL(custom).searchParams.get('theme')).toBe('dark');
  });
});
