import { DEFAULTS } from '@/site.config'

const VERCEL_APP = /\.vercel\.app$/i
const PRACTICE_DOMAIN = /(^|\.)toothncare\.com\.au$/i
const hostOf = (url: string): string => { try { return new URL(url).hostname } catch { return '' } }

/**
 * v2.12.11: true when Vercel is building the production deployment and the
 * practice's own domain is attached to the project, while NEXT_PUBLIC_SERVER_URL
 * still holds the staging address on vercel.app. That is exactly what happened
 * at go-live (17 Dec 2026): the domain was pointed at the site before the
 * variable was changed, so every page on www.toothncare.com.au named the
 * vercel.app address as its real address (canonical tags, sitemap, robots.txt),
 * and that address is sent with noindex. A leftover staging value must never
 * decide what the live domain tells Google.
 */
export function staleStagingAddress(env: NodeJS.ProcessEnv = process.env): boolean {
  return env.VERCEL_ENV === 'production'
    && VERCEL_APP.test(hostOf(env.NEXT_PUBLIC_SERVER_URL || ''))
    && PRACTICE_DOMAIN.test(env.VERCEL_PROJECT_PRODUCTION_URL || '')
}

/** The canonical origin for this deployment, without a trailing slash. */
export function siteUrl(): string {
  if (staleStagingAddress()) return DEFAULTS.siteUrl.replace(/\/+$/, '')
  const raw =
    process.env.NEXT_PUBLIC_SERVER_URL ||
    (process.env.VERCEL_PROJECT_PRODUCTION_URL
      ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
      : '') ||
    (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : '') ||
    DEFAULTS.siteUrl
  // the practice's domain is always written with www, whichever form Vercel reports
  if (PRACTICE_DOMAIN.test(hostOf(raw))) return DEFAULTS.siteUrl.replace(/\/+$/, '')
  return raw.replace(/\/+$/, '')
}

export function absolute(pathname: string): string {
  if (!pathname) return siteUrl()
  if (/^https?:\/\//i.test(pathname)) return pathname
  return `${siteUrl()}${pathname.startsWith('/') ? '' : '/'}${pathname}`
}

/** True on a preview deployment, which must never be indexed. */
export function isPreview(): boolean {
  return process.env.VERCEL_ENV === 'preview'
}
