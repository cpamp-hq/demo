#!/usr/bin/env bash
set -euo pipefail

usage() {
  cat >&2 <<EOF
Usage: $0 [options] <git-ref> [product-repo-path]

Options:
  --skip-runtime-install        Skip npm install/ci in v2-runtime
  --ci                          Force clean npm ci in v2-runtime even if node_modules exists
  --reuse-fullweb-dist <dir>    Skip product git archive + build and package an existing Full Web dist directory
  -h, --help                    Show this help message

Examples:
  $0 main
  $0 v2.0.0-beta.1 /path/to/CPA-Manager-Plus
  $0 --reuse-fullweb-dist /path/to/CPA-Manager-Plus/apps/web/dist/fullweb HEAD
EOF
}

SKIP_RUNTIME_INSTALL=0
FORCE_CI=0
REUSE_FULLWEB_DIST=""
POSITIONAL=()

while [[ $# -gt 0 ]]; do
  case "$1" in
    --skip-runtime-install)
      SKIP_RUNTIME_INSTALL=1
      shift
      ;;
    --ci)
      FORCE_CI=1
      shift
      ;;
    --reuse-fullweb-dist)
      if [[ $# -lt 2 || -z "${2:-}" ]]; then
        echo "Error: --reuse-fullweb-dist requires a directory path" >&2
        usage
        exit 1
      fi
      REUSE_FULLWEB_DIST="$2"
      shift 2
      ;;
    --reuse-fullweb-dist=*)
      REUSE_FULLWEB_DIST="${1#*=}"
      if [[ -z "$REUSE_FULLWEB_DIST" ]]; then
        echo "Error: --reuse-fullweb-dist requires a directory path" >&2
        usage
        exit 1
      fi
      shift
      ;;
    -h|--help)
      usage
      exit 0
      ;;
    --)
      shift
      while [[ $# -gt 0 ]]; do
        POSITIONAL+=("$1")
        shift
      done
      ;;
    -*)
      echo "Error: unknown option: $1" >&2
      usage
      exit 1
      ;;
    *)
      POSITIONAL+=("$1")
      shift
      ;;
  esac
done

