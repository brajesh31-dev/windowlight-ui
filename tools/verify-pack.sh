#!/usr/bin/env bash
set -euo pipefail
root="$(cd "$(dirname "$0")/.." && pwd)"
temp=$(mktemp -d)
trap 'rm -rf "$temp"' EXIT
mkdir -p "$temp/archives" "$temp/consumer"
mapfile -t dirs < <(node -e 'console.log(require(process.argv[1]).map(x=>x.slug).join("\n"))' "$root/candidate-manifest.json")
for d in . "${dirs[@]}"; do
 ( cd "$root/$d"; npm_config_cache="$temp/cache" npm pack --ignore-scripts --pack-destination "$temp/archives" --silent )
done
( cd "$temp/consumer"; printf '{"private":true}\n' > package.json; npm_config_cache="$temp/cache" npm install --ignore-scripts --no-audit --no-fund --offline "$temp"/archives/*.tgz )
python3 - "$temp/consumer/node_modules/@brajesh31-dev" "$root" <<'PY'
from pathlib import Path
import sys,json
inst,root=map(Path,sys.argv[1:])
for item in json.loads((root/'candidate-manifest.json').read_text()):
 slug=item['slug']; src=root/slug
 for package in [inst/f'windowlight-{slug}',inst/'windowlight-ui'/slug]:
  for file in src.iterdir():
   if file.suffix in ('.html','.js','.css','.webp'):
    assert (package/file.name).read_bytes()==file.read_bytes(),(package,file)
assert (inst/'windowlight-ui'/'index.html').is_file()
print('Verified all 24 individual and full-kit npm installs, matching demo and artwork bytes.')
PY
