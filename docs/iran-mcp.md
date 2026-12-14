# iran-mcp review for Khaneh-Ara and Jooya (Dec 14, 2026)

Source: https://github.com/sepehr071/iran-mcp (97 read-only MCP servers, Python, run with `uvx <name>`).
mcpfarsi.ir did not answer from our network on Dec 14, so it was not reviewed.

## License — important
PolyForm Noncommercial 1.0.0 (versions before the license change were MIT). Free for personal and non-commercial use;
**commercial use needs a separate license from the author (Sepehr Radmard).** The demo-day use is educational and
non-commercial. Before any commercial launch: get a license, or replace these clients with official partner APIs.

## What every server has in common
- Read-only: search, compare, details, reviews. No server places an order, books a stay or pays.
- No sign-in for most (Okala has optional login). No API keys.
- The sites answer only Iranian IPs; each server takes an optional `<NAME>_MCP_PROXY` (an Iranian HTTP proxy).
- Unofficial: they read the sites' public web APIs, which can change or block without notice.

## Used now
| Service | Server | How we use it | Status |
|---|---|---|---|
| Digikala | digikala-mcp (`dk_search` → `/discovery/api/v2/search`) | Jooya live mode, product search | Ported to TS in `src/server/jooya/live.ts`; works only from an Iranian IP (Liara). Not testable from our sandbox. |
| Torob | torob-mcp (`tb_search` → `/v4/base-product/search/`) | Jooya live mode, prices across shops | Same as above. The Python server uses a Chrome TLS fingerprint; plain `fetch` may be blocked — the UI says so if it is. |

## Reviewed, shown with sample data in the demos
Technolife, Emalls, Basalam, Snapp! Shop, MasterKala (shopping) · Divar, Sheypoor (classifieds) · Snappfood, Tapsi Food,
Okala (food) · Jabama, Otaghak, Alibaba, Raja, MrBilit, Flytoday, IRIMO weather (travel) · Neshan, Balad (maps,
transit routes) · Digistyle, Banimode (fashion) · Ganjoor, Persian Wikipedia (reference).

## Not available anywhere in iran-mcp
Ordering, payment, booking, posting an ad. The checkout, the payment gateway and the order confirmation in the
Khaneh-Ara demo are simulated; nothing is charged or stored.
