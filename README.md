# CPA Manager Plus — Demo Site (`cpamp-hq/demo`)

Live site: **<https://cpamp-demo.seakee.dev/>**

This repository hosts the public online demo for [CPA Manager Plus](https://github.com/seakee/CPA-Manager-Plus) on GitHub Pages.

- **Current root (`/`)**: Frozen **1.x Stable** demo built from the immutable product tag `v1.14.10` (`a67ed8834a914ab24c36d2490fa6bb6d4166724c`).
- **v2 Beta (`/v2/`)**: Unmodified **v2 Full Web** console rendered via a local MSW Service Worker (`scope: /v2/`) with dynamic date-shifted synthetic fixtures and in-memory stateful interactions (zero product-repo demo code, zero external network requests).
- All data displayed in the demo is synthetic/fictional. The demo is not a deployment or runtime mode and never connects to, manages, or monitors a real CPA instance.
- No external fonts, CDN scripts, or analytics SDKs are loaded.

## Deep Links

### 1.x Stable (`/`)

- Dashboard: <https://cpamp-demo.seakee.dev/> (`#/demo`)
- Request Monitoring: <https://cpamp-demo.seakee.dev/#/demo/monitoring>
- Usage & Cost Analytics: <https://cpamp-demo.seakee.dev/#/demo/usage-analytics>
- Unified Accounts & Quota: <https://cpamp-demo.seakee.dev/#/demo/accounts>

### v2 Beta (`/v2/`)

- Dashboard: <https://cpamp-demo.seakee.dev/v2/>
- Request Monitoring: <https://cpamp-demo.seakee.dev/v2/monitoring>
- Usage & Cost Analytics: <https://cpamp-demo.seakee.dev/v2/usage-analytics>
- Unified Accounts & Quota: <https://cpamp-demo.seakee.dev/v2/accounts>
- Client API Keys: <https://cpamp-demo.seakee.dev/v2/api-keys>
- Gateway Config: <https://cpamp-demo.seakee.dev/v2/gateway>
- System & Updates: <https://cpamp-demo.seakee.dev/v2/system/updates>
## Repository Layout

```text
.
├── .github/workflows/deploy.yml   # Uploads site/ directly to GitHub Pages (no build in CI)
├── PROVENANCE.md                  # Exact tag, commit, Node version, commands, and SHA-256 digests
├── scripts/
│   ├── build-v1.sh                # Reproduces the frozen 1.x build from a product git tag into site/
│   ├── inject-v1-badge.mjs        # Post-processes raw dist-demo/index.html to add the 1.x Stable badge
│   ├── build-v2.sh                # Builds unmodified v2 Full Web + v2-runtime into site/v2/
│   └── package-v2-site.mjs        # Injects /v2 routing context, demo manifest, and demo-boot shell
├── v2-runtime/                    # MSW v2 network-layer mock handlers, dynamic fixtures, and boot shell
└── site/
    ├── .nojekyll
    ├── 404.html                   # Preserves /v2/* deep links via sessionStorage; falls back to / for 1.x
    ├── apple-touch-icon.png
    ├── favicon.ico
    ├── index.html                 # Committed frozen 1.x Stable single-file demo bundle
    └── v2/                        # Committed unmodified v2 Full Web assets + MSW demo runtime
```

## Reproducing Builds

With a local checkout of `seakee/CPA-Manager-Plus`:

```bash
# 1.x Stable (frozen)
./scripts/build-v1.sh v1.14.10 /path/to/CPA-Manager-Plus

# v2 Beta (from a pinned commit or release tag, e.g. v2.0.0-beta.1)
./scripts/build-v2.sh v2.0.0-beta.1 /path/to/CPA-Manager-Plus
```

See [`PROVENANCE.md`](PROVENANCE.md) for recorded build environment details and SHA-256 checksums.

## Related Sites

- Project Home: <https://cpamp.seakee.dev/>
- Documentation: <https://cpamp-docs.seakee.dev/>
- Product Repository: <https://github.com/seakee/CPA-Manager-Plus>
