'use client'

import { useEffect } from 'react'
import { DEFAULTS } from '@/site.config'
import { FALLBACK_CSS, FallbackBody } from '@/components/Fallback'
import { reloadOnceForChunkError } from '@/lib/guards'

/**
 * v2.12.11: the last resort, shown if the whole layout fails in the browser.
 * It replaces the page, so it brings its own <html> and <body>. Same screen as
 * the page error: never blank, always a way home and the phone number.
 */
export default function GlobalError({ error }: { error: Error & { digest?: string } }) {
  useEffect(() => {
    reloadOnceForChunkError(error)
  }, [error])
  return (
    <html lang="en-AU">
      <head>
        <title>{`Something went wrong | ${DEFAULTS.practiceName}`}</title>
        <meta name="robots" content="noindex" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <style dangerouslySetInnerHTML={{ __html: FALLBACK_CSS }} />
      </head>
      <body style={{ margin: 0, background: '#0B1112' }}>
        <FallbackBody
          label="Something went wrong"
          heading="This page didn’t load properly"
          text="Sorry about that. Please try again, or use one of these."
          phone={DEFAULTS.phone}
          phoneHref={DEFAULTS.phoneHref}
          practice={DEFAULTS.practiceName}
          retry={{ label: 'Try again', onClick: () => window.location.reload() }}
        />
      </body>
    </html>
  )
}
