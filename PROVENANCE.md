# Provenance — CPAMP Live Demo (`1.x Stable` & `v2 Release Candidate`)

This repository ships the CPAMP **1.x Stable** single-file demo at `site/index.html` (`/`) and the **v2 Release Candidate Full Web** console with the MSW runtime at `site/v2/` (`/v2/`). Both use pinned product sources with branding and project links applied at packaging time. No product build runs in CI; GitHub Actions uploads `site/` directly to GitHub Pages.

## Source & Build Environment

| Field | Value |
|---|---|
| Product repository | `https://github.com/cpamp-hq/cpamp` |
| Product ref | `chore/v1-brand-assets-refresh` (PR `#1308`, `dev` + v2 precision brand kit) |
| Product commit SHA | `8e39be5a72aefa5d51fe36081a90c12352744f83` |
| Node.js version | `v22.21.1` (product `.nvmrc` pins `24.22.1`) |
| npm version | `10.9.4` |
| OS / architecture | `darwin 22.6.0 (x86_64)` |
| Build date | `2026-12-08` |

## Build & Post-Process Commands

1. Export the immutable tag from the product repository without modifying any working tree and build the single-file demo bundle:

   ```bash
   WORK_DIR="$(mktemp -d /tmp/cpamp-demo-build-XXXXXX)"
   git -C /path/to/cpamp archive 8e39be5a72aefa5d51fe36081a90c12352744f83 | tar -x -C "$WORK_DIR"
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
   ./scripts/build-v1.sh 8e39be5a72aefa5d51fe36081a90c12352744f83 /path/to/cpamp
   ```

## Artifact Checksums (SHA-256)

| File | Bytes | SHA-256 |
|---|---:|---|
| Raw build (`apps/web/dist-demo/index.html`) | `—` | `e27640916612035a5a999984c19a0056928a650511f921492afab9c2cb483c43` |
| Shipped build (`site/index.html`) | `6853949` | `4872cabb43cd32dbfed3890c494989f6b1bb379bab6f17697a02c34d3406c5f9` |
| `site/404.html` | `1195` | `97e146c05f1c26594514aac9aabe8b0a2643488c68abf0e10738ebe4f1c40e60` |
| `site/favicon.ico` | `4081` | `8f603597a239743b9a139ce49ec6c63a9d77045954f736344260654644dc20a4` |
| `site/apple-touch-icon.png` | `10839` | `c338670e265f50f4478d13d3872929e4672e500710b7a4b9d1cc788ebb1013fa` |

## Verification

```bash
shasum -a 256 site/index.html site/404.html site/favicon.ico site/apple-touch-icon.png
```

---

## v2 Release Candidate Live Demo (`site/v2/`)

### Source & Build Environment

| Field | Value |
|---|---|
| Product repository | `https://github.com/cpamp-hq/cpamp` |
| Product ref | `8817fc8e7f` (`dev` @ `v2.0.0-rc.2` / `CPA v8.1.29`) |
| Product commit SHA | `8817fc8e7fb5003ecfc0f4b6b4e969464ca2e352` |
| Node.js version | `v22.21.1` |
| npm version | `10.9.4` |
| OS / architecture | `darwin 22.6.0 (x86_64)` |
| Upstream build date | `2026-12-22` |

### Reproduction Command

```bash
./scripts/build-v2.sh 8817fc8e7fb5003ecfc0f4b6b4e969464ca2e352 /path/to/cpamp
```

Packaging applies the current brand, project links, and Docker and native examples to the pinned Full Web bundles. The HTML manifest records the packaging time, so its checksum changes when repackaged.

### v2 Artifact Checksums (SHA-256)

| File | Bytes | SHA-256 |
|---|---:|---|
| `site/v2/index.html` | `4655` | `854d87c12e272c67d00af86990d1091678e02ece9016831dcfd1fad42c7a04d4` |
| `site/v2/demo-boot.js` | `736594` | `0152e1ac91ae65dd2320fa5843f750a6e3034a0c993df5c3f4c8728c71b0fe53` |
| `site/v2/mockServiceWorker.js` | `9666` | `26171599d94d5445297303f3a1f1cedec26835ea3d0057dcfa92ec520cb35cca` |
| `site/v2/assets/index-DgQbZMZ1.js` (packaged Full Web entry) | `2641650` | `6488c7a1a75c9586a1984254bf50bf412e24cc2bda8994aa5cd9e7dc3c57afc5` |
| `site/v0/resource/plugins/acme-cloud/icon.svg` | `495` | `32990e824181c3a6157a2084bbcded06c36492428b62a5be2c5c2bfbe22277bd` |
| `site/v0/resource/plugins/acme-cloud/icon-dark.svg` | `495` | `bbd2304ffc2bea2025b40e8fdd38ad72a8c22a867ed6762d861900cdc96fe969` |
| `site/v0/resource/plugins/acme-cloud/tabs/credits.html` | `4006` | `c203b7eee8d39d8480ad31ed147d3d39e56c0da935c821bebe05d73e506739c7` |
| `site/v0/resource/plugins/demo-quota-guard/dashboard.html` | `1792` | `f7416c69c19bacb0fafd968a49e853281ee0f8e6e04d059279a9e3db4820a442` |

### Verification

```bash
shasum -a 256 site/index.html site/404.html site/v2/index.html site/v2/demo-boot.js site/v2/mockServiceWorker.js site/v2/assets/index-DgQbZMZ1.js site/v0/resource/plugins/acme-cloud/icon.svg site/v0/resource/plugins/acme-cloud/icon-dark.svg site/v0/resource/plugins/acme-cloud/tabs/credits.html site/v0/resource/plugins/demo-quota-guard/dashboard.html
```

