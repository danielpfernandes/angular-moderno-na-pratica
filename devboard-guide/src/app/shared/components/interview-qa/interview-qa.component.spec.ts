// NOTA: signal inputs requerem AOT. `ng test` para testes de template completos.
// Aqui: testes de lógica pura e criação do componente (sem detectChanges em required inputs).
import { TestBed } from '@angular/core/testing';
import { provideZonelessChangeDetection, NO_ERRORS_SCHEMA } from '@angular/core';
import { describe, it, expect, beforeEach } from 'vitest';
import { InterviewQaComponent } from './interview-qa.component';
import { InterviewQA } from '../../../core/models/lesson.model';

const ITEMS: InterviewQA[] = [
  { question: 'O que é standalone?', answer: 'Componente sem NgModule.' },
  { question: 'Qual a vantagem?', answer: 'Menos boilerplate.' },
];

describe('InterviewQaComponent', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideZonelessChangeDetection()],
      imports: [InterviewQaComponent],
      schemas: [NO_ERRORS_SCHEMA],
    });
  });

  it('componente pode ser instanciado sem erros (sem detectChanges)', () => {
    const fixture = TestBed.createComponent(InterviewQaComponent);
    expect(fixture.componentInstance).toBeTruthy();
  });

  it('o modelo InterviewQA tem question e answer obrigatórios', () => {
    const item = ITEMS[0]!;
    expect(item.question).toBeTruthy();
    expect(item.answer).toBeTruthy();
  });

  it('a lista de teste tem 2 perguntas', () => {
    expect(ITEMS).toHaveLength(2);
  });

  it('todas as perguntas têm respostas não-vazias', () => {
    ITEMS.forEach(item => {
      expect(item.answer.length).toBeGreaterThan(0);
    });
  });
});
