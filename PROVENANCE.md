# Provenance — CPAMP Live Demo (`v2 GA` root & `1.x Stable` legacy)

This repository ships the CPAMP **v2 GA Full Web** console with the MSW runtime at the site root (`site/index.html` → `/`) and the frozen **1.x Stable** single-file demo at `site/v1/index.html` (`/v1/`). Root entry URLs (`/`, `/monitoring`, etc.) and `/v2/*` bookmarks boot the single root shell and normalize onto the `/v2` control prefix via `history.replaceState`. No product build runs in CI; GitHub Actions uploads `site/` directly to GitHub Pages.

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
| `site/index.html` | `4585` | `ad906abab3183bf8082f1180d37c9c05ac8065ae9b563de0975bb968560ff198` |
| `site/demo-boot.js` | `738579` | `836d9d6693ff88fe8e1c16ac64e346ffb554d8d7a23aa097ad303dc7ad28e6ad` |
| `site/mockServiceWorker.js` | `9666` | `26171599d94d5445297303f3a1f1cedec26835ea3d0057dcfa92ec520cb35cca` |
| `site/assets/index-DgQbZMZ1.js` (packaged Full Web entry) | `2641650` | `6488c7a1a75c9586a1984254bf50bf412e24cc2bda8994aa5cd9e7dc3c57afc5` |
| `site/404.html` | `1575` | `1ca2a38248d3e55a99fe5da69fc81ef65b291b29ef4ac61ad3e2102d8291ca05` |
| `site/favicon.ico` | `4100` | `ff68e2e47fce4bdbdd2b418c93b09569ff0f2a862cba6905890adafea0e80a3d` |
| `site/apple-touch-icon.png` | `10839` | `c338670e265f50f4478d13d3872929e4672e500710b7a4b9d1cc788ebb1013fa` |
| `site/v2/index.html` (`/v2/` → `/` shell handoff) | `1135` | `2e1aa0950163406c000601659a27a6d3b8a17fe8fbc4fbcf53d1ff9cf5013cc0` |
| `site/v1.html` (`/v1` → `/v1/` redirect) | `777` | `0b5b8e8c75dac25c563bcb1bd8014f9e5b16ca6412766df95591d9f90a827a95` |
| `site/v0/resource/plugins/demo-quota-guard/dashboard.html` | `1878` | `9c0a2bb7df6c926972b2afb7e3b910aff4d52d052c2c7fabde3c166d6acb4dfa` |
| `site/robots.txt` (root crawler policy, served as 200) | `247` | `69c12c20f86e6b46e9114ffa1e47bf4376ab218e14866ba0524bc49687f4650b` |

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

The shipped 1.x bundle is the previously built `v1.14.10` single-file demo with `brandDemo(..., 1)`
and the `1.x Stable 演示 / 1.x Stable demo` badge applied so both the built-in docs link and badge
docs link point to `https://cpamp-docs.seakee.dev/v1/`, and the badge v2 link points to
`https://cpamp-demo.seakee.dev/`. `site/v1/favicon.ico` and `site/v1/apple-touch-icon.png` are
copied from `site/favicon.ico` and `site/apple-touch-icon.png`.

Crawl hygiene: every shipped HTML page under `site/` carries a robots `noindex` meta tag
(`site/index.html` and `site/v1/index.html` use `noindex, nofollow, noarchive, nosnippet`; the
redirect shells `site/404.html`, `site/v1.html`, `site/v2/index.html` and the `site/v0/` plugin
sandboxes use `noindex, nofollow` / `noindex`), and `site/robots.txt` returns 200 at the site root
so crawlers can read those directives. `scripts/inject-v1-badge.mjs` and
`scripts/package-v2-site.mjs` inject and verify the meta tag on rebuild.

### 1.x Artifact Checksums (SHA-256)

| File | Bytes | SHA-256 |
|---|---:|---|
| `site/v1/index.html` | `6855019` | `7b52542a62d0a56ee123b3d4f6d3d72e46c43de8fc5a53e8af84694bf8a1440d` |
| `site/v1/favicon.ico` | `4100` | `ff68e2e47fce4bdbdd2b418c93b09569ff0f2a862cba6905890adafea0e80a3d` |
| `site/v1/apple-touch-icon.png` | `10839` | `c338670e265f50f4478d13d3872929e4672e500710b7a4b9d1cc788ebb1013fa` |

## Verification

```bash
shasum -a 256 site/index.html site/404.html site/v2/index.html site/v1.html \
  site/demo-boot.js site/mockServiceWorker.js site/assets/index-DgQbZMZ1.js \
  site/favicon.ico site/apple-touch-icon.png \
  site/v0/resource/plugins/demo-quota-guard/dashboard.html site/robots.txt \
  site/v1/index.html site/v1/favicon.ico site/v1/apple-touch-icon.png
```
