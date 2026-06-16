export interface StudyItem {
  readonly id: string;
  readonly title: string;
  readonly url: string | null;
  readonly notes: string | null;
  readonly tags: readonly string[];
  readonly createdAt: string;
}

/** Forma do Signal Form (sem id/createdAt — gerados no submit) */
export interface StudyItemFormValue {
  title: string;
  url: string;
  notes: string;
  tags: string; // entrada livre separada por vírgula
}
