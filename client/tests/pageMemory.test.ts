import { afterEach, beforeEach, expect, it, vi } from 'vitest';

import { clearLastPage, isPageView, loadLastPage, saveLastPage } from '@/utils/pageMemory';

const contents = new Map<string, string>();
const localStorage = {
  getItem: (key: string) => contents.get(key) ?? null,
  setItem: (key: string, value: string) => void contents.set(key, value),
  removeItem: (key: string) => void contents.delete(key),
};

beforeEach(() => {
  contents.clear();
  vi.stubGlobal('localStorage', localStorage);
});

afterEach(() => {
  vi.unstubAllGlobals();
});

it('remembers the page the user was on', () => {
  saveLastPage('flower');

  expect(contents.get('mxu-last-page')).toBe('flower');
  expect(loadLastPage()).toBe('flower');
});

it('returns null when nothing was remembered', () => {
  expect(loadLastPage()).toBeNull();
});

it('ignores page names that no longer exist', () => {
  contents.set('mxu-last-page', 'removed-page');

  expect(loadLastPage()).toBeNull();
});

it('accepts every declared root page', () => {
  for (const page of ['main', 'settings', 'crop', 'album'] as const) {
    saveLastPage(page);
    expect(loadLastPage()).toBe(page);
  }
});

it('rejects values that are not page names', () => {
  expect(isPageView('main')).toBe(true);
  expect(isPageView('removed-page')).toBe(false);
  expect(isPageView(undefined)).toBe(false);
  expect(isPageView(null)).toBe(false);
});

it('forgets the page on request', () => {
  saveLastPage('statistics');
  clearLastPage();

  expect(loadLastPage()).toBeNull();
});

it('degrades quietly without localStorage', () => {
  vi.unstubAllGlobals();

  expect(loadLastPage()).toBeNull();
  expect(() => saveLastPage('main')).not.toThrow();
  expect(() => clearLastPage()).not.toThrow();
});
