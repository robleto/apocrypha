import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'The Apocrypha — Archive of Fictional Deities',
  description:
    'An interactive compendium of 316 fictional gods, cosmic entities, and divine beings from across literature, film, games, and mythology.',
  keywords: ['fictional gods', 'deities', 'cosmic entities', 'mythology', 'fantasy', 'archive'],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
      </head>
      <body>{children}</body>
    </html>
  );
}
