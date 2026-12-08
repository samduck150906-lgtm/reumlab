import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve, sep } from 'node:path';
import { parse } from 'node-html-parser';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { applySeoExperience } from './seo-experience.mjs';
import { scriptPolicy } from './design-shell.mjs';
import { partnerMarkup, contactBarMarkup } from '../lib/seo-experience.mjs';
import { EnglishSite } from '../components/EnglishSite';
import { ENGLISH_PAGES } from '../lib/english';
import LandingInquiryForm from '../components/LandingInquiryForm';
import { isInquiryForm } from '../lib/inquiry-target.mjs';

test('all exported marketing families receive the shared assets without rewriting original body or search metadata',()=>{
  const dir=mkdtempSync(join(tmpdir(),'reumlab-seo-experience-'));
  const fixture=(path:string,next=false)=>`<!doctype html><html lang="ko"><head><title>지역별 개발</title><meta name="description" content="기존 고유 설명"><link rel="canonical" href="https://reumlab.com${path}"></head><body><main><h1>기존 고유 제목</h1><p>기존 가격과 내용</p></main><div data-rl-tps></div>${next?'<script>self.__next_f=[]</script>':''}</body></html>`;
  try{
    const paths=['/','/h/app-dev/','/development-agency/website/test/','/website/academy/','/en/contact/','/privacy/','/en/inquiry-received/'];
    for(const path of paths){const folder=join(dir,path);mkdirSync(folder,{recursive:true});writeFileSync(join(folder,'index.html'),fixture(path,path.startsWith('/h/')));}
    const result=applySeoExperience(dir);assert.equal(result.pages,4);
    for(const path of paths){const html=readFileSync(join(dir,path,'index.html'),'utf8');const original=fixture(path,path.startsWith('/h/'));assert.equal(html.slice(html.indexOf('<body>')),original.slice(original.indexOf('<body>')));assert.deepEqual(parse(html).querySelector('title')?.text,'지역별 개발');assert.equal(parse(html).querySelector('link[rel="canonical"]')?.getAttribute('href'),`https://reumlab.com${path}`);assert.ok(scriptPolicy(html));}
    assert.equal(readFileSync(join(dir,'index.html'),'utf8'),fixture('/'));
    assert.throws(()=>applySeoExperience(dir),/once/);
  }finally{assert.ok(resolve(dir).startsWith(resolve(tmpdir())+sep));assert.ok(dir.includes('reumlab-seo-experience-'));rmSync(dir,{recursive:true,force:true});}
});

test('every indexable English page has exactly one existing-contract form with its actual source path',()=>{
  for(const page of ENGLISH_PAGES){
    const doc=parse(renderToStaticMarkup(React.createElement(EnglishSite,{page})));
    const forms=doc.querySelectorAll('form[name="en-project-inquiry"]');assert.equal(forms.length,page.noindex?0:1,page.path);
    if(page.noindex)continue;
    assert.equal(doc.querySelector('.en-nav-cta')?.getAttribute('href'),'#project-inquiry',page.path);
    assert.ok(doc.querySelector('main #project-inquiry'),page.path);
    const form=forms[0];assert.equal(form.getAttribute('action'),'/en/inquiry-received/');assert.equal(form.querySelector('[name="source-page"]')?.getAttribute('value'),page.path);
    for(const name of ['name','email','project-brief','privacy-consent'])assert.ok(form.querySelector(`[name="${name}"]`)?.hasAttribute('required'));
    const ids=doc.querySelectorAll('[id]').map(e=>e.id);assert.equal(ids.length,new Set(ids).size,page.path);
  }
});

test('partnership and contact UI uses reviewed destinations, no invented accreditation or discounts',()=>{
  for(const en of [false,true]){
    const partner=parse(partnerMarkup(en));assert.equal(partner.querySelectorAll('article').length,2);assert.equal(partner.querySelector('a[target="_blank"]')?.getAttribute('rel'),'noopener noreferrer');
    assert.ok(partner.querySelector('a[href="/payment-integration/"]'));assert.match(partner.toString(),/https:\/\/hyunlab.kr\//);assert.doesNotMatch(partner.text,/공식 인증|가입비 면제|최저 수수료|guaranteed/i);
    const bar=parse(contactBarMarkup(en));assert.equal(bar.querySelectorAll('a').length,3);assert.equal(bar.querySelector('a.sx-kakao')?.getAttribute('href'),'https://pf.kakao.com/_xkxjQxgn');assert.ok(bar.querySelector('[data-seo-open-form]'));
  }
});

test('new shared inquiries retain the actual source URL while existing landing defaults remain unchanged',()=>{
  const current=parse(renderToStaticMarkup(React.createElement(LandingInquiryForm,{landingSlug:'app/academy',landingPath:'/app/academy/'})));
  const previous=parse(renderToStaticMarkup(React.createElement(LandingInquiryForm,{landingSlug:'academy-homepage-dev'})));
  assert.equal(current.querySelector('input[name="유입_랜딩"]')?.getAttribute('value'),'/app/academy/');
  assert.equal(previous.querySelector('input[name="유입_랜딩"]')?.getAttribute('value'),'l/academy-homepage-dev');
  assert.equal(current.querySelector('form')?.getAttribute('name'),'main-apply');
  assert.deepEqual(current.querySelectorAll('input,select,textarea').map(n=>n.getAttribute('name')),previous.querySelectorAll('input,select,textarea').map(n=>n.getAttribute('name')));
});

test('hidden analytics forms never suppress or receive the site inquiry navigation',()=>{
  const form=(name:string|null,rects=1,hidden=false)=>({getAttribute:()=>name,hidden,closest:()=>null,getClientRects:()=>Array.from({length:rects}),querySelector:()=>({})});
  assert.equal(isInquiryForm(form(null,0)),false);
  assert.equal(isInquiryForm(form(null,1)),false);
  assert.equal(isInquiryForm(form('main-apply',0)),false);
  assert.equal(isInquiryForm(form('main-apply',1,true)),false);
  assert.equal(isInquiryForm(form('main-apply')),true);
  assert.equal(isInquiryForm(form('en-project-inquiry')),true);
});
