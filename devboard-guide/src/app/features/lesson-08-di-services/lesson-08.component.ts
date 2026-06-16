// CONCEITO: inject() — DI funcional; LEGADO: constructor(private svc: Service) descartado por verbosidade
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
import { FavoritesService } from '../../core/favorites.service';
import { GitHubRepository } from '../../core/models/github.model';
import { LESSON_08_CONTENT } from './lesson-08.content';

const DEMO_REPOS: readonly GitHubRepository[] = [
  {
    id: 24195339,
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
    id: 10270250,
    name: 'react',
    full_name: 'facebook/react',
    description: 'The library for web and native user interfaces',
    html_url: 'https://github.com/facebook/react',
    stargazers_count: 228000,
    language: 'JavaScript',
    owner: { login: 'facebook', avatar_url: '' },
    updated_at: '2026-06-14T08:00:00Z',
  },
  {
    id: 11730342,
    name: 'vue',
    full_name: 'vuejs/vue',
    description: 'The Progressive JavaScript Framework',
    html_url: 'https://github.com/vuejs/vue',
    stargazers_count: 207000,
    language: 'TypeScript',
    owner: { login: 'vuejs', avatar_url: '' },
    updated_at: '2026-06-10T12:00:00Z',
  },
  {
    id: 20929025,
    name: 'TypeScript',
    full_name: 'microsoft/TypeScript',
    description: 'TypeScript is a superset of JavaScript',
    html_url: 'https://github.com/microsoft/TypeScript',
    stargazers_count: 100000,
    language: 'TypeScript',
    owner: { login: 'microsoft', avatar_url: '' },
    updated_at: '2026-06-16T06:00:00Z',
  },
];

