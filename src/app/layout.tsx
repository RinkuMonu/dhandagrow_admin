import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'DhandaGrow Admin | High-Security Enterprise Suite',
  description: 'AI-Powered Business Growth Management & Security Administration Suite for DhandaGrow.com',
  icons: {
    icon: '/images/dhandagrow-logo.png'
  }
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark">
      <head>
        <meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1" />
      </head>
      <body className="min-h-screen bg-[#081226] text-[#f8fafc] antialiased selection:bg-purple-500/30 selection:text-white">
        {children}
      </body>
    </html>
  );
}

