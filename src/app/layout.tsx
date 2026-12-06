import type { Metadata } from 'next';
import './globals.css';
import { Header } from '@/components/header';
import { Footer } from '@/components/footer';
import { Adsterra, AdsterraSocialBar } from '@/components/adsterra';
import { settings } from '@/lib/content/data';

export const metadata: Metadata = {
  metadataBase: new URL(settings.siteUrl),
  title: { default: settings.seoTitle, template: '%s | SeriesHub' },
  description: settings.seoDescription,
  applicationName: 'SeriesHub',
  openGraph: {
    type: 'website',
    siteName: 'SeriesHub',
    title: settings.seoTitle,
    description: settings.seoDescription,
  },
  twitter: { card: 'summary_large_image' },
  robots: { index: true, follow: true },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>
        <Header />
        <Adsterra placement="header" />
        {children}
        <Adsterra placement="footer" />
        <AdsterraSocialBar />
        <Footer />
      </body>
    </html>
  );
}

export const metadata: Metadata = {
  title: "SeriesHub",
  description: "Discover the best TV shows and web series.",
  icons: {
    icon: "/favicon.png",
    shortcut: "/favicon.png",
    apple: "/favicon.png",
  },
};