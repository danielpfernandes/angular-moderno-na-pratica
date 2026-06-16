// CONCEITO: exactOptionalPropertyTypes — campos com `?` exigem undefined explícito.
// Isso evita a confusão entre "campo ausente" e "campo com undefined" que
// é uma fonte comum de bugs em TypeScript menos estrito.

export type LessonStatus = 'not_started' | 'in_progress' | 'completed';

export interface LessonProgress {
  readonly lessonId: string;
  readonly status: LessonStatus;
  readonly lastVisitedAt: string; // ISO 8601; string vazia se nunca visitada
}

/** Marcador inline no código: "// [A]" corresponde a Annotation{ id: 'A', text: '...' } */
export interface Annotation {
  readonly id: string;
  readonly text: string;
}

export interface CodeSnippet {
  readonly language: 'typescript' | 'html' | 'css' | 'json' | 'bash';
  readonly code: string;
  readonly annotations: readonly Annotation[];
  readonly label?: string;
}

export interface BeforeAfter {
  readonly before: CodeSnippet;
  readonly after: CodeSnippet;
  readonly beforeLabel?: string; // padrão: "Padrão Legado"
  readonly afterLabel?: string;  // padrão: "Angular Moderno"
}

export interface InterviewQA {
  readonly question: string;
  readonly answer: string;
}

export interface TheoryBlock {
  readonly heading?: string;
  readonly body: string;
}

/** Conteúdo didático estático — separado da lógica do componente */
export interface LessonContent {
  readonly id: string;
  readonly title: string;
  readonly summary: string;
  readonly importance: string;
  readonly theory: readonly TheoryBlock[];
  readonly codeSnippets: readonly CodeSnippet[];
  readonly beforeAfter?: BeforeAfter;
  readonly interviewQA: readonly InterviewQA[];
  readonly devBoardContribution: string;
}

/** Metadados leves usados no roadmap e na navegação */
export interface Lesson {
  readonly id: string;       // ex: "01-standalone"
  readonly order: number;    // 1–11
  readonly route: string;    // ex: "/lessons/01-standalone"
  readonly title: string;
  readonly summary: string;
  readonly concepts: readonly string[];
}

export type ProgressRecord = Readonly<Record<string, LessonProgress>>;

export const PROGRESS_STORAGE_KEY = 'angular-moderno-na-pratica:progress';
