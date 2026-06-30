import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  metadataBase: new URL('https://md2wiki.toolforge.org'),
  title: 'md2wiki - Markdown to MediaWiki Wikitext Converter',
  description: 'Convert Markdown to MediaWiki Wikitext format in real-time. Features direct publishing to Wikipedia Sandbox via SUL OAuth 2.0 and GitHub/GitLab README importing.',
  icons: {
    icon: '/favicon.svg',
  },
  openGraph: {
    type: 'website',
    locale: 'en_US',
    url: 'https://md2wiki.toolforge.org/',
    siteName: 'md2wiki',
    title: 'md2wiki - Markdown to MediaWiki Wikitext Converter',
    description: 'Convert Markdown to MediaWiki Wikitext format in real-time. Features direct publishing to Wikipedia Sandbox via SUL OAuth 2.0 and GitHub/GitLab README importing.',
    images: [
      {
        url: '/preview.png',
        width: 1200,
        height: 630,
        alt: 'md2wiki Interface Preview',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'md2wiki - Markdown to MediaWiki Wikitext Converter',
    description: 'Convert Markdown to MediaWiki Wikitext format in real-time. Features SUL OAuth Sandbox publishing.',
    images: ['/preview.png'],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full">
      <body className="antialiased h-full bg-stone-50 text-stone-900 flex flex-col">
        {children}
      </body>
    </html>
  );
}
