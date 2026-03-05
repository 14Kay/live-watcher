import type { Metadata } from "next"
import "./globals.css"

export const metadata: Metadata = {
  title: "Live Watcher - 全网直播监控",
  description: "一站式监控全网各大平台主播开播状态，支持 B站、斗鱼、虎牙、抖音等平台",
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="zh-CN" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>
        {/* 防止 FOUC：在页面加载前应用主题 */}
        <script
          dangerouslySetInnerHTML={{
            __html: `
							try {
								const s = JSON.parse(localStorage.getItem('idb-keyval') || '{}')
								const t = s?.settings?.theme || 'system'
								if (t === 'system') {
									document.documentElement.setAttribute('data-theme',
										window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
									)
								} else {
									document.documentElement.setAttribute('data-theme', t)
								}
							} catch { document.documentElement.setAttribute('data-theme', 'light') }
						`,
          }}
        />
        {children}
      </body>
    </html>
  )
}
