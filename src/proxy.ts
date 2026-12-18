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

/** Endings of the files the site really serves. Anything else is treated as a page. */
const ASSET = /\.(?:css|js|mjs|map|json|xml|txt|ico|png|jpe?g|gif|webp|avif|svg|woff2?|ttf|otf|eot|mp4|webm|mp3|pdf|webmanifest)$/i
/** Google's ownership file, should one ever be added to public/ (the plan is to verify by DNS). */
const VERIFICATION_FILE = /^\/google[0-9a-f]{16}\.html$/i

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
  // goes to the page itself in one step. Old addresses with their own redirect are
  // answered before this runs (next.config.mjs), so nothing changes for them.
  const asFile = /^(.*)\.html?$/i.exec(pathname)
  if (asFile) {
    const clean = asFile[1].replace(/\/index$/i, '') || '/'
    if (KNOWN.has(clean)) {
      const to = req.nextUrl.clone()
      to.pathname = clean
      return NextResponse.redirect(to, 308)
    }
    // a search engine's ownership file placed in public/ is a real file, not a page
    if (VERIFICATION_FILE.test(pathname)) return NextResponse.next()
  } else if (ASSET.test(pathname)) {
    // v2.12.11: only an address that ends like a real file of the site (a picture,
    // a style sheet, a script, robots.txt and so on) goes straight through. Any
    // other ending (.php, .asp, .xyz ...) is a page somebody is looking for, and
    // gets the practice's own 404 page below. Before this, such an address reached
    // a part of Next.js that answers with an empty page.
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
