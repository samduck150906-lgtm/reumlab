import { SITE } from './seo';

export const RSS_URL = `${SITE.domain}/rss.xml`;

// Preserve the production ownership token unless the site owner configures a replacement.
export function naverVerification(): string {
  const token = process.env.NEXT_PUBLIC_NAVER_SITE_VERIFICATION?.trim() || '651783cd19f26e41ad3c77876597082cd6ec823e';
  if (!/^[a-z0-9_-]{8,128}$/i.test(token)) throw new Error('Invalid NEXT_PUBLIC_NAVER_SITE_VERIFICATION');
  return token;
}
