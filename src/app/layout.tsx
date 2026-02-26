import type { Metadata } from 'next';
import { Outfit, Inter } from 'next/font/google';
import './globals.css';

const outfit = Outfit({ subsets: ['latin'], variable: '--font-outfit' });
const inter = Inter({ subsets: ['latin'], variable: '--font-inter' });

export const metadata: Metadata = {
  title: 'CompareME | The Ultimate Gamified Rating Arena',
  description: 'A competitive anonymous rating game where profiles earn XP, level up, and climb the leaderboard.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${outfit.variable} ${inter.variable} font-sans bg-[var(--surface-0)] text-[var(--foreground)] antialiased`} suppressHydrationWarning>
        {children}
      </body>
    </html>
  );
}
