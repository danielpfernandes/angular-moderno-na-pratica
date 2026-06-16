import { DeferBlockState, TestBed } from '@angular/core/testing';
import { provideZonelessChangeDetection } from '@angular/core';
import { describe, expect, it, beforeEach } from 'vitest';
import { Lesson06Component } from './lesson-06.component';
import { LESSON_06_CONTENT } from './lesson-06.content';
import { RepoStatsPanelComponent } from './repo-stats-panel/repo-stats-panel.component';
import { LessonTrailService } from '../../core/lesson-trail.service';

describe('Lesson06Component — @defer', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideZonelessChangeDetection()],
      imports: [Lesson06Component],
    });
    TestBed.overrideComponent(Lesson06Component, {
      set: {
        template: `
          @defer (on interaction; prefetch on idle) {
            <app-repo-stats-panel />
          } @placeholder {
            <button class="example__load-btn" type="button">
              Carregar painel de estatísticas
            </button>
          } @loading (minimum 200ms) {
            <p role="status">Carregando...</p>
          } @error {
            <p role="alert">Erro ao carregar.</p>
          }
        `,
      },
    });
  });

  it('marca a aula como em andamento no ngOnInit', () => {
    const fixture = TestBed.createComponent(Lesson06Component);
    fixture.detectChanges();

    const trail = TestBed.inject(LessonTrailService);
    expect(trail.progressFor('06-defer').status).toBe('in_progress');
  });

  it('não renderiza o painel de estatísticas no carregamento inicial', () => {
    const fixture = TestBed.createComponent(Lesson06Component);
    fixture.detectChanges();

    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.querySelector('app-repo-stats-panel')).toBeNull();
    expect(compiled.textContent).not.toContain('Painel de estatísticas');
  });

  it('renderiza o placeholder inicialmente', () => {
    const fixture = TestBed.createComponent(Lesson06Component);
    fixture.detectChanges();

    const compiled = fixture.nativeElement as HTMLElement;
    const button = compiled.querySelector<HTMLButtonElement>('button.example__load-btn');
    expect(button).not.toBeNull();
    expect(button?.textContent).toContain('Carregar painel de estatísticas');
  });

  it('renderiza o conteúdo diferido após o gatilho de carregamento', async () => {
    const fixture = TestBed.createComponent(Lesson06Component);
    fixture.detectChanges();

    const [deferBlock] = await fixture.getDeferBlocks();
    expect(deferBlock).toBeDefined();

    await deferBlock!.render(DeferBlockState.Complete);
    fixture.detectChanges();

    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.querySelector('app-repo-stats-panel')).not.toBeNull();
    expect(compiled.textContent).toContain('Painel de estatísticas');
    expect(compiled.textContent).toContain('Média de estrelas');
  });

  it('o componente é standalone e não declara NgModule', () => {
    const metadata = (Lesson06Component as unknown as { ɵcmp?: { standalone?: boolean; declarations?: unknown } }).ɵcmp;
    expect(metadata).toBeDefined();
    expect(metadata?.standalone).not.toBe(false);
    expect(metadata?.declarations).toBeUndefined();
  });

  it('o conteúdo tem 4 blocos de teoria e 4 perguntas', () => {
    expect(LESSON_06_CONTENT.theory).toHaveLength(4);
    expect(LESSON_06_CONTENT.interviewQA).toHaveLength(4);
  });

  it('o snippet documenta @defer, @placeholder, @loading e @error', () => {
    const snippet = LESSON_06_CONTENT.codeSnippets[0]!;
    expect(snippet.code).toContain('@defer');
    expect(snippet.code).toContain('@placeholder');
    expect(snippet.code).toContain('@loading');
    expect(snippet.code).toContain('@error');
    expect(snippet.annotations.length).toBeGreaterThanOrEqual(3);
  });
});

describe('RepoStatsPanelComponent', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideZonelessChangeDetection()],
      imports: [RepoStatsPanelComponent],
    });
  });

  it('calcula totais agregados dos repositórios mockados', () => {
    const fixture = TestBed.createComponent(RepoStatsPanelComponent);
    fixture.detectChanges();
    const component = fixture.componentInstance;

    expect(component.repoCount()).toBe(4);
    expect(component.averageStars()).toBe(157750);
    expect(component.mostStarred()?.full_name).toBe('facebook/react');
  });

  it('calcula a distribuição por linguagem', () => {
    const fixture = TestBed.createComponent(RepoStatsPanelComponent);
    fixture.detectChanges();
    const distribution = fixture.componentInstance.languageDistribution();

    expect(distribution).toEqual([
      { language: 'TypeScript', count: 3 },
      { language: 'JavaScript', count: 1 },
    ]);
  });
});
