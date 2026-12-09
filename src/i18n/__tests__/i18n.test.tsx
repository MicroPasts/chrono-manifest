import React from 'react';
import { describe, expect, it, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { ChronoManifest } from '../../App';
import {
  BUILTIN_CHRONO_LOCALES,
  CHRONO_LOCALE_STORAGE_KEY,
  formatMessage,
  getLocaleDirection,
  getRegisteredLocales,
  normalizeLocaleCode,
  registerLocale,
  resolveMessages,
} from '../index';
import { en } from '../locales/en';

describe('ChronoManifest i18n & RTL', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('ships all 10 built-in locales with complete key parity against English', () => {
    const enKeys = Object.keys(en).sort();
    expect(BUILTIN_CHRONO_LOCALES).toEqual(['en', 'fr', 'de', 'es', 'it', 'cy', 'ar', 'nl', 'pt', 'el']);

    for (const code of BUILTIN_CHRONO_LOCALES) {
      const msgs = resolveMessages(code);
      expect(Object.keys(msgs).sort()).toEqual(enKeys);
      for (const key of enKeys) {
        expect(msgs[key as keyof typeof en].trim().length).toBeGreaterThan(0);
      }
    }
  });

  it('sets RTL direction for Arabic and LTR for European/Welsh locales', () => {
    expect(getLocaleDirection('ar')).toBe('rtl');
    expect(getLocaleDirection('en')).toBe('ltr');
    expect(getLocaleDirection('cy')).toBe('ltr');
    expect(getLocaleDirection('el')).toBe('ltr');
  });

  it('normalizes BCP-47 region tags and supports runtime registerLocale()', () => {
    expect(normalizeLocaleCode('fr-CA')).toBe('fr');
    expect(normalizeLocaleCode('cy_GB')).toBe('cy');
    expect(normalizeLocaleCode('ar-EG')).toBe('ar');
    expect(normalizeLocaleCode('xx-ZZ')).toBeNull();

    registerLocale(
      'ga',
      { 'header.ingestData': 'Iompórtáil Sonraí' },
      { label: 'Irish', nativeLabel: 'Gaeilge', dir: 'ltr' },
    );

    const resolved = resolveMessages('ga');
    expect(resolved['header.ingestData']).toBe('Iompórtáil Sonraí');
    // Unspecified keys fall back cleanly to English
    expect(resolved['header.exportJson']).toBe(en['header.exportJson']);
    expect(getRegisteredLocales().some((l) => l.code === 'ga')).toBe(true);
  });

  it('interpolates placeholders cleanly via formatMessage()', () => {
    expect(formatMessage(resolveMessages('fr')['header.recordsCount'], { count: 42 })).toBe('42 notices');
    expect(formatMessage(resolveMessages('cy')['header.recordsCount'], { count: 7 })).toBe('7 cofnod');
  });

  it('renders Welsh (cy) and Arabic RTL (ar) UI and switches locales interactively', () => {
    const onLocaleChange = vi.fn();
    const { container } = render(
      <ChronoManifest
        initialLocale="cy"
        fullViewport={false}
        onLocaleChange={onLocaleChange}
      />,
    );

    const root = container.querySelector('.chrono-manifest-root');
    expect(root).toHaveAttribute('lang', 'cy');
    expect(root).toHaveAttribute('dir', 'ltr');
    expect(screen.getAllByText('Mewnforio Data').length).toBeGreaterThan(0);

    const select = screen.getByLabelText('Dewis iaith y rhyngwyneb') as HTMLSelectElement;
    expect(select.value).toBe('cy');

    fireEvent.change(select, { target: { value: 'ar' } });

    expect(onLocaleChange).toHaveBeenCalledWith('ar');
    expect(root).toHaveAttribute('lang', 'ar');
    expect(root).toHaveAttribute('dir', 'rtl');
    expect(window.localStorage.getItem(CHRONO_LOCALE_STORAGE_KEY)).toBe('ar');
    expect(screen.getAllByText('استيراد البيانات').length).toBeGreaterThan(0);
  });

  it('supports per-instance messages overrides', () => {
    render(
      <ChronoManifest
        initialLocale="en"
        fullViewport={false}
        messages={{ 'header.ingestData': 'Import Catalogue' }}
      />,
    );

    expect(screen.getAllByText('Import Catalogue').length).toBeGreaterThan(0);
  });
});
