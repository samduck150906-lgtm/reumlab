import React from 'react';
import { publicWebCasesMarkup } from '@/lib/public-web-cases.mjs';

type CaseView = 'web' | 'seo' | 'geo' | 'programmatic' | 'en-web' | 'en-seo';

export default function PublicWebCases({ view }: { view: CaseView }) {
  return <div dangerouslySetInnerHTML={{ __html: publicWebCasesMarkup(view) }} />;
}
