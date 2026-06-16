import { LessonContent } from '../../core/models/lesson.model';

// CONCEITO: conteúdo separado da lógica — este arquivo é puro dado.
// Fácil de revisar e editar sem precisar entender o componente.
// trade-off: pode desincronizar do exemplo se o código mudar; revisar juntos ao atualizar.
export const LESSON_01_CONTENT: LessonContent = {
  id: '01-standalone',
  title: 'Standalone & Estrutura Moderna',
  summary: 'Um app Angular 22 não precisa de NgModule — cada componente gerencia suas próprias dependências.',
  importance: 'Aula 1 · Fundação de todo o resto',

  theory: [
    {
      heading: 'O que é standalone?',
      body: 'Standalone é o padrão desde o Angular 20: cada componente declara por conta própria quais outros componentes, diretivas e pipes usa — diretamente no array `imports` do `@Component`. Não existe mais um NgModule intermediário para fazer essa ponte.',
    },
    {
      heading: 'Por que isso é melhor?',
      body: 'Com NgModules, você declarava o componente em um módulo, importava os módulos de que precisava e ficava rastreando qual módulo exportava o quê. O standalone elimina essa camada: se você precisa de `RouterLink`, escreve `imports: [RouterLink]` no próprio componente. Simples, explícito, localizável.',
    },
    {
      heading: 'Como o app inicia?',
      body: 'Em vez de criar um AppModule com bootstrap: [AppComponent], usamos `bootstrapApplication(App, appConfig)` em `main.ts`. O `appConfig` é um objeto `ApplicationConfig` com um array `providers` — ali ficam `provideRouter`, `provideHttpClient`, `provideZonelessChangeDetection`, e qualquer outro provider global.',
    },
    {
      heading: 'O que é a função inject()?',
      body: 'Em vez de declarar dependências no construtor (construtor injection), usamos `inject(MeuService)` no corpo da classe. Funciona no construtor, em inicializadores de campo e em funções executadas dentro de um contexto de injeção. É mais composto e funciona melhor com signals.',
    },
    {
      heading: 'OnPush e Change Detection',
      body: 'Adicionamos `changeDetection: ChangeDetectionStrategy.OnPush` em todo componente. Com OnPush, o Angular só re-renderiza o componente quando uma referência de input muda ou quando um signal lido no template emite um novo valor. Em conjunto com zoneless (sem Zone.js), o Angular para de verificar a árvore inteira de componentes e só atualiza o que mudou de verdade.',
    },
  ],

  codeSnippets: [
    {
      label: 'app.ts — componente raiz standalone',
      language: 'typescript',
      code: `import { ChangeDetectionStrategy, Component, inject } from '@angular/core';  // [1]
import { RouterOutlet } from '@angular/router';  // [2]

@Component({
  selector: 'app-root',
  changeDetection: ChangeDetectionStrategy.OnPush,  // [3]
  imports: [RouterOutlet],  // [4]
  template: \`<main><router-outlet /></main>\`,
})
export class App {
  // inject() em vez de constructor(private service: MyService)
  private readonly myService = inject(MyService);  // [5]
}`,
      annotations: [
        { id: '[1]', text: 'Importamos apenas o que usamos — tree shaking garante que o bundle final só inclui o necessário.' },
        { id: '[2]', text: 'RouterOutlet é importado diretamente no componente, não via RouterModule (que não existe mais no contexto standalone).' },
        { id: '[3]', text: 'OnPush é obrigatório. Com zoneless, sem OnPush o componente nunca seria atualizado via signals.' },
        { id: '[4]', text: 'O array imports substitui o que antes ficava no NgModule. Só o que está aqui pode ser usado no template.' },
        { id: '[5]', text: 'inject() é mais flexível que constructor injection: funciona em inicializadores de campo, não precisa de tipagem extra no construtor.' },
      ],
    },
    {
      label: 'app.config.ts — providers globais',
      language: 'typescript',
      code: `import { ApplicationConfig, provideZonelessChangeDetection } from '@angular/core';
import { provideRouter, withComponentInputBinding } from '@angular/router';
import { provideHttpClient } from '@angular/common/http';
import { routes } from './app.routes';

export const appConfig: ApplicationConfig = {
  providers: [
    provideZonelessChangeDetection(),   // sem Zone.js — [1]
    provideRouter(routes, withComponentInputBinding()),  // [2]
    provideHttpClient(),  // [3]
  ],
};`,
      annotations: [
        { id: '[1]', text: 'Zoneless é o padrão desde v21. Adicionamos explicitamente por clareza pedagógica. Sem Zone.js o bundle fica ~50KB menor.' },
        { id: '[2]', text: 'withComponentInputBinding() faz parâmetros de rota chegarem como input() signals nos componentes de rota.' },
        { id: '[3]', text: 'FetchBackend é o padrão no v22; withFetch() foi removido.' },
      ],
    },
    {
      label: 'main.ts — bootstrap sem NgModule',
      language: 'typescript',
      code: `import { bootstrapApplication } from '@angular/platform-browser';
import { appConfig } from './app/app.config';
import { App } from './app/app';

bootstrapApplication(App, appConfig)
  .catch(err => console.error(err));`,
      annotations: [
        { id: '', text: 'bootstrapApplication() substituiu o antigo platformBrowserDynamic().bootstrapModule(AppModule). Sem módulo raiz.' },
      ],
    },
  ],

  beforeAfter: {
    beforeLabel: 'Angular 14 e anterior (NgModule)',
    afterLabel: 'Angular 22 (Standalone)',
    before: {
      language: 'typescript',
      code: `@NgModule({
  declarations: [AppComponent, HomeComponent],
  imports: [BrowserModule, RouterModule, HttpClientModule],
  bootstrap: [AppComponent],
})
export class AppModule {}`,
      annotations: [],
    },
    after: {
      language: 'typescript',
      code: `// Sem NgModule — bootstrapApplication direto:
bootstrapApplication(App, {
  providers: [
    provideRouter(routes),
    provideHttpClient(),
  ],
});`,
      annotations: [],
    },
  },

  devBoardContribution:
    'Esta aula cria a estrutura base do projeto prático: o componente raiz App com navegação, o sistema de roteamento lazy com todas as 11 aulas registradas, e a configuração global de providers (zoneless, router, http).',

  interviewQA: [
    {
      question: 'Qual a diferença entre standalone component e NgModule?',
      answer:
        'NgModule é um contêiner que agrupava declarações, imports e exports. Com standalone, cada componente declara suas próprias dependências no `imports` do @Component — sem intermediário. NgModules ainda existem mas não são mais necessários.',
    },
    {
      question: 'O que é bootstrapApplication e qual sua vantagem?',
      answer:
        'bootstrapApplication(RootComponent, config) inicializa o app sem um NgModule raiz. A vantagem é clareza: os providers globais ficam todos no objeto `config.providers`, explícito e sem magia de módulo.',
    },
    {
      question: 'Por que usar ChangeDetectionStrategy.OnPush?',
      answer:
        'OnPush faz o Angular verificar o componente apenas quando um input muda por referência ou quando um signal no template emite. Com zoneless (sem Zone.js), OnPush é essencial — sem ele o componente nunca seria atualizado automaticamente.',
    },
    {
      question: 'Posso misturar componentes standalone com NgModules?',
      answer:
        'Sim. Componentes standalone podem ser importados em NgModules (via `imports` do módulo) e componentes de NgModule podem ser usados em standalone (importando o módulo inteiro). A migração não precisa ser big bang.',
    },
  ],
};
