import { TestBed } from '@angular/core/testing';
import { provideZonelessChangeDetection } from '@angular/core';
import { beforeEach, describe, expect, it } from 'vitest';
import { Lesson11Component } from './lesson-11.component';
import { LESSON_11_CONTENT } from './lesson-11.content';
import { LessonTrailService } from '../../core/lesson-trail.service';

const lessonSpecModules = import.meta.glob('../lesson-*/*.spec.ts');

describe('Lesson11Component — Testes com Vitest', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideZonelessChangeDetection()],
      imports: [Lesson11Component],
    });
    TestBed.overrideComponent(Lesson11Component, {
      set: {
        template: `
          <section>
            <p role="status">{{ testPassed() ? 'PASS' : 'FAIL' }}</p>
            @for (snippet of content.codeSnippets; track snippet.label) {
              <article class="snippet-block">
                <h2>{{ snippet.label }}</h2>
                <pre>{{ snippet.code }}</pre>
              </article>
            }
          </section>
        `,
      },
    });
  });

  it('componente renderiza sem erros', () => {
    const fixture = TestBed.createComponent(Lesson11Component);
    fixture.detectChanges();

    expect(fixture.componentInstance).toBeTruthy();
    expect((fixture.nativeElement as HTMLElement).textContent).toContain('PASS');
  });

  it('renderiza os dois blocos de snippet de teste', () => {
    const fixture = TestBed.createComponent(Lesson11Component);
    fixture.detectChanges();

    const blocks = (fixture.nativeElement as HTMLElement).querySelectorAll('.snippet-block');
    expect(blocks).toHaveLength(2);
    expect(blocks[0]?.textContent).toContain('lesson-trail.service.spec.ts');
    expect(blocks[1]?.textContent).toContain('interview-qa.component.spec.ts');
  });

  it('confirma que todas as 11 aulas têm pelo menos um arquivo .spec.ts', () => {
    const lessonNumbers = new Set(
      Object.keys(lessonSpecModules)
        .concat('../lesson-11-testing/lesson-11.spec.ts')
        .map(path => path.match(/lesson-(\d{2})-/)?.[1])
        .filter((lesson): lesson is string => lesson !== undefined)
    );

    expect([...lessonNumbers].sort()).toEqual([
      '01',
      '02',
      '03',
      '04',
      '05',
      '06',
      '07',
      '08',
      '09',
      '10',
      '11',
    ]);
  });

  it('marca a aula como em andamento no ngOnInit', () => {
    const fixture = TestBed.createComponent(Lesson11Component);
    fixture.detectChanges();

    const trail = TestBed.inject(LessonTrailService);
    expect(trail.progressFor('11-testing').status).toBe('in_progress');
  });

  it('conteúdo tem 4 blocos de teoria e 4 perguntas', () => {
    expect(LESSON_11_CONTENT.theory).toHaveLength(4);
    expect(LESSON_11_CONTENT.interviewQA).toHaveLength(4);
  });
});
