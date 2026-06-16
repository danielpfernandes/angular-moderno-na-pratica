// CONCEITO: signal() — estado reativo primitivo sem Observable
// CONCEITO: computed() — derivação pura, sem efeitos colaterais
// CONCEITO: effect() — lógica imperativa em resposta a mudanças de signal
// CONCEITO: linkedSignal() — signal derivado que pode ser sobrescrito
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  inject,
  linkedSignal,
  OnInit,
  signal,
} from '@angular/core';
import { ConceptLessonComponent } from '../../shared/components/concept-lesson/concept-lesson.component';
import { LessonNavComponent } from '../../shared/components/lesson-nav/lesson-nav.component';
import { LessonTrailService } from '../../core/lesson-trail.service';
import { LESSON_02_CONTENT } from './lesson-02.content';

@Component({
  selector: 'app-lesson-02',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ConceptLessonComponent, LessonNavComponent],
  template: `
    <app-concept-lesson [content]="content">
      <!-- Exemplo interativo: contador com derivação e histórico -->
      <div class="example">
        <div class="example__display" aria-live="polite" aria-atomic="true">
          <div class="example__stat">
            <span class="example__stat-label">counter()</span>
            <span class="example__stat-value" [class.example__stat-value--big]="true">
              {{ counter() }}
            </span>
          </div>
          <div class="example__stat">
            <span class="example__stat-label">computed: double</span>
            <span class="example__stat-value example__stat-value--derived">{{ double() }}</span>
          </div>
          <div class="example__stat">
            <span class="example__stat-label">linkedSignal: step</span>
            <span class="example__stat-value example__stat-value--linked">{{ step() }}</span>
          </div>
        </div>

        <div class="example__controls" role="group" aria-label="Controles do contador">
          <button
            class="example__btn example__btn--decrement"
            (click)="decrement()"
            [attr.aria-label]="'Decrementar por ' + step()"
          >
            − {{ step() }}
          </button>
          <button
            class="example__btn example__btn--reset"
            (click)="reset()"
            aria-label="Resetar contador para zero"
          >
            Reset
          </button>
          <button
            class="example__btn example__btn--increment"
            (click)="increment()"
            [attr.aria-label]="'Incrementar por ' + step()"
          >
            + {{ step() }}
          </button>
        </div>

        <div class="example__hint">
          <p>
            Quando <code>counter > 10</code>, o <code>linkedSignal</code> muda o
            <code>step</code> de <strong>1</strong> para <strong>5</strong> automaticamente.
          </p>
        </div>

        @if (history().length > 0) {
          <div class="example__history">
            <p class="example__history-label">
              Histórico via <code>effect()</code>:
            </p>
            <div class="example__history-track" role="list" aria-label="Histórico de valores">
              @for (val of history(); track $index) {
                <span class="example__history-item" role="listitem">{{ val }}</span>
              }
            </div>
          </div>
        }
      </div>
    </app-concept-lesson>

    <div class="lesson-nav-wrapper">
      <app-lesson-nav [currentLessonId]="content.id" [prev]="prevLesson()" [next]="nextLesson()" />
    </div>
  `,
  styles: [`
    :host { display: block; }
    .lesson-nav-wrapper {
      max-width: 860px;
      margin: 0 auto;
      padding: 0 var(--space-4) var(--space-8);
    }
    .example {
      display: flex;
      flex-direction: column;
      gap: var(--space-4);
    }
    .example__display {
      display: flex;
      gap: var(--space-4);
      flex-wrap: wrap;
    }
    .example__stat {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: var(--space-1);
      padding: var(--space-3) var(--space-4);
      background: var(--color-base);
      border: 1px solid var(--color-surface-1);
      border-radius: var(--border-radius);
      min-width: 100px;
    }
    .example__stat-label {
      font-size: 0.75rem;
      color: var(--color-subtext-0);
      font-family: var(--font-mono);
    }
    .example__stat-value {
      font-size: 2rem;
      font-weight: 700;
      color: var(--color-text);
      font-family: var(--font-mono);
      line-height: 1;
    }
    .example__stat-value--derived {
      color: var(--color-green);
    }
    .example__stat-value--linked {
      color: var(--color-blue);
    }
    .example__controls {
      display: flex;
      gap: var(--space-2);
      align-items: center;
    }
    .example__btn {
      padding: var(--space-2) var(--space-4);
      border: 1px solid var(--color-surface-2);
      border-radius: var(--border-radius);
      background: var(--color-surface-0);
      color: var(--color-text);
      font-size: 1rem;
      font-family: var(--font-sans);
      cursor: pointer;
      transition: background 0.15s;
    }
    .example__btn:hover {
      background: var(--color-surface-1);
    }
    .example__btn:focus-visible {
      outline: 2px solid var(--color-mauve);
      outline-offset: 2px;
    }
    .example__btn--increment {
      color: var(--color-green);
      border-color: var(--color-green);
    }
    .example__btn--decrement {
      color: var(--color-red);
      border-color: var(--color-red);
    }
    .example__btn--reset {
      color: var(--color-subtext-0);
    }
    .example__hint {
      font-size: 0.875rem;
      color: var(--color-subtext-1);
    }
    .example__hint p { margin: 0; line-height: 1.6; }
    .example__hint code {
      font-family: var(--font-mono);
      color: var(--color-blue);
      font-size: 0.8125rem;
    }
    .example__history-label {
      margin: 0 0 var(--space-2);
      font-size: 0.75rem;
      color: var(--color-subtext-0);
      text-transform: uppercase;
      letter-spacing: 0.05em;
      font-weight: 600;
    }
    .example__history-label code {
      font-family: var(--font-mono);
      color: var(--color-mauve);
      text-transform: none;
      letter-spacing: 0;
    }
    .example__history-track {
      display: flex;
      flex-wrap: wrap;
      gap: var(--space-1);
    }
    .example__history-item {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 2rem;
      height: 2rem;
      background: var(--color-surface-0);
      border: 1px solid var(--color-surface-2);
      border-radius: 4px;
      font-size: 0.8125rem;
      font-family: var(--font-mono);
      color: var(--color-subtext-1);
    }
  `],
})
export class Lesson02Component implements OnInit {
  protected readonly content = LESSON_02_CONTENT;

  // Estado primitivo: o valor central do exemplo
  readonly counter = signal(0);

  // Derivação pura: sempre counter * 2, sem precisar sincronizar manualmente
  readonly double = computed(() => this.counter() * 2);

  // Step adaptativo: 1 quando counter ≤ 10, 5 quando counter > 10
  // linkedSignal: calcula o default mas pode ser sobrescrito com .set()
  readonly step = linkedSignal(() => this.counter() > 10 ? 5 : 1);

  // Histórico acumulado via effect() — lógica imperativa controlada
  readonly history = signal<number[]>([]);

  private readonly trail = inject(LessonTrailService);
  protected readonly prevLesson = computed(() => this.trail.prevLesson(this.content.id));
  protected readonly nextLesson = computed(() => this.trail.nextLesson(this.content.id));

  constructor() {
    // effect() roda sempre que counter() muda e acumula o histórico
    // Nota: o efeito precisa ficar no constructor (ou ngOnInit com runInInjectionContext)
    // para ter acesso ao injection context
    effect(() => {
      const value = this.counter();
      this.history.update(h => [...h, value]);
    });
  }

  ngOnInit(): void {
    this.trail.markInProgress(this.content.id);
  }

  increment(): void {
    this.counter.update(n => n + this.step());
  }

  decrement(): void {
    this.counter.update(n => n - this.step());
  }

  reset(): void {
    this.counter.set(0);
    this.history.set([0]);
  }
}
