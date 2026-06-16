import { LessonContent } from '../../core/models/lesson.model';

export const LESSON_07_CONTENT: LessonContent = {
  id: '07-signal-forms',
  title: 'Signal Forms & Validação',
  summary:
    'Signal Forms tratam o modelo do formulário como a fonte da verdade: campos, validade e erros ficam disponíveis como signals.',
  importance: 'Aula 7 · Formulários tipados sem valueChanges e sem subscribe manual',

  theory: [
    {
      heading: 'O modelo Signal Forms',
      body:
        'Na API instalada do Angular 22, um formulário nasce de `form(signal(model), schema)`. O `signal(model)` continua sendo a fonte da verdade, e o `form(...)` cria uma árvore de campos com `value`, `valid`, `errors`, `touched` e outros estados também expostos como signals.',
    },
    {
      heading: 'Schema e validadores tipados',
      body:
        'As regras ficam em uma função de schema: `required(path.title)`, `minLength(path.title, 3)` e `pattern(path.url, /^https?:\\/\\//)`. Como o path é tipado a partir do modelo, um campo escrito errado não compila. A validação deixa de ser uma coleção de strings soltas.',
    },
    {
      heading: 'form().valid() como computed',
      body:
        '`studyForm().valid()` é uma leitura reativa. Quando qualquer campo muda, a validade do campo e do formulário muda junto. Isso permite desabilitar o submit, mostrar mensagens de erro e montar previews sem `valueChanges.subscribe(...)`.',
    },
    {
      heading: 'Comparação com ReactiveFormsModule',
      body:
        'Reactive Forms continua poderoso, mas frequentemente exige `FormControl`, `FormGroup`, generics longos e subscriptions para derivar estado. Signal Forms aproxima formulário e estado reativo do Angular moderno: ler é chamar signal, escrever é `field.value.set(...)`.',
    },
  ],

  codeSnippets: [
    {
      label: 'lesson-07.component.ts — form(signal(model), schema)',
      language: 'typescript',
      code: `const emptyForm = (): StudyItemFormValue => ({
  title: '',
  url: '',
  notes: '',
  tags: '',
});

readonly model = signal<StudyItemFormValue>(emptyForm()); // [1]

readonly studyForm = form(this.model, path => { // [2]
  required(path.title);
  minLength(path.title, 3);
  pattern(path.url, /^$|^https?:\\/\\//);
});

readonly canSubmit = computed(() => this.studyForm().valid()); // [3]

submitItem(): void {
  if (!this.canSubmit()) return;

  this.items.update(items => [
    ...items,
    this.toStudyItem(this.model()), // [4]
  ]);
  this.resetForm(); // [5]
}`,
      annotations: [
        {
          id: '[1]',
          text:
            'O modelo em signal é a fonte da verdade: qualquer mudança no campo atualiza esse objeto tipado.',
        },
        {
          id: '[2]',
          text:
            '`form(...)` cria uma árvore de campos. O schema aplica regras em paths tipados, sem strings como "title" espalhadas.',
        },
        {
          id: '[3]',
          text:
            'A validade do formulário é signal-friendly: pode ser lida em computed, template ou métodos sem subscribe.',
        },
        {
          id: '[4]',
          text:
            'No submit, o valor já está no modelo tipado. A conversão para StudyItem só adiciona id, data e normaliza campos opcionais.',
        },
        {
          id: '[5]',
          text:
            'Resetar o signal do modelo limpa a árvore do formulário porque o form é uma visão reativa sobre esse signal.',
        },
      ],
    },
  ],

  beforeAfter: {
    beforeLabel: 'Reactive Forms + subscribe',
    afterLabel: 'Signal Forms',
    before: {
      language: 'typescript',
      code: `form = new FormGroup({
  title: new FormControl('', {
    nonNullable: true,
    validators: [Validators.required, Validators.minLength(3)],
  }),
});

ngOnInit() {
  this.form.valueChanges.subscribe(value => {
    this.preview = value.title ?? '';
  });
}`,
      annotations: [],
    },
    after: {
      language: 'typescript',
      code: `readonly model = signal({ title: '', url: '', notes: '', tags: '' });

readonly studyForm = form(this.model, path => {
  required(path.title);
  minLength(path.title, 3);
});

readonly preview = computed(() => this.model().title);`,
      annotations: [],
    },
  },

  interviewQA: [
    {
      question: 'Signal Forms substitui Reactive Forms em todos os casos?',
      answer:
        'Não necessariamente. Em apps novos e signal-first, Signal Forms é mais direto. Em telas antigas, bibliotecas que dependem de AbstractControl ou formulários muito integrados ao ecossistema Reactive Forms, migração gradual costuma ser melhor.',
    },
    {
      question: 'Onde fica a fonte da verdade?',
      answer:
        'No signal de modelo passado para `form(...)`. A árvore de campos lê e escreve nesse signal, então `model()` sempre reflete o estado atual do formulário.',
    },
    {
      question: 'Como mostrar erros de validação?',
      answer:
        'Leia `field.errors()` ou estados como `field.valid()` e `field.touched()`. Como são signals, a UI atualiza quando o usuário digita, sem subscribe manual.',
    },
    {
      question: 'Por que o schema é melhor do que validators espalhados no template?',
      answer:
        'Porque centraliza regras, preserva tipagem e facilita testes. O template fica responsável por interação e mensagens; o schema fica responsável pela validade.',
    },
  ],

  devBoardContribution:
    'Esta aula adiciona uma lista local de estudos ao laboratório: o estudante cadastra recursos com título, URL, notas e tags usando validação reativa baseada em signals.',
};
