import { SITE } from '@/lib/seo';

export type EditorialSource = { title: string; url: string; publisher?: string; note?: string };

export function EditorialByline({ publishedAt, updatedAt, reviewedAt, minutes }: {
  publishedAt: string;
  updatedAt?: string;
  reviewedAt?: string;
  minutes?: number;
}) {
  const modified = updatedAt || publishedAt;
  return (
    <p className="guide-byline" data-editorial-byline>
      작성 {SITE.name} · <time dateTime={publishedAt}>발행 {publishedAt}</time>
      {' · '}<time dateTime={modified}>최종 수정 {modified}</time>
      {reviewedAt && <> · <time dateTime={reviewedAt}>검토 {reviewedAt}</time></>}
      {minutes && <> · 읽는 시간 약 {minutes}분</>}
    </p>
  );
}

export function EditorialAnswer({ answer, id = 'answer' }: { answer: string; id?: string }) {
  return (
    <aside className="guide-answer" aria-labelledby={id}>
      <h2 id={id} style={{ scrollMarginTop: 80 }}>한눈에 보는 답</h2>
      <p>{answer}</p>
    </aside>
  );
}

export function EditorialSources({ sources }: { sources: EditorialSource[] }) {
  if (!sources.length) return null;
  return (
    <section className="guide-sources" aria-labelledby="sources">
      <h2 id="sources" style={{ scrollMarginTop: 80 }}>근거와 참고 자료</h2>
      <ol>
        {sources.map((source) => (
          <li key={source.url}>
            <a href={source.url} {...(new URL(source.url, SITE.domain).origin !== SITE.domain ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>{source.title}</a>
            {source.publisher && <> — {source.publisher}</>}
            {source.note && <> · {source.note}</>}
          </li>
        ))}
      </ol>
    </section>
  );
}
