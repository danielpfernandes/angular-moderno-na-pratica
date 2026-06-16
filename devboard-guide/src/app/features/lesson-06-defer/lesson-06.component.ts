// CONCEITO: @defer — adiamento de carregamento de componente; reduz bundle inicial
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  OnInit,
} from '@angular/core';
import { ConceptLessonComponent } from '../../shared/components/concept-lesson/concept-lesson.component';
import { LessonNavComponent } from '../../shared/components/lesson-nav/lesson-nav.component';
import { LessonTrailService } from '../../core/lesson-trail.service';
import { LESSON_06_CONTENT } from './lesson-06.content';
import { RepoStatsPanelComponent } from './repo-stats-panel/repo-stats-panel.component';

@Component({
  selector: 'app-lesson-06',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ConceptLessonComponent, LessonNavComponent, RepoStatsPanelComponent],
  template: `
    <app-concept-lesson [content]="content">
      <div class="example">
        <section class="example__intro" aria-label="Resumo do carregamento sob demanda">
          <h3 class="example__title">Painel opcional do laboratório</h3>
          <p class="example__text">
            O resumo abaixo simula um painel pesado: gráficos, agregações e visualizações que
            ajudam, mas não são essenciais para abrir a aula.
          </p>
        </section>

        <section class="example__defer-zone" aria-label="Demonstração de defer">
          @defer (on interaction; prefetch on idle) {
            <app-repo-stats-panel />
          } @placeholder {
            <button
              class="example__load-btn"
              type="button"
              aria-label="Carregar painel de estatísticas"
            >
              Carregar painel de estatísticas
            </button>
          } @loading (minimum 200ms) {
            <p class="example__state" role="status">Carregando...</p>
          } @error {
            <p class="example__state example__state--error" role="alert">Erro ao carregar.</p>
          }
        </section>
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
    .example__intro {
      display: flex;
      flex-direction: column;
      gap: var(--space-2);
    }
    .example__title {
      margin: 0;
      color: var(--color-text);
      font-size: 1rem;
      font-weight: 700;
    }
    .example__text {
      margin: 0;
      color: var(--color-subtext-1);
      line-height: 1.6;
      font-size: 0.9375rem;
    }
    .example__defer-zone {
      min-height: 9rem;
      display: grid;
      place-items: stretch;
    }
    .example__load-btn {
      min-height: 9rem;
      width: 100%;
      padding: var(--space-4);
      border: 1px dashed var(--color-blue);
      border-radius: var(--border-radius);
      background: var(--color-base);
      color: var(--color-blue);
      font: inherit;
      font-weight: 700;
      cursor: pointer;
    }
    .example__load-btn:hover {
      background: var(--color-surface-0);
    }
    .example__load-btn:focus-visible {
      outline: 2px solid var(--color-blue);
      outline-offset: 2px;
    }
    .example__state {
      min-height: 9rem;
      display: grid;
      place-items: center;
      margin: 0;
      color: var(--color-subtext-1);
      background: var(--color-base);
      border: 1px solid var(--color-surface-1);
      border-radius: var(--border-radius);
    }
    .example__state--error {
      color: var(--color-red);
      border-color: var(--color-red);
    }
  `],
})
export class Lesson06Component implements OnInit {
  protected readonly content = LESSON_06_CONTENT;

  private readonly trail = inject(LessonTrailService);
  protected readonly prevLesson = computed(() => this.trail.prevLesson(this.content.id));
  protected readonly nextLesson = computed(() => this.trail.nextLesson(this.content.id));

  ngOnInit(): void {
    this.trail.markInProgress(this.content.id);
  }
}
