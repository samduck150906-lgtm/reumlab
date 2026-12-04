import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {analyticsLoaderBodies} from '../lib/flight-script-bodies.mjs';
import {scriptPolicy} from './design-shell.mjs';
const script=(parts:string[])=>parts.map(text=>`<script>self.__next_f.push(${JSON.stringify([1,text])})</script>`).join('');
test('Flight text lengths use UTF-8 bytes and preserve newlines and split chunks exactly',()=>{
 const body='window.dataLayer=[];\n// 기존 공개 분석\nwindow.example="테스트";';
 const flight=`:N0\nf:T${Buffer.byteLength(body).toString(16)},${body}1:${JSON.stringify(['$','$L6',null,{id:'analytics-loader',strategy:'afterInteractive',children:'$f'}])}\n`;
 const html=script([flight.slice(0,18),flight.slice(18)]);
 assert.deepEqual(analyticsLoaderBodies(html),[body]);
 const expected=createHash('sha256').update(body).digest('base64');assert.ok(scriptPolicy(html).includes(`'sha256-${expected}'`));
});
test('only the named existing afterInteractive analytics body receives the additional hash',()=>{
 const models=[{id:'other-loader',strategy:'afterInteractive',children:'unexpected()'},{id:'analytics-loader',strategy:'beforeInteractive',children:'wrong()'},{id:'analytics-loader',strategy:'afterInteractive',src:'/existing.js',children:'remote()'}];
 assert.deepEqual(analyticsLoaderBodies(script([`1:${JSON.stringify(models)}\n`])),[]);
 const html=script([`1:${JSON.stringify({id:'analytics-loader',strategy:'afterInteractive',children:'$f'})}\n`]);
 assert.throws(()=>analyticsLoaderBodies(html),/Unresolved/);
});
