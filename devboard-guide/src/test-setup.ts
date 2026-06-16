// Carrega o compilador Angular JIT — necessário para que signal-based inputs (input(), model())
// sejam reconhecidos pelo TestBed em modo JIT (fora do pipeline @angular/build:unit-test).
import '@angular/compiler';
import { getTestBed, ɵgetCleanupHook as getCleanupHook } from '@angular/core/testing';
import {
  BrowserTestingModule,
  platformBrowserTesting,
} from '@angular/platform-browser/testing';
import { beforeEach, afterEach } from 'vitest';

class TestStorage implements Storage {
  readonly #items = new Map<string, string>();

  get length(): number {
    return this.#items.size;
  }

  clear(): void {
    this.#items.clear();
  }

  getItem(key: string): string | null {
    return this.#items.get(key) ?? null;
  }

  key(index: number): string | null {
    return Array.from(this.#items.keys())[index] ?? null;
  }

  removeItem(key: string): void {
    this.#items.delete(key);
  }

  setItem(key: string, value: string): void {
    this.#items.set(key, value);
  }
}

const installTestStorage = () => {
  const storage = new TestStorage();

  Object.defineProperty(globalThis, 'Storage', {
    configurable: true,
    value: TestStorage,
  });
  Object.defineProperty(globalThis, 'localStorage', {
    configurable: true,
    value: storage,
  });

  if (typeof window !== 'undefined') {
    Object.defineProperty(window, 'Storage', {
      configurable: true,
      value: TestStorage,
    });
    Object.defineProperty(window, 'localStorage', {
      configurable: true,
      value: storage,
    });
  }
};

installTestStorage();

// Os hooks de limpeza garantem que o TestBed é reiniciado entre cada spec.
// Sem eles: "Cannot configure the test module when the test module has already been instantiated".
// Replicamos o que @angular/build:unit-test faz internamente via seu plugin Vite.
beforeEach(getCleanupHook(false));
afterEach(getCleanupHook(true));

getTestBed().initTestEnvironment(BrowserTestingModule, platformBrowserTesting(), {
  errorOnUnknownElements: true,
  errorOnUnknownProperties: true,
});
