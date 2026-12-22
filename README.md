# CPAMP — Demo Site (`cpamp-hq/demo`)

Live site: **<https://cpamp-demo.seakee.dev/>**

This repository hosts the public online demo for [CPAMP](https://github.com/cpamp-hq/cpamp) on GitHub Pages.

- **Current root (`/`)**: **1.x Stable** demo built from the immutable product tag `v1.14.10` (`a67ed8834a914ab24c36d2490fa6bb6d4166724c`), with CPAMP branding and current project links applied at packaging time. Operational examples retain the 1.x Stable commands and image.
- **v2 Release Candidate (`/v2/`)**: **v2 Full Web** console rendered via a local MSW Service Worker (`scope: /v2/`) with dynamic date-shifted synthetic fixtures and in-memory stateful interactions. Packaging applies CPAMP branding and v2 artifact coordinates to the bundled console without modifying the product source.
- All data displayed in the demo is synthetic/fictional. The demo is not a deployment or runtime mode and never connects to, manages, or monitors a real CPA instance.
- No external fonts, CDN scripts, or analytics SDKs are loaded.

## Deep Links

### 1.x Stable (`/`)

- Dashboard: <https://cpamp-demo.seakee.dev/> (`#/demo`)
- Request Monitoring: <https://cpamp-demo.seakee.dev/#/demo/monitoring>
- Usage & Cost Analytics: <https://cpamp-demo.seakee.dev/#/demo/usage-analytics>
- Unified Accounts & Quota: <https://cpamp-demo.seakee.dev/#/demo/accounts>

### v2 Release Candidate (`/v2/`)

- Dashboard: <https://cpamp-demo.seakee.dev/v2/>
- Request Monitoring: <https://cpamp-demo.seakee.dev/v2/monitoring>
- Usage & Cost Analytics: <https://cpamp-demo.seakee.dev/v2/usage-analytics>
- Unified Accounts & Quota: <https://cpamp-demo.seakee.dev/v2/accounts>
- OAuth & Device Code: <https://cpamp-demo.seakee.dev/v2/oauth>
- Plugins & Extension Marketplace: <https://cpamp-demo.seakee.dev/v2/plugins>
- Client API Keys: <https://cpamp-demo.seakee.dev/v2/api-keys>
- Gateway Config: <https://cpamp-demo.seakee.dev/v2/gateway>
- System & Updates: <https://cpamp-demo.seakee.dev/v2/system/updates>
## Repository Layout

```text
.
├── .github/workflows/deploy.yml   # Uploads site/ directly to GitHub Pages (no build in CI)
├── PROVENANCE.md                  # Exact tag, commit, Node version, commands, and SHA-256 digests
├── scripts/
│   ├── build-v1.sh                # Builds the 1.x demo from a pinned product tag into site/
│   ├── inject-v1-badge.mjs        # Applies branding and adds the 1.x Stable badge
│   ├── build-v2.sh                # Builds v2 Full Web + v2-runtime into site/v2/
│   ├── package-v2-site.mjs        # Applies branding and adds /v2 routing and demo-boot shell
│   └── brand-demo.mjs             # Shared packaging-time branding and coordinate updates
├── v2-runtime/                    # MSW v2 network-layer mock handlers, dynamic fixtures, and boot shell
└── site/
    ├── .nojekyll
    ├── 404.html                   # Preserves /v2/* deep links via sessionStorage; falls back to / for 1.x
    ├── apple-touch-icon.png
    ├── favicon.ico
    ├── index.html                 # Committed 1.x Stable single-file demo bundle
    └── v2/                        # Committed v2 Full Web assets + MSW demo runtime
```

## Reproducing Builds

With a local checkout of `cpamp-hq/cpamp` (defaults to `../cpamp` unless `CPAMP_PRODUCT_REPO` or the checkout argument is set):

```bash
# 1.x Stable (pinned)
./scripts/build-v1.sh v1.14.10 /path/to/cpamp

# v2 Release Candidate (from a pinned commit or release tag, e.g. v2.0.0-rc.2)
./scripts/build-v2.sh v2.0.0-rc.2 /path/to/cpamp
```

See [`PROVENANCE.md`](PROVENANCE.md) for recorded build environment details and SHA-256 checksums.

## Related Sites

- Project Home: <https://cpamp.seakee.dev/>
- Documentation: <https://cpamp-docs.seakee.dev/>
- Product Repository: <https://github.com/cpamp-hq/cpamp>
