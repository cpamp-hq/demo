# Provenance — CPAMP Live Demo (`1.x Stable` & `v2 Beta`)

This repository ships both the frozen single-file build of the CPA Manager Plus **1.x Stable** demo at `site/index.html` (`/`) and the unmodified **v2 Beta Full Web** console + MSW network-layer runtime at `site/v2/` (`/v2/`). No product build runs in CI; GitHub Actions uploads `site/` directly to GitHub Pages.

## Source & Build Environment

| Field | Value |
|---|---|
| Product repository | `https://github.com/seakee/CPA-Manager-Plus` |
| Product tag | `v1.14.10` |
| Product commit SHA | `a67ed8834a914ab24c36d2490fa6bb6d4166724c` |
| Node.js version | `v22.21.1` (product `.nvmrc` pins `24.22.1`) |
| npm version | `10.9.4` |
| OS / architecture | `darwin 22.6.0 (x86_64)` |
| Build date | `2026-11-12` |

## Build & Post-Process Commands

1. Export the immutable tag from the product repository without modifying any working tree and build the single-file demo bundle:

   ```bash
   WORK_DIR="$(mktemp -d /tmp/cpamp-demo-build-XXXXXX)"
   git -C /Users/seakee/WorkSpace/Node/CPA-Manager-Plus archive v1.14.10 | tar -x -C "$WORK_DIR"
   (
     cd "$WORK_DIR"
     unset VERSION
     npm ci && npm run build:demo
   )
   ```

2. Copy static icon fallbacks from `apps/web/dist-demo/` and inject the fixed-position `1.x Stable 演示 / 1.x Stable demo` badge immediately before the closing `</body>` tag (no other bytes in the bundle are modified):

   ```bash
   cp "$WORK_DIR/apps/web/dist-demo/favicon.ico" site/favicon.ico
   cp "$WORK_DIR/apps/web/dist-demo/apple-touch-icon.png" site/apple-touch-icon.png
   node scripts/inject-v1-badge.mjs "$WORK_DIR/apps/web/dist-demo/index.html" site/index.html
   ```

3. Single-command reproduction from repository root:

   ```bash
   ./scripts/build-v1.sh v1.14.10
   ```

## Artifact Checksums (SHA-256)

| File | Bytes | SHA-256 |
|---|---:|---|
| Raw build (`apps/web/dist-demo/index.html`) | `6643546` | `a31e7be727c0659abad0b3f1bcc6cf687c8f8e55bdcb5963fa4a2b9d5d65ae21` |
| Shipped build (`site/index.html`) | `6644621` | `c36154ef13e7d7bb1f82379eaf339777d6a1045ce572fe4108b7c039c62e99a6` |
| `site/404.html` | `1228` | `d5fec79757e41c55eed64eb22127073fbe557d70483a86860474757da83b6848` |
| `site/favicon.ico` | `5542` | `0e7d9d8d148662ec97091f9f49503524a91e3284ae9090161e532191e063f3b7` |
| `site/apple-touch-icon.png` | `2497` | `ad75e89a357fd8ac825efc90be2ef0ac12b820d7e69f369045efecd62f593927` |

## Verification

```bash
shasum -a 256 site/index.html site/404.html site/favicon.ico site/apple-touch-icon.png
```

---

## v2 Beta Live Demo (`site/v2/`)

### Source & Build Environment

| Field | Value |
|---|---|
| Product repository | `https://github.com/seakee/CPA-Manager-Plus` |
| Product ref | `v2` (`9ec4fb5b4`, pre-`v2.0.0-beta.1` baseline; refresh with `./scripts/build-v2.sh v2.0.0-beta.1` once tagged) |
| Product commit SHA | `9ec4fb5b49e7dc0898882eff6471a3c1117302ef` |
| Node.js version | `v22.21.1` |
| npm version | `10.9.4` |
| OS / architecture | `darwin 22.6.0 (x86_64)` |
| Build date | `2026-11-30` |

### Reproduction Command

```bash
./scripts/build-v2.sh 9ec4fb5b4 /path/to/CPA-Manager-Plus
```

### v2 Artifact Checksums (SHA-256)

| File | Bytes | SHA-256 |
|---|---:|---|
| `site/v2/index.html` | `4747` | `20024880ff20cfc798381c85948221a77fca897c4cd8820d502965dde875c283` |
| `site/v2/demo-boot.js` | `696640` | `ea0f6b1345861f29d46e7713edbd276cfcd9c5d0bdec188c7a2fcc49ab28da7a` |
| `site/v2/mockServiceWorker.js` | `9666` | `26171599d94d5445297303f3a1f1cedec26835ea3d0057dcfa92ec520cb35cca` |
| `site/v2/assets/index-Bvc4QJXM.js` (unmodified Full Web entry) | `699976` | `a0127f87398290c7cef29ea73c018312e1688bc7881a313e7ed3f676426f804e` |

### Verification

```bash
shasum -a 256 site/index.html site/404.html site/v2/index.html site/v2/demo-boot.js site/v2/mockServiceWorker.js site/v2/assets/index-Bvc4QJXM.js
```

