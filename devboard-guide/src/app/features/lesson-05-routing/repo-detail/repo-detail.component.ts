// CONCEITO: withComponentInputBinding — parâmetro de rota como input() signal; sem ActivatedRoute
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  input,
} from '@angular/core';
import { Location, SlicePipe } from '@angular/common';
import { httpResource } from '@angular/common/http';
import { AsyncStateComponent, AsyncStatus } from '../../../shared/components/async-state/async-state.component';
import { GitHubRepository } from '../../../core/models/github.model';

@Component({
  selector: 'app-repo-detail',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [AsyncStateComponent, SlicePipe],
  template: `
    <div class="repo-detail">
      <button
        class="repo-detail__back"
        (click)="goBack()"
        aria-label="Voltar para a lista de repositórios"
      >
        ← Voltar
      </button>

      <app-async-state [status]="asyncStatus()">
        <div slot="empty">
          <p>Repositório não encontrado.</p>
        </div>
        <div slot="error">
          <p>Erro ao carregar o repositório <strong>{{ owner() }}/{{ name() }}</strong>.</p>
          <button (click)="repo.reload()">Tentar novamente</button>
        </div>
        <div slot="content">
          @if (repo.value(); as r) {
            <article class="repo-detail__card">
              <header class="repo-detail__header">
                <h1 class="repo-detail__title">{{ r.full_name }}</h1>
                @if (r.description) {
                  <p class="repo-detail__desc">{{ r.description }}</p>
                }
              </header>
              <dl class="repo-detail__meta">
                @if (r.language) {
                  <div class="repo-detail__meta-item">
                    <dt>Linguagem</dt>
                    <dd>{{ r.language }}</dd>
                  </div>
                }
                <div class="repo-detail__meta-item">
                  <dt>Estrelas</dt>
                  <dd>★ {{ r.stargazers_count.toLocaleString() }}</dd>
                </div>
                <div class="repo-detail__meta-item">
                  <dt>Atualizado em</dt>
                  <dd>{{ r.updated_at | slice:0:10 }}</dd>
                </div>
              </dl>
              <a
                class="repo-detail__gh-link"
                [href]="r.html_url"
                target="_blank"
                rel="noopener noreferrer"
              >
                Ver no GitHub ↗
              </a>
            </article>
          }
        </div>
      </app-async-state>
    </div>
  `,
  styles: [`
    .repo-detail {
      max-width: 860px;
      margin: 0 auto;
      padding: var(--space-6) var(--space-4);
      display: flex;
      flex-direction: column;
      gap: var(--space-4);
    }
    .repo-detail__back {
      align-self: flex-start;
      padding: var(--space-2) var(--space-3);
      border: 1px solid var(--color-surface-2);
      border-radius: var(--border-radius);
      background: var(--color-surface-0);
      color: var(--color-text);
      font-family: var(--font-sans);
      font-size: 0.875rem;
      cursor: pointer;
    }
    .repo-detail__back:hover { background: var(--color-surface-1); }
    .repo-detail__back:focus-visible {
      outline: 2px solid var(--color-mauve);
      outline-offset: 2px;
    }
    .repo-detail__card {
      display: flex;
      flex-direction: column;
      gap: var(--space-4);
      padding: var(--space-5);
      background: var(--color-base);
      border: 1px solid var(--color-surface-1);
      border-radius: var(--border-radius);
    }
    .repo-detail__header { display: flex; flex-direction: column; gap: var(--space-2); }
    .repo-detail__title { margin: 0; font-size: 1.5rem; color: var(--color-text); }
    .repo-detail__desc { margin: 0; color: var(--color-subtext-1); line-height: 1.6; }
    .repo-detail__meta {
      display: flex;
      gap: var(--space-4);
      flex-wrap: wrap;
      margin: 0;
    }
    .repo-detail__meta-item { display: flex; flex-direction: column; gap: 2px; }
    .repo-detail__meta-item dt { font-size: 0.75rem; color: var(--color-subtext-0); }
    .repo-detail__meta-item dd { margin: 0; font-size: 0.9375rem; color: var(--color-text); font-weight: 600; }
    .repo-detail__gh-link {
      align-self: flex-start;
      color: var(--color-blue);
      font-size: 0.9375rem;
      text-decoration: none;
    }
    .repo-detail__gh-link:hover { text-decoration: underline; }
  `],
})
export class RepoDetailComponent {
  // O Angular injeta os parâmetros de rota :owner e :name aqui via withComponentInputBinding
  readonly owner = input.required<string>();
  readonly name = input.required<string>();

  // httpResource reage quando owner() ou name() mudam — URL se reconstrói automaticamente
  readonly repo = httpResource<GitHubRepository>(
    () => `https://api.github.com/repos/${this.owner()}/${this.name()}`
  );

  readonly asyncStatus = computed((): AsyncStatus => {
    if (this.repo.isLoading()) return 'loading';
    if (this.repo.error() !== undefined) return 'error';
    return this.repo.value() !== undefined ? 'content' : 'empty';
  });

  private readonly location = inject(Location);

  goBack(): void {
    this.location.back();
  }
}
