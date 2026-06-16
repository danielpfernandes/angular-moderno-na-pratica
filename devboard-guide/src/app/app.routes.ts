import { Routes } from '@angular/router';

// CONCEITO: loadComponent — lazy loading por rota.
// Cada aula é um chunk JS separado. O browser só baixa o código da aula quando
// o usuário navega para ela, não no carregamento inicial da app.
// trade-off: pequeno delay na primeira visita a cada aula (rede + parse do chunk).
// Mitigável com prefetch; aceitável para app de estudo.
export const routes: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('./features/home/home.component').then(m => m.HomeComponent),
    title: 'Angular Moderno na Prática — Roadmap',
  },
  {
    path: 'lessons/01-standalone',
    loadComponent: () =>
      import('./features/lesson-01-standalone/lesson-01.component').then(
        m => m.Lesson01Component
      ),
    title: 'Aula 1 — Standalone & Estrutura Moderna',
  },
  {
    path: 'lessons/02-signals',
    loadComponent: () =>
      import('./features/lesson-02-signals/lesson-02.component').then(
        m => m.Lesson02Component
      ),
    title: 'Aula 2 — Signals',
  },
  {
    path: 'lessons/03-resource-api',
    loadComponent: () =>
      import('./features/lesson-03-resource-api/lesson-03.component').then(
        m => m.Lesson03Component
      ),
    title: 'Aula 3 — Resource API & Debounce',
  },
  {
    path: 'lessons/04-control-flow',
    loadComponent: () =>
      import('./features/lesson-04-control-flow/lesson-04.component').then(
        m => m.Lesson04Component
      ),
    title: 'Aula 4 — Novo Control Flow',
  },
  {
    path: 'lessons/05-routing',
    loadComponent: () =>
      import('./features/lesson-05-routing/lesson-05.component').then(
        m => m.Lesson05Component
      ),
    title: 'Aula 5 — Roteamento & Lazy Loading',
  },
  {
    path: 'lessons/05-routing/repo/:owner/:name',
    loadComponent: () =>
      import('./features/lesson-05-routing/repo-detail/repo-detail.component').then(
        m => m.RepoDetailComponent
      ),
    title: 'Detalhe do Repositório',
  },
  {
    path: 'lessons/06-defer',
    loadComponent: () =>
      import('./features/lesson-06-defer/lesson-06.component').then(
        m => m.Lesson06Component
      ),
    title: 'Aula 6 — @defer',
  },
  {
    path: 'lessons/07-signal-forms',
    loadComponent: () =>
      import('./features/lesson-07-signal-forms/lesson-07.component').then(
        m => m.Lesson07Component
      ),
    title: 'Aula 7 — Signal Forms',
  },
  {
    path: 'lessons/08-di-services',
    loadComponent: () =>
      import('./features/lesson-08-di-services/lesson-08.component').then(
        m => m.Lesson08Component
      ),
    title: 'Aula 8 — DI & Services',
  },
  {
    path: 'lessons/09-change-detection',
    loadComponent: () =>
      import('./features/lesson-09-change-detection/lesson-09.component').then(
        m => m.Lesson09Component
      ),
    title: 'Aula 9 — Change Detection',
  },
  {
    path: 'lessons/10-accessibility',
    loadComponent: () =>
      import('./features/lesson-10-accessibility/lesson-10.component').then(
        m => m.Lesson10Component
      ),
    title: 'Aula 10 — Acessibilidade',
  },
  {
    path: 'lessons/11-testing',
    loadComponent: () =>
      import('./features/lesson-11-testing/lesson-11.component').then(
        m => m.Lesson11Component
      ),
    title: 'Aula 11 — Testes com Vitest',
  },
  {
    path: '**',
    redirectTo: '',
  },
];
