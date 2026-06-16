// NOTA: setInput() com signal inputs requer AOT. Use `ng test` para testes completos.
// Aqui testamos: estrutura básica com defaults (sem inputs explícitos).
import { TestBed } from '@angular/core/testing';
import { provideZonelessChangeDetection, NO_ERRORS_SCHEMA } from '@angular/core';
import { provideRouter } from '@angular/router';
import { By } from '@angular/platform-browser';
import { describe, it, expect, beforeEach } from 'vitest';
import { LessonNavComponent } from './lesson-nav.component';
import { Lesson } from '../../../core/models/lesson.model';
import { LessonTrailService } from '../../../core/lesson-trail.service';

const makeLesson = (id: string, order: number): Lesson => ({
  id,
  order,
  route: `/lessons/${id}`,
  title: `Aula ${order}`,
  summary: 'Resumo',
  concepts: [],
});

describe('LessonNavComponent', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideZonelessChangeDetection(), provideRouter([])],
      imports: [LessonNavComponent],
      schemas: [NO_ERRORS_SCHEMA],
    });
  });

  it('componente é criado sem erros', () => {
    const fixture = TestBed.createComponent(LessonNavComponent);
    expect(fixture.componentInstance).toBeTruthy();
  });

  it('não renderiza botão prev quando não há aula anterior (default undefined)', () => {
    const fixture = TestBed.createComponent(LessonNavComponent);
    fixture.detectChanges();
    const prevBtn = fixture.debugElement.query(By.css('.lesson-nav__btn--prev'));
    expect(prevBtn).toBeNull();
  });

  it('não renderiza botão next quando não há próxima aula (default undefined)', () => {
    const fixture = TestBed.createComponent(LessonNavComponent);
    fixture.detectChanges();
    const nextBtn = fixture.debugElement.query(By.css('.lesson-nav__btn--next'));
    expect(nextBtn).toBeNull();
  });

  it('o modelo Lesson tem as propriedades corretas', () => {
    const lesson = makeLesson('01-standalone', 1);
    expect(lesson.id).toBe('01-standalone');
    expect(lesson.order).toBe(1);
    expect(lesson.route).toContain('01-standalone');
    expect(lesson.title).toBeTruthy();
  });

  it('marca a aula atual como concluída ao navegar para a próxima', () => {
    const fixture = TestBed.createComponent(LessonNavComponent);
    fixture.componentRef.setInput('currentLessonId', '01-standalone');
    fixture.componentRef.setInput('next', makeLesson('02-signals', 2));
    fixture.detectChanges();

    fixture.componentInstance.completeCurrent();

    const trail = TestBed.inject(LessonTrailService);
    expect(trail.progressFor('01-standalone').status).toBe('completed');
  });

  it('renderiza botão de conclusão quando não há próxima aula', () => {
    const fixture = TestBed.createComponent(LessonNavComponent);
    fixture.componentRef.setInput('currentLessonId', '11-testing');
    fixture.componentRef.setInput('prev', makeLesson('10-accessibility', 10));
    fixture.detectChanges();

    const completeBtn = fixture.debugElement.query(By.css('.lesson-nav__btn--complete'));
    expect(completeBtn).not.toBeNull();
    expect(completeBtn.nativeElement.textContent).toContain('Concluir trilha');
  });
});
