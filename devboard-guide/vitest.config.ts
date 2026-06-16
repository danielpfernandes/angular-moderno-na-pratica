import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    // jsdom simula o DOM do browser para testes de componentes Angular.
    // happy-dom é mais rápido mas menos compatível; jsdom é mais seguro aqui.
    environment: 'jsdom',
    environmentOptions: {
      jsdom: {
        url: 'http://localhost/',
      },
    },

    // Chama TestBed.initTestEnvironment() antes de qualquer spec.
    setupFiles: ['./src/test-setup.ts'],

    // Padrão de arquivos de teste
    include: ['src/**/*.spec.ts'],
  },
});
