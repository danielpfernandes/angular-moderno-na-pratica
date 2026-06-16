// Carrega o compilador Angular JIT — necessário para que signal-based inputs (input(), model())
// sejam reconhecidos pelo TestBed em modo JIT (fora do pipeline @angular/build:unit-test).
import '@angular/compiler';
import { getTestBed, ɵgetCleanupHook as getCleanupHook } from '@angular/core/testing';
import {
  BrowserTestingModule,
  platformBrowserTesting,
} from '@angular/platform-browser/testing';
import { beforeEach, afterEach } from 'vitest';

// Os hooks de limpeza garantem que o TestBed é reiniciado entre cada spec.
// Sem eles: "Cannot configure the test module when the test module has already been instantiated".
// Replicamos o que @angular/build:unit-test faz internamente via seu plugin Vite.
beforeEach(getCleanupHook(false));
afterEach(getCleanupHook(true));

getTestBed().initTestEnvironment(BrowserTestingModule, platformBrowserTesting(), {
  errorOnUnknownElements: true,
  errorOnUnknownProperties: true,
});
