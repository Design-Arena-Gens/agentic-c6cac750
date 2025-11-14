import './globals.css';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Agent reklamy ? Stolarka mebli ogrodowych',
  description: 'Generuj skuteczne reklamy dla stolarki mebli ogrodowych: copy, nag??wki, hashtagi, s?owa kluczowe i briefy graficzne.',
  metadataBase: new URL('https://agentic-c6cac750.vercel.app'),
  icons: { icon: '/favicon.ico' }
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pl">
      <body>{children}</body>
    </html>
  );
}
