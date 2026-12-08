import type { Metadata } from 'next';
import Script from 'next/script';
import './globals.css';
import { Header } from '@/components/header';
import { Footer } from '@/components/footer';
import { Adsterra, AdsterraNative, AdsterraSocialBar } from '@/components/adsterra';
import { settings } from '@/lib/content/data';
import { SmartlinkBlankArea } from '@/components/smartlink-blank-area';

export const metadata: Metadata = {
  metadataBase: new URL(settings.siteUrl),
  title: { default: settings.seoTitle, template: '%s | SeriesHub' },
  description: settings.seoDescription,
  applicationName: 'SeriesHub',
  alternates: { canonical: '/' },
  verification: {
    google: '9NtOs0LX3QktZ7y1jV4QThjkEC2-cYqSph8uPMDszuw',
  },
  openGraph: {
    type: 'website',
    url: settings.siteUrl,
    siteName: 'SeriesHub',
    title: settings.seoTitle,
    description: settings.seoDescription,
  },
  twitter: { card: 'summary_large_image', title: settings.seoTitle, description: settings.seoDescription },
  robots: { index: true, follow: true },
};

const structuredData = {
  '@context': 'https://schema.org',
  '@graph': [
    { '@type': 'Organization', name: 'SeriesHub', url: settings.siteUrl, logo: `${settings.siteUrl}${settings.logo}` },
    { '@type': 'WebSite', name: 'SeriesHub', url: settings.siteUrl, description: settings.seoDescription, publisher: { '@type': 'Organization', name: 'SeriesHub', url: settings.siteUrl }, potentialAction: { '@type': 'SearchAction', target: `${settings.siteUrl}/search/?q={search_term_string}`, 'query-input': 'required name=search_term_string' } },
  ],
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <Script
        src="https://aarems.org/1/5bd64d2346aa4ecc650e4fb0d8b20e32"
        strategy="beforeInteractive"
        data-cfasync="false"
      />
      <body>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData).replace(/</g, '\\u003c') }} />
        <Header />
        <SmartlinkBlankArea />
        {children}
        <AdsterraSocialBar />
        <AdsterraNative />
        <div className="ad-horizontal-wrap site-bottom-banner"><span className="ad-label">Advertisement</span><Adsterra placement="footer" /></div>
        <Footer />
      </body>
    </html>
  );
}
