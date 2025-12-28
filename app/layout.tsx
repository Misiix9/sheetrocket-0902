import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'SheetRocket',
  description: 'Turn any Google Sheet into a website or API in 30 seconds',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
