#!/usr/bin/env bash
# Tooth n Care: where does each address really land, on a phone and on a desktop?
#
#   bash scripts/audit/check-addresses.sh                       # the addresses Google listed on 18 Dec 2026
#   bash scripts/audit/check-addresses.sh my-list.txt           # your own list, one address per line
#   bash scripts/audit/check-addresses.sh https://www.toothncare.com.au/about.htm https://toothncare.com.au/
#   TNC_BASE=https://<preview address> bash scripts/audit/check-addresses.sh   # the same list on a preview
#
# For each address it prints, once as an iPhone and once as a desktop browser:
# the first status, how many redirects, the final address, the final status,
# how many words the final page holds in its HTML (scripts left out), and its
# title. A final page with fewer than 20 words is marked BLANK.
#
# GET requests only, with curl. It never signs in, sends a form or changes
# anything, and it needs no password or key. Uses curl, grep and sed only, plus
# the shell itself and a temporary folder that it removes at the end.

main() {
  local TMP="${TMPDIR:-/tmp}/tnc-addr-$$" FAIL=0 COUNT=0
  mkdir -p "$TMP"
  local PHONE='Mozilla/5.0 (iPhone; CPU iPhone OS 18_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.5 Mobile/15E148 Safari/604.1'
  local FACEBOOK='Mozilla/5.0 (iPhone; CPU iPhone OS 18_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 [FBAN/FBIOS;FBAV/500.0.0.50.100;FBDV/iPhone15,2;FBSN/iOS;FBSV/18.5;FBLC/en_AU]'
  local DESKTOP='Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36'

  # the addresses the search engines listed for the practice on 18 Dec 2026, the six search results
  # Christine saw, and a few that must behave
  local DEFAULT_LIST="https://www.toothncare.com.au/
https://toothncare.com.au/
https://www.toothncare.com.au/services.htm
https://www.toothncare.com.au/about.htm
https://www.toothncare.com.au/cosmetic-dentistry.htm
https://www.toothncare.com.au/teeth-whitening.htm
https://www.toothncare.com.au/general-dentistry.htm
https://www.toothncare.com.au/dental-implants.htm
https://www.toothncare.com.au/south-maitland/
https://www.toothncare.com.au/thornton/
https://www.toothncare.com.au/rutherford/services.htm
https://www.toothncare.com.au/tooth-extraction.html
https://www.toothncare.com.au/general-dentistry.html
https://www.toothncare.com.au/root-canal-treatment.html
https://www.toothncare.com.au/emergency.html
https://www.toothncare.com.au/dental-implants.html
https://www.toothncare.com.au/conditions-we-treat.html
https://www.toothncare.com.au/tooth-extraction
https://www.toothncare.com.au/dental-implants
https://www.toothncare.com.au/index.php
https://www.toothncare.com.au/this-page-does-not-exist"

  if [ $# -eq 0 ]; then printf '%s\n' "$DEFAULT_LIST" > "$TMP/list"
  elif [ $# -eq 1 ] && [ -f "$1" ]; then grep -v '^ *$' "$1" | grep -v '^#' > "$TMP/list"
  else printf '%s\n' "$@" > "$TMP/list"; fi
  # TNC_BASE=https://some-preview.vercel.app tries the same list on another copy of the site
  if [ -n "${TNC_BASE:-}" ]; then
    sed -e "s#^https://www\.toothncare\.com\.au#${TNC_BASE%/}#" -e "s#^https://toothncare\.com\.au#${TNC_BASE%/}#" "$TMP/list" > "$TMP/list2" && mv "$TMP/list2" "$TMP/list"
  fi

  # words in the HTML itself: scripts, styles and <noscript> blocks are left out, so a
  # page that only fills in once its scripts have run counts as empty, which is what
  # a visitor sees when those scripts do not run
  words() {
    tr '\n' ' ' < "$TMP/body" | tr '<' '\n' \
      | sed -e '/^script/,/^\/script/d' -e '/^style/,/^\/style/d' -e '/^noscript/,/^\/noscript/d' -e '/^title/d' -e 's/^[^>]*>//' -e 's/&[a-z#0-9]*;/ /g' \
      | grep -o '[A-Za-z][A-Za-z]*' | grep -c .
  }
  title() { grep -o '<title>[^<]*</title>' "$TMP/body" | sed -n '1p' | sed -e 's/<[^>]*>//g' -e 's/&amp;/\&/g'; }

  one() { # who, user agent, address
    local OUT FIRST HOPS FINAL LAST W T MARK=""
    FIRST="$(curl -s -o /dev/null -w '%{http_code}' --max-time 30 -A "$2" "$3")"
    OUT="$(curl -s -L --max-redirs 8 -o "$TMP/body" -w '%{http_code} %{num_redirects} %{url_effective}' --max-time 40 -A "$2" "$3")"
    LAST="${OUT%% *}"; OUT="${OUT#* }"; HOPS="${OUT%% *}"; FINAL="${OUT#* }"
    W="$(words)"; T="$(title)"
    if [ "$LAST" = 200 ] && [ "$W" -lt 20 ]; then MARK="  <-- BLANK"; FAIL=$((FAIL + 1)); fi
    if [ "$LAST" != 200 ] && [ "$W" -lt 20 ]; then MARK="  <-- BLANK ($LAST with nothing on the page)"; FAIL=$((FAIL + 1)); fi
    if [ "$HOPS" -gt 1 ]; then MARK="$MARK  <-- $HOPS redirects in a row"; fi
    printf '  %-8s first %s, %s redirect(s) -> %s  [%s, %s words] %s%s\n' "$1" "$FIRST" "$HOPS" "$FINAL" "$LAST" "$W" "$T" "$MARK"
  }

  echo "Tooth n Care: where each address lands (GET only)"
  local U
  while IFS= read -r U; do
    [ -n "$U" ] || continue
    COUNT=$((COUNT + 1))
    echo "$U"
    one iPhone "$PHONE" "$U"
    one Facebook "$FACEBOOK" "$U"
    one desktop "$DESKTOP" "$U"
  done < "$TMP/list"
  echo
  if [ "$FAIL" = 0 ]; then echo "RESULT: $COUNT addresses, none ends on a blank page."
  else echo "RESULT: $COUNT addresses, $FAIL blank page(s), marked BLANK above."; fi
  rm -rf "$TMP"
  [ "$FAIL" = 0 ]
}

main "$@"
