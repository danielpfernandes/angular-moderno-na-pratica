// CONCEITO: LiveAnnouncer — anuncia mudanças dinâmicas para leitores de tela sem mover o foco
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  ElementRef,
  inject,
  OnDestroy,
  OnInit,
  signal,
  ViewChild,
} from '@angular/core';
import { FocusTrap, FocusTrapFactory, LiveAnnouncer } from '@angular/cdk/a11y';
import { ConceptLessonComponent } from '../../shared/components/concept-lesson/concept-lesson.component';
import { LessonNavComponent } from '../../shared/components/lesson-nav/lesson-nav.component';
import { LessonTrailService } from '../../core/lesson-trail.service';
import { GitHubRepository } from '../../core/models/github.model';
import { LESSON_10_CONTENT } from './lesson-10.content';

const ACCESSIBLE_REPOS: readonly GitHubRepository[] = [
  {
    id: 1,
    name: 'angular',
    full_name: 'angular/angular',
    description: 'Deliver web apps with confidence',
    html_url: 'https://github.com/angular/angular',
    stargazers_count: 96000,
    language: 'TypeScript',
    owner: { login: 'angular', avatar_url: '' },
    updated_at: '2026-06-15T10:00:00Z',
  },
  {
    id: 2,
    name: 'typescript',
    full_name: 'microsoft/TypeScript',
    description: 'TypeScript is a superset of JavaScript',
    html_url: 'https://github.com/microsoft/TypeScript',
    stargazers_count: 100000,
    language: 'TypeScript',
    owner: { login: 'microsoft', avatar_url: '' },
    updated_at: '2026-06-16T06:00:00Z',
  },
  {
    id: 3,
    name: 'cdk',
    full_name: 'angular/components',
    description: 'Angular Material and CDK components',
    html_url: 'https://github.com/angular/components',
    stargazers_count: 25000,
    language: 'TypeScript',
    owner: { login: 'angular', avatar_url: '' },
    updated_at: '2026-06-12T08:00:00Z',
  },
];

