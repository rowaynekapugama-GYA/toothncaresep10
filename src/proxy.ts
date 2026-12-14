import { NextResponse, type NextRequest } from 'next/server'
import known from '../content/known-paths.json'
import { hiddenPageSlugs, RAV_PROFILE } from './team.config'

const KNOWN = new Set(known as string[])
// Dr Rav's profile page counts as soon as it is switched on in src/team.config.ts,
// even before the next database build rewrites the list (v2.9.1)
if (!hiddenPageSlugs().includes(RAV_PROFILE.slug)) KNOWN.add(RAV_PROFILE.path)

/** Prefixes the site serves that are not editable pages. */
const NOT_FOUND = '/page-not-found'
const NOT_FOUND_HEADER = 'x-tnc-not-found'

const RESERVED = ['/_next', '/api', '/admin', '/cms', '/images', '/styles', '/fonts', '/media']

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'],
}

/**
 * Unknown addresses get the practice's own 404 page with a real 404 status.
 * Serving it from here rather than from a not-found boundary keeps the page
 * out of the streaming payload of every other page on the site.
 */
export async function proxy(req: NextRequest) {
  const { pathname } = req.nextUrl

  // Payload's own create first user screen is never used: the first login is
  // made on /admin/login during the one-off setup. The API behind both is
  // guarded separately in sitekit/hooks/firstUserGate.ts.
  if (pathname.startsWith('/cms/create-first-user') && process.env.ALLOW_FIRST_USER !== 'true') {
    return new NextResponse('Not found', { status: 404, headers: { 'x-robots-tag': 'noindex' } })
  }
  if (KNOWN.has(pathname)) return NextResponse.next()
  if (RESERVED.some((p) => pathname === p || pathname.startsWith(p + '/'))) return NextResponse.next()

  // v2.12.10: a page asked for as a file ("/dental-implants.html", "/index.htm")
  // goes to the page itself in one step. Any other address that ends like a page
  // file (.html, .htm, .php, .asp, .aspx) gets the practice's own 404 page below,
  // not a blank one. Old addresses with their own redirect are answered before
  // this runs (next.config.mjs), so nothing changes for them.
  const asFile = /^(.*)\.html?$/i.exec(pathname)
  if (asFile) {
    const clean = asFile[1].replace(/\/index$/i, '') || '/'
    if (KNOWN.has(clean)) {
      const to = req.nextUrl.clone()
      to.pathname = clean
      return NextResponse.redirect(to, 308)
    }
  } else if (/\.[a-z0-9]+$/i.test(pathname) && !/\.(php|aspx?)$/i.test(pathname)) {
    return NextResponse.next()
  }

  // Fail open. The 404 page itself, our own fetch of it, and a missing or
  // empty list of known pages all go straight through. Next then renders the
  // page or its own 404, which is always better than blocking the whole site.
  if (pathname === NOT_FOUND) return NextResponse.next()
  if (req.headers.get(NOT_FOUND_HEADER)) return NextResponse.next()
  if (KNOWN.size === 0) return NextResponse.next()

  const res = await fetch(new URL(NOT_FOUND, req.nextUrl.origin), {
    headers: { [NOT_FOUND_HEADER]: '1' },
  })
  if (!res.ok) return NextResponse.next()
  return new NextResponse(await res.text(), {
    status: 404,
    headers: { 'content-type': 'text/html; charset=utf-8', 'x-robots-tag': 'noindex' },
  })
}
