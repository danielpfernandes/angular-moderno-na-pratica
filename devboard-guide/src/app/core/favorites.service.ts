import { computed, effect, inject, Injectable, signal } from '@angular/core';
import { FAVORITES_STORAGE_KEY, FavoriteRepo } from './models/favorite.model';
import { GitHubRepository } from './models/github.model';

// CONCEITO: service signal-first com persistência via effect().
// Padrão idêntico ao ProgressService: carregar localStorage no construtor,
// effect() para salvar ao sair — sem BehaviorSubject, sem subscribe, sem leak.
// trade-off: WritableSignal<readonly FavoriteRepo[]> serializa o array inteiro no localStorage
// a cada mudança. Aceitável até ~500 favoritos; escalaria para um Record<id, FavoriteRepo> após.
@Injectable({ providedIn: 'root' })
export class FavoritesService {
  private readonly _favorites = signal<readonly FavoriteRepo[]>([]);

  readonly favorites = this._favorites.asReadonly();

  readonly count = computed(() => this._favorites().length);

  constructor() {
    this.#restoreFromStorage();

    effect(() => {
      try {
        localStorage.setItem(FAVORITES_STORAGE_KEY, JSON.stringify(this._favorites()));
      } catch {
        // Degradação graceful: localStorage bloqueado — favoritos existem apenas em memória
      }
    });
  }

  isFavorite(repoId: number): boolean {
    return this._favorites().some(f => f.id === repoId);
  }

  add(repo: GitHubRepository): void {
    if (this.isFavorite(repo.id)) {
      return;
    }

    const entry: FavoriteRepo = {
      id: repo.id,
      name: repo.name,
      full_name: repo.full_name,
      html_url: repo.html_url,
      starredAt: new Date().toISOString(),
    };

    this._favorites.update(list => [...list, entry]);
  }

  toggle(repo: GitHubRepository): void {
    if (this.isFavorite(repo.id)) {
      this.remove(repo.id);
      return;
    }

    this.add(repo);
  }

  remove(repoId: number): void {
    this._favorites.update(list => list.filter(f => f.id !== repoId));
  }

  #restoreFromStorage(): void {
    try {
      const raw = localStorage.getItem(FAVORITES_STORAGE_KEY);
      if (raw) {
        this._favorites.set(JSON.parse(raw) as FavoriteRepo[]);
      }
    } catch {
      // JSON corrompido — começa vazio
    }
  }
}
