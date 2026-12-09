import assert from 'node:assert/strict';
import test from 'node:test';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import AutomationDomainPage, { generateMetadata } from '../app/ai-automation/[slug]/page.tsx';
import AnswerTopicPage from '../app/answers/[topic]/page.tsx';
import { AI_VOICE_TITLE, HERO_CTA_PRIMARY } from '../lib/ai-voice.ts';

(globalThis as unknown as { React: typeof React }).React = React;

test('priority automation pages retain inline form and offer quote preparation', async () => {
  for (const [slug, label] of [['naver-smartstore', '스마트스토어 자동화 견적 문의'], ['academy', '학원 ERP·운영 자동화 견적 문의']]) {
    const html = renderToStaticMarkup(await AutomationDomainPage({ params: Promise.resolve({ slug }) }));
    assert.ok(html.includes(label));
    assert.match(html, /href="#inquiry"/);
    assert.match(html, /id="inquiry"/);
    assert.match(html, /href="\/guide\/quote\/#project-brief"/);
    assert.match(html, /name="form-name" value="main-apply"/);
    const meta = await generateMetadata({ params: Promise.resolve({ slug }) });
    assert.equal(meta.alternates?.canonical, `https://reumlab.com/ai-automation/${slug}/`);
  }
});

test('three high-intent answer pages lead directly to the existing quote form', async () => {
  for (const topic of ['website', 'app-development', 'development-outsourcing']) {
    const html = renderToStaticMarkup(await AnswerTopicPage({ params: Promise.resolve({ topic }) }));
    assert.match(html, /href="\/#quote-form"/);
    assert.match(html, /href="\/guide\/quote\/#project-brief"/);
  }
});

test('voice service title and CTA make quote intent explicit', () => {
  assert.match(AI_VOICE_TITLE, /음성 AI 개발/);
  assert.match(HERO_CTA_PRIMARY, /견적 문의/);
});
