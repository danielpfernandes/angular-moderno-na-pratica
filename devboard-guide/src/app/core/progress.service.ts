import { effect, inject, Injectable } from '@angular/core';
import { PROGRESS_STORAGE_KEY, ProgressRecord } from './models/lesson.model';
import { LessonTrailService } from './lesson-trail.service';

// CONCEITO: service de persistência usando effect() — "push-to-storage" pattern.
// effect() roda toda vez que o signal lido dentro dele (progress) muda.
// Não há subscribe manual — o Angular agenda o efeito automaticamente.
// trade-off: effect() dispara para QUALQUER mudança no progress, mesmo de campo não alterado.
// Aceitável aqui porque serializar JSON é barato.
@Injectable({ providedIn: 'root' })
export class ProgressService {
  private readonly trail = inject(LessonTrailService);

  constructor() {
    this.#restoreFromStorage();

    // CONCEITO: effect() — código imperativo que reage a mudanças de signal.
    // Diferente de computed(): effect() tem efeitos colaterais (localStorage.setItem).
    // Não retorna valor. Executa após o Angular processar mudanças.
    effect(() => {
      try {
        const data = JSON.stringify(this.trail.progress());
        localStorage.setItem(PROGRESS_STORAGE_KEY, data);
      } catch {
        // Degradação graceful: localStorage desabilitado (modo privado, quota cheia)
        // O progresso existe apenas em memória para esta sessão.
      }
    });
  }

  #restoreFromStorage(): void {
    try {
      const raw = localStorage.getItem(PROGRESS_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as ProgressRecord;
        this.trail.writableProgress.set(parsed);
      }
    } catch {
      // JSON inválido ou localStorage bloqueado — começa do zero
    }
  }
}
