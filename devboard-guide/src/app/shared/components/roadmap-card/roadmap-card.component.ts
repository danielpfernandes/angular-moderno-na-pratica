import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Lesson, LessonProgress } from '../../../core/models/lesson.model';

// CONCEITO: input() para dados, computed() para derivações — sem lógica no template.
// O componente não sabe nada sobre services; recebe dados prontos do pai.
// trade-off: o pai precisa buscar e juntar Lesson + LessonProgress antes de passar.
// Benefício: testabilidade — podemos testar este componente com dados arbitrários.
@Component({
  selector: 'app-roadmap-card',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink],
  template: `
    <a
      class="card"
      [routerLink]="lesson().route"
      [class.card--completed]="isCompleted()"
      [class.card--in-progress]="isInProgress()"
      [attr.aria-label]="ariaLabel()"
    >
      <div class="card__header">
        <span class="card__order" aria-hidden="true">{{ lesson().order }}</span>
        <span class="card__status" [class]="statusClass()" aria-hidden="true">
          {{ statusLabel() }}
        </span>
      </div>
      <h3 class="card__title">{{ lesson().title }}</h3>
      <p class="card__summary">{{ lesson().summary }}</p>
      <ul class="card__concepts" aria-label="Conceitos">
        @for (concept of lesson().concepts; track concept) {
          <li class="card__concept">{{ concept }}</li>
        }
      </ul>
    </a>
  `,
  styles: [`
    .card {
      display: block;
      min-height: 100%;
      padding: var(--space-5, 1.25rem);
      background: var(--color-mantle);
      border: 1px solid var(--color-surface-1);
      border-radius: var(--border-radius);
      text-decoration: none;
      color: inherit;
      box-shadow: var(--shadow-sm);
      transition: border-color 0.15s, box-shadow 0.15s, transform 0.15s;
      cursor: pointer;
    }
    .card:hover, .card:focus-visible {
      border-color: var(--color-blue);
      box-shadow: var(--shadow-md);
      transform: translateY(-1px);
      outline: 3px solid rgba(40 94 184 / 0.18);
      outline-offset: 2px;
    }
    .card--completed { border-color: var(--color-green); }
    .card--in-progress { border-color: var(--color-yellow); }
    .card__header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: var(--space-2);
    }
    .card__order {
      width: 1.75rem;
      height: 1.75rem;
      display: flex;
      align-items: center;
      justify-content: center;
      border-radius: 50%;
      background: #eef3fb;
      color: var(--color-blue);
      font-size: 0.75rem;
      font-weight: 600;
    }
    .card__status {
      font-size: 0.6875rem;
      font-weight: 600;
      text-transform: uppercase;
      letter-spacing: 0.05em;
      padding: 0.125rem 0.5rem;
      border-radius: 999px;
    }
    .card__status--not-started { background: #eef1f5; color: var(--color-overlay-0); }
    .card__status--in-progress { background: rgba(var(--color-yellow-rgb) / 0.12); color: var(--color-yellow); }
    .card__status--completed { background: rgba(var(--color-green-rgb) / 0.12); color: var(--color-green); }
    .card__title {
      margin: 0 0 var(--space-1);
      font-size: 1rem;
      font-weight: 700;
      color: var(--color-text);
    }
    .card__summary {
      margin: 0 0 var(--space-3);
      font-size: 0.875rem;
      color: var(--color-subtext-1);
      line-height: 1.6;
    }
    .card__concepts {
      list-style: none;
      margin: 0;
      padding: 0;
      display: flex;
      flex-wrap: wrap;
      gap: var(--space-1);
    }
    .card__concept {
      font-size: 0.6875rem;
      font-family: var(--font-mono);
      padding: 0.1rem 0.4rem;
      background: #f0f4fb;
      color: var(--color-blue);
      border-radius: 4px;
    }
  `],
})
export class RoadmapCardComponent {
  readonly lesson = input.required<Lesson>();
  readonly progress = input.required<LessonProgress>();

  readonly isCompleted = computed(() => this.progress().status === 'completed');
  readonly isInProgress = computed(() => this.progress().status === 'in_progress');

  readonly statusLabel = computed(() => {
    const status = this.progress().status;
    if (status === 'completed') return 'Concluída';
    if (status === 'in_progress') return 'Em andamento';
    return 'Não iniciada';
  });

  readonly statusClass = computed(() => {
    const status = this.progress().status;
    return `card__status card__status--${status.replace('_', '-')}`;
  });

  readonly ariaLabel = computed(() =>
    `Aula ${this.lesson().order}: ${this.lesson().title} — ${this.statusLabel()}`
  );
}
