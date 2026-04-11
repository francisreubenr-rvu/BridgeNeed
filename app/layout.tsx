import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import { Providers } from './providers';

const inter = Inter({ 
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-inter',
});

export const metadata: Metadata = {
  title: 'Bridge Needs | Civic Infrastructure Platform',
  description: 'Transparent coordination between NGOs, government, and citizens.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${inter.variable} bg-[#fafafa]`}>
      <body className={`font-sans antialiased text-slate-900 selection:bg-black selection:text-white`}>
        <Providers>
          {children}
        </Providers>
      </body>
    </html>
  );
}
