# CPAMP — Demo Site (`cpamp-hq/demo`)

Live site: **<https://cpamp-demo.seakee.dev/>**

This repository hosts the public online demo for [CPAMP](https://github.com/cpamp-hq/cpamp) on GitHub Pages.

- **Current root (`/`)**: **v2 Full Web** GA demo (`v2.0.0`, embedded CPA `v8.1.29`), rendered via a local MSW Service Worker (`scope: /`) with dynamic date-shifted synthetic fixtures and in-memory stateful interactions. Packaging applies CPAMP branding and v2 artifact coordinates to the bundled console without modifying the product source.
- **Legacy 1.x (`/v1/`)**: frozen **1.x Stable** single-file demo built from the immutable product tag `v1.14.10` (`a67ed8834a914ab24c36d2490fa6bb6d4166724c`), with CPAMP branding and current project links applied at packaging time. Operational examples retain the 1.x Stable commands and image.
- **Legacy v2 path (`/v2/*`)**: continues to work directly — `site/v2/index.html` and `site/404.html` hand off to the root shell, which restores `/v2/*` (preserving search and hash) without a redirect loop.
- All data displayed in the demo is synthetic/fictional. The demo is not a deployment or runtime mode and never connects to, manages, or monitors a real CPA instance.
- No external fonts, CDN scripts, or analytics SDKs are loaded.

## Routing Notes

The unmodified CPAMP v2 Full Web console requires a non-root canonical control prefix
(`validAccessPrefix` rejects `/`) and mounts `<BrowserRouter basename="/v2">`, so the packaged
bundle keeps `verifiedEffectiveControlBasePath: /v2` for its routing authority and its API traffic
lives under `/v2/api/v2/*`. The static shell, assets, and Service Worker (`scope: /`) are served
from the origin root:

- `site/demo-boot.js` resolves any saved redirect (`sessionStorage.cpamp_v2_redirect`, with a
  `?__cpamp_v2_redirect=` fallback when `sessionStorage` is unavailable) or the current location and
  normalizes it onto the `/v2` control prefix via `history.replaceState` before mounting the
  product entry module (`/` → `/v2/`, `/monitoring` → `/v2/monitoring`, `/v2` → `/v2/`,
  `/v2/monitoring` → `/v2/monitoring`, preserving query string and hash).
- `site/404.html` redirects `/v1` and `/v1/*` to `/v1/`, and hands off all other paths (including
  `/monitoring` and `/v2/*`) to `/` for recovery by `demo-boot.js`.
- `site/v2/index.html` hands off `/v2/` (preserving search and hash) to `/` so there is only one
  v2 `index.html` shell and refreshes on `/v2/` never loop.

## Deep Links

### v2 Full Web (`/`)

- Dashboard: <https://cpamp-demo.seakee.dev/>
- Request Monitoring: <https://cpamp-demo.seakee.dev/monitoring>
- Usage & Cost Analytics: <https://cpamp-demo.seakee.dev/usage-analytics>
- Unified Accounts & Quota: <https://cpamp-demo.seakee.dev/accounts>
- OAuth & Device Code: <https://cpamp-demo.seakee.dev/oauth>
- Plugins & Extension Marketplace: <https://cpamp-demo.seakee.dev/plugins>
- Client API Keys: <https://cpamp-demo.seakee.dev/api-keys>
- Gateway Config: <https://cpamp-demo.seakee.dev/gateway>
- System & Updates: <https://cpamp-demo.seakee.dev/system/updates>

### 1.x Stable (`/v1/`)

- Dashboard: <https://cpamp-demo.seakee.dev/v1/> (`#/demo`)
- Request Monitoring: <https://cpamp-demo.seakee.dev/v1/#/demo/monitoring>
- Usage & Cost Analytics: <https://cpamp-demo.seakee.dev/v1/#/demo/usage-analytics>
- Unified Accounts & Quota: <https://cpamp-demo.seakee.dev/v1/#/demo/accounts>

## Repository Layout

```text
.
├── .github/workflows/deploy.yml   # Uploads site/ directly to GitHub Pages (no build in CI)
├── PROVENANCE.md                  # Exact tag, commit, Node version, commands, and SHA-256 digests
├── scripts/
│   ├── build-v1.sh                # Builds the 1.x demo from a pinned product tag into site/v1/
│   ├── inject-v1-badge.mjs        # Applies branding and adds the 1.x Stable badge with v2 links
│   ├── build-v2.sh                # Builds v2 Full Web + v2-runtime into the site/ root
│   ├── package-v2-site.mjs        # Applies branding and adds root routing and demo-boot shell
│   └── brand-demo.mjs             # Shared packaging-time branding and coordinate updates
├── v2-runtime/                    # MSW v2 network-layer mock handlers, dynamic fixtures, and boot shell
└── site/
    ├── .nojekyll
    ├── 404.html                   # Redirects /v1/* -> /v1/; hands off v2 deep links (incl. /v2/*) to /
    ├── index.html                 # Committed v2 Full Web demo bundle (GA root)
    ├── demo-boot.js               # Committed v2 demo boot shell (MSW worker startup + /v2 route normalization)
    ├── mockServiceWorker.js       # MSW Service Worker (scope: /)
    ├── assets/                    # Committed v2 Full Web assets
    ├── apple-touch-icon.png
    ├── favicon.ico
    ├── robots.txt                 # Root crawler policy (200) for the synthetic demo
    ├── v0/                        # Static plugin sandbox pages
    ├── v1/                        # Committed 1.x Stable single-file demo bundle
    ├── v1.html                    # /v1 -> /v1/ redirect helper
    └── v2/index.html              # /v2/ -> / single-shell handoff helper (preserves search/hash)
```

## Reproducing Builds

With a local checkout of `cpamp-hq/cpamp` (defaults to `../cpamp` unless `CPAMP_PRODUCT_REPO` or the checkout argument is set):

```bash
# 1.x Stable (pinned, builds into site/v1/)
./scripts/build-v1.sh v1.14.10 /path/to/cpamp

# v2 GA (from a pinned commit or release tag, e.g. v2.0.0)
./scripts/build-v2.sh v2.0.0 /path/to/cpamp
```

See [`PROVENANCE.md`](PROVENANCE.md) for recorded build environment details and SHA-256 checksums.

## Related Sites

- Project Home: <https://cpamp.seakee.dev/>
- Documentation (v2): <https://cpamp-docs.seakee.dev/>
- Documentation (1.x legacy): <https://cpamp-docs.seakee.dev/v1/>
- Product Repository: <https://github.com/cpamp-hq/cpamp>
