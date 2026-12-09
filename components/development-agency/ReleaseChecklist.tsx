'use client';

import { useState } from 'react';

export default function ReleaseChecklist({ items }: { items: readonly string[] }) {
  const [done, setDone] = useState<ReadonlySet<number>>(() => new Set());
  function toggle(index: number, checked: boolean) {
    setDone(previous => {
      const next = new Set(previous);
      if (checked) next.add(index);
      else next.delete(index);
      return next;
    });
  }
  return (
    <fieldset>
      <legend>배포 직후 확인할 항목</legend>
      <ul>{items.map((item, index) => (
        <li key={item}><label>
          <input type="checkbox" checked={done.has(index)} onChange={event => toggle(index, event.target.checked)} /> {item}
        </label></li>
      ))}</ul>
      <output aria-live="polite">{items.length}개 중 {done.size}개 확인</output>
    </fieldset>
  );
}
