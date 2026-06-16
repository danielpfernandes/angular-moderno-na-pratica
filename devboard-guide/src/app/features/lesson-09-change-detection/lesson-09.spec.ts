import { TestBed } from '@angular/core/testing';
import { provideZonelessChangeDetection } from '@angular/core';
import { By } from '@angular/platform-browser';
import { beforeEach, describe, expect, it } from 'vitest';
import {
  CdDefaultDemoComponent,
  CdOnPushDemoComponent,
  Lesson09Component,
} from './lesson-09.component';
import { LESSON_09_CONTENT } from './lesson-09.content';
import { appConfig } from '../../app.config';
import { LessonTrailService } from '../../core/lesson-trail.service';

describe('Lesson09Component — Change Detection', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideZonelessChangeDetection()],
      imports: [Lesson09Component],
    });
    TestBed.overrideComponent(Lesson09Component, {
      set: {
        template: `
          <button type="button" class="noise" (click)="bumpNoise()">noise</button>
          <button type="button" class="shared" (click)="incrementShared()">shared</button>
          <app-cd-default-demo [sharedValue]="sharedValue()" [noise]="noise()" />
          <app-cd-on-push-demo [sharedValue]="sharedValue()" />
        `,
      },
    });
  });

  it('CdOnPushDemoComponent não atualiza quando o estado irrelevante do pai muda', () => {
    const fixture = TestBed.createComponent(Lesson09Component);
    fixture.detectChanges();

    const defaultCmp = fixture.debugElement.query(By.directive(CdDefaultDemoComponent))
      .componentInstance as CdDefaultDemoComponent;
    const onPushCmp = fixture.debugElement.query(By.directive(CdOnPushDemoComponent))
      .componentInstance as CdOnPushDemoComponent;
    const onPushTextBefore = fixture.debugElement.query(By.directive(CdOnPushDemoComponent))
      .nativeElement.textContent;

    const defaultChecksBefore = defaultCmp.checkCount;

    fixture.componentInstance.bumpNoise();
    fixture.detectChanges();

    expect(defaultCmp.checkCount).toBeGreaterThan(defaultChecksBefore);
    expect(defaultCmp.noise).toBe(1);
    expect(onPushCmp.sharedValue).toBe(0);
    expect(fixture.debugElement.query(By.directive(CdOnPushDemoComponent)).nativeElement.textContent)
      .toBe(onPushTextBefore);
  });

  it('CdOnPushDemoComponent atualiza quando o input que lê muda', () => {
    const fixture = TestBed.createComponent(Lesson09Component);
    fixture.detectChanges();

    const onPushCmp = fixture.debugElement.query(By.directive(CdOnPushDemoComponent))
      .componentInstance as CdOnPushDemoComponent;
    const checksBefore = onPushCmp.checkCount;

    fixture.componentInstance.incrementShared();
    fixture.detectChanges();

    expect(onPushCmp.sharedValue).toBe(1);
    expect(onPushCmp.checkCount).toBeGreaterThan(checksBefore);
  });

  it('app.config não registra zone.js nos providers', () => {
    const providerText = appConfig.providers.map(provider => String(provider)).join(' ');
    expect(providerText).not.toContain('zone.js');
  });

  it('marca a aula como em andamento no ngOnInit', () => {
    const fixture = TestBed.createComponent(Lesson09Component);
    fixture.detectChanges();

    const trail = TestBed.inject(LessonTrailService);
    expect(trail.progressFor('09-change-detection').status).toBe('in_progress');
  });

  it('conteúdo tem 5 blocos de teoria, beforeAfter e 4 perguntas', () => {
    expect(LESSON_09_CONTENT.theory).toHaveLength(5);
    expect(LESSON_09_CONTENT.beforeAfter).toBeDefined();
    expect(LESSON_09_CONTENT.interviewQA).toHaveLength(4);
  });
});
