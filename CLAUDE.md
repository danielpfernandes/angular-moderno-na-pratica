# DevBoard Guide — Development Guidelines

Auto-generated from all feature plans. Last updated: 2026-06-15

## Active Technologies

- **Framework**: Angular 22 standalone, zoneless (`provideExperimentalZonelessChangeDetection`)
- **Language**: TypeScript 6 (`strict`, `noUncheckedIndexedAccess`, `exactOptionalPropertyTypes`)
- **State**: Signals (`signal`, `computed`, `effect`, `linkedSignal`, `httpResource`, Signal Forms)
- **Routing**: `loadComponent` lazy loading, `withComponentInputBinding` (route params as `input()`)
- **HTTP**: `provideHttpClient(withFetch())`, `httpResource` for async data
- **Styling**: SCSS + CSS custom properties (zero CSS framework)
- **Syntax highlight**: `highlight.js` slim build
- **Accessibility**: `@angular/cdk/a11y` (`LiveAnnouncer`, `FocusTrap`, `AriaDescriber`)
- **Testing**: Vitest + `@angular/core/testing` (`TestBed`, `runInInjectionContext`)
- **Storage**: `localStorage` for progress + favorites (no backend)

## Project Structure

```text
src/app/
  app.config.ts               # bootstrapApplication providers
  app.routes.ts               # all 11 lesson routes (loadComponent)
  core/
    models/                   # lesson.model.ts, github.model.ts, etc.
    lessons.registry.ts       # LESSONS constant (all 11 metadata)
    lesson-trail.service.ts   # signal state for trail + progress
    progress.service.ts       # localStorage persistence via effect()
    favorites.service.ts      # favorites signal + localStorage
  shared/components/
    concept-lesson/           # shared lesson layout (ng-content slot)
    code-block/               # highlight.js wrapper
    before-after/             # legacy vs modern comparison
    interview-qa/             # expandable Q&A (<details>/<summary>)
    roadmap-card/             # lesson card in home roadmap
    lesson-nav/               # prev / next navigation
    async-state/              # loading / empty / error / content
  features/
    home/                     # roadmap page
    lesson-01-standalone/     # Aula 1 component + content.ts
    lesson-02-signals/        # Aula 2 component + content.ts
    ... (lesson-03 through lesson-11)
```

Each lesson folder: `lesson-NN.component.ts` + `lesson-NN.content.ts` (static content) + `.spec.ts`.

## Commands

```bash
ng serve            # start dev server
ng build            # production build
npx vitest          # run tests
npx vitest --watch  # watch mode
tsc --noEmit        # type check
```

## Code Style

- **Change detection**: `ChangeDetectionStrategy.OnPush` on EVERY component — no exceptions
- **No async pipe**: use `toSignal()` instead
- **No NgModules**: every component/directive/pipe is `standalone: true`
- **No `any`**: without an inline `// any: <justificativa>` comment
- **`// CONCEITO:`**: every file introducing a new Angular concept must have this comment
- **Commits**: one concept per commit; Conventional Commits format
- **DI**: use `inject()` function, not constructor injection

## Recent Changes

- 001-angular-study-guide: Full architecture planned — 11 lessons, ConceptLesson component,
  LessonTrailService (signals), ProgressService (localStorage via effect), FavoritesService,
  highlight.js code blocks, GitHub API integration (Aulas 3 & 5)

<!-- MANUAL ADDITIONS START -->
<!-- MANUAL ADDITIONS END -->
