import { TestBed } from '@angular/core/testing';
import { provideZonelessChangeDetection } from '@angular/core';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { FavoritesService } from '../../core/favorites.service';
import { FAVORITES_STORAGE_KEY, FavoriteRepo } from '../../core/models/favorite.model';
import { GitHubRepository } from '../../core/models/github.model';

const makeRepo = (id: number): GitHubRepository => ({
  id,
  name: `repo-${id}`,
  full_name: `owner/repo-${id}`,
  description: null,
  html_url: `https://github.com/owner/repo-${id}`,
  stargazers_count: id * 100,
  language: 'TypeScript',
  owner: { login: 'owner', avatar_url: '' },
  updated_at: '2026-06-16T10:00:00Z',
});

const makeFavorite = (id: number): FavoriteRepo => ({
  id,
  name: `repo-${id}`,
  full_name: `owner/repo-${id}`,
  html_url: `https://github.com/owner/repo-${id}`,
  starredAt: '2026-06-16T10:00:00.000Z',
});

describe('FavoritesService — Aula 8 DI & Services', () => {
  beforeEach(() => {
    vi.spyOn(Storage.prototype, 'getItem').mockReturnValue(null);
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => undefined);

    TestBed.configureTestingModule({
      providers: [provideZonelessChangeDetection()],
    });
  });

  afterEach(() => {
    vi.restoreAllMocks();
    TestBed.resetTestingModule();
  });

  it('add appends to favorites', () => {
    const service = TestBed.inject(FavoritesService);

    service.add(makeRepo(1));

    expect(service.favorites()).toHaveLength(1);
    expect(service.favorites()[0]?.full_name).toBe('owner/repo-1');
  });

  it('remove removes by id', () => {
    const service = TestBed.inject(FavoritesService);

    service.add(makeRepo(1));
    service.add(makeRepo(2));
    service.remove(1);

    expect(service.favorites().map(f => f.id)).toEqual([2]);
  });

  it('toggle adds then removes then adds', () => {
    const service = TestBed.inject(FavoritesService);
    const repo = makeRepo(1);

    service.toggle(repo);
    expect(service.isFavorite(1)).toBe(true);

    service.toggle(repo);
    expect(service.isFavorite(1)).toBe(false);

    service.toggle(repo);
    expect(service.isFavorite(1)).toBe(true);
    expect(service.favorites()).toHaveLength(1);
  });

  it('favorites signal updates synchronously', () => {
    const service = TestBed.inject(FavoritesService);

    expect(service.count()).toBe(0);
    service.add(makeRepo(1));

    expect(service.count()).toBe(1);
    expect(service.favorites()[0]?.id).toBe(1);
  });

  it('localStorage is called after add', () => {
    const service = TestBed.inject(FavoritesService);

    service.add(makeRepo(1));
    TestBed.flushEffects();

    expect(localStorage.setItem).toHaveBeenCalledWith(
      FAVORITES_STORAGE_KEY,
      expect.stringContaining('owner/repo-1')
    );
  });

  it('graceful when localStorage.setItem throws', () => {
    vi.mocked(localStorage.setItem).mockImplementation(() => {
      throw new Error('storage blocked');
    });
    const service = TestBed.inject(FavoritesService);

    expect(() => {
      service.add(makeRepo(1));
      TestBed.flushEffects();
    }).not.toThrow();

    expect(service.isFavorite(1)).toBe(true);
  });

  it('initial load from localStorage on construction', () => {
    const stored = [makeFavorite(42)];
    vi.mocked(localStorage.getItem).mockReturnValue(JSON.stringify(stored));

    const service = TestBed.inject(FavoritesService);

    expect(localStorage.getItem).toHaveBeenCalledWith(FAVORITES_STORAGE_KEY);
    expect(service.favorites()).toEqual(stored);
    expect(service.isFavorite(42)).toBe(true);
  });
});
