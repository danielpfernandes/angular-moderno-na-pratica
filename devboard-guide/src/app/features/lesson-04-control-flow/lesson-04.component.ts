// CONCEITO: @for com track — substitui *ngFor; track evita re-criação de DOM
// CONCEITO: @if/@else — sintaxe nativa sem ng-container desnecessário
// CONCEITO: @switch — múltiplos casos mutuamente exclusivos sem diretiva de atributo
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
import { GitHubRepository } from '../../core/models/github.model';
import { LESSON_04_CONTENT } from './lesson-04.content';

// Dados mock: permitem o exemplo funcionar sem conexão com a API
const MOCK_REPOS: readonly GitHubRepository[] = [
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
    id: 3,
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
    id: 4,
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
    id: 5,
    name: 'svelte',
    full_name: 'sveltejs/svelte',
    description: 'Cybernetically enhanced web apps',
    html_url: 'https://github.com/sveltejs/svelte',
    stargazers_count: 80000,
    language: 'JavaScript',
    owner: { login: 'sveltejs', avatar_url: '' },
    updated_at: '2026-06-13T14:00:00Z',
  },
];

// Linguagens distintas presentes nos mocks
const LANGUAGES = ['all', ...new Set(MOCK_REPOS.map(r => r.language ?? 'Other'))];

type SortKey = 'stars' | 'updated';

