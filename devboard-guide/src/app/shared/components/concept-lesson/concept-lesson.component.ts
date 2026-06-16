import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { LessonContent } from '../../../core/models/lesson.model';
import { CodeBlockComponent } from '../code-block/code-block.component';
import { BeforeAfterComponent } from '../before-after/before-after.component';
import { InterviewQaComponent } from '../interview-qa/interview-qa.component';

// CONCEITO: componente de layout — "shell" que organiza todas as seções de uma aula.
// Usa ng-content com select para o slot de exemplo interativo (único em cada aula).
// Cada aula é: <app-concept-lesson [content]="..."> <app-exemplo-especifico /> </app-concept-lesson>
// Benefício: a estrutura da aula muda em um lugar só.
// trade-off: ng-content não tem tipagem de slot no TypeScript (só verificação em template).
@Component({
  selector: 'app-concept-lesson',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CodeBlockComponent, BeforeAfterComponent, InterviewQaComponent],
  template: `
    <article class="lesson" aria-labelledby="lesson-title">
      <!-- Cabeçalho da aula -->
      <header class="lesson__header">
        <p class="lesson__importance">{{ content().importance }}</p>
        <h1 class="lesson__title" id="lesson-title">{{ content().title }}</h1>
        <p class="lesson__summary">{{ content().summary }}</p>
      </header>

      <!-- Teoria -->
      <section class="lesson__section" aria-label="Teoria">
        <h2 class="lesson__section-title">Teoria</h2>
        @for (block of content().theory; track block.heading) {
          <div class="lesson__theory-block">
            @if (block.heading) {
              <h3 class="lesson__theory-heading">{{ block.heading }}</h3>
            }
            <p class="lesson__theory-body">{{ block.body }}</p>
          </div>
        }
      </section>

      <!-- Exemplo interativo — projetado pelo componente pai -->
      <section class="lesson__section" aria-label="Exemplo interativo">
        <h2 class="lesson__section-title">Exemplo interativo</h2>
        <div class="lesson__example">
          <ng-content />
        </div>
      </section>

      <!-- Código anotado -->
      @if (content().codeSnippets.length > 0) {
        <section class="lesson__section" aria-label="Código">
          <h2 class="lesson__section-title">Código desta aula</h2>
          <div class="lesson__snippets">
            @for (snippet of content().codeSnippets; track snippet.label) {
              <app-code-block [snippet]="snippet" />
            }
          </div>
        </section>
      }

      <!-- Antes vs Agora -->
      @if (content().beforeAfter) {
        <section class="lesson__section">
          <app-before-after [data]="content().beforeAfter!" />
        </section>
      }

      <!-- O que esta aula adiciona ao projeto prático -->
      <section class="lesson__section lesson__devboard" aria-label="Contribuição ao projeto prático">
        <h2 class="lesson__section-title">O que esta aula adiciona ao projeto prático</h2>
        <p class="lesson__devboard-text">{{ content().devBoardContribution }}</p>
      </section>

      <!-- Perguntas de entrevista -->
      @if (content().interviewQA.length > 0) {
        <section class="lesson__section">
          <app-interview-qa [items]="content().interviewQA" />
        </section>
      }
    </article>
  `,
  styles: [`
    .lesson {
      max-width: var(--lesson-max-width);
      margin: 0 auto;
      padding: var(--space-10, 2.5rem) var(--space-4) var(--space-12);
      display: flex;
      flex-direction: column;
      gap: var(--space-7, 1.75rem);
    }
    .lesson__header {
      display: flex;
      flex-direction: column;
      gap: var(--space-3);
      padding: var(--space-6);
      background: var(--color-mantle);
      border: 1px solid var(--color-surface-1);
      border-radius: var(--border-radius);
      box-shadow: var(--shadow-sm);
    }
    .lesson__importance {
      margin: 0;
      font-size: 0.8125rem;
      font-weight: 600;
      text-transform: uppercase;
      letter-spacing: 0.04em;
      color: var(--color-blue);
    }
    .lesson__title {
      margin: 0;
      font-size: clamp(1.5rem, 4vw, 2.25rem);
      font-weight: 750;
      color: var(--color-text);
      line-height: 1.18;
    }
    .lesson__summary {
      margin: 0;
      font-size: 1.0625rem;
      color: var(--color-subtext-1);
      line-height: 1.75;
    }
    .lesson__section {
      display: flex;
      flex-direction: column;
      gap: var(--space-4);
      padding: var(--space-5, 1.25rem);
      background: var(--color-mantle);
      border: 1px solid var(--color-surface-1);
      border-radius: var(--border-radius);
      box-shadow: var(--shadow-sm);
    }
    .lesson__section-title {
      margin: 0;
      font-size: 1.125rem;
      font-weight: 600;
      color: var(--color-text);
      padding-bottom: var(--space-2);
      border-bottom: 1px solid var(--color-surface-1);
    }
    .lesson__theory-block {
      display: flex;
      flex-direction: column;
      gap: var(--space-2);
    }
    .lesson__theory-heading {
      margin: 0;
      font-size: 0.9375rem;
      font-weight: 600;
      color: var(--color-blue);
    }
    .lesson__theory-body {
      margin: 0;
      color: var(--color-subtext-1);
      line-height: 1.8;
      font-size: 1rem;
    }
    .lesson__example {
      padding: var(--space-4);
      background: #f9fbff;
      border: 1px solid var(--color-surface-1);
      border-radius: var(--border-radius);
    }
    .lesson__snippets {
      display: flex;
      flex-direction: column;
      gap: var(--space-4);
    }
    .lesson__devboard {
      background: #f7fbff;
      border: 1px solid var(--color-surface-1);
      border-left: 3px solid var(--color-blue);
      border-radius: var(--border-radius);
      padding: var(--space-4);
    }
    .lesson__devboard-text {
      margin: 0;
      color: var(--color-subtext-1);
      line-height: 1.6;
    }
  `],
})
export class ConceptLessonComponent {
  readonly content = input.required<LessonContent>();
}
