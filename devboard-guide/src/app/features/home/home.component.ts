import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { LessonTrailService } from '../../core/lesson-trail.service';
import { RoadmapCardComponent } from '../../shared/components/roadmap-card/roadmap-card.component';

// CONCEITO: página home como componente puro de apresentação do roadmap.
// Não busca dados — consome signals do service injetado, sem async pipe, sem Observable.
// computed() deriva o progresso de cada aula sem mutar estado.
@Component({
  selector: 'app-home',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RoadmapCardComponent],
  template: `
    <div class="home">
      <header class="home__header">
        <h1 class="home__title">Angular Moderno na Prática</h1>
        <p class="home__subtitle">
          Trilha interativa de Angular 22 para aprender conceitos modernos com exemplos reais.
        </p>
        <div class="home__progress-bar" aria-label="Progresso da trilha" role="meter"
          [attr.aria-valuenow]="trail.completedCount()"
          [attr.aria-valuemax]="trail.lessons().length">
          <div
            class="home__progress-fill"
            [style.width.%]="progressPercent()"
          ></div>
        </div>
        <p class="home__progress-text">
          {{ trail.completedCount() }} de {{ trail.lessons().length }} aulas concluídas
        </p>
      </header>

      <section aria-label="Trilha de aulas">
        <ol class="home__grid" aria-label="Roadmap de aulas">
          @for (lesson of trail.lessons(); track lesson.id) {
            <li>
              <app-roadmap-card
                [lesson]="lesson"
                [progress]="trail.progressFor(lesson.id)"
              />
            </li>
          }
        </ol>
      </section>
    </div>
  `,
  styles: [`
    .home {
      max-width: 1100px;
      margin: 0 auto;
      padding: var(--space-12) var(--space-4);
      display: flex;
      flex-direction: column;
      gap: var(--space-10, 2.5rem);
    }
    .home__header {
      text-align: center;
      display: flex;
      flex-direction: column;
      gap: var(--space-3);
      align-items: center;
    }
    .home__title {
      margin: 0;
      font-size: clamp(2rem, 5vw, 3rem);
      font-weight: 750;
      color: var(--color-text);
      letter-spacing: 0;
    }
    .home__subtitle {
      margin: 0;
      font-size: 1.0625rem;
      color: var(--color-subtext-1);
      max-width: 620px;
      line-height: 1.75;
    }
    .home__progress-bar {
      width: 100%;
      max-width: 400px;
      height: 10px;
      background: var(--color-surface-1);
      border-radius: 999px;
      overflow: hidden;
      border: 1px solid var(--color-surface-2);
    }
    .home__progress-fill {
      height: 100%;
      background: var(--color-blue);
      border-radius: 999px;
      transition: width 0.4s ease;
    }
    .home__progress-text {
      margin: 0;
      font-size: 0.875rem;
      color: var(--color-subtext-0);
      font-family: var(--font-mono);
    }
    .home__grid {
      list-style: none;
      margin: 0;
      padding: 0;
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
      gap: var(--space-5, 1.25rem);
    }
  `],
})
export class HomeComponent {
  protected readonly trail = inject(LessonTrailService);
  protected readonly progressPercent = computed(() =>
    (this.trail.completedCount() / this.trail.lessons().length) * 100
  );
}
