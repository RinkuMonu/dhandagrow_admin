import type { Metadata } from 'next';
import { Sora, Nunito_Sans } from 'next/font/google';
import './globals.css';
import { ThemeProvider } from '@/components/ThemeProvider';

const sora = Sora({
  subsets: ['latin'],
  weight: ['300', '400', '500', '600', '700', '800'],
  variable: '--font-sora',
  display: 'swap',
});

const nunitoSans = Nunito_Sans({
  subsets: ['latin'],
  weight: ['300', '400', '500', '600', '700', '800', '900'],
  variable: '--font-nunito-sans',
  display: 'swap',
});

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
    <html lang="en" className={`light ${sora.variable} ${nunitoSans.variable}`} data-theme="light" suppressHydrationWarning>
      <head>
        <meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1" />
        <script
          dangerouslySetInnerHTML={{
            __html: `
              (function() {
                try {
                  var savedTheme = null;
                  try { savedTheme = localStorage.getItem('dhandagrow_admin_theme'); } catch(e) {}
                  var theme = savedTheme === 'dark' ? 'dark' : 'light';
                  var root = document.documentElement;
                  if (root) {
                    root.classList.remove('light', 'dark');
                    root.classList.add(theme);
                    root.setAttribute('data-theme', theme);
                    root.style.colorScheme = theme;
                  }
                } catch(e) {}
                try {
                  const origSetAttr = Element.prototype.setAttribute;
                  Element.prototype.setAttribute = function(name, val) {
                    if (name === 'fdprocessedid' || name === 'bis_skin_checked' || name === 'bis_register') {
                      return;
                    }
                    return origSetAttr.apply(this, arguments);
                  };
                  if (typeof MutationObserver !== 'undefined' && document.documentElement) {
                    const observer = new MutationObserver(function(mutations) {
                      for (var i = 0; i < mutations.length; i++) {
                        var m = mutations[i];
                        if (m.type === 'attributes' && (m.attributeName === 'fdprocessedid' || m.attributeName === 'bis_skin_checked' || m.attributeName === 'bis_register')) {
                          m.target.removeAttribute(m.attributeName);
                        }
                      }
                    });
                    observer.observe(document.documentElement, { attributes: true, subtree: true, attributeFilter: ['fdprocessedid', 'bis_skin_checked', 'bis_register'] });
                  }
                } catch(e) {}
              })();
            `,
          }}
        />
      </head>
      <body suppressHydrationWarning className="min-h-screen font-sans bg-[#f4f7fb] dark:bg-[#081226] text-slate-900 dark:text-[#f8fafc] antialiased selection:bg-purple-500/25 selection:text-purple-950 dark:selection:text-white transition-colors duration-200">
        <ThemeProvider>{children}</ThemeProvider>
      </body>
    </html>
  );
}

