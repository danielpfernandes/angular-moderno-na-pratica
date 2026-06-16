// CONCEITO: Signal Forms — estado do formulário como signal; sem subscribe manual
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  OnInit,
  signal,
} from '@angular/core';
import { form, minLength, pattern, required } from '@angular/forms/signals';
import { ConceptLessonComponent } from '../../shared/components/concept-lesson/concept-lesson.component';
import { LessonNavComponent } from '../../shared/components/lesson-nav/lesson-nav.component';
import { LessonTrailService } from '../../core/lesson-trail.service';
import { StudyItem, StudyItemFormValue } from '../../core/models/study-item.model';
import { LESSON_07_CONTENT } from './lesson-07.content';

const emptyFormValue = (): StudyItemFormValue => ({
  title: '',
  url: '',
  notes: '',
  tags: '',
});

@Component({
  selector: 'app-lesson-07',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ConceptLessonComponent, LessonNavComponent],
  template: `
    <app-concept-lesson [content]="content">
      <form class="study-form" (submit)="submitItem(); $event.preventDefault()" novalidate>
        <label class="study-form__field">
          <span>Título</span>
          <input
            type="text"
            [value]="model().title"
            (input)="setField('title', $any($event.target).value)"
            aria-describedby="title-error"
          />
          @if (titleError()) {
            <small id="title-error" class="study-form__error">{{ titleError() }}</small>
          }
        </label>

        <label class="study-form__field">
          <span>URL</span>
          <input
            type="url"
            [value]="model().url"
            (input)="setField('url', $any($event.target).value)"
            aria-describedby="url-error"
          />
          @if (urlError()) {
            <small id="url-error" class="study-form__error">{{ urlError() }}</small>
          }
        </label>

        <label class="study-form__field">
          <span>Notas</span>
          <textarea
            rows="3"
            [value]="model().notes"
            (input)="setField('notes', $any($event.target).value)"
          ></textarea>
        </label>

        <label class="study-form__field">
          <span>Tags</span>
          <input
            type="text"
            placeholder="angular, signals"
            [value]="model().tags"
            (input)="setField('tags', $any($event.target).value)"
          />
        </label>

        <button class="study-form__submit" type="submit" [disabled]="!canSubmit()">
          Adicionar item
        </button>
      </form>

      <section class="study-list" aria-label="Itens de estudo">
        <h3 class="study-list__title">Itens cadastrados</h3>
        @for (item of items(); track item.id) {
          <article class="study-list__item">
            <h4>{{ item.title }}</h4>
            @if (item.url) {
              <a [href]="item.url" target="_blank" rel="noopener noreferrer">{{ item.url }}</a>
            }
            @if (item.notes) {
              <p>{{ item.notes }}</p>
            }
            @if (item.tags.length > 0) {
              <div class="study-list__tags" aria-label="Tags">
                @for (tag of item.tags; track tag) {
                  <span>{{ tag }}</span>
                }
              </div>
            }
          </article>
        } @empty {
          <p class="study-list__empty">Nenhum item cadastrado ainda.</p>
        }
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
    .study-form {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: var(--space-4);
    }
    .study-form__field {
      display: flex;
      flex-direction: column;
      gap: var(--space-2);
      color: var(--color-subtext-1);
      font-size: 0.875rem;
    }
    .study-form__field:nth-child(3),
    .study-form__field:nth-child(4) {
      grid-column: 1 / -1;
    }
    .study-form input,
    .study-form textarea {
      width: 100%;
      box-sizing: border-box;
      border: 1px solid var(--color-surface-2);
      border-radius: var(--border-radius);
      background: var(--color-base);
      color: var(--color-text);
      padding: var(--space-2) var(--space-3);
      font: inherit;
    }
    .study-form input:focus-visible,
    .study-form textarea:focus-visible {
      outline: 2px solid var(--color-blue);
      outline-offset: 2px;
    }
    .study-form__error {
      color: var(--color-red);
      font-size: 0.75rem;
      line-height: 1.4;
    }
    .study-form__submit {
      justify-self: start;
      padding: var(--space-2) var(--space-4);
      border: 1px solid var(--color-green);
      border-radius: var(--border-radius);
      background: var(--color-green);
      color: var(--color-base);
      font: inherit;
      font-weight: 700;
      cursor: pointer;
    }
    .study-form__submit:disabled {
      cursor: not-allowed;
      opacity: 0.55;
    }
    .study-list {
      margin-top: var(--space-5);
      display: flex;
      flex-direction: column;
      gap: var(--space-3);
    }
    .study-list__title {
      margin: 0;
      color: var(--color-text);
      font-size: 1rem;
    }
    .study-list__item {
      display: flex;
      flex-direction: column;
      gap: var(--space-2);
      padding: var(--space-3);
      background: var(--color-base);
      border: 1px solid var(--color-surface-1);
      border-radius: var(--border-radius);
    }
    .study-list__item h4,
    .study-list__item p {
      margin: 0;
    }
    .study-list__item a {
      color: var(--color-blue);
      overflow-wrap: anywhere;
    }
    .study-list__tags {
      display: flex;
      flex-wrap: wrap;
      gap: var(--space-2);
    }
    .study-list__tags span {
      padding: 2px 8px;
      background: var(--color-surface-1);
      border-radius: 100px;
      color: var(--color-subtext-1);
      font-size: 0.75rem;
    }
    .study-list__empty {
      margin: 0;
      color: var(--color-subtext-0);
    }
    @media (max-width: 640px) {
      .study-form {
        grid-template-columns: 1fr;
      }
    }
  `],
})
export class Lesson07Component implements OnInit {
  protected readonly content = LESSON_07_CONTENT;

