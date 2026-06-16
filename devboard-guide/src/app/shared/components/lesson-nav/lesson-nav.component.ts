import { ChangeDetectionStrategy, Component, Input, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Lesson } from '../../../core/models/lesson.model';
import { LessonTrailService } from '../../../core/lesson-trail.service';

// CONCEITO: output() para eventos de navegação — alternativa a RouterLink quando
// o componente precisa emitir antes de navegar (ex.: marcar progresso primeiro).
// Ao avançar, marcamos a aula atual como concluída antes de navegar.
// trade-off: RouterLink continua simples, e o componente emite a mutação de progresso localmente.
@Component({
  selector: 'app-lesson-nav',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink],
  template: `
    <nav class="lesson-nav" aria-label="Navegação entre aulas">
      <div class="lesson-nav__slot lesson-nav__slot--prev">
        @if (prev) {
          <a
            class="lesson-nav__btn lesson-nav__btn--prev"
            [routerLink]="prev.route"
            [attr.aria-label]="'Aula anterior: ' + prev.title"
          >
            <span class="lesson-nav__arrow" aria-hidden="true">←</span>
            <span class="lesson-nav__meta">
              <span class="lesson-nav__label">Anterior</span>
              <span class="lesson-nav__title">{{ prev.title }}</span>
            </span>
          </a>
        }
      </div>
      <div class="lesson-nav__slot lesson-nav__slot--next">
        @if (next) {
          <a
            class="lesson-nav__btn lesson-nav__btn--next"
            [routerLink]="next.route"
            (click)="completeCurrent()"
            [attr.aria-label]="'Próxima aula: ' + next.title"
          >
            <span class="lesson-nav__meta">
              <span class="lesson-nav__label">Próxima</span>
              <span class="lesson-nav__title">{{ next.title }}</span>
            </span>
            <span class="lesson-nav__arrow" aria-hidden="true">→</span>
          </a>
        } @else if (currentLessonId) {
          <button
            class="lesson-nav__btn lesson-nav__btn--next lesson-nav__btn--complete"
            type="button"
            (click)="completeCurrent()"
            aria-label="Concluir trilha"
          >
            <span class="lesson-nav__meta">
              <span class="lesson-nav__label">Finalizar</span>
              <span class="lesson-nav__title">Concluir trilha</span>
            </span>
            <span class="lesson-nav__arrow" aria-hidden="true">✓</span>
          </button>
        }
      </div>
    </nav>
  `,
  styles: [`
    .lesson-nav {
      display: flex;
      justify-content: space-between;
      gap: var(--space-4);
      padding: var(--space-6) 0;
      border-top: 1px solid var(--color-surface-1);
    }
    .lesson-nav__slot {
      flex: 1;
    }
    .lesson-nav__slot--next {
      display: flex;
      justify-content: flex-end;
    }
    .lesson-nav__btn {
      display: flex;
      align-items: center;
      gap: var(--space-3);
      padding: var(--space-3) var(--space-4);
      border: 1px solid var(--color-surface-1);
      border-radius: var(--border-radius);
      text-decoration: none;
      color: inherit;
      background: var(--color-surface-0);
      transition: border-color 0.15s, background 0.15s;
      max-width: 280px;
      font: inherit;
    }
    .lesson-nav__btn:hover, .lesson-nav__btn:focus-visible {
      border-color: var(--color-mauve);
      background: var(--color-surface-1);
      outline: 2px solid var(--color-mauve);
      outline-offset: 2px;
    }
    .lesson-nav__btn--complete {
      border-color: var(--color-green);
      color: var(--color-green);
    }
    .lesson-nav__btn--complete:hover,
    .lesson-nav__btn--complete:focus-visible {
      border-color: var(--color-green);
      outline-color: var(--color-green);
    }
    .lesson-nav__arrow {
      font-size: 1.25rem;
      color: var(--color-mauve);
      flex-shrink: 0;
    }
    .lesson-nav__meta {
      display: flex;
      flex-direction: column;
      gap: 2px;
    }
    .lesson-nav__label {
      font-size: 0.6875rem;
      font-weight: 600;
      text-transform: uppercase;
      letter-spacing: 0.05em;
      color: var(--color-subtext-0);
    }
    .lesson-nav__title {
      font-size: 0.875rem;
      font-weight: 500;
      color: var(--color-text);
    }
  `],
})
export class LessonNavComponent {
  private readonly trail = inject(LessonTrailService);

  @Input() currentLessonId: string | undefined;
  @Input() prev: Lesson | undefined;
  @Input() next: Lesson | undefined;

  completeCurrent(): void {
    const id = this.currentLessonId;
    if (id) {
      this.trail.markCompleted(id);
    }
  }
}
