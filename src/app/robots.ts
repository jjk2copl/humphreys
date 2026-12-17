import type { MetadataRoute } from 'next';
import { isSitePublic } from '@/lib/i18n';

export default function robots(): MetadataRoute.Robots {
  return isSitePublic()
    ? { rules: { userAgent: '*', allow: '/', disallow: '/admin' } }
    : { rules: { userAgent: '*', disallow: '/' } };
}
