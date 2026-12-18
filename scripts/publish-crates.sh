#!/usr/bin/env bash
# The crates.io copies of the two crates we publish, packaged together from the committed tree:
#   core/          as `confidant` (`confidant-core` there is an unrelated project)
#   backend/node/  as `confidant-node`
# The demo wallet service and the browser wallet are not published.
#
#   scripts/publish-crates.sh                          check: package and build both, upload nothing
#   VERSION=x.y.z scripts/publish-crates.sh --publish  upload (after `cargo login`; the owner's step)
# Needs cargo 1.90 or later (`cargo publish --workspace`).
# Further arguments go to cargo publish (`--exclude confidant` after an upload that stopped partway).
#
# The copies differ from the tree in: the version, the core's name, the page on crates.io
# (packaging/crates/), the commit each manifest records, and no tests, examples or fuzz targets.
set -euo pipefail
MODE="${1:-}"
[ $# -gt 0 ] && shift
case "$MODE" in
  "") dry=(--dry-run) ;;
  --publish) dry=(); : "${VERSION:?give the version to publish: VERSION=x.y.z scripts/publish-crates.sh --publish}" ;;
  *) echo "unknown argument: $MODE (nothing, or --publish)" >&2; exit 2 ;;
esac
VERSION="${VERSION:-0.0.0-check}"   # the check's number is never published
root="$(git rev-parse --show-toplevel)"
cd "$root"
paths=(core backend/node packaging/crates Cargo.toml Cargo.lock LICENSE-MIT LICENSE-APACHE)
if [ -n "$(git status --porcelain -- "${paths[@]}")" ]; then
  echo "uncommitted changes in what is published (${paths[*]}): commit them first" >&2
  exit 1
fi
rev="$(git rev-parse HEAD)"
ws="$(mktemp -d)"
trap 'rm -rf "$ws"' EXIT
git archive HEAD "${paths[@]}" | tar -x -C "$ws"
mv "$ws/core" "$ws/confidant"
mv "$ws/backend/node" "$ws/confidant-node"
for c in confidant confidant-node; do
  rm -rf "$ws/$c/tests" "$ws/$c/examples" "$ws/$c/fuzz"
  cp "$ws/packaging/crates/$c/README.md" "$ws/LICENSE-MIT" "$ws/LICENSE-APACHE" "$ws/$c/"
done
python3 -I - "$ws" "$VERSION" "$rev" <<'PY'
import os, re, sys
ws, version, rev = sys.argv[1:]

def edit(path, pairs):
    p = f"{ws}/{path}"
    s = open(p).read()
    for old, new in pairs:
        s, n = re.subn(old, lambda m: m.expand(new), s, flags=re.M)
        if n != 1:
            sys.exit(f"{path}: expected one match of {old!r}, found {n}")
    open(p, "w").write(s)

edit("Cargo.toml", [(r"^members = \[.*\]$", 'members = ["confidant", "confidant-node"]'),
                    (r"^exclude = \[.*\]\n", ""), (r"^publish = false\n", "")])
page = ('publish = true\nrepository = "https://github.com/postcryptum-research/confidant"\nreadme = "README.md"\n'
        'keywords = ["xrpl", "zero-knowledge", "halo2", "orchard", "privacy"]\n'
        'categories = ["cryptography::cryptocurrencies"]\n'
        f'\n[package.metadata.source]\ncommit = "{rev}"')
both = [(r'^version(\.workspace = true| = ".*")$', f'version = "{version}"'), (r"^publish\.workspace = true$", page)]
edit("confidant/Cargo.toml", both + [(r'^name = "confidant-core"$', 'name = "confidant"')])
edit("confidant/src/lib.rs", [(r"^//! # confidant-core$", "//! # confidant")])
edit("confidant-node/Cargo.toml", both + [
    # on crates.io `confidant-core` is an unrelated crate: the description names ours
    (r"^(description = .*)confidant-core's Verifier", r"\1confidant's Verifier"),
    (r'^confidant-core = \{ path = "\.\./\.\./core" \}$',
     f'confidant-core = {{ package = "confidant", path = "../confidant", version = "={version}" }}')])
# A published copy has no checkout to ask: its build names the commit recorded here.
if os.path.exists(f"{ws}/confidant-node/build.rs"):
    edit("confidant-node/build.rs", [(r'std::env::var\("CONFIDANT_COMMIT"\)\.ok\(\)', f'Some("{rev}".to_owned())')])
PY
echo "copies assembled: $VERSION, from $rev"
cd "$ws"
CARGO_TARGET_DIR="${CARGO_TARGET_DIR:-$root/target}" cargo publish --workspace --allow-dirty ${dry[@]+"${dry[@]}"} "$@"
