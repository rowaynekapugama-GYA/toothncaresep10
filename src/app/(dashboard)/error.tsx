'use client'

import { useEffect } from 'react'
import { BRAND } from '@/dashboard/brand'
import { FALLBACK_CSS, FallbackBody } from '@/components/Fallback'
import { reloadOnceForChunkError } from '@/lib/guards'

/**
 * v2.12.11: shown if a dashboard screen fails in the browser, most often
 * because a new version of the website went live while the dashboard was open.
 * In that case the screen is loaded again once by itself. Anything already
 * saved is safe; an edit that was not saved yet has to be made again.
 */
export default function DashboardError({ error }: { error: Error & { digest?: string } }) {
  useEffect(() => {
    reloadOnceForChunkError(error)
  }, [error])
  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: FALLBACK_CSS }} />
      <FallbackBody
        label="Website dashboard"
        heading="This screen didn’t load properly"
        text="Please try again. Everything you saved is safe. If it keeps happening, let GYA know which screen you were on."
        phone=""
        phoneHref=""
        practice={BRAND.name}
        retry={{ label: 'Try again', onClick: () => window.location.reload() }}
        links={[{ label: 'Dashboard', href: '/admin' }, { label: 'View the website', href: '/' }]}
      />
    </>
  )
}
