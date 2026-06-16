import {
  ApplicationConfig,
  provideBrowserGlobalErrorListeners,
  provideZonelessChangeDetection,
} from '@angular/core';
import { provideRouter, withComponentInputBinding } from '@angular/router';
import { provideHttpClient } from '@angular/common/http';

import { routes } from './app.routes';

// CONCEITO: provideZonelessChangeDetection — elimina a dependência do Zone.js.
// Em Angular v21+, zoneless é o padrão. Declarar explicitamente torna a decisão visível.
// LEGADO: Zone.js "monkeypatcha" APIs nativas (setTimeout, fetch, addEventListener)
//         para notificar o Angular sobre mudanças. Zoneless usa signals e markForCheck.
//
// CONCEITO: withComponentInputBinding — parâmetros de rota são injetados como input().
// Permite acessar :param diretamente como input.required<string>() sem ActivatedRoute.
export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),

    // Zoneless: Angular 22 padrão. Zone.js removido de polyfills.
    provideZonelessChangeDetection(),

    // Router com input binding — parâmetros de rota chegam como input() signal
    provideRouter(routes, withComponentInputBinding()),

    // HTTP client — FetchBackend é o padrão em Angular 22 (withFetch() foi deprecado)
    provideHttpClient(),
  ],
};
