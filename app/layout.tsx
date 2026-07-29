import './globals.css'
import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: '每日英练',
  description: '英语跟读、发音纠正与计划复练',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="zh-CN"><body>{children}</body></html>
}