@Component({
  selector: 'app-lesson-08',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ConceptLessonComponent, LessonNavComponent],
  template: `
    <app-concept-lesson [content]="content">
      <div class="favorites-demo">
        <label class="favorites-demo__search">
          <span>Buscar nos repos de exemplo</span>
          <input
            type="search"
            [value]="query()"
            (input)="query.set($any($event.target).value)"
            placeholder="angular, react, typescript..."
            aria-label="Buscar repositórios para favoritar"
          />
        </label>

        <section class="favorites-demo__section" aria-label="Resultados da busca">
          <h3 class="favorites-demo__title">Repositórios</h3>
          <ul class="favorites-demo__list" role="list">
            @for (repo of filteredRepos(); track repo.id) {
              <li class="favorites-demo__repo">
                <div>
                  <a [href]="repo.html_url" target="_blank" rel="noopener noreferrer">
                    {{ repo.full_name }}
                  </a>
                  @if (repo.description) {
                    <p>{{ repo.description }}</p>
                  }
                  <span>{{ repo.language }} · ★ {{ repo.stargazers_count.toLocaleString() }}</span>
                </div>

                <button
                  type="button"
                  class="favorites-demo__toggle"
                  [class.favorites-demo__toggle--active]="isFavorite(repo.id)"
                  (click)="toggle(repo)"
                  [attr.aria-pressed]="isFavorite(repo.id)"
                >
                  {{ isFavorite(repo.id) ? 'Desfavoritar' : 'Favoritar' }}
                </button>
              </li>
            } @empty {
              <li class="favorites-demo__empty">Nenhum repositório encontrado.</li>
            }
          </ul>
        </section>

        <section class="favorites-demo__section" aria-label="Favoritos persistidos">
          <h3 class="favorites-demo__title">
            Favoritos persistidos <span>{{ favorites().length }}</span>
          </h3>
          @if (favorites().length > 0) {
            <ul class="favorites-demo__favorites" role="list">
              @for (favorite of favorites(); track favorite.id) {
                <li>
                  <a [href]="favorite.html_url" target="_blank" rel="noopener noreferrer">
                    {{ favorite.full_name }}
                  </a>
                  <button
                    type="button"
                    (click)="remove(favorite.id)"
                    [attr.aria-label]="'Remover ' + favorite.full_name + ' dos favoritos'"
                  >
                    Remover
                  </button>
                </li>
              }
            </ul>
          } @else {
            <p class="favorites-demo__hint">Favoritos aparecem aqui e são salvos no localStorage.</p>
          }
          <p class="favorites-demo__hint">
            Recarregue a página: o service restaura os favoritos no construtor e o effect mantém
            cada alteração persistida.
          </p>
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
    .favorites-demo {
      display: flex;
      flex-direction: column;
      gap: var(--space-5);
    }
    .favorites-demo__search {
      display: flex;
      flex-direction: column;
      gap: var(--space-2);
      color: var(--color-subtext-1);
      font-size: 0.875rem;
    }
    .favorites-demo__search input {
      width: 100%;
      box-sizing: border-box;
      border: 1px solid var(--color-surface-2);
      border-radius: var(--border-radius);
      background: var(--color-base);
      color: var(--color-text);
      padding: var(--space-2) var(--space-3);
      font: inherit;
    }
    .favorites-demo__section {
      display: flex;
      flex-direction: column;
      gap: var(--space-3);
    }
    .favorites-demo__title {
      margin: 0;
      color: var(--color-text);
      font-size: 1rem;
      display: flex;
      gap: var(--space-2);
      align-items: center;
    }
    .favorites-demo__title span {
      color: var(--color-yellow);
      font-size: 0.875rem;
    }
    .favorites-demo__list,
    .favorites-demo__favorites {
      list-style: none;
      margin: 0;
      padding: 0;
      display: flex;
      flex-direction: column;
      gap: var(--space-2);
    }
    .favorites-demo__repo {
      display: flex;
      justify-content: space-between;
      gap: var(--space-3);
      padding: var(--space-3);
      background: var(--color-base);
      border: 1px solid var(--color-surface-1);
      border-radius: var(--border-radius);
    }
    .favorites-demo__repo div {
      min-width: 0;
      display: flex;
      flex-direction: column;
      gap: var(--space-1);
    }
    .favorites-demo__repo a,
    .favorites-demo__favorites a {
      color: var(--color-blue);
      font-weight: 700;
      text-decoration: none;
      overflow-wrap: anywhere;
    }
    .favorites-demo__repo p {
      margin: 0;
      color: var(--color-subtext-1);
      font-size: 0.8125rem;
      line-height: 1.5;
    }
    .favorites-demo__repo span {
      color: var(--color-subtext-0);
      font-size: 0.75rem;
    }
    .favorites-demo__toggle,
    .favorites-demo__favorites button {
      align-self: start;
      border: 1px solid var(--color-mauve);
      border-radius: var(--border-radius);
      background: transparent;
      color: var(--color-mauve);
      padding: var(--space-2) var(--space-3);
      font: inherit;
      font-size: 0.8125rem;
      cursor: pointer;
      white-space: nowrap;
    }
    .favorites-demo__toggle--active {
      background: var(--color-mauve);
      color: var(--color-base);
      font-weight: 700;
    }
    .favorites-demo__favorites li {
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: var(--space-3);
      padding: var(--space-2) var(--space-3);
      background: var(--color-base);
      border: 1px solid var(--color-surface-1);
      border-radius: var(--border-radius);
    }
    .favorites-demo__hint,
    .favorites-demo__empty {
      margin: 0;
      color: var(--color-subtext-0);
      font-size: 0.8125rem;
      line-height: 1.6;
    }
    @media (max-width: 640px) {
      .favorites-demo__repo,
      .favorites-demo__favorites li {
        flex-direction: column;
      }
    }
  `],
})
export class Lesson08Component implements OnInit {
  protected readonly content = LESSON_08_CONTENT;
  protected readonly query = signal('');
  protected readonly repos = DEMO_REPOS;

  private readonly favs = inject(FavoritesService);
  readonly favorites = this.favs.favorites;

  readonly filteredRepos = computed(() => {
    const query = this.query().trim().toLowerCase();
    if (!query) {
      return this.repos;
    }

    return this.repos.filter(repo =>
      [repo.full_name, repo.name, repo.description ?? '', repo.language ?? '']
        .some(value => value.toLowerCase().includes(query))
    );
  });

  private readonly trail = inject(LessonTrailService);
  protected readonly prevLesson = computed(() => this.trail.prevLesson(this.content.id));
  protected readonly nextLesson = computed(() => this.trail.nextLesson(this.content.id));

  ngOnInit(): void {
    this.trail.markInProgress(this.content.id);
  }

  isFavorite(repoId: number): boolean {
    return this.favs.isFavorite(repoId);
  }

  toggle(repo: GitHubRepository): void {
    this.favs.toggle(repo);
  }

  remove(repoId: number): void {
    this.favs.remove(repoId);
  }
}
