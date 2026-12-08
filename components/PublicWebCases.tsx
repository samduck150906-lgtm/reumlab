import React from 'react';
import { publicIndustryCaseView, publicWebCasesMarkup } from '@/lib/public-web-cases.mjs';

type CaseView = 'web' | 'seo' | 'geo' | 'programmatic' | 'en-web' | 'en-seo' | 'laundry' | 'business';

export default function PublicWebCases({ view }: { view: CaseView }) {
  return <div dangerouslySetInnerHTML={{ __html: publicWebCasesMarkup(view) }} />;
}

export function IndustryPublicWebCase({ path }: { path: string }) {
  const view = publicIndustryCaseView(path);
  return view ? <PublicWebCases view={view as CaseView} /> : null;
}
