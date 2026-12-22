# Provenance — CPAMP Live Demo (`v2 GA` root & `1.x Stable` legacy)

This repository ships the CPAMP **v2 GA Full Web** console with the MSW runtime at the site root (`site/index.html` → `/`) and the frozen **1.x Stable** single-file demo at `site/v1/index.html` (`/v1/`). The legacy `/v2/*` prefix redirects to the v2 root (`/*`). No product build runs in CI; GitHub Actions uploads `site/` directly to GitHub Pages.

## v2 GA Live Demo (`site/` root)

### Source & Build Environment

| Field | Value |
|---|---|
| Product repository | `https://github.com/cpamp-hq/cpamp` |
| Product ref | `dev` @ `359e9f501` (`v2.0.0-rc.2` baseline, embedded CPA `v8.1.29`) |
| Product commit SHA | `359e9f501bbc83b5bd49ac9f46c2b000af53fcd8` |
| Node.js version | `v24.22.1` (product `.nvmrc` pins `24.22.1`) |
| npm version | `11.19.1` |
| OS / architecture | `darwin 22.6.0 (x86_64)` |
| Packaging date | `2026-12-22` |

> Note: the product source at `359e9f501` is the pre-GA GA-candidate (`v2.0.0-rc.2` / CPA `8.1.29`).
> The v2 Full Web bytes are unchanged by this cutover; a final v2.0.0 GA tag refresh is required
> once the product GA tag is cut (rebuild with `./scripts/build-v2.sh v2.0.0 /path/to/cpamp`).

### Reproduction Command

```bash
./scripts/build-v2.sh 359e9f501 /path/to/cpamp
```

Packaging applies the current brand, project links, and Docker and native examples to the pinned Full Web bundles. The HTML manifest records the packaging time, so its checksum changes when repackaged.

### v2 Artifact Checksums (SHA-256)

| File | Bytes | SHA-256 |
|---|---:|---|
| `site/index.html` | `4585` | `b7b1e2d9f25218453c4e7cc7b88c4c5ee125b65ba4898b78506ed2382e93177c` |
| `site/demo-boot.js` | `736645` | `c89209809d5b6c8d39d1c564a8c0f56503b6757e4a82d0d565fb22c2ae40a87b` |
| `site/mockServiceWorker.js` | `9666` | `26171599d94d5445297303f3a1f1cedec26835ea3d0057dcfa92ec520cb35cca` |
| `site/assets/index-DgQbZMZ1.js` (packaged Full Web entry) | `2641650` | `6488c7a1a75c9586a1984254bf50bf412e24cc2bda8994aa5cd9e7dc3c57afc5` |
| `site/404.html` | `1667` | `41d0b5bbe3d50e2b39f3deb5e2d14f3775420051ea9334c98706db83f36ef0b9` |
| `site/favicon.ico` | `4100` | `ff68e2e47fce4bdbdd2b418c93b09569ff0f2a862cba6905890adafea0e80a3d` |
| `site/apple-touch-icon.png` | `10839` | `c338670e265f50f4478d13d3872929e4672e500710b7a4b9d1cc788ebb1013fa` |
| `site/v2/index.html` (`/v2` → `/` redirect) | `764` | `3ca7b7ba5d9c6dc6eaf72f3090b25b26a7e77d10849e21402f237c0effeb9246` |
| `site/v1.html` (`/v1` → `/v1/` redirect) | `777` | `0b5b8e8c75dac25c563bcb1bd8014f9e5b16ca6412766df95591d9f90a827a95` |

## 1.x Stable Live Demo (`site/v1/`)

### Source & Build Environment

| Field | Value |
|---|---|
| Product repository | `https://github.com/cpamp-hq/cpamp` |
| Product tag | `v1.14.10` |
| Product commit SHA | `a67ed8834a914ab24c36d2490fa6bb6d4166724c` |
| Node.js version | `v22.21.1` (product `.nvmrc` pins `24.22.1`) |
| npm version | `10.9.4` |
| OS / architecture | `darwin 22.6.0 (x86_64)` |
| Build date | `2026-12-08` (re-packaged for `/v1/` on `2026-12-22`) |

### Reproduction Command

```bash
./scripts/build-v1.sh v1.14.10 /path/to/cpamp
```

The shipped 1.x bundle is the previously built `v1.14.10` single-file demo with the
`1.x Stable 演示 / 1.x Stable demo` badge re-injected so its links point to the v2 demo at
`https://cpamp-demo.seakee.dev/` and the 1.x legacy docs at `https://cpamp-docs.seakee.dev/v1/`.

### 1.x Artifact Checksums (SHA-256)

| File | Bytes | SHA-256 |
|---|---:|---|
| `site/v1/index.html` | `6854939` | `581b299b9186f2c001ea9b99ea89d7b847ebaab17848a94883f2d88ad0316f8c` |

## Verification

```bash
shasum -a 256 site/index.html site/404.html site/v2/index.html site/v1.html \
  site/demo-boot.js site/mockServiceWorker.js site/assets/index-DgQbZMZ1.js \
  site/favicon.ico site/apple-touch-icon.png site/v1/index.html
```
