import { TestBed } from '@angular/core/testing';
import { provideZonelessChangeDetection } from '@angular/core';
import { describe, it, expect, beforeEach, vi, afterEach } from 'vitest';
import { FavoritesService } from './favorites.service';
import { GitHubRepository } from './models/github.model';

const makeRepo = (id: number): GitHubRepository => ({
  id,
  name: `repo-${id}`,
  full_name: `owner/repo-${id}`,
  description: null,
  html_url: `https://github.com/owner/repo-${id}`,
  stargazers_count: 0,
  language: null,
  owner: { login: 'owner', avatar_url: '' },
  updated_at: new Date().toISOString(),
});

describe('FavoritesService', () => {
  let service: FavoritesService;

  beforeEach(() => {
    // Node.js 22 expõe localStorage como undefined sem --localstorage-file;
    // o mock de getItem abaixo já garante isolamento — clear() é redundante aqui.
    vi.spyOn(Storage.prototype, 'setItem');
    vi.spyOn(Storage.prototype, 'getItem').mockReturnValue(null);

    TestBed.configureTestingModule({
      providers: [provideZonelessChangeDetection()],
    });
    service = TestBed.inject(FavoritesService);
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('inicia sem favoritos', () => {
    expect(service.favorites()).toHaveLength(0);
    expect(service.count()).toBe(0);
  });

  it('toggle adiciona repositório como favorito', () => {
    const repo = makeRepo(1);
    service.toggle(repo);
    expect(service.isFavorite(1)).toBe(true);
    expect(service.count()).toBe(1);
  });

  it('add adiciona repositório como favorito', () => {
    service.add(makeRepo(1));
    expect(service.isFavorite(1)).toBe(true);
    expect(service.count()).toBe(1);
  });

  it('add é idempotente para o mesmo repositório', () => {
    const repo = makeRepo(1);
    service.add(repo);
    service.add(repo);
    expect(service.favorites()).toHaveLength(1);
  });

  it('toggle remove favorito já existente', () => {
    const repo = makeRepo(1);
    service.toggle(repo);
    service.toggle(repo);
    expect(service.isFavorite(1)).toBe(false);
    expect(service.count()).toBe(0);
  });

  it('remove apaga favorito por id', () => {
    service.toggle(makeRepo(1));
    service.toggle(makeRepo(2));
    service.remove(1);
    expect(service.isFavorite(1)).toBe(false);
    expect(service.isFavorite(2)).toBe(true);
  });

  it('isFavorite retorna false para id desconhecido', () => {
    expect(service.isFavorite(99)).toBe(false);
  });

  it('favorito adicionado tem starredAt no formato ISO', () => {
    service.toggle(makeRepo(1));
    const fav = service.favorites()[0]!;
    expect(fav.starredAt).toMatch(/^\d{4}-\d{2}-\d{2}T/);
  });
});
