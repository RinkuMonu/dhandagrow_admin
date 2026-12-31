'use client';

import React, { useState } from 'react';
import { ArrowRight, Globe, MapPin, Phone, Check, Star, Menu, X } from 'lucide-react';

export interface GeneratedWebsiteData {
  id: string;
  business_name?: string;
  business_category?: string;
  template_id?: string;
  template_name?: string;
  language?: string;
  status?: string;
  logo?: string | { url?: string } | null;
  theme?: {
    primary?: string;
    secondary?: string;
    accent?: string;
    button_color?: string;
    button_text_color?: string;
    button_radius?: string;
    font?: string;
    font_family?: string;
  };
  pages?: Array<{
    name?: string;
    title?: string;
    sections?: Array<Record<string, any>>;
  }>;
  subdomain?: string | null;
  custom_domain?: string | null;
}

const resolveImageUrl = (
  explicitUrl: string | undefined,
  contextQuery: string,
  width = 800,
  height = 600
): string => {
  if (explicitUrl && typeof explicitUrl === 'string' && explicitUrl.trim() !== '') {
    if (!explicitUrl.includes('photo-1551434678-e076c223a692') && !explicitUrl.includes('source.unsplash.com')) {
      return explicitUrl.trim();
    }
  }
  const cleanContext = (contextQuery || 'business storefront').trim();
  return `https://image.pollinations.ai/prompt/${encodeURIComponent(cleanContext)}?width=${width}&height=${height}&nologo=true`;
};

