// CONCEITO: Vitest — runner padrão Angular 22; TestBed evita testar detalhes internos do framework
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
import { LESSON_11_CONTENT } from './lesson-11.content';

@Component({
  selector: 'app-lesson-11',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ConceptLessonComponent, LessonNavComponent],
  template: `
    <app-concept-lesson [content]="content">
      <section class="test-demo" aria-label="Teste em memória">
        <header class="test-demo__header">
          <h3>Teste ao vivo</h3>
          <span
            class="test-demo__badge"
            [class.test-demo__badge--pass]="testPassed()"
            role="status"
          >
            {{ testPassed() ? 'PASS' : 'FAIL' }}
          </span>
        </header>

        <pre class="test-demo__assertion"><code>expect({{ left() }} + {{ right() }}).toBe(4)</code></pre>

        <div class="test-demo__controls" role="group" aria-label="Controles do teste">
          <button type="button" (click)="left.update(value => value + 1)">+ esquerda</button>
          <button type="button" (click)="right.update(value => value + 1)">+ direita</button>
          <button type="button" (click)="reset()">Reset</button>
        </div>
      </section>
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
    .test-demo {
      display: flex;
      flex-direction: column;
      gap: var(--space-4);
      padding: var(--space-4);
      background: var(--color-base);
      border: 1px solid var(--color-surface-2);
      border-radius: var(--border-radius);
    }
    .test-demo__header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: var(--space-3);
    }
    .test-demo__header h3 {
      margin: 0;
      color: var(--color-text);
      font-size: 1rem;
    }
    .test-demo__badge {
      min-width: 4rem;
      text-align: center;
      padding: 2px 10px;
      border: 1px solid var(--color-red);
      border-radius: 100px;
      color: var(--color-red);
      font-size: 0.75rem;
      font-weight: 700;
    }
    .test-demo__badge--pass {
      border-color: var(--color-green);
      color: var(--color-green);
    }
    .test-demo__assertion {
      margin: 0;
      padding: var(--space-3);
      background: var(--color-surface-0);
      border-radius: var(--border-radius);
      overflow-x: auto;
      color: var(--color-text);
    }
    .test-demo__assertion code {
      font-family: var(--font-mono);
    }
    .test-demo__controls {
      display: flex;
      flex-wrap: wrap;
      gap: var(--space-2);
    }
    .test-demo__controls button {
      border: 1px solid var(--color-blue);
      border-radius: var(--border-radius);
      background: transparent;
      color: var(--color-blue);
      padding: var(--space-2) var(--space-3);
      font: inherit;
      cursor: pointer;
    }
    .test-demo__controls button:focus-visible {
      outline: 2px solid var(--color-blue);
      outline-offset: 2px;
    }
  `],
})
export class Lesson11Component implements OnInit {
  protected readonly content = LESSON_11_CONTENT;

  readonly left = signal(2);
  readonly right = signal(2);
  readonly actual = computed(() => this.left() + this.right());
  readonly testPassed = computed(() => this.actual() === 4);

  private readonly trail = inject(LessonTrailService);
  protected readonly prevLesson = computed(() => this.trail.prevLesson(this.content.id));
  protected readonly nextLesson = computed(() => this.trail.nextLesson(this.content.id));

  ngOnInit(): void {
    this.trail.markInProgress(this.content.id);
  }

  reset(): void {
    this.left.set(2);
    this.right.set(2);
  }
}
