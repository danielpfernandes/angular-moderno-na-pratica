import { LessonContent } from '../../core/models/lesson.model';

// CONCEITO: conteúdo separado da lógica — este arquivo é puro dado.
export const LESSON_04_CONTENT: LessonContent = {
  id: '04-control-flow',
  title: 'Novo Control Flow: @if, @for, @switch',
  summary: 'Angular 17+ substituiu *ngIf/*ngFor/*ngSwitch por sintaxe nativa no template — mais legível, melhor performance e sem ng-container desnecessário.',
  importance: 'Aula 4 · Renderização condicional e listas sem diretivas estruturais',

  theory: [
    {
      heading: '@for com track — por que track importa',
      body: '`@for (item of list; track item.id)` substitui `*ngFor`. O `track` é obrigatório e informa ao Angular qual propriedade identifica cada item de forma única. Com isso, quando a lista muda, o Angular reutiliza os nós DOM existentes em vez de destruir e recriar tudo. Sem `track` correto, uma lista de 100 itens que muda 1 elemento recria todos os 100 no DOM — o `track` evita isso. Use sempre `track item.id` ou outro identificador único; evite `track $index` em listas que podem ser reordenadas.',
    },
    {
      heading: '@if — sem ng-container desnecessário',
      body: '`@if (condição) { ... } @else if (...) { ... } @else { ... }` substitui `*ngIf` e `ngIfElse`. A grande diferença: não precisa de `<ng-container>` para agrupar múltiplos elementos — o bloco `@if { }` já age como contêiner sem criar um nó DOM extra. Também é mais legível: a lógica condicional fica visualmente hierárquica, similar ao TypeScript que você já conhece.',
    },
    {
      heading: '@switch — sem default obrigatório',
      body: '`@switch (valor) { @case (a) { ... } @case (b) { ... } @default { ... } }` substitui `[ngSwitch]`. Diferente do `switch` do JavaScript, o `@default` é opcional. E diferente do `[ngSwitch]` antigo, não precisa de `[ngSwitchCase]` como diretiva de atributo em cada filho — a sintaxe de bloco é mais direta. Use `@switch` quando há 3+ condições mutuamente exclusivas; para 2 condições, `@if/@else` é mais simples.',
    },
  ],

  codeSnippets: [
    {
      label: 'control-flow.ts — @for, @if e @switch no mesmo template',
      language: 'typescript',
      code: `@Component({
  template: \`
    <!-- @for com track obrigatório -->
    <ul>
      @for (repo of filtered(); track repo.id) {  // [1]
        <li>{{ repo.name }} ★ {{ repo.stargazers_count }}</li>
      } @empty {  // [2]
        <li>Nenhum repositório encontrado.</li>
      }
    </ul>

    <!-- @if sem ng-container extra -->
    @if (filter() === 'all') {  // [3]
      <p>Mostrando todos os repositórios.</p>
    } @else {
      <p>Filtrando por: {{ filter() }}</p>
    }

    <!-- @switch para rótulo do filtro ativo -->
    @switch (sort()) {  // [4]
      @case ('stars') { <span>Ordenado por estrelas</span> }
      @case ('updated') { <span>Ordenado por atualização</span> }
    }
  \`
})
export class Lesson04Component {
  filter = signal('all');
  sort = signal<'stars' | 'updated'>('stars');

  // computed com filter + sort — recalcula automaticamente
  filtered = computed(() => {  // [5]
    const repos = MOCK_REPOS;
    const f = this.filter();
    const byLang = f === 'all' ? repos : repos.filter(r => r.language === f);
    return this.sort() === 'stars'
      ? [...byLang].sort((a, b) => b.stargazers_count - a.stargazers_count)
      : [...byLang].sort((a, b) =>
          new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime()
        );
  });
}`,
      annotations: [
        { id: '[1]', text: 'track repo.id é obrigatório. O Angular usa o id para reconciliar o DOM — reutiliza nós existentes em vez de recriar todos.' },
        { id: '[2]', text: '@empty é um bloco especial do @for: renderiza quando a lista está vazia. Substitui o padrão @if (list.length === 0) separado.' },
        { id: '[3]', text: '@if sem ng-container — o bloco { } já agrupa os filhos sem criar nó DOM extra.' },
        { id: '[4]', text: '@switch sem @default obrigatório. Se sort() não for "stars" nem "updated", nada é renderizado — comportamento seguro por padrão.' },
        { id: '[5]', text: 'computed() recalcula filter + sort juntos. Quando qualquer um dos dois signals muda, filtered() é recalculado uma única vez.' },
      ],
    },
  ],

  beforeAfter: {
    beforeLabel: '*ngIf/*ngFor/*ngSwitch (Angular 14)',
    afterLabel: '@if/@for/@switch (Angular 17+)',
    before: {
      language: 'typescript',
      code: `<!-- Precisava de ng-container para @else e para agrupar -->
<ng-container *ngIf="filter === 'all'; else filtering">
  <p>Mostrando todos</p>
</ng-container>
<ng-template #filtering>
  <p>Filtrando por: {{ filter }}</p>
</ng-template>

<!-- *ngFor sem @empty nativo -->
<ul>
  <li *ngFor="let repo of filtered; trackBy: trackById">
    {{ repo.name }}
  </li>
</ul>
<p *ngIf="filtered.length === 0">Nenhum resultado.</p>

<!-- [ngSwitch] como diretiva de atributo -->
<span [ngSwitch]="sort">
  <ng-container *ngSwitchCase="'stars'">Por estrelas</ng-container>
  <ng-container *ngSwitchCase="'updated'">Por data</ng-container>
</span>`,
      annotations: [],
    },
    after: {
      language: 'typescript',
      code: `<!-- @if com @else inline — sem ng-template -->
@if (filter() === 'all') {
  <p>Mostrando todos</p>
} @else {
  <p>Filtrando por: {{ filter() }}</p>
}

<!-- @for com @empty integrado — sem *ngIf separado -->
<ul>
  @for (repo of filtered(); track repo.id) {
    <li>{{ repo.name }}</li>
  } @empty {
    <p>Nenhum resultado.</p>
  }
</ul>

<!-- @switch mais limpo — sem diretiva de atributo -->
@switch (sort()) {
  @case ('stars') { <span>Por estrelas</span> }
  @case ('updated') { <span>Por data</span> }
}`,
      annotations: [],
    },
  },

  devBoardContribution:
    'Esta aula adiciona filtro e ordenação à lista de repositórios — a mesma lista que a Aula 3 busca no GitHub. O padrão @for com track e @switch para tabs é reutilizado nas aulas seguintes.',

  interviewQA: [
    {
      question: 'Por que track é obrigatório no @for?',
      answer:
        'O Angular usa o valor de `track` para identificar qual item DOM corresponde a qual item de dado. Com `track item.id`, se a lista reordenar ou atualizar um item, o Angular move o nó DOM existente em vez de destruir e recriar. Sem track correto (ex.: usando `track $index` em listas reordenáveis), o Angular perde a identidade dos itens e refaz todo o DOM — mais lento e perde estado como foco ou animação.',
    },
    {
      question: 'Qual a diferença entre @if e *ngIf?',
      answer:
        '*ngIf era uma diretiva estrutural que precisava de ng-container para agrupar múltiplos filhos ou usar @else (via ng-template). @if é sintaxe nativa do template: @if / @else if / @else ficam no mesmo bloco sem ng-template, sem ng-container e com performance melhor porque o Angular compila o control flow diretamente.',
    },
    {
      question: 'Quando usar @switch vs @if/@else if?',
      answer:
        'Use @switch quando você compara o mesmo valor contra múltiplos casos fixos (3+) — fica mais legível e comunica intenção. Use @if/@else if quando as condições são expressões distintas (diferentes variáveis, chamadas de função, etc.). Para 2 condições simples, @if/@else já basta.',
    },
  ],
};
