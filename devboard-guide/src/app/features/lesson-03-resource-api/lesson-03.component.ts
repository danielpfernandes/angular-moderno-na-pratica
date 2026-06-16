// CONCEITO: httpResource — dados assíncronos como signal; sem subscribe, sem takeUntil
// CONCEITO: RxJS interop justificado — toObservable + debounceTime onde signals não chegam
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  OnInit,
  signal,
} from '@angular/core';
import { httpResource } from '@angular/common/http';
import { toSignal, toObservable } from '@angular/core/rxjs-interop';
import { debounceTime, distinctUntilChanged } from 'rxjs';
import { ConceptLessonComponent } from '../../shared/components/concept-lesson/concept-lesson.component';
import { LessonNavComponent } from '../../shared/components/lesson-nav/lesson-nav.component';
import { AsyncStateComponent, AsyncStatus } from '../../shared/components/async-state/async-state.component';
import { LessonTrailService } from '../../core/lesson-trail.service';
import { GitHubSearchResult } from '../../core/models/github.model';
import { LESSON_03_CONTENT } from './lesson-03.content';

@Component({
  selector: 'app-lesson-03',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ConceptLessonComponent, LessonNavComponent, AsyncStateComponent],
  template: `
    <app-concept-lesson [content]="content">
      <!-- Exemplo interativo: busca de repositórios GitHub com debounce -->
      <div class="example">
        <div class="example__search">
          <label class="example__label" for="gh-search-input">
            Buscar repositórios no GitHub:
          </label>
          <input
            id="gh-search-input"
            class="example__input"
            type="search"
            [value]="query()"
            (input)="query.set($any($event.target).value)"
            placeholder="ex: angular, signals, typescript..."
            aria-describedby="debounce-status"
          />
          <p class="example__debounce-hint" id="debounce-status" aria-live="polite">
            @if (query() !== debouncedQuery()) {
              <span>Aguardando 300ms...</span>
            } @else if (debouncedQuery()) {
              <span>Buscando: <code>{{ debouncedQuery() }}</code></span>
            } @else {
              <span>Digite um termo para buscar.</span>
            }
          </p>
        </div>

        <app-async-state [status]="asyncStatus()">
          <div slot="empty">
            @if (!debouncedQuery()) {
              <p>Digite um termo para buscar repositórios.</p>
            } @else {
              <p>Nenhum repositório encontrado para <strong>{{ debouncedQuery() }}</strong>.</p>
            }
          </div>

          <div slot="error" class="error-slot">
            <p class="error-slot__msg">Erro ao buscar repositórios.</p>
            <button
              class="example__retry-btn"
              (click)="repos.reload()"
              aria-label="Tentar novamente"
            >
              Tentar novamente
            </button>
          </div>

          <div slot="content">
            <p class="example__count" aria-live="polite" aria-atomic="true">
              {{ repos.value()?.total_count ?? 0 }} repositórios encontrados
            </p>
            <ul class="example__results" role="list">
              @for (repo of repos.value()?.items ?? []; track repo.id) {
                <li class="example__repo-card">
                  <a
                    class="example__repo-name"
                    [href]="repo.html_url"
                    target="_blank"
                    rel="noopener noreferrer"
                    [attr.aria-label]="repo.full_name + ' (abre no GitHub)'"
                  >
                    {{ repo.full_name }}
                  </a>
                  @if (repo.description) {
                    <p class="example__repo-desc">{{ repo.description }}</p>
                  }
                  <div class="example__repo-meta">
                    @if (repo.language) {
                      <span class="example__repo-lang">{{ repo.language }}</span>
                    }
                    <span class="example__repo-stars" [attr.aria-label]="repo.stargazers_count + ' estrelas'">
                      ★ {{ repo.stargazers_count }}
                    </span>
                  </div>
                </li>
              }
            </ul>
          </div>
        </app-async-state>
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
    .example__search {
      display: flex;
      flex-direction: column;
      gap: var(--space-2);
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
    .example__debounce-hint {
      margin: 0;
      font-size: 0.8125rem;
      color: var(--color-subtext-0);
    }
    .example__debounce-hint code {
      font-family: var(--font-mono);
      color: var(--color-mauve);
    }
    .example__count {
      margin: 0 0 var(--space-3);
      font-size: 0.875rem;
      color: var(--color-subtext-1);
    }
    .example__results {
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
    .example__repo-name {
      font-weight: 600;
      color: var(--color-blue);
      text-decoration: none;
      font-size: 0.9375rem;
    }
    .example__repo-name:hover { text-decoration: underline; }
    .example__repo-desc {
      margin: 0;
      font-size: 0.8125rem;
      color: var(--color-subtext-1);
      line-height: 1.5;
    }
    .example__repo-meta {
      display: flex;
      gap: var(--space-3);
      font-size: 0.75rem;
      color: var(--color-subtext-0);
    }
    .example__repo-lang {
      padding: 2px 8px;
      background: var(--color-surface-1);
      border-radius: 100px;
    }
    .error-slot {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: var(--space-3);
    }
    .error-slot__msg { margin: 0; }
    .example__retry-btn {
      padding: var(--space-2) var(--space-4);
      border: 1px solid var(--color-red);
      border-radius: var(--border-radius);
      background: transparent;
      color: var(--color-red);
      font-family: var(--font-sans);
      font-size: 0.875rem;
      cursor: pointer;
    }
    .example__retry-btn:hover { background: rgba(243 139 168 / 0.1); }
    .example__retry-btn:focus-visible {
      outline: 2px solid var(--color-red);
      outline-offset: 2px;
    }
  `],
})
export class Lesson03Component implements OnInit {
  protected readonly content = LESSON_03_CONTENT;

  // Estado bruto — atualizado a cada tecla
  readonly query = signal('');

  // Debounce via RxJS interop: justificado porque signals não têm debounceTime nativo
  readonly debouncedQuery = toSignal(
    toObservable(this.query).pipe(
      debounceTime(300),
      distinctUntilChanged()
    ),
    { initialValue: '' }
  );

  // httpResource: recalcula quando debouncedQuery muda; undefined → Idle (sem requisição)
  readonly repos = httpResource<GitHubSearchResult>(
    () => this.debouncedQuery()
      ? `https://api.github.com/search/repositories?q=${encodeURIComponent(this.debouncedQuery())}&per_page=10`
      : undefined
  );

  // Mapeia o estado do httpResource para AsyncStatus do nosso AsyncStateComponent.
  // Evita importar ResourceStatus (const enum — apagado em build time, undefined em JIT).
  readonly asyncStatus = computed((): AsyncStatus => {
    if (this.repos.isLoading()) return 'loading';
    if (this.repos.error() !== undefined) return 'error';
    return (this.repos.value()?.items?.length ?? 0) > 0 ? 'content' : 'empty';
  });

  private readonly trail = inject(LessonTrailService);
  protected readonly prevLesson = computed(() => this.trail.prevLesson(this.content.id));
  protected readonly nextLesson = computed(() => this.trail.nextLesson(this.content.id));

  ngOnInit(): void {
    this.trail.markInProgress(this.content.id);
  }
}
