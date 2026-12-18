import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { buildConfig } from 'payload'
import { postgresAdapter } from '@payloadcms/db-postgres'
import { vercelBlobStorage } from '@payloadcms/storage-vercel-blob'
import sharp from 'sharp'

import { Users } from './sitekit/collections/Users'
import { Media } from './sitekit/collections/Media'
import { Pages } from './sitekit/collections/Pages'
import { Posts, Categories } from './sitekit/collections/Posts'
import { Team } from './sitekit/collections/Team'
import { Enquiries } from './sitekit/collections/Enquiries'
import { Redirects } from './sitekit/collections/Redirects'
import { SiteSettings } from './sitekit/globals/SiteSettings'
import { Seo } from './sitekit/globals/Seo'
import { SiteStatus } from './sitekit/globals/SiteStatus'

const dirname = path.dirname(fileURLToPath(import.meta.url))

const staleStaging = process.env.VERCEL_ENV === 'production'
  && /^https?:\/\/[^/]*\.vercel\.app\/?$/i.test(process.env.NEXT_PUBLIC_SERVER_URL || '')
  && /(^|\.)toothncare\.com\.au$/i.test(process.env.VERCEL_PROJECT_PRODUCTION_URL || '')

const origins = [
  process.env.NEXT_PUBLIC_SERVER_URL,
  process.env.VERCEL_PROJECT_PRODUCTION_URL && `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`,
  process.env.VERCEL_BRANCH_URL && `https://${process.env.VERCEL_BRANCH_URL}`,
  process.env.VERCEL_URL && `https://${process.env.VERCEL_URL}`,
  // v2.12.11: the practice's domain in both forms, so signing in to the dashboard works on
  // www.toothncare.com.au and on the bare domain whatever the Vercel variables say
  'https://www.toothncare.com.au',
  'https://toothncare.com.au',
  'http://localhost:3000',
  'http://localhost:3100',
].filter(Boolean) as string[]

export default buildConfig({
  // v2.12.11: a staging address left in NEXT_PUBLIC_SERVER_URL after the practice's domain was
  // attached is not used (the same rule as staleStagingAddress() in src/lib/urls.ts), so the
  // dashboard talks to the address it was opened on
  serverURL: staleStaging ? undefined : process.env.NEXT_PUBLIC_SERVER_URL || undefined,
  // The practice uses the GYA dashboard at /admin (src/app/(dashboard)). Payload's
  // own screens move to /cms and only GYA administrators can open them.
  routes: { admin: '/cms', api: '/api' },
  admin: {
    user: Users.slug,
    importMap: { baseDir: path.resolve(dirname, '..') },
    avatar: 'default',
    meta: {
      titleSuffix: ' - Tooth n Care (GYA)',
      description: 'Advanced settings for the Tooth n Care website. GYA only.',
    },
    components: {
      graphics: {
        Logo: '@/sitekit/admin/Logo#Logo',
        Icon: '@/sitekit/admin/Logo#Icon',
      },
    },
  },
  // the order here is the order of the menu down the left hand side
  collections: [Pages, Posts, Categories, Media, Team, Enquiries, Redirects, Users],
  globals: [Seo, SiteSettings, SiteStatus],
  db: postgresAdapter({
    pool: { connectionString: process.env.DATABASE_URL || '' },
    push: false,
    migrationDir: path.resolve(dirname, '../migrations'),
  }),
  plugins: [
    vercelBlobStorage({
      enabled: Boolean(process.env.BLOB_READ_WRITE_TOKEN),
      // v2.9.0: the plugin's columns (prefix, _objectKey) exist whether or not a
      // token is set, so the database is the same locally and on Vercel.
      alwaysInsertFields: true,
      collections: { media: true },
      token: process.env.BLOB_READ_WRITE_TOKEN || '',
    }),
  ],
  cors: origins,
  csrf: origins,
  secret: process.env.PAYLOAD_SECRET || 'set-PAYLOAD_SECRET-before-deploying',
  typescript: { outputFile: path.resolve(dirname, 'payload-types.ts') },
  sharp,
  telemetry: false,
})