export function GeneratedWebsiteRenderer({
  siteData,
  compact = false,
  viewport = 'auto',
}: {
  siteData: GeneratedWebsiteData;
  compact?: boolean;
  viewport?: 'auto' | 'desktop' | 'tablet' | 'mobile';
}) {
  const pages = Array.isArray(siteData.pages) ? siteData.pages : [];
  const [activePageName, setActivePageName] = useState<string>(pages[0]?.name || pages[0]?.title || 'Home');
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  const isMobile = viewport === 'mobile';
  const isTablet = viewport === 'tablet';

  const activePage =
    pages.find((p) => (p.name || p.title || '').toLowerCase() === activePageName.toLowerCase()) ||
    pages[0] ||
    {};
  const sections: Array<Record<string, any>> = Array.isArray(activePage.sections) ? activePage.sections : [];

  const businessName = siteData.business_name || 'My Business';
  const primaryColor = siteData.theme?.primary || '#7c3aed';
  const secondaryColor = siteData.theme?.secondary || '#1e1b4b';
  const buttonColor = siteData.theme?.button_color || primaryColor;
  const buttonTextColor = siteData.theme?.button_text_color || '#ffffff';
  const buttonRadius = siteData.theme?.button_radius || '0.65rem';
  const fontFamily = siteData.theme?.font_family || siteData.theme?.font || "'Outfit', sans-serif";
  const logoUrl =
    typeof siteData.logo === 'string'
      ? siteData.logo
      : siteData.logo && typeof siteData.logo === 'object'
      ? siteData.logo.url || null
      : null;

  const contactSection =
    sections.find((s) => String(s.type || '').toLowerCase() === 'contact') ||
    pages
      .flatMap((p) => p.sections || [])
      .find((s) => String(s.type || '').toLowerCase() === 'contact');

  // Viewport-aware grid classes (ensures Mobile/Tablet preview inside desktop modal accurately stacks)
  const statsGridClass = isMobile
    ? 'grid-cols-2 gap-3'
    : isTablet
    ? 'grid-cols-2 gap-4'
    : 'grid-cols-2 md:grid-cols-4 gap-4';
  const twoColGridClass = isMobile
    ? 'grid-cols-1 gap-4'
    : isTablet
    ? 'grid-cols-2 gap-4'
    : 'grid-cols-1 md:grid-cols-2 gap-4';
  const threeColGridClass = isMobile
    ? 'grid-cols-1 gap-4'
    : isTablet
    ? 'grid-cols-2 gap-4'
    : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5';

  const selectPage = (pgName: string) => {
    setActivePageName(pgName);
    setMobileNavOpen(false);
  };

  return (
    <div
      className="min-h-full w-full bg-gray-50 text-gray-800 selection:bg-purple-600 selection:text-white overflow-x-hidden break-words"
      style={{ fontFamily }}
    >
      {/* Header Navbar */}
      <header className="w-full py-3.5 px-4 sm:px-6 bg-white/95 backdrop-blur-md border-b border-gray-100 sticky top-0 z-20 shadow-xs">
        <div className="flex justify-between items-center gap-2">
          <div className="flex items-center gap-2.5 min-w-0 flex-1">
            {logoUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={logoUrl} alt={businessName} className="h-8 w-auto object-contain rounded-md shrink-0" />
            ) : (
              <div
                className="w-8 h-8 rounded-xl flex items-center justify-center text-white font-extrabold text-sm shadow-sm shrink-0"
                style={{ backgroundColor: primaryColor }}
              >
                {businessName.charAt(0).toUpperCase()}
              </div>
            )}
            <span className={`${isMobile ? 'text-base' : 'text-lg sm:text-xl'} font-extrabold tracking-tight text-gray-900 truncate`}>
              {businessName}
            </span>
          </div>

          {/* Mobile Hamburger Button (shown in Mobile viewport or small browser screens) */}
          <button
            type="button"
            onClick={() => setMobileNavOpen((prev) => !prev)}
            className={`${isMobile ? 'inline-flex' : 'inline-flex md:hidden'} p-2 rounded-lg text-gray-700 hover:bg-gray-100 transition cursor-pointer shrink-0`}
            aria-label="Toggle site navigation"
          >
            {mobileNavOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>

          {/* Desktop / Tablet Nav */}
          {!isMobile && (
            <nav className="hidden md:flex items-center gap-4 lg:gap-5 overflow-x-auto py-0.5 shrink-0">
              {pages.map((p, i) => {
                const pageName = p.name || p.title || `Page ${i + 1}`;
                const isActive = activePageName.toLowerCase() === pageName.toLowerCase();
                return (
                  <button
                    key={pageName + i}
                    type="button"
                    onClick={() => selectPage(pageName)}
                    className={`font-semibold text-xs sm:text-sm transition-all cursor-pointer whitespace-nowrap pb-0.5 ${
                      isActive ? 'border-b-2 text-gray-900' : 'text-gray-600 hover:text-gray-900'
                    }`}
                    style={isActive ? { color: primaryColor, borderColor: primaryColor } : undefined}
                  >
                    {pageName}
                  </button>
                );
              })}
              <button
                type="button"
                onClick={() => {
                  const contactPg = pages.find((p) => (p.name || '').toLowerCase() === 'contact');
                  if (contactPg?.name) selectPage(contactPg.name);
                }}
                className="px-4 py-1.5 font-bold text-xs shadow-sm transition whitespace-nowrap shrink-0 hover:opacity-90 cursor-pointer"
                style={{ backgroundColor: buttonColor, color: buttonTextColor, borderRadius: buttonRadius }}
              >
                Contact
              </button>
            </nav>
          )}
        </div>

        {/* Collapsible Mobile Menu Drawer */}
        {mobileNavOpen && (isMobile || typeof window !== 'undefined') && (
          <div className={`${isMobile ? 'flex' : 'flex md:hidden'} flex-col gap-1.5 pt-3 mt-3 border-t border-gray-100`}>
            {pages.map((p, i) => {
              const pageName = p.name || p.title || `Page ${i + 1}`;
              const isActive = activePageName.toLowerCase() === pageName.toLowerCase();
              return (
                <button
                  key={pageName + i}
                  type="button"
                  onClick={() => selectPage(pageName)}
                  className={`w-full text-left px-3 py-2 rounded-lg text-xs font-semibold transition cursor-pointer ${
                    isActive ? 'bg-gray-100 text-gray-900' : 'text-gray-600 hover:bg-gray-50'
                  }`}
                  style={isActive ? { color: primaryColor } : undefined}
                >
                  {pageName}
                </button>
              );
            })}
          </div>
        )}
      </header>

      {/* Page Sections */}
      <main className="w-full">
        {sections.length > 0 ? (
          sections.map((section, index) => {
            const sectionType = String(section.type || 'section').toLowerCase();
            if (sectionType === 'navbar' || sectionType === 'footer') return null;

            const sTitle = section.title || section.name || '';
            const sSubtitle = section.subtitle || '';
            const sDesc = section.description || section.content || '';

            // 1. HERO
            if (sectionType === 'hero') {
              const heroImg = resolveImageUrl(section.image_url, `${businessName} ${sTitle || 'hero'}`, 1200, 600);
              return (
                <section
                  key={index}
                  className={`relative overflow-hidden text-white flex items-center justify-center ${
                    isMobile
                      ? 'px-4 py-12 min-h-[280px]'
                      : compact
                      ? 'px-6 sm:px-10 py-14 sm:py-20 min-h-[320px]'
                      : 'px-6 sm:px-10 py-20 sm:py-28 min-h-[440px]'
                  }`}
                  style={{ backgroundColor: secondaryColor }}
                >
                  <div
                    className="absolute inset-0 bg-cover bg-center opacity-45"
                    style={{ backgroundImage: `url(${heroImg})` }}
                  />
                  <div
                    className="absolute inset-0"
                    style={{
                      background: `linear-gradient(135deg, ${secondaryColor}dd 0%, ${primaryColor}99 55%, #090e1fe6 100%)`
                    }}
                  />
                  <div className="relative z-10 w-full max-w-3xl mx-auto text-center space-y-3.5">
                    {siteData.business_category && (
                      <span className="inline-block px-3 py-1 rounded-full bg-white/15 border border-white/25 text-[10px] sm:text-[11px] uppercase tracking-wider font-semibold">
                        {siteData.business_category}
                      </span>
                    )}
                    <h2
                      className={`${
                        isMobile
                          ? 'text-2xl'
                          : compact
                          ? 'text-2xl sm:text-4xl'
                          : 'text-3xl sm:text-4xl md:text-5xl'
                      } font-black tracking-tight text-white leading-tight`}
                    >
                      {sTitle || businessName}
                    </h2>
                    {sSubtitle && (
                      <p
                        className={`${
                          isMobile
                            ? 'text-xs leading-relaxed'
                            : compact
                            ? 'text-sm sm:text-base'
                            : 'text-base sm:text-lg md:text-xl'
                        } text-gray-100 max-w-2xl mx-auto font-light leading-relaxed`}
                      >
                        {sSubtitle}
                      </p>
                    )}
                    <div className={`pt-2 flex ${isMobile ? 'flex-col' : 'flex-col sm:flex-row flex-wrap'} justify-center gap-2.5 sm:gap-3`}>
                      <button
                        type="button"
                        onClick={() => {
                          const svc = pages.find((p) =>
                            ['services', 'products', 'shop'].includes((p.name || '').toLowerCase())
                          );
                          if (svc?.name) selectPage(svc.name);
                        }}
                        className={`${isMobile ? 'w-full justify-center' : 'justify-center'} px-5 py-2.5 sm:px-6 sm:py-3 font-bold text-xs sm:text-sm shadow-lg hover:opacity-95 transition flex items-center gap-2 cursor-pointer`}
                        style={{ backgroundColor: buttonColor, color: buttonTextColor, borderRadius: buttonRadius }}
                      >
                        <span>{section.cta || 'Explore Offerings'}</span>
                        <ArrowRight className="w-4 h-4 shrink-0" />
                      </button>
                      {section.secondary_cta && (
                        <button
                          type="button"
                          onClick={() => {
                            const abt = pages.find((p) => (p.name || '').toLowerCase() === 'about');
                            if (abt?.name) selectPage(abt.name);
                          }}
                          className={`${isMobile ? 'w-full' : ''} px-5 py-2.5 sm:px-6 sm:py-3 font-semibold text-xs sm:text-sm bg-white/15 hover:bg-white/25 border border-white/30 text-white transition cursor-pointer`}
                          style={{ borderRadius: buttonRadius }}
                        >
                          {section.secondary_cta}
                        </button>
                      )}
                    </div>
                  </div>
                </section>
              );
            }

            // 2. STATS / METRICS
            if (sectionType === 'stats' || sectionType === 'metrics') {
              const items: any[] = Array.isArray(section.items) ? section.items : [];
              return (
                <section key={index} className={`w-full ${isMobile ? 'py-7 px-4' : 'py-10 px-6'} bg-gray-50 border-b border-gray-100`}>
                  <div className={`max-w-5xl mx-auto grid ${statsGridClass} text-center`}>
                    {items.map((stat, i) => (
                      <div key={i} className="p-3.5 sm:p-5 bg-white rounded-2xl border border-gray-100 shadow-xs">
                        <div className={`${isMobile ? 'text-xl' : 'text-2xl sm:text-3xl'} font-extrabold mb-1`} style={{ color: primaryColor }}>
                          {stat.value || stat.number || '100%'}
                        </div>
                        <div className="text-xs font-bold text-gray-900">
                          {stat.label || stat.title || 'Metric'}
                        </div>
                        {stat.description && (
                          <p className="text-[11px] text-gray-500 mt-1">{stat.description}</p>
                        )}
                      </div>
                    ))}
                  </div>
                </section>
              );
            }

            // 3. PRODUCTS / SERVICES / CATALOG / MENU
            if (['products', 'services', 'menu', 'bouquets', 'catalog', 'items', 'offerings'].includes(sectionType)) {
              const items: any[] = Array.isArray(section.items) ? section.items : [];
              return (
                <section key={index} className={`w-full ${isMobile ? 'py-8 px-4' : 'py-12 px-6'} bg-white border-b border-gray-100`}>
                  <div className="max-w-5xl mx-auto">
                    {sTitle && (
                      <h3 className={`${isMobile ? 'text-xl' : 'text-2xl sm:text-3xl'} font-bold text-center text-gray-900 mb-2`}>
                        {sTitle}
                      </h3>
                    )}
                    {sSubtitle && (
                      <p className="text-xs sm:text-sm text-gray-600 text-center mb-6 max-w-2xl mx-auto">{sSubtitle}</p>
                    )}
                    <div className={`grid ${threeColGridClass} mt-5`}>
                      {items.map((item, idx) => {
                        const itemTitle = item.title || item.name || `Item ${idx + 1}`;
                        const itemImg = resolveImageUrl(item.image_url, `${businessName} ${itemTitle}`, 600, 420);
                        return (
                          <div key={idx} className="flex flex-col bg-white rounded-2xl border border-gray-200 overflow-hidden shadow-xs hover:shadow-md transition">
                            <div className="w-full h-40 bg-gray-100 relative overflow-hidden">
                              {/* eslint-disable-next-line @next/next/no-img-element */}
                              <img src={itemImg} alt={itemTitle} className="w-full h-full object-cover" loading="lazy" />
                              {item.price && (
                                <span className="absolute top-2.5 right-2.5 bg-white/95 px-2.5 py-0.5 rounded-full text-xs font-bold text-gray-900 shadow">
                                  {item.price}
                                </span>
                              )}
                            </div>
                            <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                              <div>
                                <h4 className="font-bold text-gray-900 text-sm">{itemTitle}</h4>
                                {(item.description || item.subtitle) && (
                                  <p className="text-gray-600 text-xs mt-1 leading-relaxed">
                                    {item.description || item.subtitle}
                                  </p>
                                )}
                              </div>
                              <div className="flex items-center justify-between pt-2 border-t border-gray-100">
                                <span className="text-sm font-bold" style={{ color: primaryColor }}>
                                  {item.price || ''}
                                </span>
                                <span
                                  className="px-3 py-1 text-[11px] font-semibold"
                                  style={{ backgroundColor: buttonColor, color: buttonTextColor, borderRadius: buttonRadius }}
                                >
                                  Inquire
                                </span>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </section>
              );
            }

            // 4. ABOUT
            if (sectionType === 'about') {
              const aboutImg = section.image_url ? resolveImageUrl(section.image_url, `${businessName} about`, 700, 500) : null;
              return (
                <section key={index} className={`w-full ${isMobile ? 'py-8 px-4' : 'py-12 px-6'} bg-white border-b border-gray-100`}>
                  <div className={`max-w-5xl mx-auto grid ${aboutImg && !isMobile ? 'md:grid-cols-2' : 'grid-cols-1'} gap-6 items-center`}>
                    <div className="space-y-2.5">
                      {sTitle && (
                        <h3 className={`${isMobile ? 'text-xl' : 'text-2xl sm:text-3xl'} font-bold text-gray-900`}>
                          {sTitle}
                        </h3>
                      )}
                      {sSubtitle && (
                        <p className="text-xs sm:text-sm font-semibold" style={{ color: primaryColor }}>{sSubtitle}</p>
                      )}
                      {sDesc && <p className="text-xs sm:text-sm text-gray-600 leading-relaxed">{sDesc}</p>}
                    </div>
                    {aboutImg && (
                      <div className="rounded-2xl overflow-hidden shadow-md border border-gray-100 aspect-video bg-gray-100">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={aboutImg} alt={sTitle || businessName} className="w-full h-full object-cover" loading="lazy" />
                      </div>
                    )}
                  </div>
                </section>
              );
            }

            // 5. TESTIMONIALS / REVIEWS
            if (sectionType === 'testimonials' || sectionType === 'reviews') {
              const items: any[] = Array.isArray(section.items) ? section.items : [];
              return (
                <section key={index} className={`w-full ${isMobile ? 'py-8 px-4' : 'py-12 px-6'} bg-gray-50 border-b border-gray-100`}>
                  <div className="max-w-5xl mx-auto">
                    {sTitle && (
                      <h3 className={`${isMobile ? 'text-xl' : 'text-2xl'} font-bold text-center text-gray-900 mb-6`}>
                        {sTitle}
                      </h3>
                    )}
                    <div className={`grid ${threeColGridClass}`}>
                      {items.map((item, i) => (
                        <div key={i} className="p-4 sm:p-5 bg-white rounded-2xl border border-gray-100 shadow-xs space-y-2">
                          <div className="flex gap-1 text-amber-400">
                            {[...Array(5)].map((_, sIdx) => (
                              <Star key={sIdx} className="w-3.5 h-3.5 fill-current" />
                            ))}
                          </div>
                          <p className="text-xs sm:text-sm text-gray-700 italic leading-relaxed">
                            &ldquo;{item.quote || item.review || item.text || item.description}&rdquo;
                          </p>
                          <div className="text-xs font-bold text-gray-900 pt-1">
                            {item.author || item.name || 'Verified Customer'}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </section>
              );
            }

            // 6. FAQ
            if (sectionType === 'faq') {
              const items: any[] = Array.isArray(section.items) ? section.items : [];
              return (
                <section key={index} className={`w-full ${isMobile ? 'py-8 px-4' : 'py-12 px-6'} bg-white border-b border-gray-100`}>
                  <div className="max-w-4xl mx-auto">
                    {sTitle && (
                      <h3 className={`${isMobile ? 'text-xl' : 'text-2xl'} font-bold text-center text-gray-900 mb-6`}>
                        {sTitle}
                      </h3>
                    )}
                    <div className={`grid ${twoColGridClass}`}>
                      {items.map((item, i) => (
                        <div key={i} className="p-4 bg-gray-50 rounded-2xl border border-gray-100">
                          <h4 className="font-bold text-gray-900 text-xs sm:text-sm mb-1.5 flex items-start gap-1.5">
                            <span style={{ color: primaryColor }}>Q.</span>
                            <span>{item.question || item.title}</span>
                          </h4>
                          <p className="text-gray-600 text-xs leading-relaxed pl-4">
                            {item.answer || item.description}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                </section>
              );
            }

            // 7. CTA BANNER
            if (sectionType === 'cta' || sectionType === 'banner') {
              return (
                <section
                  key={index}
                  className={`w-full ${isMobile ? 'py-9 px-4' : 'py-12 px-6'} text-center text-white`}
                  style={{ backgroundColor: primaryColor }}
                >
                  <div className="max-w-3xl mx-auto space-y-3">
                    <h3 className={`${isMobile ? 'text-xl' : 'text-2xl sm:text-3xl'} font-black tracking-tight`}>
                      {sTitle || `Ready to experience ${businessName}?`}
                    </h3>
                    {(sSubtitle || sDesc) && (
                      <p className="text-xs sm:text-sm text-white/90 max-w-xl mx-auto">{sSubtitle || sDesc}</p>
                    )}
                    <div className="pt-2">
                      <span
                        className="inline-block px-6 py-2.5 font-bold text-xs sm:text-sm shadow-lg"
                        style={{ backgroundColor: secondaryColor, color: '#ffffff', borderRadius: buttonRadius }}
                      >
                        {section.cta || 'Get in Touch Today'}
                      </span>
                    </div>
                  </div>
                </section>
              );
            }

            // 8. FEATURES / CONTACT / GENERIC
            const items: any[] = Array.isArray(section.items) ? section.items : [];
            return (
              <section key={index} className={`w-full ${isMobile ? 'py-8 px-4' : 'py-12 px-6'} ${index % 2 === 0 ? 'bg-white' : 'bg-gray-50'} border-b border-gray-100`}>
                <div className="max-w-5xl mx-auto text-center">
                  {sTitle && (
                    <h3 className={`${isMobile ? 'text-xl' : 'text-2xl'} font-bold text-gray-900 mb-2`}>
                      {sTitle}
                    </h3>
                  )}
                  {sSubtitle && <p className="text-xs sm:text-sm text-gray-600 mb-5 max-w-2xl mx-auto">{sSubtitle}</p>}
                  {sDesc && <p className="text-xs sm:text-sm text-gray-600 mb-5 max-w-3xl mx-auto leading-relaxed">{sDesc}</p>}

                  {sectionType === 'contact' && (
                    <div className="max-w-lg mx-auto mt-4 p-4 sm:p-5 rounded-2xl bg-gray-50 border border-gray-200 text-left space-y-2 text-xs text-gray-700">
                      {section.phone && (
                        <div className="flex items-center gap-2"><Phone className="w-3.5 h-3.5 text-purple-600 shrink-0" /> {section.phone}</div>
                      )}
                      {section.address && (
                        <div className="flex items-center gap-2"><MapPin className="w-3.5 h-3.5 text-purple-600 shrink-0" /> {section.address}</div>
                      )}
                      {section.hours && (
                        <div>Hours: {typeof section.hours === 'string' ? section.hours : JSON.stringify(section.hours)}</div>
                      )}
                    </div>
                  )}

                  {items.length > 0 && (
                    <div className={`grid ${threeColGridClass} text-left mt-5`}>
                      {items.map((item, i) => (
                        <div key={i} className="bg-white rounded-2xl border border-gray-200 p-4 space-y-2 shadow-xs">
                          <div className="flex items-center gap-2">
                            <span
                              className="w-6 h-6 rounded-lg flex items-center justify-center text-white shrink-0"
                              style={{ backgroundColor: primaryColor }}
                            >
                              <Check className="w-3.5 h-3.5" />
                            </span>
                            <h4 className="font-bold text-gray-900 text-xs sm:text-sm">
                              {item.title || item.name || `Feature ${i + 1}`}
                            </h4>
                          </div>
                          {(item.description || item.subtitle) && (
                            <p className="text-gray-600 text-xs leading-relaxed">
                              {item.description || item.subtitle}
                            </p>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </section>
            );
          })
        ) : (
          <div className="py-16 text-center text-xs sm:text-sm text-gray-500">
            No sections available for {activePageName}.
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="w-full bg-gray-950 text-gray-400 border-t border-gray-800 px-5 py-7">
        <div className={`max-w-5xl mx-auto flex ${isMobile ? 'flex-col text-center' : 'flex-col sm:flex-row text-center sm:text-left'} items-center justify-between gap-2.5 text-xs`}>
          <div className="flex items-center gap-2 text-white font-bold">
            <Globe className="w-4 h-4 shrink-0" style={{ color: primaryColor }} />
            <span className="truncate">{businessName}</span>
          </div>
          <div className="text-gray-400">
            {contactSection?.phone ? `Contact: ${contactSection.phone}` : 'Powered by DhandaGrow AI Website Engine'}
          </div>
        </div>
      </footer>
    </div>
  );
}
