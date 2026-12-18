import type { Metadata } from 'next'
import '@/dashboard/dashboard.css'
import { ToastProvider } from '@/dashboard/ui/Toast'
import { BRAND } from '@/dashboard/brand'
import { RELOAD_GUARD } from '@/lib/guards'

export const metadata: Metadata = {
  title: { default: `Dashboard | ${BRAND.name}`, template: `%s | ${BRAND.name} dashboard` },
  robots: { index: false, follow: false },
  icons: { icon: BRAND.favicon },
}

export default function DashboardRoot({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-AU">
      <body className="pd">
        {/* v2.12.11: load the screen again once if a new version went live while it was open */}
        <script dangerouslySetInnerHTML={{ __html: RELOAD_GUARD }} />
        <ToastProvider>{children}</ToastProvider>
      </body>
    </html>
  )
}
