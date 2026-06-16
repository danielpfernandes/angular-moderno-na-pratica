// CONCEITO: loadComponent — lazy loading por componente; cada rota é um chunk separado
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  OnInit,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { ConceptLessonComponent } from '../../shared/components/concept-lesson/concept-lesson.component';
import { LessonNavComponent } from '../../shared/components/lesson-nav/lesson-nav.component';
import { LessonTrailService } from '../../core/lesson-trail.service';
import { LESSON_05_CONTENT } from './lesson-05.content';

// Mesmo conjunto de mocks da Aula 4 — representam o laboratório compartilhado
const DEMO_REPOS = [
  { owner: 'angular', name: 'angular', stars: 96000, language: 'TypeScript' },
  { owner: 'microsoft', name: 'TypeScript', stars: 100000, language: 'TypeScript' },
  { owner: 'facebook', name: 'react', stars: 228000, language: 'JavaScript' },
  { owner: 'vuejs', name: 'vue', stars: 207000, language: 'TypeScript' },
] as const;

// Árvore de rotas da app para exibição didática
const ROUTE_TREE = [
  { path: '/', label: 'HomeComponent', note: 'loadComponent — chunk da home' },
  { path: '/lessons/01-standalone', label: 'Lesson01Component', note: 'chunk separado' },
  { path: '/lessons/02-signals', label: 'Lesson02Component', note: 'chunk separado' },
  { path: '/lessons/05-routing', label: 'Lesson05Component', note: 'esta rota' },
  { path: '/lessons/05-routing/repo/:owner/:name', label: 'RepoDetailComponent', note: 'params como input()' },
] as const;

@Component({
  selector: 'app-lesson-05',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ConceptLessonComponent, LessonNavComponent, RouterLink],
  template: `
    <app-concept-lesson [content]="content">
      <div class="example">

        <!-- Árvore de rotas da app -->
        <section class="example__section">
          <h3 class="example__section-title">Rotas desta app (simplificado)</h3>
          <ul class="example__routes" role="list">
            @for (route of routeTree; track route.path) {
              <li
                class="example__route"
                [class.example__route--current]="route.path === '/lessons/05-routing'"
              >
                <code class="example__route-path">{{ route.path }}</code>
                <span class="example__route-label">→ {{ route.label }}</span>
                <span class="example__route-note">{{ route.note }}</span>
              </li>
            }
          </ul>
        </section>

        <!-- Lista de repos com link para a rota de detalhe parametrizada -->
        <section class="example__section">
          <h3 class="example__section-title">
            Repositórios — clique para ver o detalhe via rota parametrizada
          </h3>
          <ul class="example__repos" role="list">
            @for (repo of demoRepos; track repo.name) {
              <li class="example__repo-card">
                <a
                  class="example__repo-link"
                  [routerLink]="['/lessons/05-routing/repo', repo.owner, repo.name]"
                  [attr.aria-label]="'Ver detalhe de ' + repo.owner + '/' + repo.name"
                >
                  <span class="example__repo-name">{{ repo.owner }}/{{ repo.name }}</span>
                  <span class="example__repo-meta">{{ repo.language }} · ★ {{ repo.stars.toLocaleString() }}</span>
                </a>
              </li>
            }
          </ul>
          <p class="example__hint">
            A URL muda para <code>/lessons/05-routing/repo/:owner/:name</code> e o Angular
            injeta <code>:owner</code> e <code>:name</code> como <code>input()</code> no
            <code>RepoDetailComponent</code>.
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
    .example { display: flex; flex-direction: column; gap: var(--space-5); }
    .example__section { display: flex; flex-direction: column; gap: var(--space-3); }
    .example__section-title {
      margin: 0;
      font-size: 0.9375rem;
      font-weight: 600;
      color: var(--color-text);
    }
    .example__routes {
      list-style: none;
      margin: 0;
      padding: 0;
      display: flex;
      flex-direction: column;
      gap: var(--space-1);
      font-size: 0.8125rem;
    }
    .example__route {
      display: flex;
      align-items: baseline;
      gap: var(--space-2);
      flex-wrap: wrap;
      padding: var(--space-2) var(--space-3);
      background: var(--color-base);
      border: 1px solid var(--color-surface-1);
      border-radius: var(--border-radius);
    }
    .example__route--current {
      border-color: var(--color-mauve);
      background: rgba(203 166 247 / 0.05);
    }
    .example__route-path {
      font-family: var(--font-mono);
      color: var(--color-blue);
    }
    .example__route-label {
      color: var(--color-green);
      font-family: var(--font-mono);
    }
    .example__route-note {
      color: var(--color-subtext-0);
      font-size: 0.75rem;
    }
    .example__repos {
      list-style: none;
      margin: 0;
      padding: 0;
      display: flex;
      flex-direction: column;
      gap: var(--space-2);
    }
    .example__repo-card {
      background: var(--color-base);
      border: 1px solid var(--color-surface-1);
      border-radius: var(--border-radius);
      transition: border-color 0.15s;
    }
    .example__repo-card:hover { border-color: var(--color-mauve); }
    .example__repo-link {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: var(--space-3) var(--space-4);
      text-decoration: none;
      gap: var(--space-3);
    }
    .example__repo-name {
      font-weight: 600;
      color: var(--color-text);
      font-family: var(--font-mono);
      font-size: 0.9375rem;
    }
    .example__repo-meta {
      font-size: 0.8125rem;
      color: var(--color-subtext-0);
    }
    .example__repo-link:focus-visible {
      outline: 2px solid var(--color-mauve);
      outline-offset: 2px;
      border-radius: var(--border-radius);
    }
    .example__hint {
      margin: 0;
      font-size: 0.8125rem;
      color: var(--color-subtext-0);
      line-height: 1.6;
    }
    .example__hint code {
      font-family: var(--font-mono);
      color: var(--color-mauve);
      font-size: 0.8125rem;
    }
  `],
})
export class Lesson05Component implements OnInit {
  protected readonly content = LESSON_05_CONTENT;
  protected readonly demoRepos = DEMO_REPOS;
  protected readonly routeTree = ROUTE_TREE;

  private readonly trail = inject(LessonTrailService);
  protected readonly prevLesson = computed(() => this.trail.prevLesson(this.content.id));
  protected readonly nextLesson = computed(() => this.trail.nextLesson(this.content.id));

  ngOnInit(): void {
    this.trail.markInProgress(this.content.id);
  }
}
