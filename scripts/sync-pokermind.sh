#!/usr/bin/env bash
# Sync a PokerMind Pro Flutter web build into the hosted path.
#
# Build it in the PlayPokerLikeAPro repository first:
#   cd apps/mobile
#   flutter build web --release --base-href /games/pokermindpro/ --no-web-resources-cdn
#
# Then, from this repository:
#   scripts/sync-pokermind.sh /path/to/PlayPokerLikeAPro/apps/mobile/build/web
#
# The destination is replaced with the build (rsync -a --delete), and
# BUILD_INFO records where the build came from. It is served publicly at
# /games/pokermindpro/BUILD_INFO, so it holds no local paths.
set -euo pipefail

readonly BASE_HREF='/games/pokermindpro/'
root="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
readonly DEST="$root/public/games/pokermindpro"

fail() {
  echo "sync-pokermind: $*" >&2
  exit 1
}

[[ $# -eq 1 ]] || fail "usage: scripts/sync-pokermind.sh <flutter build/web directory>"
[[ -d "$1" ]] || fail "not a directory: $1"
src="$(cd "$1" && pwd)"
[[ "$src" != "$DEST" ]] || fail "source and destination are the same directory"

# The build must be a complete Flutter web build for this subpath.
for file in index.html flutter_bootstrap.js main.dart.js version.json; do
  [[ -f "$src/$file" ]] || fail "missing $file in $src (is this a flutter build web output?)"
done
grep -qF "<base href=\"$BASE_HREF\">" "$src/index.html" ||
  fail "index.html lacks <base href=\"$BASE_HREF\">; rebuild with --base-href $BASE_HREF"
# --no-web-resources-cdn serves CanvasKit and fallback fonts from this site.
grep -qF '"useLocalCanvasKit":true' "$src/flutter_bootstrap.js" && [[ -d "$src/canvaskit" ]] ||
  fail "CanvasKit is not bundled; rebuild with --no-web-resources-cdn"

# Source metadata, read before copying.
json_field() {
  sed -n "s/.*\"$1\":\"\\([^\"]*\\)\".*/\\1/p" "$src/version.json"
}
app_version="$(json_field version)"
build_number="$(json_field build_number)"
commit='unknown'
branch='unknown'
dirty='unknown'
repository='unknown'
if git -C "$src" rev-parse --is-inside-work-tree >/dev/null 2>&1; then
  commit="$(git -C "$src" rev-parse HEAD)"
  branch="$(git -C "$src" rev-parse --abbrev-ref HEAD)"
  if [[ -n "$(git -C "$src" status --porcelain --untracked-files=no)" ]]; then
    dirty='yes'
  else
    dirty='no'
  fi
  # Strip any credentials embedded in the remote URL.
  repository="$(git -C "$src" remote get-url origin 2>/dev/null |
    sed -E 's#^(https?://)[^/@]*@#\1#' || true)"
  repository="${repository:-unknown}"
fi

mkdir -p "$DEST"
rsync -a --delete "$src/" "$DEST/"

cat >"$DEST/BUILD_INFO" <<EOF
app=PokerMind Pro
version=$app_version+$build_number
base_href=$BASE_HREF
source_repository=$repository
source_commit=$commit
source_branch=$branch
source_uncommitted_changes=$dirty
synced_at=$(date -u +%Y-%m-%dT%H:%M:%SZ)
EOF

files="$(find "$DEST" -type f | wc -l | tr -d ' ')"
size="$(du -sh "$DEST" | cut -f1 | tr -d " ")"
echo "Synced $files files ($size) into public/games/pokermindpro/"
echo "Source commit $commit on $branch (uncommitted changes: $dirty)"
if [[ "$dirty" == 'yes' ]]; then
  echo "Warning: the source tree had uncommitted changes; commit them so BUILD_INFO points at the exact code." >&2
fi
