import { ClerkProvider } from '@clerk/nextjs';
import type { Metadata, Viewport } from 'next';
import './globals.css';
import { BottomNav } from '@/components/BottomNav';
import { ThemeProvider } from '@/components/ThemeProvider';

export const metadata: Metadata = {
  title: 'Berb',
  description: 'Daily knowledge bites from books, world events, art, and technology.',
  manifest: '/manifest.json',
  appleWebApp: {
    capable: true,
    statusBarStyle: 'black-translucent',
    title: 'Berb',
  },
  icons: {
    icon: '/icons/icon-192.png',
    apple: '/icons/icon-192.png',
  },
};

export const viewport: Viewport = {
  themeColor: '#0e0d0c',
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" data-theme="night">
      <head>
        <meta name="mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent" />
        {/* Prevent theme flash by reading localStorage before paint */}
        <script dangerouslySetInnerHTML={{ __html: `try{var t=localStorage.getItem('berb-theme');if(t==='day'||t==='night')document.documentElement.setAttribute('data-theme',t)}catch{}` }} />
      </head>
      <body style={{ background: 'var(--bg)', color: 'var(--text)' }} className="min-h-screen antialiased">
        <ClerkProvider>
          <ThemeProvider>
          <main className="max-w-md mx-auto pb-20 min-h-screen">
          {children}
          </main>
          <BottomNav />
          </ThemeProvider>
        </ClerkProvider>
      </body>
    </html>
  );
}
