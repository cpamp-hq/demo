# Provenance — CPAMP Live Demo (`1.x Stable` & `v2 Beta`)

This repository ships the CPAMP **1.x Stable** single-file demo at `site/index.html` (`/`) and the **v2 Beta Full Web** console with the MSW runtime at `site/v2/` (`/v2/`). Both use pinned product sources with branding and project links applied at packaging time. No product build runs in CI; GitHub Actions uploads `site/` directly to GitHub Pages.

## Source & Build Environment

| Field | Value |
|---|---|
| Product repository | `https://github.com/cpamp-hq/cpamp` |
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
   git -C /path/to/cpamp archive v1.14.10 | tar -x -C "$WORK_DIR"
   (
     cd "$WORK_DIR"
     unset VERSION
     npm ci && npm run build:demo
   )
   ```

2. Copy static icon fallbacks from `apps/web/dist-demo/`, apply the CPAMP branding and project URLs, and add the fixed-position `1.x Stable 演示 / 1.x Stable demo` badge. The original 1.x deployment examples and compatibility identifiers are retained:

   ```bash
   cp "$WORK_DIR/apps/web/dist-demo/favicon.ico" site/favicon.ico
   cp "$WORK_DIR/apps/web/dist-demo/apple-touch-icon.png" site/apple-touch-icon.png
   node scripts/inject-v1-badge.mjs "$WORK_DIR/apps/web/dist-demo/index.html" site/index.html
   ```

3. Single-command reproduction from repository root:

   ```bash
   ./scripts/build-v1.sh v1.14.10 /path/to/cpamp
   ```

## Artifact Checksums (SHA-256)

| File | Bytes | SHA-256 |
|---|---:|---|
| Raw build (`apps/web/dist-demo/index.html`) | `6643546` | `a31e7be727c0659abad0b3f1bcc6cf687c8f8e55bdcb5963fa4a2b9d5d65ae21` |
| Shipped build (`site/index.html`) | `6643622` | `c46d3047ebf470510c749579cdfe0bbbe383c20299001eaf63686512f5208361` |
| `site/404.html` | `1195` | `97e146c05f1c26594514aac9aabe8b0a2643488c68abf0e10738ebe4f1c40e60` |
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
| Product repository | `https://github.com/cpamp-hq/cpamp` |
| Product ref | `v2` (`9ec4fb5b4`, pre-`v2.0.0-beta.1` baseline; refresh with `./scripts/build-v2.sh v2.0.0-beta.1` once tagged) |
| Product commit SHA | `9ec4fb5b49e7dc0898882eff6471a3c1117302ef` |
| Node.js version | `v22.21.1` |
| npm version | `10.9.4` |
| OS / architecture | `darwin 22.6.0 (x86_64)` |
| Upstream build date | `2026-11-30` |

### Reproduction Command

```bash
./scripts/build-v2.sh 9ec4fb5b4 /path/to/cpamp
```

Packaging applies the current brand, project links, and Docker and native examples to the pinned Full Web bundles. The HTML manifest records the packaging time, so its checksum changes when repackaged.

### v2 Artifact Checksums (SHA-256)

| File | Bytes | SHA-256 |
|---|---:|---|
| `site/v2/index.html` | `4734` | `fd58fe0fe6b63883e9bd4b8d6b1e08ebc0e1a5dc282f4f1b274a70eeaf966c1f` |
| `site/v2/demo-boot.js` | `700776` | `f18b71f4411630901a6f6836ee765a36539e139a9e5976bdcdd21c1fe2fa45a2` |
| `site/v2/mockServiceWorker.js` | `9666` | `26171599d94d5445297303f3a1f1cedec26835ea3d0057dcfa92ec520cb35cca` |
| `site/v2/assets/index-Bvc4QJXM.js` (packaged Full Web entry) | `699671` | `858a77682693faa6e9feb547b2f0f72e25a4577454094969b5b2ce5614805440` |

### Verification

```bash
shasum -a 256 site/index.html site/404.html site/v2/index.html site/v2/demo-boot.js site/v2/mockServiceWorker.js site/v2/assets/index-Bvc4QJXM.js
```

