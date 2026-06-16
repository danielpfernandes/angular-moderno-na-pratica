export interface FavoriteRepo {
  readonly id: number;
  readonly name: string;
  readonly full_name: string;
  readonly html_url: string;
  readonly starredAt: string; // ISO 8601
}

export const FAVORITES_STORAGE_KEY = 'angular-moderno-na-pratica:favorites';
