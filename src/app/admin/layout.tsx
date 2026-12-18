import '../globals.css';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: { default: '관리자', template: '%s | 관리자' },
  robots: { index: false, follow: false },
};

export default function AdminRootLayout({ children }: LayoutProps<'/admin'>) {
  return (
    <html lang="ko">
      <body className="min-h-screen bg-parchment text-ink antialiased">{children}</body>
    </html>
  );
}
