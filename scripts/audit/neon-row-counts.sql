-- Tooth n Care: row counts on the staging (or production) database.
-- Read only: every statement is a SELECT. Nothing is changed, and no names,
-- emails, messages or passwords are shown, only counts and photo file names.
-- Run it in the Neon console (SQL Editor) on the branch Vercel uses.
--
-- What to expect after v2.12.10, with both Import buttons pressed once:
--   pages                 59 editable pages + 5 shared parts (header, footer and so on) = 64 rows
--   media                 111 or more (111 from Import pictures; more with photos the practice
--                         has uploaded, and one extra copy of the share picture for each time
--                         Import pictures was pressed before v2.12.10)
--   posts                 0 until the practice publishes one
--   redirects             129
--   team                  16
--   users                 GYA admin(s) only until the practice logins are made after go-live
--   enquiries             test enquiries only, before go-live
--   migrations            30, the newest 20261214_110000_christine_photos_as_sent
--                         (v2.12.10 adds none)
--   v2.12.8 photos        8 of 8 once Import pictures has been pressed after v2.12.8
--   v2.12.9 photos        5 of 5 once Import pictures has been pressed after v2.12.9

SELECT 'pages: editable'        AS what, count(*)::text AS n FROM pages WHERE is_chrome IS NOT TRUE
UNION ALL SELECT 'pages: shared parts',   count(*)::text FROM pages WHERE is_chrome IS TRUE
UNION ALL SELECT 'media',                 count(*)::text FROM media
UNION ALL SELECT 'media: copies of the share picture', count(*)::text FROM media WHERE filename LIKE 'img-b0fc5965f7%'
UNION ALL SELECT 'posts',                 count(*)::text FROM posts
UNION ALL SELECT 'redirects',             count(*)::text FROM redirects
UNION ALL SELECT 'redirects: same old address twice', count(*)::text FROM (SELECT "from" FROM redirects GROUP BY "from" HAVING count(*) > 1) d
UNION ALL SELECT 'team',                  count(*)::text FROM team
UNION ALL SELECT 'enquiries',             count(*)::text FROM enquiries
UNION ALL SELECT 'enquiries: not followed up', count(*)::text FROM enquiries WHERE followed_up IS NOT TRUE
UNION ALL SELECT 'users: ' || role::text, count(*)::text FROM users GROUP BY role
UNION ALL SELECT 'users: still on a temporary password', count(*)::text FROM users WHERE must_change_password IS TRUE
UNION ALL SELECT 'migrations run',        count(*)::text FROM payload_migrations
UNION ALL SELECT 'newest migration',      max(name) FROM payload_migrations
UNION ALL SELECT 'v2.12.8 photos in the Media Library (of 8)', count(*)::text FROM media
  WHERE filename IN ('img-185b536179.webp','img-2732f36440.webp','img-6d8feac066.webp','img-c23038ef65.webp',
                     'img-d2ab19ac7a.webp','img-de9fbaeeab.webp','img-ed36074f9b.webp','img-fd60f4158f.webp')
UNION ALL SELECT 'v2.12.9 photos in the Media Library (of 5)', count(*)::text FROM media
  WHERE filename IN ('img-49d13126f9.webp','img-09649775b2.webp','img-843d6ad7b8.webp','img-a9b88590a4.webp','img-01838e6aba.webp');

-- Which of the v2.12.8 and v2.12.9 photos are there, by file name (13 rows when all are in)
SELECT filename, width, height, to_char(created_at, 'YYYY-MM-DD') AS added
FROM media
WHERE filename IN ('img-185b536179.webp','img-2732f36440.webp','img-6d8feac066.webp','img-c23038ef65.webp',
                   'img-d2ab19ac7a.webp','img-de9fbaeeab.webp','img-ed36074f9b.webp','img-fd60f4158f.webp',
                   'img-49d13126f9.webp','img-09649775b2.webp','img-843d6ad7b8.webp','img-a9b88590a4.webp','img-01838e6aba.webp')
ORDER BY filename;