if [[ ${#POSITIONAL[@]} -lt 1 || -z "${POSITIONAL[0]:-}" || ${#POSITIONAL[@]} -gt 2 ]]; then
  usage
  exit 1
fi

GIT_REF="${POSITIONAL[0]}"
PRODUCT_REPO="${POSITIONAL[1]:-${CPAMP_PRODUCT_REPO:-/Users/seakee/WorkSpace/Node/CPA-Manager-Plus}}"

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
REPO_ROOT="$(cd "$SCRIPT_DIR/.." && pwd)"
SITE_DIR="$REPO_ROOT/site"
RUNTIME_DIR="$REPO_ROOT/v2-runtime"

if [[ ! -f "$RUNTIME_DIR/package.json" ]]; then
  echo "Error: v2-runtime package.json not found at: $RUNTIME_DIR/package.json" >&2
  exit 1
fi

NODE_VER="$(node -v)"
NPM_VER="$(npm -v)"

COMMIT_SHA="unknown"
if [[ -d "$PRODUCT_REPO/.git" || -f "$PRODUCT_REPO/HEAD" ]]; then
  COMMIT_SHA="$(git -C "$PRODUCT_REPO" rev-parse "${GIT_REF}^{commit}")"
elif [[ -z "$REUSE_FULLWEB_DIST" ]]; then
  echo "Error: product git repository not found at: $PRODUCT_REPO" >&2
  echo "Pass the checkout path as the second argument or set CPAMP_PRODUCT_REPO." >&2
  exit 1
fi

WORK_DIR=""
cleanup() {
  if [[ -n "$WORK_DIR" && -d "$WORK_DIR" ]]; then
    rm -rf "$WORK_DIR"
  fi
}
trap cleanup EXIT

if [[ -n "$REUSE_FULLWEB_DIST" ]]; then
  if [[ ! -f "$REUSE_FULLWEB_DIST/index.html" ]]; then
    echo "Error: --reuse-fullweb-dist missing index.html: $REUSE_FULLWEB_DIST/index.html" >&2
    exit 1
  fi
  FULLWEB_DIR="$REUSE_FULLWEB_DIST"
  echo "==> Reusing Full Web dist from $FULLWEB_DIR (ref=$GIT_REF commit=$COMMIT_SHA)"
else
  WORK_DIR="$(mktemp -d /tmp/cpamp-demo-v2-build-XXXXXX)"
  echo "==> Exporting $GIT_REF ($COMMIT_SHA) into $WORK_DIR"
  git -C "$PRODUCT_REPO" archive "$GIT_REF" | tar -x -C "$WORK_DIR"

  echo "==> Building v2 Full Web bundle with Node $NODE_VER / npm $NPM_VER"
  (
    cd "$WORK_DIR"
    unset VERSION
    npm ci
    if node -e 'const p = JSON.parse(require("node:fs").readFileSync("package.json", "utf8")); process.exit(p.scripts && p.scripts["build:fullweb"] ? 0 : 1);'; then
      npm run build:fullweb
    else
      npm --workspace apps/web run build:fullweb
    fi
  )

  if [[ -f "$WORK_DIR/apps/web/dist/fullweb/index.html" ]]; then
    FULLWEB_DIR="$WORK_DIR/apps/web/dist/fullweb"
  elif [[ -f "$WORK_DIR/apps/web/dist-fullweb/index.html" ]]; then
    FULLWEB_DIR="$WORK_DIR/apps/web/dist-fullweb"
  else
    echo "Error: expected Full Web output not found under $WORK_DIR/apps/web/dist/fullweb or $WORK_DIR/apps/web/dist-fullweb" >&2
    exit 1
  fi
fi

echo "==> Building v2-runtime ($RUNTIME_DIR)"
(
  cd "$RUNTIME_DIR"
  if [[ "$SKIP_RUNTIME_INSTALL" -eq 1 ]]; then
    echo "    Skipping v2-runtime dependency install (--skip-runtime-install)"
  elif [[ "$FORCE_CI" -eq 1 || ! -d "$RUNTIME_DIR/node_modules" ]]; then
    if [[ -f "$RUNTIME_DIR/package-lock.json" ]]; then
      npm ci
    else
      npm install
    fi
  else
    echo "    Reusing existing v2-runtime/node_modules (pass --ci to force clean install)"
  fi
  npm run build
)

echo "==> Packaging site/v2"
SUMMARY_JSON="$(
  node "$SCRIPT_DIR/package-v2-site.mjs" \
    --fullweb-dir "$FULLWEB_DIR" \
    --runtime-dir "$RUNTIME_DIR/dist" \
    --out-dir "$SITE_DIR/v2" \
    --ref "$GIT_REF" \
    --commit "$COMMIT_SHA" \
    --fallback-icons-dir "$SITE_DIR"
)"

mkdir -p "$SITE_DIR"
: > "$SITE_DIR/.nojekyll"

echo "==> Build complete"
node -e '
const summary = JSON.parse(process.argv[1]);
const nodeVer = process.argv[2];
const npmVer = process.argv[3];
console.log(`    Ref:                  ${summary.ref}`);
console.log(`    Commit:               ${summary.commit}`);
console.log(`    Built At:             ${summary.builtAt}`);
console.log(`    Node:                 ${nodeVer} (npm ${npmVer})`);
console.log(`    Entry:                ${summary.entry}`);
console.log(`    Assets Count:         ${summary.assetsCount}`);
console.log(`    index.html SHA-256:   ${summary.files["index.html"].sha256} (${summary.files["index.html"].bytes} bytes)`);
console.log(`    demo-boot.js SHA-256: ${summary.files["demo-boot.js"].sha256} (${summary.files["demo-boot.js"].bytes} bytes)`);
console.log(`    MSW worker SHA-256:   ${summary.files["mockServiceWorker.js"].sha256} (${summary.files["mockServiceWorker.js"].bytes} bytes)`);
console.log(`    Entry bundle SHA-256: ${summary.files.entry.sha256} (${summary.files.entry.bytes} bytes)`);
' "$SUMMARY_JSON" "$NODE_VER" "$NPM_VER"
