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
    <html lang="en" className="dark" suppressHydrationWarning>
      <head>
        <meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1" />
        <script
          dangerouslySetInnerHTML={{
            __html: `
              (function() {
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
      <body suppressHydrationWarning className="min-h-screen bg-[#081226] text-[#f8fafc] antialiased selection:bg-purple-500/30 selection:text-white">
        {children}
      </body>
    </html>
  );
}

