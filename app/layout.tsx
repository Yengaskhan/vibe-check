import type { Metadata } from 'next'
import { Geist, Geist_Mono } from 'next/font/google'
import './globals.css'

const geistSans = Geist({ variable: '--font-geist-sans', subsets: ['latin'] })
const geistMono = Geist_Mono({ variable: '--font-geist-mono', subsets: ['latin'] })

export const metadata: Metadata = {
  title: 'Vibe Check',
  description: 'How vibe-coded is your project?',
}

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col">
        {children}
        <footer className="mt-auto border-t border-white/[0.06] py-4 text-center">
          <a href="https://vibe-board-sand.vercel.app" target="_blank" rel="noopener noreferrer" className="text-[12px] text-white/20 transition-colors hover:text-white/40">
            Built for VibeBoard
          </a>
        </footer>
      </body>
    </html>
  )
}
