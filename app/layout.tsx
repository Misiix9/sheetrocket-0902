import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'SheetRocket - Turn Google Sheets into Websites',
  description:
    'Turn any Google Sheet into a website or API in 30 seconds. No coding required. Perfect for restaurants, realtors, and small businesses.',
  keywords: ['Google Sheets', 'website builder', 'no-code', 'API', 'CMS'],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="scroll-smooth">
      <body className={inter.className}>{children}</body>
    </html>
  );
}
