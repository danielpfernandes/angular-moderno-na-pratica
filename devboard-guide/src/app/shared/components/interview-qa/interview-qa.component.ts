import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { InterviewQA } from '../../../core/models/lesson.model';

// CONCEITO: <details>/<summary> — elemento HTML nativo para expand/collapse.
// Não precisamos de estado de signal aqui: o browser gerencia o open/closed nativamente.
// trade-off: não temos controle de animação fina (CSS transition em height: auto é limitado).
// Aceitável para Q&A de estudo; se precisar de animação, usaríamos @if + classes CSS.
@Component({
  selector: 'app-interview-qa',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="qa" aria-label="Perguntas de entrevista">
      <h3 class="qa__heading">Perguntas de entrevista</h3>
      <div class="qa__list">
        @for (item of items(); track item.question) {
          <details class="qa__item">
            <summary class="qa__question">{{ item.question }}</summary>
            <p class="qa__answer">{{ item.answer }}</p>
          </details>
        }
      </div>
    </section>
  `,
  styles: [`
    .qa__heading {
      font-size: 1rem;
      font-weight: 700;
      color: var(--color-text);
      margin: 0 0 var(--space-3);
    }
    .qa__list {
      display: flex;
      flex-direction: column;
      gap: var(--space-2);
    }
    .qa__item {
      border: 1px solid var(--color-surface-1);
      border-radius: var(--border-radius);
      overflow: hidden;
      background: var(--color-mantle);
      box-shadow: var(--shadow-sm);
    }
    .qa__question {
      padding: var(--space-3) var(--space-4);
      cursor: pointer;
      font-weight: 500;
      color: var(--color-text);
      background: #f9fbff;
      list-style: none;
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: var(--space-2);
    }
    .qa__question::-webkit-details-marker { display: none; }
    .qa__question::after {
      content: '▸';
      color: var(--color-blue);
      transition: transform 0.2s;
      flex-shrink: 0;
    }
    details[open] .qa__question::after {
      transform: rotate(90deg);
    }
    .qa__question:hover {
      background: #eef3fb;
    }
    .qa__answer {
      margin: 0;
      padding: var(--space-3) var(--space-4);
      color: var(--color-subtext-1);
      background: var(--color-mantle);
      line-height: 1.75;
      border-top: 1px solid var(--color-surface-1);
    }
  `],
})
export class InterviewQaComponent {
  readonly items = input.required<readonly InterviewQA[]>();
}
