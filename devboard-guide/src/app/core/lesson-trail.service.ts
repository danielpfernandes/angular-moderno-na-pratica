import { computed, Injectable, signal } from '@angular/core';
import { Lesson, LessonProgress, LessonStatus, ProgressRecord } from './models/lesson.model';
import { LESSONS } from './lessons.registry';

// CONCEITO: service signal-first — estado público como readonly Signal + métodos de mutação explícitos.
// Vantagem sobre BehaviorSubject: sem subscribe/unsubscribe, sem memory leak, CD automático.
// trade-off: signals são síncronos; para operações async, use resource() ou effect().
@Injectable({ providedIn: 'root' })
export class LessonTrailService {
  // Lista estática — exposta como signal para que computed() possa derivar dela
  readonly lessons = signal<readonly Lesson[]>(LESSONS);

  // Estado mutável — armazenado como Record<id, progress> para acesso O(1)
  // CONCEITO: signal() writable vs readonly — _progress é mutável internamente,
  //           progress é a versão readonly exposta para os consumidores.
  private readonly _progress = signal<ProgressRecord>({});
  readonly progress = this._progress.asReadonly();

  // computed() — derivações puras sem efeitos colaterais
  readonly completedCount = computed(() =>
    Object.values(this._progress()).filter(p => p.status === 'completed').length
  );

  readonly isTrailComplete = computed(() =>
    this.completedCount() === this.lessons().length
  );

  // Acesso interno ao signal mutável (usado pelo ProgressService)
  get writableProgress() {
    return this._progress;
  }

  lessonById(id: string): Lesson | undefined {
    return this.lessons().find(l => l.id === id);
  }

  prevLesson(id: string): Lesson | undefined {
    const lessons = this.lessons();
    const idx = lessons.findIndex(l => l.id === id);
    return idx > 0 ? lessons[idx - 1] : undefined;
  }

  nextLesson(id: string): Lesson | undefined {
    const lessons = this.lessons();
    const idx = lessons.findIndex(l => l.id === id);
    return idx >= 0 && idx < lessons.length - 1 ? lessons[idx + 1] : undefined;
  }

  progressFor(id: string): LessonProgress {
    return this._progress()[id] ?? {
      lessonId: id,
      status: 'not_started' as LessonStatus,
      lastVisitedAt: '',
    };
  }

  markInProgress(id: string): void {
    const current = this.progressFor(id);
    // Não regride status — concluída permanece concluída
    if (current.status === 'not_started') {
      this._updateProgress(id, 'in_progress');
    }
  }

  markCompleted(id: string): void {
    this._updateProgress(id, 'completed');
  }

  private _updateProgress(id: string, status: LessonStatus): void {
    this._progress.update(rec => ({
      ...rec,
      [id]: { lessonId: id, status, lastVisitedAt: new Date().toISOString() },
    }));
  }
}
