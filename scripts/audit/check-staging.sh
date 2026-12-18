#!/usr/bin/env bash
# Tooth n Care: read-only check of a deployed site (staging by default).
#
#   bash scripts/audit/check-staging.sh                              # the staging preview
#   bash scripts/audit/check-staging.sh https://www.toothncare.com.au   # the live domain, after the switch
#
# What it does: GET requests only, with curl. It never signs in, never sends a
# form and never writes anything. It needs no password, key or token and prints
# none. Uses curl, grep and sed only, plus the shell itself and a temporary
# folder that it removes at the end.
#
# For a build running on your own computer, give the address the canonical tags
# should use as a second argument:
#   bash scripts/audit/check-staging.sh http://localhost:3000 https://toothncaresep10.vercel.app
#
# What it checks
#   1. /version.txt against the release in package.json (and the commit, if this
#      is run inside the repository)
#   2. robots.txt (printed in full) and the number of addresses in sitemap.xml
#   3. every address in the sitemap: status 200, a title, one H1, the canonical
#      address, and whether Google is told not to index it (meta robots and the
#      X-Robots-Tag header). On a vercel.app address noindex is expected; on the
#      live domain it is a failure.
#   4. /admin/login answers 200 and is the Tooth n Care sign-in page
#   5. ten old addresses each reach their new page in one step
#   6. a search result address and a made-up address behave (v2.12.10), the search
#      results are plain links in the page, and nothing ends on a blank page (v2.12.11)
#
# Ends with a pass or fail summary. The exit status is 0 when everything passed.

