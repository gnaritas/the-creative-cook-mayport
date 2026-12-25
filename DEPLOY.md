# DEPLOY — the-creative-cook-mayport (The Creative Cook, Atlantic Beach FL)

Built + deployed 2026-12-24/25 (card t_5048ba1d). Founder-rate T1 prospect; owner pitch fires in recipient-local window via t1 send seat.

## Topology
- Repo: github.com/gnaritas/the-creative-cook-mayport (public, ssh remote, no secrets)
- Railway: workspace "Ramon Leon's Projects", project **onsmalltalk-fleet-2** `604a72a9-09eb-4169-920d-e64619651640`, service `the-creative-cook-mayport` id `a6ebc8e9-8edf-40f2-b104-ae02da7f7169` (serviceCreate via backboard GraphQL — CLI has no create)
- Service domain id `ce652165-57c0-40d1-89c3-1a055107beec`, renamed origin host `https://the-creative-cook-mayport-demo.up.railway.app`
- White-label demo: `https://the-creative-cook-mayport.onsmalltalk.com` via wildcard router (NO per-slug domain, NO CF record) — map.json entry added 2026-12-24, commit `2a949cd`, router redeploy `6395dca7-384a-4f30-a22f-021ce016c472` SUCCESS, healthz mapped:193
- Railway deployments (oldest→newest): `1615734d` initial up → `9e0858d7` BREVO_API_KEY var redeploy → `fdefdf9e` inject#1 → `4539ab7e-a9bc-4d2e-9d90-3c797125380a` inject#2 **CURRENT/SUCCESS**
- Railpack pin present (`railpack.json`, provider node, startCommand node server.js) — node-serving proven, Caddy staticfile hijack avoided

## Env
- `BREVO_API_KEY` set via `railway variable set --stdin` from `~/.hermes/secrets/brevo_smtp_key.txt` (xkeysib-onward extraction; auto-triggered redeploy, no corruption)

## Proofs (all on CURRENT container 4539ab7e via white-label host unless noted)
- `_verify.py` PASS post-inject: 10 pages, 0 fails, home 438 KB (<500 gate)
- /healthz 200 `{"ok":true,"site":"the-creative-cook-mayport"}`; `x-robots-tag: noindex, nofollow` header on / and 404; `/open?t=cck-mayport-subproof-*` 200 image/gif 43 B with canon-shaped `OPEN` log line (raw-token server.js, req.query trap absent)
- Subdomain walk 200 through wildcard router (cert VALID); gallery gph-sec + 4 `/assets/shop/` refs + all 4 assets 200 image/jpeg (INJECT-OK lines)
- Render sweep 20/20 DOM gates PASS (1280 + 390, overflow 0 px, console clean, map iframe attached 388×280 / 553×340 w/ title); OpenRouter vision battery 20 shots: zero confirmed defects — flags adjudicated by rect/computed-style probes: filled/ghost buttons equal 54 px height (content widths), © 2026 = scorer-cutoff artifact, MAP-BLANK = capture artifact (see websites-build references/visual-verify.md)

## Photos-first
GBP harvest 5 (`photos/photos_receipt.json`, fid `0x88e44fa244652781:0x91f3c94744f34cf7`; matched name+address fail-closed PASS); 2026-12-24 vision review: every tile carries The Creative Cook signage or interior — zero wrong-business shots; 4 strongest recompressed ≤150 KB → injected: storefront sign, shop aisles, butcher counter, meat case (receipt records bytes/sha/alt/order; unused tile stays on disk)

## Ledger
- lane.db: `deploys` row (project/service/gh/origin/demo_url/built) + `services` row via sites_agency_state.py; `export` 193 slugs, `verify` = IDENTICAL ×5
- shop_tz seeded: America/New_York (source: verified street address)
- Registry: no pitch row yet (t1 fires 12-26 ET morning via seat `followup...`/`send-seat` card)

## Ops notes
- server.js: canonical OPEN/CLICK/CONTACT lines, 1×1 GIF, Brevo v3 relay (htmlContent/textContent, subject `[name — {Shop} site note]`, replyTo sender, LANEBOX jarvis+websites@onsmalltalk.com), route allowlist (static .html strip-query), 303 → /thanks, 502 fallback copy carries no lane tokens
- If service is ever recreated under the same name it gets a NEW id — re-point the deploys row (UUID-join discipline, funnel_aggregate)
- Teardown = map-drop + router redeploy + serviceDelete (bare-id GraphQL shape) + gh delete + sites_agency_state delete + export/verify
