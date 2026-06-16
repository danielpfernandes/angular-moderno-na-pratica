// CONCEITO: ChangeDetectionStrategy.OnPush — CD só roda quando input/signal muda; LEGADO: CheckAlways roda em mudanças irrelevantes do pai
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  DoCheck,
  inject,
  Input,
  OnInit,
  signal,
} from '@angular/core';
import { ConceptLessonComponent } from '../../shared/components/concept-lesson/concept-lesson.component';
import { LessonNavComponent } from '../../shared/components/lesson-nav/lesson-nav.component';
import { LessonTrailService } from '../../core/lesson-trail.service';
import { LESSON_09_CONTENT } from './lesson-09.content';

@Component({
  selector: 'app-cd-default-demo',
  standalone: true,
  template: `
    <article class="cd-card cd-card--legacy">
      <h3>CheckAlways legado</h3>
      <dl>
        <div><dt>Valor compartilhado</dt><dd>{{ sharedValue }}</dd></div>
        <div><dt>Ruído do pai</dt><dd>{{ noise }}</dd></div>
        <div><dt>Verificações</dt><dd>{{ checkCount }}</dd></div>
      </dl>
      <p>Este componente é verificado quando o pai muda, mesmo se o valor importante não mudou.</p>
    </article>
  `,
  styles: [`
    .cd-card {
      height: 100%;
      display: flex;
      flex-direction: column;
      gap: var(--space-3);
      padding: var(--space-4);
      background: var(--color-base);
      border: 1px solid var(--color-surface-2);
      border-radius: var(--border-radius);
    }
    .cd-card--legacy { border-color: var(--color-yellow); }
    h3 { margin: 0; color: var(--color-text); font-size: 1rem; }
    dl { margin: 0; display: grid; gap: var(--space-2); }
    div { display: flex; justify-content: space-between; gap: var(--space-3); }
    dt { color: var(--color-subtext-0); font-size: 0.8125rem; }
    dd { margin: 0; color: var(--color-yellow); font-weight: 700; }
    p { margin: 0; color: var(--color-subtext-1); font-size: 0.8125rem; line-height: 1.5; }
  `],
})
export class CdDefaultDemoComponent implements DoCheck {
  @Input() sharedValue = 0;
  @Input() noise = 0;

  checkCount = 0;

  ngDoCheck(): void {
    this.checkCount += 1;
  }
}

@Component({
  selector: 'app-cd-on-push-demo',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <article class="cd-card cd-card--on-push">
      <h3>OnPush moderno</h3>
      <dl>
        <div><dt>Valor compartilhado</dt><dd>{{ sharedValue }}</dd></div>
        <div><dt>Verificações</dt><dd>{{ checkCount }}</dd></div>
      </dl>
      <p>Este componente ignora mudanças irrelevantes e atualiza quando o input que lê muda.</p>
    </article>
  `,
  styles: [`
    .cd-card {
      height: 100%;
      display: flex;
      flex-direction: column;
      gap: var(--space-3);
      padding: var(--space-4);
      background: var(--color-base);
      border: 1px solid var(--color-green);
      border-radius: var(--border-radius);
    }
    h3 { margin: 0; color: var(--color-text); font-size: 1rem; }
    dl { margin: 0; display: grid; gap: var(--space-2); }
    div { display: flex; justify-content: space-between; gap: var(--space-3); }
    dt { color: var(--color-subtext-0); font-size: 0.8125rem; }
    dd { margin: 0; color: var(--color-green); font-weight: 700; }
    p { margin: 0; color: var(--color-subtext-1); font-size: 0.8125rem; line-height: 1.5; }
  `],
})
export class CdOnPushDemoComponent implements DoCheck {
  @Input() sharedValue = 0;

  checkCount = 0;

  ngDoCheck(): void {
    this.checkCount += 1;
  }
}

@Component({
  selector: 'app-lesson-09',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    ConceptLessonComponent,
    LessonNavComponent,
    CdDefaultDemoComponent,
    CdOnPushDemoComponent,
  ],
  template: `
    <app-concept-lesson [content]="content">
      <div class="cd-demo">
        <div class="cd-demo__controls" role="group" aria-label="Controles de Change Detection">
          <button type="button" (click)="bumpNoise()">Mudar ruído do pai</button>
          <button type="button" (click)="incrementShared()">Atualizar signal compartilhado</button>
        </div>

        <p class="cd-demo__status" aria-live="polite">
          Ruído: {{ noise() }} · Signal compartilhado: {{ sharedValue() }}
        </p>

        <div class="cd-demo__grid">
          <app-cd-default-demo [sharedValue]="sharedValue()" [noise]="noise()" />
          <app-cd-on-push-demo [sharedValue]="sharedValue()" />
        </div>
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
    .cd-demo {
      display: flex;
      flex-direction: column;
      gap: var(--space-4);
    }
    .cd-demo__controls {
      display: flex;
      flex-wrap: wrap;
      gap: var(--space-2);
    }
    .cd-demo__controls button {
      border: 1px solid var(--color-blue);
      border-radius: var(--border-radius);
      background: transparent;
      color: var(--color-blue);
      padding: var(--space-2) var(--space-3);
      font: inherit;
      cursor: pointer;
    }
    .cd-demo__controls button:hover {
      background: rgba(137 180 250 / 0.1);
    }
    .cd-demo__controls button:focus-visible {
      outline: 2px solid var(--color-blue);
      outline-offset: 2px;
    }
    .cd-demo__status {
      margin: 0;
      color: var(--color-subtext-1);
      font-size: 0.875rem;
    }
    .cd-demo__grid {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: var(--space-3);
    }
    @media (max-width: 700px) {
      .cd-demo__grid {
        grid-template-columns: 1fr;
      }
    }
  `],
})
export class Lesson09Component implements OnInit {
  protected readonly content = LESSON_09_CONTENT;

  readonly noise = signal(0);
  readonly sharedValue = signal(0);

  private readonly trail = inject(LessonTrailService);
  protected readonly prevLesson = computed(() => this.trail.prevLesson(this.content.id));
  protected readonly nextLesson = computed(() => this.trail.nextLesson(this.content.id));

  ngOnInit(): void {
    this.trail.markInProgress(this.content.id);
  }

  bumpNoise(): void {
    this.noise.update(value => value + 1);
  }

  incrementShared(): void {
    this.sharedValue.update(value => value + 1);
  }
}