@Component({
  selector: 'app-lesson-04',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ConceptLessonComponent, LessonNavComponent],
  template: `
    <app-concept-lesson [content]="content">
      <!-- Exemplo interativo: lista com filtro e ordenação usando o novo control flow -->
      <div class="example">

        <!-- Filtros de linguagem usando @for para renderizar os botões -->
        <div class="example__filters" role="group" aria-label="Filtrar por linguagem">
          @for (lang of languages; track lang) {
            <button
              class="example__filter-btn"
              [class.example__filter-btn--active]="filter() === lang"
              (click)="filter.set(lang)"
              [attr.aria-pressed]="filter() === lang"
            >
              {{ lang === 'all' ? 'Todos' : lang }}
            </button>
          }
        </div>

        <!-- Ordenação usando @switch para o rótulo ativo -->
        <div class="example__sort-bar">
          <span class="example__sort-label">Ordenar por:</span>
          <button
            class="example__sort-btn"
            [class.example__sort-btn--active]="sort() === 'stars'"
            (click)="sort.set('stars')"
            aria-label="Ordenar por estrelas"
          >★ Estrelas</button>
          <button
            class="example__sort-btn"
            [class.example__sort-btn--active]="sort() === 'updated'"
            (click)="sort.set('updated')"
            aria-label="Ordenar por data de atualização"
          >🕒 Atualização</button>
        </div>

        <!-- @switch para o subtítulo contextual do filtro ativo -->
        <p class="example__context-label" aria-live="polite">
          @switch (filter()) {
            @case ('all') { Mostrando todos os repositórios }
            @case ('TypeScript') { Apenas repositórios em TypeScript }
            @case ('JavaScript') { Apenas repositórios em JavaScript }
            @default { Linguagem: {{ filter() }} }
          }
          — ordenados por
          @switch (sort()) {
            @case ('stars') { número de estrelas }
            @case ('updated') { data de atualização }
          }
        </p>

        <!-- @for com track + @empty integrado -->
        <ul class="example__list" role="list" aria-label="Lista de repositórios">
          @for (repo of filtered(); track repo.id) {
            <li class="example__repo-card">
              <div class="example__repo-header">
                <a
                  class="example__repo-name"
                  [href]="repo.html_url"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {{ repo.full_name }}
                </a>
                @if (repo.language) {
                  <span class="example__repo-lang">{{ repo.language }}</span>
                }
              </div>
              @if (repo.description) {
                <p class="example__repo-desc">{{ repo.description }}</p>
              }
              <span class="example__repo-stars" [attr.aria-label]="repo.stargazers_count + ' estrelas'">
                ★ {{ repo.stargazers_count.toLocaleString() }}
              </span>
            </li>
          } @empty {
            <li class="example__empty" role="status">
              Nenhum repositório encontrado para <strong>{{ filter() }}</strong>.
            </li>
          }
        </ul>

        <p class="example__count" aria-live="polite">
          {{ filtered().length }} repositório{{ filtered().length === 1 ? '' : 's' }}
        </p>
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
      gap: var(--space-3);
    }
    .example__filters {
      display: flex;
      flex-wrap: wrap;
      gap: var(--space-2);
    }
    .example__filter-btn {
      padding: var(--space-1) var(--space-3);
      border: 1px solid var(--color-surface-2);
      border-radius: 100px;
      background: var(--color-surface-0);
      color: var(--color-subtext-1);
      font-size: 0.8125rem;
      font-family: var(--font-sans);
      cursor: pointer;
      transition: all 0.15s;
    }
    .example__filter-btn:hover {
      background: var(--color-surface-1);
      color: var(--color-text);
    }
    .example__filter-btn--active {
      background: var(--color-mauve);
      border-color: var(--color-mauve);
      color: var(--color-base);
      font-weight: 600;
    }
    .example__filter-btn:focus-visible {
      outline: 2px solid var(--color-mauve);
      outline-offset: 2px;
    }
    .example__sort-bar {
      display: flex;
      align-items: center;
      gap: var(--space-2);
    }
    .example__sort-label {
      font-size: 0.8125rem;
      color: var(--color-subtext-0);
    }
    .example__sort-btn {
      padding: var(--space-1) var(--space-3);
      border: 1px solid var(--color-surface-2);
      border-radius: var(--border-radius);
      background: var(--color-surface-0);
      color: var(--color-subtext-1);
      font-size: 0.8125rem;
      font-family: var(--font-sans);
      cursor: pointer;
    }
    .example__sort-btn--active {
      color: var(--color-blue);
      border-color: var(--color-blue);
      font-weight: 600;
    }
    .example__sort-btn:focus-visible {
      outline: 2px solid var(--color-blue);
      outline-offset: 2px;
    }
    .example__context-label {
      margin: 0;
      font-size: 0.8125rem;
      color: var(--color-subtext-0);
    }
    .example__list {
      list-style: none;
      margin: 0;
      padding: 0;
      display: flex;
      flex-direction: column;
      gap: var(--space-2);
    }
    .example__repo-card {
      padding: var(--space-3) var(--space-4);
      background: var(--color-base);
      border: 1px solid var(--color-surface-1);
      border-radius: var(--border-radius);
      display: flex;
      flex-direction: column;
      gap: var(--space-1);
    }
    .example__repo-header {
      display: flex;
      align-items: center;
      gap: var(--space-2);
      flex-wrap: wrap;
    }
    .example__repo-name {
      font-weight: 600;
      color: var(--color-blue);
      text-decoration: none;
      font-size: 0.9375rem;
    }
    .example__repo-name:hover { text-decoration: underline; }
    .example__repo-lang {
      padding: 1px 8px;
      background: var(--color-surface-1);
      border-radius: 100px;
      font-size: 0.75rem;
      color: var(--color-subtext-1);
    }
    .example__repo-desc {
      margin: 0;
      font-size: 0.8125rem;
      color: var(--color-subtext-1);
      line-height: 1.5;
    }
    .example__repo-stars {
      font-size: 0.8125rem;
      color: var(--color-yellow);
    }
    .example__empty {
      padding: var(--space-6);
      text-align: center;
      color: var(--color-subtext-1);
      font-size: 0.9375rem;
      list-style: none;
    }
    .example__count {
      margin: 0;
      font-size: 0.8125rem;
      color: var(--color-subtext-0);
      text-align: right;
    }
  `],
})
export class Lesson04Component implements OnInit {
  protected readonly content = LESSON_04_CONTENT;
  protected readonly languages = LANGUAGES;

  // Filtro ativo: 'all' ou nome de linguagem
  readonly filter = signal('all');

  // Critério de ordenação
  readonly sort = signal<SortKey>('stars');

  // Lista derivada: aplica filtro + ordenação automaticamente
  readonly filtered = computed((): readonly GitHubRepository[] => {
    const repos = MOCK_REPOS;
    const f = this.filter();
    const byLang = f === 'all' ? repos : repos.filter(r => r.language === f);

    return this.sort() === 'stars'
      ? [...byLang].sort((a, b) => b.stargazers_count - a.stargazers_count)
      : [...byLang].sort(
          (a, b) => new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime()
        );
  });

  private readonly trail = inject(LessonTrailService);
  protected readonly prevLesson = computed(() => this.trail.prevLesson(this.content.id));
  protected readonly nextLesson = computed(() => this.trail.nextLesson(this.content.id));

  ngOnInit(): void {
    this.trail.markInProgress(this.content.id);
  }
}
