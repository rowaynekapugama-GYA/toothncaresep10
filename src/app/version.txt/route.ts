import pkg from '../../../package.json'

export const dynamic = 'force-static'

/**
 * v2.12.10: which release and commit this deployment was built from, as plain
 * text at /version.txt. It lets a deployment be compared with the repository
 * without signing in (scripts/audit/check-staging.sh reads it). Nothing secret:
 * the version from package.json and the first seven characters of the commit
 * Vercel built ("local" for a build made anywhere else).
 */
export function GET(): Response {
  const commit = (process.env.VERCEL_GIT_COMMIT_SHA || '').slice(0, 7) || 'local'
  return new Response(`toothncare-web ${pkg.version}\ncommit ${commit}\n`, {
    headers: { 'content-type': 'text/plain; charset=utf-8', 'x-robots-tag': 'noindex' },
  })
}