main() {
  local BASE="${1:-https://toothncaresep10.vercel.app}"
  BASE="${BASE%/}"
  local SITE="${2:-$BASE}"
  SITE="${SITE%/}"
  local HERE ROOT TMP PASS=0 FAIL=0 WARN=0
  HERE="${BASH_SOURCE[0]%/*}"
  [ "$HERE" != "${BASH_SOURCE[0]}" ] || HERE="."
  ROOT="$(cd "$HERE/../.." && pwd)"
  TMP="${TMPDIR:-/tmp}/tnc-check-$$"
  mkdir -p "$TMP"

  local IS_PREVIEW=0
  case "$SITE" in *vercel.app*) IS_PREVIEW=1 ;; esac
  local CR=$'\r'

  ok()   { PASS=$((PASS + 1)); printf '  PASS  %s\n' "$1"; }
  bad()  { FAIL=$((FAIL + 1)); printf '  FAIL  %s\n' "$1"; }
  note() { WARN=$((WARN + 1)); printf '  NOTE  %s\n' "$1"; }

  # get URL -> writes $TMP/body and $TMP/head, prints the status code
  get() { curl -s -o "$TMP/body" -D "$TMP/head" -w '%{http_code}' --max-time 30 -A 'tnc-check-staging (GYA, read only)' "$1"; }
  # one line of text out of the page: flatten, cut the piece, drop the tags
  flat() { sed -e ':a' -e 'N' -e '$!ba' -e 's/\n/ /g' "$TMP/body"; }
  clean() { sed -e 's/<[^>]*>//g' -e 's/&amp;/\&/g' -e 's/&rsquo;/’/g' -e 's/&#x27;/’/g' -e 's/&nbsp;/ /g' -e 's/  */ /g' -e 's/^ //' -e 's/ $//'; }
  title() { grep -o '<title>[^<]*</title>' "$TMP/body" | sed -n '1p' | clean; }
  h1s()   { flat | grep -o '<h1[^>]*>' | grep -c .; }
  h1()    { flat | sed -n 's/.*<h1[^>]*>\(.*\)<\/h1>.*/\1/p' | clean; }
  canon() { grep -o '<link rel="canonical" href="[^"]*"' "$TMP/body" | sed -n '1s/.*href="\([^"]*\)"/\1/p'; }
  mrobots() { grep -o '<meta name="robots" content="[^"]*"' "$TMP/body" | sed -n '1s/.*content="\([^"]*\)"/\1/p'; }
  xrobots() { grep -i '^x-robots-tag:' "$TMP/head" | sed -n '1s/^[^:]*: *//p' | sed "s/$CR\$//"; }

  echo "Tooth n Care, read-only check of $BASE"
  if [ "$IS_PREVIEW" = 1 ]; then echo "(a vercel.app address: Google is expected to be told not to index it)"; else echo "(the live domain: nothing may tell Google not to index it)"; fi
  echo

  # ---- 1. release marker ----
  echo "1. Release"
  local WANT_VER WANT_COMMIT="" GOT CODE
  WANT_VER="$(sed -n 's/^ *"version": *"\([^"]*\)".*/\1/p' "$ROOT/package.json" | sed -n '1p')"
  if [ -f "$ROOT/.git/HEAD" ]; then
    local REF
    REF="$(sed -n 's/^ref: //p' "$ROOT/.git/HEAD")"
    if [ -n "$REF" ] && [ -f "$ROOT/.git/$REF" ]; then WANT_COMMIT="$(sed -n '1s/^\(.......\).*/\1/p' "$ROOT/.git/$REF")"
    elif [ -n "$REF" ] && [ -f "$ROOT/.git/packed-refs" ]; then WANT_COMMIT="$(grep " $REF\$" "$ROOT/.git/packed-refs" | sed -n '1s/^\(.......\).*/\1/p')"
    elif [ -z "$REF" ]; then WANT_COMMIT="$(sed -n '1s/^\(.......\).*/\1/p' "$ROOT/.git/HEAD")"; fi
  fi
  CODE="$(get "$BASE/version.txt")"
  if [ "$CODE" = 200 ] && grep -q '^toothncare-web ' "$TMP/body"; then
    GOT="$(sed -n '1s/^toothncare-web //p' "$TMP/body")"
    local GOT_COMMIT
    GOT_COMMIT="$(sed -n 's/^commit //p' "$TMP/body")"
    echo "  the site says: release $GOT, commit $GOT_COMMIT"
    echo "  this folder:   release $WANT_VER${WANT_COMMIT:+, commit $WANT_COMMIT}"
    if [ "$GOT" = "$WANT_VER" ]; then ok "release matches ($GOT)"; else bad "release differs: the site is $GOT, this folder is $WANT_VER"; fi
    if [ -n "$WANT_COMMIT" ] && [ "$GOT_COMMIT" != local ]; then
      if [ "$GOT_COMMIT" = "$WANT_COMMIT" ]; then ok "commit matches ($GOT_COMMIT)"; else note "commit differs: the site was built from $GOT_COMMIT, this folder is at $WANT_COMMIT (fine if you have newer work that is not pushed)"; fi
    fi
  else
    bad "no /version.txt (status $CODE): the site is older than v2.12.10, this folder is $WANT_VER"
  fi
  echo

  # ---- 1a. the bare domain (live domain only, v2.12.11) ----
  if [ "$IS_PREVIEW" = 0 ] && [ "$BASE" = "$SITE" ]; then
    case "$SITE" in
      https://www.*)
        local APEX="https://${SITE#https://www.}" ALOC
        CODE="$(get "$APEX/")"
        ALOC="$(grep -i '^location:' "$TMP/head" | sed -n '1s/^[^:]*: *//p' | sed "s/$CR\$//")"
        echo "1a. The bare domain"
        case "$CODE" in
          301|308) if [ "${ALOC%/}" = "$SITE" ]; then ok "$APEX goes to $SITE in one step ($CODE)"; else note "$APEX redirects to '$ALOC' ($CODE)"; fi ;;
          200) note "$APEX answers 200 itself and does not redirect to $SITE. Both addresses work; in Vercel > Domains, set the bare domain to redirect to www" ;;
          000) note "$APEX could not be reached from this computer, so the bare domain was not checked" ;;
          *) bad "$APEX answers $CODE" ;;
        esac
        echo ;;
    esac
  fi

  # ---- 2. robots.txt and the sitemap ----
  echo "2. robots.txt and sitemap.xml"
  CODE="$(get "$BASE/robots.txt")"
  echo "  ---- robots.txt (status $CODE) ----"
  sed 's/^/  | /' "$TMP/body"; echo
  if [ "$CODE" = 200 ]; then ok "robots.txt answers"; else bad "robots.txt status $CODE"; fi
  if [ "$IS_PREVIEW" = 0 ]; then
    if grep -q 'vercel\.app' "$TMP/body"; then bad "robots.txt on the live domain names a vercel.app address: the site still thinks it is staging"; fi
    if grep -qi '^Disallow: /$' "$TMP/body"; then bad "robots.txt blocks the whole site"; else ok "robots.txt does not block the site"; fi
    if grep -q "Sitemap: $SITE/sitemap.xml" "$TMP/body"; then ok "robots.txt names the sitemap on this domain"; else bad "robots.txt does not name $SITE/sitemap.xml"; fi
  fi
  CODE="$(get "$BASE/sitemap.xml")"
  grep -o '<loc>[^<]*</loc>' "$TMP/body" | sed -e 's/<loc>//' -e 's/<\/loc>//' > "$TMP/urls"
  local SM_OTHER
  SM_OTHER="$(grep -v "^$SITE" "$TMP/urls" | sed -n '1p')"
  local COUNT
  COUNT="$(grep -c . "$TMP/urls")"
  echo "  sitemap.xml: status $CODE, $COUNT addresses (55 expected with no blog posts; each post adds one, plus /blog)"
  if [ "$CODE" = 200 ] && [ "$COUNT" -ge 55 ]; then ok "sitemap has $COUNT addresses"; else bad "sitemap has $COUNT addresses, 55 or more expected"; fi
  if [ -n "$SM_OTHER" ]; then bad "sitemap has addresses on another domain: $SM_OTHER"; else ok "every sitemap address is on $SITE"; fi
  echo

  # ---- 3. every page ----
  echo "3. Every address in the sitemap"
  printf '  %-6s %-34s %-4s %-9s %s\n' status address H1s index title
  local U P T N C MR XR IDX PAGES=0 PBAD=0 LINE
  while IFS= read -r U; do
    [ -n "$U" ] || continue
    PAGES=$((PAGES + 1))
    P="${U#"$SITE"}"; [ -n "$P" ] || P="/"
    CODE="$(get "$BASE$P")"
    T="$(title)"; N="$(h1s)"; C="$(canon)"; MR="$(mrobots)"; XR="$(xrobots)"
    IDX="yes"; case "$MR $XR" in *noindex*) IDX="noindex" ;; esac
    printf '  %-6s %-34s %-4s %-9s %s\n' "$CODE" "$P" "$N" "$IDX" "$T"
    LINE=""
    [ "$CODE" = 200 ] || LINE="$LINE status $CODE;"
    [ -n "$T" ] || LINE="$LINE no title;"
    [ "$N" = 1 ] || LINE="$LINE $N H1s;"
    [ "$C" = "${U%/}" ] || [ "$C" = "$U" ] || LINE="$LINE canonical is '$C';"
    if [ "$IS_PREVIEW" = 0 ] && [ "$IDX" = noindex ]; then LINE="$LINE told not to index (meta '$MR', header '$XR');"; fi
    if [ "$IS_PREVIEW" = 1 ] && [ "$IDX" = yes ]; then LINE="$LINE a preview address that Google may index;"; fi
    if grep -q -e '\[VERIFY\]' -e 'lorem ipsum' -e '{{[a-z]' "$TMP/body"; then LINE="$LINE placeholder text;"; fi
    if [ -n "$LINE" ]; then PBAD=$((PBAD + 1)); echo "         ^ $LINE"; fi
  done < "$TMP/urls"
  if [ "$PBAD" = 0 ]; then ok "$PAGES pages: all 200, one H1, a title, the right canonical, indexing as expected"; else bad "$PBAD of $PAGES pages have a problem (marked ^ above)"; fi
  CODE="$(get "$BASE/")"
  echo "  homepage H1: $(h1)"
  echo

  # ---- 4. dashboard sign-in page (no sign-in is attempted) ----
  echo "4. Dashboard sign-in page"
  CODE="$(get "$BASE/admin/login")"
  if [ "$CODE" = 200 ] && grep -q 'Sign in to update the Tooth n Care website' "$TMP/body"; then ok "/admin/login is the Tooth n Care sign-in page"; else bad "/admin/login: status $CODE, or the Tooth n Care sign-in wording is missing"; fi
  if grep -q 'Create the first login' "$TMP/body"; then bad "/admin/login offers to create the first login: remove ALLOW_FIRST_USER in Vercel"; else ok "no first-login form on show"; fi
  CODE="$(get "$BASE/admin")"
  case "$CODE" in 200|302|307|308) ok "/admin answers ($CODE) without showing the dashboard to a visitor: $(if grep -q 'Sign in' "$TMP/body"; then echo 'sign-in shown'; else echo 'redirected'; fi)" ;; *) bad "/admin status $CODE" ;; esac
  echo

  # ---- 5. old addresses ----
  echo "5. Ten old addresses, one step each"
  local PAIR OLD WANT LOC FINAL N TEL
  for PAIR in \
    '/about.htm|/about' \
    '/contact.htm|/contact' \
    '/meet-our-teams.htm|/our-team' \
    '/services.htm|/services' \
    '/maitland|/dentist-maitland' \
    '/bolwarra|/dentist-lorn-bolwarra' \
    '/aberglasslyn/dental-implants.htm|/dental-implants' \
    '/aberglasslyn/wisdom-teeth-surgery.htm|/wisdom-teeth-removal' \
    '/aberglasslyn/invisalign-clear-aligners.htm|/clear-aligners' \
    '/aberglasslyn|/areas-we-serve'; do
    OLD="${PAIR%%|*}"; WANT="${PAIR##*|}"
    CODE="$(get "$BASE$OLD")"
    LOC="$(grep -i '^location:' "$TMP/head" | sed -n '1s/^[^:]*: *//p' | sed "s/$CR\$//")"
    LOC="${LOC#"$BASE"}"; LOC="${LOC#"$SITE"}"
    case "$CODE" in
      301|308)
        if [ "$LOC" = "$WANT" ]; then
          FINAL="$(get "$BASE$WANT")"
          if [ "$FINAL" = 200 ]; then ok "$OLD -> $WANT ($CODE, then 200)"; else bad "$OLD -> $WANT but that page answers $FINAL"; fi
        else bad "$OLD goes to '$LOC', expected $WANT"; fi ;;
      *) bad "$OLD answers $CODE, a permanent redirect to $WANT was expected" ;;
    esac
  done
  echo

  # ---- 6. search result and not-found behaviour (v2.12.10) ----
  echo "6. Search results and the not-found page"
  CODE="$(get "$BASE/")"
  if grep -q '"u": *"[a-z-]*\.html"' "$TMP/body"; then bad "the homepage search list still points at .html addresses (results end on the 404 page)"; else ok "the homepage search list points at real pages"; fi
  CODE="$(get "$BASE/dental-implants.html")"
  LOC="$(grep -i '^location:' "$TMP/head" | sed -n '1s/^[^:]*: *//p' | sed "s/$CR\$//")"
  LOC="${LOC#"$BASE"}"; LOC="${LOC#"$SITE"}"
  if [ "$CODE" = 308 ] && [ "$LOC" = /dental-implants ]; then ok "/dental-implants.html goes to /dental-implants in one step"; else bad "/dental-implants.html answers $CODE (a redirect to /dental-implants is expected from v2.12.10)"; fi
  CODE="$(get "$BASE/this-page-does-not-exist-tnc-check")"
  if [ "$CODE" = 404 ] && [ "$(h1s)" = 1 ]; then ok "a made-up address gets the practice's own 404 page with status 404"; else bad "a made-up address answers $CODE with $(h1s) H1s"; fi
  # v2.12.11: nothing may be blank. The search results are also in the HTML as plain
  # links, and an address ending in .php gets the same 404 page, words included.
  CODE="$(get "$BASE/")"
  N="$(flat | grep -o '<div class="hs-results hs-results-plain"[^>]*>.*</div></noscript>' | grep -o '<a class="hs-row" href="/[^"]*"' | grep -vc '\.html\?"')"
  if [ "${N:-0}" -ge 30 ]; then ok "the search results are also plain links in the page itself ($N links, none ending in .html)"; else bad "the plain search links are missing from the homepage HTML ($N found; expected from v2.12.11)"; fi
  CODE="$(get "$BASE/this-page-does-not-exist-tnc-check.php")"
  TEL="$(grep -c 'href="tel:' "$TMP/body")"
  if [ "$CODE" = 404 ] && [ "$(h1s)" = 1 ] && [ "${TEL:-0}" -ge 1 ]; then ok "a made-up .php address gets the 404 page too, with its heading, links and phone number in the HTML"; else bad "a made-up .php address answers $CODE with $(h1s) headings in the HTML (a blank page for some visitors; fixed in v2.12.11)"; fi
  echo

  echo "Summary for $BASE: $PASS passed, $FAIL failed, $WARN notes."
  if [ "$FAIL" = 0 ]; then echo "RESULT: PASS"; else echo "RESULT: FAIL ($FAIL to look at, marked FAIL above)"; fi
  rm -rf "$TMP"
  [ "$FAIL" = 0 ]
}

main "$@"
