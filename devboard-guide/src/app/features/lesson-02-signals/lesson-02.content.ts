import { LessonContent } from '../../core/models/lesson.model';

// CONCEITO: conteúdo separado da lógica — este arquivo é puro dado.
export const LESSON_02_CONTENT: LessonContent = {
  id: '02-signals',
  title: 'Signals: signal, computed, effect',
  summary: 'Signals são o sistema reativo nativo do Angular — estado primitivo, derivação pura e efeitos controlados, sem Observable.',
  importance: 'Aula 2 · Coração do Angular moderno',

  theory: [
    {
      heading: 'O que é signal()?',
      body: '`signal(valorInicial)` cria um "recipiente reativo": um container que guarda um valor e notifica todos que o lêem quando esse valor muda. Diferente de uma variável comum, o Angular sabe exatamente quando um signal muda e atualiza só o que precisa. Você lê o valor chamando-o como função: `counter()`. Você escreve com `.set(novoValor)` ou `.update(fn)` para transformar o valor atual.',
    },
    {
      heading: 'O que é computed()?',
      body: '`computed(() => counter() * 2)` cria um signal derivado: seu valor é sempre calculado automaticamente a partir de outros signals. O Angular rastreia quais signals foram lidos dentro do `computed` e só recalcula quando algum deles mudar. Nunca tem efeito colateral — é pura derivação. Se você precisar fazer algo além de calcular (logar, escrever no DOM, chamar uma API), use `effect()` em vez de `computed()`.',
    },
    {
      heading: 'O que é effect()?',
      body: '`effect(() => { ... })` executa uma função sempre que qualquer signal lido dentro dela mudar. É o lugar certo para lógica imperativa: persistir no localStorage, sincronizar com bibliotecas externas, logar, ou — como nesta aula — acumular o histórico de um contador. O Angular garante que o `effect` roda dentro do contexto de detecção de mudanças, então nunca causa loops infinitos acidentais.',
    },
    {
      heading: 'O que é linkedSignal()?',
      body: '`linkedSignal(() => expressão)` combina `computed` com `WritableSignal`: deriva seu valor de outros signals (como computed), mas pode ser sobrescrito manualmente (como signal). É ideal para valores que têm um padrão inteligente mas que o usuário pode overridar. Nesta aula, o `step` começa em 1, mas quando o `counter` passa de 10, o `linkedSignal` automaticamente sugere step 5 — e o usuário poderia sobrescrever para qualquer valor.',
    },
  ],

  codeSnippets: [
    {
      label: 'contador-signals.ts — os 4 primitivos em ação',
      language: 'typescript',
      code: `import { signal, computed, effect, linkedSignal } from '@angular/core';  // [1]

// Estado primitivo mutável
const counter = signal(0);  // [2]

// Derivação pura — recalculada automaticamente quando counter muda
const double = computed(() => counter() * 2);  // [3]

// Histórico — efeito colateral controlado
const history = signal<number[]>([]);
effect(() => {  // [4]
  // Lê counter() → Angular rastreia a dependência automaticamente
  history.update(h => [...h, counter()]);
});

// Step adaptativo — deriva valor mas pode ser sobrescrito
const step = linkedSignal(() => counter() > 10 ? 5 : 1);  // [5]

// Incrementa pelo step atual
function increment() {
  counter.update(n => n + step());
}

// Reset — restaura step ao valor derivado também
function reset() {
  counter.set(0);
  // step volta automaticamente para 1 (porque counter <= 10)
}`,
      annotations: [
        { id: '[1]', text: 'Todos os primitivos de signal são exportados de @angular/core — não é uma lib separada.' },
        { id: '[2]', text: 'signal(0) cria um WritableSignal<number>. O tipo é inferido pelo valor inicial.' },
        { id: '[3]', text: 'computed() é lazy e memoizado: só recalcula se counter() mudou desde a última leitura.' },
        { id: '[4]', text: 'effect() rastreia automaticamente quais signals foram lidos. Roda após cada mudança de counter().' },
        { id: '[5]', text: 'linkedSignal deriva o valor padrão, mas permite .set() manual. Diferente de computed que é somente-leitura.' },
      ],
    },
  ],

  beforeAfter: {
    beforeLabel: '@Input + ngOnChanges (Angular 14)',
    afterLabel: 'signal + computed (Angular 22)',
    before: {
      language: 'typescript',
      code: `@Component({...})
export class CounterComponent implements OnChanges {
  @Input() initialValue = 0;
  currentValue = 0;
  double = 0;

  ngOnChanges(changes: SimpleChanges) {
    if (changes['initialValue']) {
      this.currentValue = this.initialValue;
      this.double = this.currentValue * 2;
    }
  }

  increment() {
    this.currentValue++;
    this.double = this.currentValue * 2;
    // Precisa lembrar de atualizar double manualmente!
  }
}`,
      annotations: [],
    },
    after: {
      language: 'typescript',
      code: `@Component({...})
export class CounterComponent {
  counter = signal(0);
  // double se atualiza automaticamente — sem ngOnChanges, sem manual sync
  double = computed(() => this.counter() * 2);

  increment() {
    this.counter.update(n => n + 1);
    // double atualizado automaticamente pelo Angular
  }
}`,
      annotations: [],
    },
  },

  devBoardContribution:
    'Esta aula demonstra os primitivos de signal que alimentam toda a reatividade do projeto prático: o serviço de progresso usa signal() + effect() para persistir no localStorage, e computed() deriva dados como contagem de aulas completas.',

  interviewQA: [
    {
      question: 'Quando usar computed() vs effect()?',
      answer:
        'Use `computed()` quando quer derivar um valor de outros signals — é pura transformação, sem efeito colateral. Use `effect()` quando precisa fazer algo imperativo em resposta a uma mudança: persistir no localStorage, logar, atualizar uma lib externa. A regra: se você está "calculando", use computed; se está "fazendo", use effect.',
    },
    {
      question: 'Qual a diferença entre signal e BehaviorSubject?',
      answer:
        'Ambos guardam um valor e emitem quando mudam, mas signals são mais simples: sem `subscribe`, sem `pipe`, sem gerenciamento de unsubscribe. O Angular rastreia dependências automaticamente. BehaviorSubject ainda é útil para streams complexas com múltiplos operadores RxJS — signals e RxJS coexistem via `toSignal()` e `toObservable()`.',
    },
    {
      question: 'Como evitar loops infinitos em effect()?',
      answer:
        'Um `effect()` não pode escrever no mesmo signal que lê, por padrão — o Angular detecta e lança um erro. Se precisar escrever em um signal dentro de um effect, use `untracked(() => signal.set(valor))` para excluir aquela escrita do rastreamento. Mas reavaliar o design é melhor: geralmente um `update()` dentro do setter já resolve.',
    },
    {
      question: 'O que é linkedSignal e quando usar?',
      answer:
        'linkedSignal cria um signal que deriva seu valor padrão de outros signals (como computed), mas pode ser sobrescrito manualmente (como um signal comum). Use quando há um valor "sugerido" que o sistema calcula mas o usuário pode overridar — por exemplo, um campo de formulário que preenche automaticamente mas é editável.',
    },
  ],
};
