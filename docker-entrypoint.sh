#!/bin/sh
# Prepares the site for its tenant from the environment, then starts nginx.
set -eu

SITE=/tmp/site
rm -rf "$SITE"
mkdir -p "$SITE"
ln -s /app/build "$SITE/base"

TENANT="${TENANT:-}"
case "$TENANT" in
  "") echo "TENANT is not set: default logos" ;;
  *[!A-Za-z0-9_-]*) echo "TENANT has characters that aren't allowed: default logos" ;;
  *)
    echo "Tenant: $TENANT"
    if [ -d "/app/build/$TENANT" ]; then
      ln -s "/app/build/$TENANT" "$SITE/tenant"
    fi
    ;;
esac

export TITLE="${TITLE:-Mzinga.io Sample Frontend}"
export DESCRIPTION="${DESCRIPTION:-Mzinga.io Sample Frontend}"
echo "Title: $TITLE"

# The values are texts, never HTML.
awk '
  function html(s) {
    gsub(/&/, "\\&amp;", s); gsub(/</, "\\&lt;", s)
    gsub(/>/, "\\&gt;", s); gsub(/"/, "\\&quot;", s)
    return s
  }
  function put(line, mark, value,   i) {
    while ((i = index(line, mark)) > 0) {
      line = substr(line, 1, i - 1) value substr(line, i + length(mark))
    }
    return line
  }
  {
    $0 = put($0, "__tenant.site.title__", html(ENVIRON["TITLE"]))
    print put($0, "__tenant.site.description__", html(ENVIRON["DESCRIPTION"]))
  }
' /app/build/index.html > "$SITE/index.html"

# The REACT_APP_* variables, for the pages (the same as build-env.js does).
awk '
  function json(s) {
    gsub(/\\/, "\\\\\\\\", s); gsub(/"/, "\\\"", s)
    gsub(/\n/, "\\n", s); gsub(/\r/, "\\r", s); gsub(/\t/, "\\t", s)
    return "\"" s "\""
  }
  BEGIN {
    printf "window._env_ = {"
    for (name in ENVIRON) {
      if (name ~ /^REACT_APP_/) {
        printf "%s%s:%s", (n++ ? "," : ""), json(name), json(ENVIRON[name])
      }
    }
    print "};"
  }
' > "$SITE/env-config.js"

exec "$@"
