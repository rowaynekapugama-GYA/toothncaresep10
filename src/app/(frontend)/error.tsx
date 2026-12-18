'use client'

import { useEffect } from 'react'
import { DEFAULTS } from '@/site.config'
import { FALLBACK_CSS, FallbackBody } from '@/components/Fallback'
import { reloadOnceForChunkError } from '@/lib/guards'

/**
 * v2.12.11: shown if a page fails in the browser. Never a white screen: the
 * practice's name, a way home, the Contact page and the phone number. If the
 * failure was a piece of code that could not be loaded (a new version went
 * live while the page was open) the page is loaded again once instead.
 */
export default function PageError({ error }: { error: Error & { digest?: string } }) {
  useEffect(() => {
    reloadOnceForChunkError(error)
  }, [error])
  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: FALLBACK_CSS }} />
      <FallbackBody
        label="Something went wrong"
        heading="This page didn’t load properly"
        text="Sorry about that. Please try again, or use one of these."
        phone={DEFAULTS.phone}
        phoneHref={DEFAULTS.phoneHref}
        practice={DEFAULTS.practiceName}
        retry={{ label: 'Try again', onClick: () => window.location.reload() }}
      />
    </>
  )
}
