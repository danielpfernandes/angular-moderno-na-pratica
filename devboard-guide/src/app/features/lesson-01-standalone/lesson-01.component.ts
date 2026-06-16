import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  OnInit,
  signal,
} from '@angular/core';
import { ConceptLessonComponent } from '../../shared/components/concept-lesson/concept-lesson.component';
import { LessonNavComponent } from '../../shared/components/lesson-nav/lesson-nav.component';
import { LessonTrailService } from '../../core/lesson-trail.service';
import { LESSON_01_CONTENT } from './lesson-01.content';

// CONCEITO: componente de aula — "folha" que compõe ConceptLessonComponent (layout)
// com um exemplo interativo específico desta aula (projetado via ng-content).
// Toda lógica de navegação (prev/next) e progresso fica centralizada no service.
@Component({
  selector: 'app-lesson-01',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ConceptLessonComponent, LessonNavComponent],
  template: `
    <app-concept-lesson [content]="content">
      <!-- Exemplo interativo: editor de título em tempo real -->
      <div class="example">
        <label class="example__label" for="title-input">
          Digite um título para ver o signal em ação:
        </label>
        <input
          id="title-input"
          class="example__input"
          type="text"
          [value]="titleInput()"
          (input)="titleInput.set($any($event.target).value)"
          placeholder="Meu componente standalone..."
          aria-describedby="title-preview-label"
        />
        <div class="example__preview" id="title-preview-label" aria-live="polite">
          <p class="example__preview-label">Preview do componente:</p>
          <div class="example__card">
            <h2 class="example__card-title">{{ displayTitle() }}</h2>
            <p class="example__card-body">
              Este texto é renderizado por um componente <code>standalone</code>
              com <code>OnPush</code> — sem NgModule, sem Zone.js.
            </p>
          </div>
        </div>
        <p class="example__hint">
          ↑ O título acima atualiza em tempo real via <code>signal()</code> —
          sem detectChanges(), sem subscribe, sem ngModel.
        </p>
      </div>
    </app-concept-lesson>

    <div class="lesson-nav-wrapper">
      <app-lesson-nav
        [currentLessonId]="content.id"
        [prev]="prevLesson()"
        [next]="nextLesson()"
      />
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
      gap: var(--space-3);
    }
    .example__label {
      font-size: 0.875rem;
      font-weight: 500;
      color: var(--color-text);
    }
    .example__input {
      width: 100%;
      padding: var(--space-2) var(--space-3);
      background: var(--color-base);
      border: 1px solid var(--color-surface-2);
      border-radius: var(--border-radius);
      color: var(--color-text);
      font-size: 0.9375rem;
      font-family: var(--font-sans);
      outline: none;
      box-sizing: border-box;
    }
    .example__input:focus {
      border-color: var(--color-mauve);
      box-shadow: 0 0 0 2px rgba(203 166 247 / 0.25);
    }
    .example__preview {
      display: flex;
      flex-direction: column;
      gap: var(--space-2);
    }
    .example__preview-label {
      margin: 0;
      font-size: 0.75rem;
      color: var(--color-subtext-0);
      text-transform: uppercase;
      letter-spacing: 0.05em;
      font-weight: 600;
    }
    .example__card {
      padding: var(--space-4);
      background: var(--color-base);
      border: 1px solid var(--color-surface-1);
      border-radius: var(--border-radius);
    }
    .example__card-title {
      margin: 0 0 var(--space-2);
      font-size: 1.25rem;
      color: var(--color-text);
    }
    .example__card-body {
      margin: 0;
      color: var(--color-subtext-1);
      font-size: 0.875rem;
      line-height: 1.6;
    }
    .example__card-body code {
      font-family: var(--font-mono);
      color: var(--color-mauve);
      font-size: 0.8125rem;
    }
    .example__hint {
      margin: 0;
      font-size: 0.8125rem;
      color: var(--color-subtext-0);
      line-height: 1.5;
    }
    .example__hint code {
      font-family: var(--font-mono);
      color: var(--color-blue);
    }
  `],
})
export class Lesson01Component implements OnInit {
  protected readonly content = LESSON_01_CONTENT;

  // CONCEITO: signal() para estado local do componente.
  // O input do usuário é armazenado num WritableSignal; computed() deriva o título exibido.
  // Nenhum FormControl, nenhum subscribe — puramente reativo via signals.
  protected readonly titleInput = signal('');
  protected readonly displayTitle = computed(() =>
    this.titleInput().trim() || 'Meu Componente Standalone'
  );

  private readonly trail = inject(LessonTrailService);
  protected readonly prevLesson = computed(() => this.trail.prevLesson(this.content.id));
  protected readonly nextLesson = computed(() => this.trail.nextLesson(this.content.id));

  ngOnInit(): void {
    // Marca como "em andamento" na primeira visita
    this.trail.markInProgress(this.content.id);
  }
}
