import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLink, RouterOutlet } from '@angular/router';
import { ProgressService } from './core/progress.service';
import { LessonTrailService } from './core/lesson-trail.service';

// CONCEITO: injete services com efeitos colaterais no componente raiz para garantir
// que o effect() de persistência seja criado no startup, não apenas quando o
// componente filho que usa o service é renderizado pela primeira vez.
@Component({
  selector: 'app-root',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterOutlet, RouterLink],
  template: `
    <header class="app-header">
      <nav class="app-nav" aria-label="Navegação principal">
        <a class="app-nav__brand" routerLink="/" aria-label="Angular Moderno na Prática — início">
          <span class="app-nav__logo" aria-hidden="true">⟨/⟩</span>
          Angular Moderno na Prática
        </a>
        <div class="app-nav__stats" aria-live="polite" aria-atomic="true">
          <span class="app-nav__progress">
            {{ trail.completedCount() }}/{{ trail.lessons().length }} aulas
          </span>
          @if (trail.isTrailComplete()) {
            <span class="app-nav__badge">Trilha completa 🎉</span>
          }
        </div>
      </nav>
    </header>
    <main id="main-content" class="app-main">
      <router-outlet />
    </main>
  `,
  styles: [`
    :host {
      display: flex;
      flex-direction: column;
      min-height: 100dvh;
    }
    .app-header {
      position: sticky;
      top: 0;
      z-index: 100;
      background: rgba(255 255 255 / 0.92);
      border-bottom: 1px solid var(--color-surface-1);
      backdrop-filter: blur(12px);
      box-shadow: 0 1px 0 rgba(22 32 51 / 0.04);
    }
    .app-nav {
      max-width: 1100px;
      margin: 0 auto;
      padding: var(--space-3) var(--space-4);
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: var(--space-4);
    }
    .app-nav__brand {
      display: flex;
      align-items: center;
      gap: var(--space-2);
      text-decoration: none;
      color: var(--color-text);
      font-weight: 700;
      font-size: 1rem;
    }
    .app-nav__brand:hover, .app-nav__brand:focus-visible {
      color: var(--color-blue);
      outline: 3px solid rgba(40 94 184 / 0.22);
      outline-offset: 4px;
      border-radius: 4px;
    }
    .app-nav__logo {
      font-family: var(--font-mono);
      color: var(--color-blue);
      font-size: 1.125rem;
    }
    .app-nav__stats {
      display: flex;
      align-items: center;
      gap: var(--space-3);
    }
    .app-nav__progress {
      font-size: 0.8125rem;
      color: var(--color-subtext-0);
      font-family: var(--font-mono);
    }
    .app-nav__badge {
      font-size: 0.75rem;
      background: rgba(38 116 71 / 0.10);
      color: var(--color-green);
      padding: 0.2rem 0.6rem;
      border-radius: 999px;
      font-weight: 600;
    }
    .app-main {
      flex: 1;
    }
  `],
})
export class App {
  protected readonly trail = inject(LessonTrailService);
  // ProgressService é injetado para garantir que o effect() de persistência seja iniciado
  // já no bootstrap da app, não apenas quando um componente filho o injetar.
  private readonly _progress = inject(ProgressService);
}
