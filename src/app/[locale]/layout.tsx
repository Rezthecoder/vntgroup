import { ScrollToTop } from '@/components/layout/ScrollToTop';
import { ColorReveal } from '@/components/motion/ColorReveal';
import Preloader, { introInitScript } from '@/components/motion/Preloader';
import { LangLoader } from '@/components/motion/LangLoader';
import { pageMeta, siteOrigin } from '@/lib/seo';
import { siteLocked } from '@/lib/siteLock';
import { ThemeRestore, themeInitScript } from '@/components/layout/ThemeToggle';
import type { Metadata, Viewport } from 'next';
import { notFound } from 'next/navigation';
import '../globals.css';

import { Breadcrumbs } from '@/components/layout/Breadcrumbs';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { MobileActionBar } from '@/components/layout/MobileActionBar';
import PageTransition from '@/components/motion/PageTransition';
import SmoothScroll from '@/components/motion/SmoothScroll';
import { getDictionary } from '@/content/dictionary';
import { site } from '@/content/site';
import { isLocale, locales, t, type Locale } from '@/lib/i18n';

/**
 * Fonts come from Google Fonts at runtime (same as the live STUDIO site):
 * a build-time fetch through next/font/google crashes on Vercel's build
 * machines (Google answers there with extension-less font URLs). The CSS
 * variables are set in globals.css.
 */
const GOOGLE_FONTS_CSS =
  'https://fonts.googleapis.com/css2?family=Zen+Old+Mincho:wght@400;500;600;700&family=Zen+Kaku+Gothic+New:wght@400;500;700&display=swap';
export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export const viewport: Viewport = {
  themeColor: '#ffffff',
  width: 'device-width',
  initialScale: 1,
};

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const active: Locale = isLocale(locale) ? locale : 'ja';

  const home = `VNT GROUP | ${t(site.tagline, active)}`;
  const base = pageMeta({ locale: active, description: t(site.description, active) });
  // Site-wide defaults (= the home page). Every other page sets its own with
  // pageMeta(), so its title, preview image and canonical URL are its own.
  return {
    ...base,
    metadataBase: new URL(siteOrigin),
    title: { default: home, template: '%s | VNT GROUP' },
    openGraph: { ...base.openGraph, title: home },
    twitter: { ...base.twitter, title: home },
  };
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();

  const dict = getDictionary(locale);

  const organisation = {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: 'VNT GROUP',
    legalName: site.legalName[locale],
    url: site.url,
    email: site.email,
    telephone: site.tel,
    faxNumber: site.fax,
    address: {
      '@type': 'PostalAddress',
      addressCountry: 'JP',
      addressRegion: 'Kanagawa',
      addressLocality: 'Yokohama',
      postalCode: site.address.postal.replace('〒', ''),
      streetAddress: locale === 'ja' ? site.address.ja : site.address.en,
    },
  };

  return (
    <html lang={locale} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
        <script dangerouslySetInnerHTML={{ __html: introInitScript }} />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link rel="stylesheet" href={GOOGLE_FONTS_CSS} />
      </head>
      <body data-site-locked={siteLocked ? '' : undefined}>
        {siteLocked && (
          <>
            {/* Payment hold: nothing on the page can be clicked or submitted. */}
            <style>{`body[data-site-locked] a, body[data-site-locked] button, body[data-site-locked] input, body[data-site-locked] select, body[data-site-locked] textarea, body[data-site-locked] [role='button'] { pointer-events: none !important; cursor: default !important; }`}</style>
            <script
              dangerouslySetInnerHTML={{
                __html:
                  "['click','submit','keydown'].forEach(function(t){document.addEventListener(t,function(e){if(t==='keydown'&&e.key!=='Enter'&&e.key!==' ')return;var el=e.target&&e.target.closest&&e.target.closest('a,button,form,[role=button]');if(el){e.preventDefault();e.stopPropagation();}},true);});",
              }}
            />
          </>
        )}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(organisation) }}
        />

        <ThemeRestore />
        <LangLoader />
        <Preloader tagline="Beyond. Connected. To the World." />
        <SmoothScroll />
        <ColorReveal />
        <ScrollToTop label={locale === 'ja' ? 'ページの先頭へ' : 'Back to top'} />

        <Header
          locale={locale}
          labels={{
            menu: dict.common.menu,
            close: dict.common.close,
            contact: dict.common.contact,
          }}
        />

        <Breadcrumbs locale={locale} />

        <PageTransition>{children}</PageTransition>

        <Footer locale={locale} />

        <MobileActionBar
          locale={locale}
          labels={{ call: dict.common.groupDesk, contact: dict.contact.title }}
        />
      </body>
    </html>
  );
}