@Component({
  selector: 'app-lesson-10',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ConceptLessonComponent, LessonNavComponent],
  template: `
    <app-concept-lesson [content]="content">
      <div class="a11y-demo">
        <label class="a11y-demo__search">
          <span>Buscar repositórios</span>
          <input
            type="search"
            [value]="query()"
            (input)="updateQuery($any($event.target).value)"
            aria-label="Buscar repositórios"
          />
        </label>

        <p class="a11y-demo__status" aria-live="polite">
          {{ results().length }} resultado{{ results().length === 1 ? '' : 's' }}
        </p>

        <ul class="a11y-demo__list" role="list" aria-live="polite">
          @for (repo of results(); track repo.id) {
            <li class="a11y-demo__item">
              <div>
                <strong>{{ repo.full_name }}</strong>
                @if (repo.description) {
                  <p>{{ repo.description }}</p>
                }
              </div>
              <button type="button" (click)="openDetails(repo)">
                Detalhes
              </button>
            </li>
          } @empty {
            <li class="a11y-demo__empty">Nenhum repositório encontrado.</li>
          }
        </ul>

        @if (modalRepo()) {
          <div class="a11y-demo__backdrop" role="presentation">
            <section
              #dialogPanel
              class="a11y-demo__modal"
              role="dialog"
              aria-modal="true"
              aria-labelledby="repo-dialog-title"
            >
              <h3 id="repo-dialog-title">{{ modalRepo()?.full_name }}</h3>
              <p>{{ modalRepo()?.description }}</p>
              <a [href]="modalRepo()?.html_url" target="_blank" rel="noopener noreferrer">
                Abrir no GitHub
              </a>
              <button
                type="button"
                (click)="closeDetails()"
                aria-label="Fechar detalhes"
              >
                Fechar
              </button>
            </section>
          </div>
        }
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
    .a11y-demo {
      display: flex;
      flex-direction: column;
      gap: var(--space-4);
    }
    .a11y-demo__search {
      display: flex;
      flex-direction: column;
      gap: var(--space-2);
      color: var(--color-subtext-1);
      font-size: 0.875rem;
    }
    .a11y-demo__search input {
      border: 1px solid var(--color-surface-2);
      border-radius: var(--border-radius);
      background: var(--color-base);
      color: var(--color-text);
      padding: var(--space-2) var(--space-3);
      font: inherit;
    }
    .a11y-demo__search input:focus-visible,
    .a11y-demo button:focus-visible,
    .a11y-demo a:focus-visible {
      outline: 2px solid var(--color-blue);
      outline-offset: 2px;
    }
    .a11y-demo__status {
      margin: 0;
      color: var(--color-subtext-0);
      font-size: 0.8125rem;
    }
    .a11y-demo__list {
      list-style: none;
      margin: 0;
      padding: 0;
      display: flex;
      flex-direction: column;
      gap: var(--space-2);
    }
    .a11y-demo__item {
      display: flex;
      justify-content: space-between;
      gap: var(--space-3);
      padding: var(--space-3);
      background: var(--color-base);
      border: 1px solid var(--color-surface-1);
      border-radius: var(--border-radius);
    }
    .a11y-demo__item strong {
      color: var(--color-text);
    }
    .a11y-demo__item p,
    .a11y-demo__empty {
      margin: var(--space-1) 0 0;
      color: var(--color-subtext-1);
      font-size: 0.8125rem;
      line-height: 1.5;
    }
    .a11y-demo button {
      align-self: start;
      border: 1px solid var(--color-blue);
      border-radius: var(--border-radius);
      background: transparent;
      color: var(--color-blue);
      padding: var(--space-2) var(--space-3);
      font: inherit;
      cursor: pointer;
    }
    .a11y-demo__backdrop {
      position: fixed;
      inset: 0;
      z-index: 20;
      display: grid;
      place-items: center;
      padding: var(--space-4);
      background: rgba(17 17 27 / 0.72);
    }
    .a11y-demo__modal {
      width: min(100%, 32rem);
      display: flex;
      flex-direction: column;
      gap: var(--space-3);
      padding: var(--space-5);
      background: var(--color-base);
      border: 1px solid var(--color-blue);
      border-radius: var(--border-radius);
      box-shadow: 0 16px 40px rgba(0 0 0 / 0.35);
    }
    .a11y-demo__modal h3,
    .a11y-demo__modal p {
      margin: 0;
    }
    .a11y-demo__modal h3 {
      color: var(--color-text);
    }
    .a11y-demo__modal p {
      color: var(--color-subtext-1);
      line-height: 1.6;
    }
    .a11y-demo__modal a {
      color: var(--color-blue);
    }
    @media (max-width: 640px) {
      .a11y-demo__item {
        flex-direction: column;
      }
    }
  `],
})
export class Lesson10Component implements OnInit, OnDestroy {
  protected readonly content = LESSON_10_CONTENT;
  readonly query = signal('');
  readonly modalRepo = signal<GitHubRepository | null>(null);

  private focusTrap: FocusTrap | undefined;
  private readonly announcer = inject(LiveAnnouncer);
  private readonly focusTrapFactory = inject(FocusTrapFactory);

  readonly results = computed(() => {
    const query = this.query().trim().toLowerCase();
    if (!query) {
      return ACCESSIBLE_REPOS;
    }

    return ACCESSIBLE_REPOS.filter(repo =>
      [repo.full_name, repo.name, repo.description ?? '', repo.language ?? '']
        .some(value => value.toLowerCase().includes(query))
    );
  });

  private readonly trail = inject(LessonTrailService);
  protected readonly prevLesson = computed(() => this.trail.prevLesson(this.content.id));
  protected readonly nextLesson = computed(() => this.trail.nextLesson(this.content.id));

  @ViewChild('dialogPanel')
  set dialogPanel(element: ElementRef<HTMLElement> | undefined) {
    this.focusTrap?.destroy();
    this.focusTrap = undefined;

    if (element) {
      this.focusTrap = this.focusTrapFactory.create(element.nativeElement);
      void this.focusTrap.focusInitialElementWhenReady();
    }
  }

  ngOnInit(): void {
    this.trail.markInProgress(this.content.id);
  }

  ngOnDestroy(): void {
    this.focusTrap?.destroy();
  }

  updateQuery(value: string): void {
    this.query.set(value);
    void this.announcer.announce(
      `${this.results().length} repositórios encontrados para '${value}'`,
      'polite'
    );
  }

  openDetails(repo: GitHubRepository): void {
    this.modalRepo.set(repo);
  }

  closeDetails(): void {
    this.modalRepo.set(null);
    this.focusTrap?.destroy();
    this.focusTrap = undefined;
  }
}
