#!/usr/bin/env bash
set -euo pipefail
root="$(cd "$(dirname "$0")/.." && pwd)"
temp=$(mktemp -d)
trap 'rm -rf "$temp"' EXIT
mkdir -p "$temp/archives" "$temp/consumer"
for d in . quiet-hours lantern-channel door-note hall-pass letter-slot streetlight-proof; do
 ( cd "$root/$d"; npm_config_cache="$temp/cache" npm pack --ignore-scripts --pack-destination "$temp/archives" --silent )
done
( cd "$temp/consumer"; printf '{"private":true}\n' > package.json; npm_config_cache="$temp/cache" npm install --ignore-scripts --no-audit --no-fund --offline "$temp"/archives/*.tgz )
python3 - "$temp/consumer/node_modules/@brajesh31-dev" "$root" <<'PY'
from pathlib import Path
import sys
inst,root=map(Path,sys.argv[1:])
for bundle,asset in [('quiet-hours','street.webp'),('lantern-channel','lantern-bays.webp'),('door-note','doorway.webp'),('hall-pass','desk.webp'),('letter-slot','slot-door.webp'),('streetlight-proof','sign-wall.webp')]:
 for package in [inst/f'windowlight-{bundle}',inst/'windowlight-ui'/bundle]:
  for file in ('index.html',f'{bundle}.js',f'{bundle}.css',asset,*({'lantern-channel':('lantern.webp',),'door-note':('door-leaf.webp',)}.get(bundle,()))):
   assert (package/file).read_bytes()==(root/bundle/file).read_bytes(),(package,file)
assert (inst/'windowlight-ui'/'index.html').is_file()
print('Verified six individual and one full-kit clean npm installs, with matching demo and artwork bytes.')
PY
