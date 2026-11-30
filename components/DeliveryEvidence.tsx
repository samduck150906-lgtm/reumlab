import React from 'react';
import { deliveryEvidenceFor, deliveryEvidenceSchema, DELIVERY_EVIDENCE_UPDATED } from '../lib/delivery-evidence';
import { JsonLdScript } from './JsonLd';

export default function DeliveryEvidence({ path }: { path: string }) {
  const record = deliveryEvidenceFor(path);
  if (!record) return null;
  const en = record.language === 'en';
  return <section className="delivery-evidence" lang={record.language} aria-labelledby={record.id} data-delivery-evidence={record.id}>
    <JsonLdScript data={deliveryEvidenceSchema(record)} />
    <p className="delivery-evidence-kicker">{en ? 'Scope and acceptance' : '개발 범위와 검수 근거'}</p>
    <h2 id={record.id}><a href={`#${record.id}`}>{record.title}</a></h2>
    <p className="delivery-evidence-answer">{record.answer}</p>
    <p className="delivery-evidence-note">{en ? 'Planning and acceptance examples by REUMLAB. Select the applicable checks in the agreed scope; these are not client test results or additions to every package.' : '름랩이 작성한 설계·검수 예시입니다. 실제 적용 항목은 계약 범위에서 정하며, 고객사의 시험 결과나 모든 패키지에 추가된 기능을 뜻하지 않습니다.'}</p>
    <div className="delivery-evidence-scroll" role="region" aria-label={en ? 'Acceptance checklist, horizontally scrollable' : '가로로 스크롤할 수 있는 검수표'} tabIndex={0}>
      <table>
        <caption>{en ? 'Checks and the evidence to retain' : '상황별 검수 방법과 남길 근거'}</caption>
        <thead><tr><th scope="col">{en ? 'Scope item' : '확인할 범위'}</th><th scope="col">{en ? 'How to check' : '검수 방법'}</th><th scope="col">{en ? 'Evidence to retain' : '남길 근거'}</th></tr></thead>
        <tbody>{record.rows.map(row => <tr id={`${record.id}-${row.id}`} key={row.id}>
          <th scope="row"><a href={`#${record.id}-${row.id}`}>{row.label}</a></th>
          <td><p>{row.check}</p><a className="delivery-evidence-source" href={row.source.href}>{row.source.label}</a></td><td>{row.output}</td>
        </tr>)}</tbody>
      </table>
    </div>
    <nav className="delivery-evidence-related" aria-label={en ? 'Related scope resources' : '관련 범위와 상세 기준'}>
      {record.related.map(link => <a href={link.href} key={link.href}>{link.label} <span aria-hidden="true">→</span></a>)}
    </nav>
    <p className="delivery-evidence-note"><time dateTime={DELIVERY_EVIDENCE_UPDATED}>{DELIVERY_EVIDENCE_UPDATED}</time>{en ? ' · Public documentation checked and acceptance examples added.' : ' · 공개 문서 대조·검수 예시 추가'}</p>
  </section>;
}