  readonly model = signal<StudyItemFormValue>(emptyFormValue());
  readonly studyForm = form(this.model, path => {
    required(path.title);
    minLength(path.title, 3);
    pattern(path.url, /^$|^https?:\/\//);
  });

  readonly items = signal<StudyItem[]>([]);
  readonly canSubmit = computed(() => this.studyForm().valid());

  readonly titleError = computed(() => {
    const errors = this.studyForm.title().errors();
    if (errors.some(error => error.kind === 'required')) {
      return 'Informe um título.';
    }
    if (errors.some(error => error.kind === 'minLength')) {
      return 'Use pelo menos 3 caracteres.';
    }
    return '';
  });

  readonly urlError = computed(() =>
    this.studyForm.url().errors().some(error => error.kind === 'pattern')
      ? 'Use uma URL começando com http:// ou https://.'
      : ''
  );

  private readonly trail = inject(LessonTrailService);
  protected readonly prevLesson = computed(() => this.trail.prevLesson(this.content.id));
  protected readonly nextLesson = computed(() => this.trail.nextLesson(this.content.id));

  ngOnInit(): void {
    this.trail.markInProgress(this.content.id);
  }

  setField(field: keyof StudyItemFormValue, value: string): void {
    this.model.update(current => ({ ...current, [field]: value }));
  }

  submitItem(): void {
    if (!this.canSubmit()) {
      return;
    }

    const value = this.model();
    this.items.update(items => [...items, this.toStudyItem(value)]);
    this.resetForm();
  }

  resetForm(): void {
    this.model.set(emptyFormValue());
  }

  private toStudyItem(value: StudyItemFormValue): StudyItem {
    return {
      id: this.createId(),
      title: value.title.trim(),
      url: value.url.trim() || null,
      notes: value.notes.trim() || null,
      tags: value.tags
        .split(',')
        .map(tag => tag.trim())
        .filter(Boolean)
        .slice(0, 5),
      createdAt: new Date().toISOString(),
    };
  }

  private createId(): string {
    return globalThis.crypto?.randomUUID?.() ?? `study-${Date.now()}`;
  }
}
