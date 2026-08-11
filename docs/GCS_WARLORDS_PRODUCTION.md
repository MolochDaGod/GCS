# GCS · Warlords production hub

**Repo:** https://github.com/MolochDaGod/GCS.git  
**Live:** https://character.grudge-studio.com  
**Role:** Warlords-era **account characters (4 slots)**, create/activate, and **production connectors** for craft · main panel · WCS · play.

## Product law

| Concern | SSOT |
|---------|------|
| Create / 4-slot roster | **GCS** (`character.grudge-studio.com`) |
| Player bag / XP / characters | **Railway** Postgres (same as Warlords) |
| Full craft suite | `grudgewarlords.com/craft/` |
| Main panel HUD | `ui.grudge-studio.com/main-panel.html` |
| WCS brand hub | `wcs.grudge-studio.com` |
| Live play | `grudgewarlords.com` |

GCS does **not** invent a second bag or second craft engine. It **selects** the active character UUID and opens production surfaces with SSO + `characterId`.

## Routes

| Path / mode | Behavior |
|-------------|----------|
| `/hub` · `/warlords` · `?mode=warlords` | SPA **WarlordsHub** (4 slots + connectors) |
| `/craft` | Redirect → craft suite (`from=gcs`) |
| `/main-panel` · `/panel` | Redirect → UI main-panel craft tab |
| `/wcs` | Redirect → WCS hub |
| `?mode=create` | Foundry create (existing) |

## Code

| File | Role |
|------|------|
| `src/lib/fleet/warlordsSurfaces.js` | Surface URLs + handoff query builder |
| `src/pages/WarlordsHub.jsx` | 4-slot hub UI |
| `src/context/ViewContext.jsx` | `ViewMode.WARLORDS_HUB` + path bootstrap |
| `src/components/BrandBar.jsx` | Warlords · Craft · Panel · WCS nav |
| `vercel.json` | redirects + `/hub` rewrite |

## Handoff query contract

```
era=warlords
from=gcs | gcs-craft | gcs-main-panel | gcs-wcs
characterId=<uuid>
sso_token=… · grudge_token=…   (when signed in)
tab=craft|equipment            (main-panel)
station=…                      (craft suite)
```

## Deploy

```bash
cd F:\GitHub\GCS
npm run build
# Vercel project linked to character.grudge-studio.com
npx vercel --prod --yes
```

## Smoke

1. https://character.grudge-studio.com/hub — roster + connectors  
2. Sign in → pick slot → Craft / Panel / WCS open with `characterId`  
3. Create empty slot → CREATE mode  
4. `/craft` redirects to suite  

## Related fleet docs

- ObjectStore `docs/CRAFT_WCS_CONSOLIDATION_SSOT.md`  
- ObjectStore `docs/UI_SCROLL_CONTAINER_SSOT.md`  
- Skill `grudge-foundry` · `grudge-production-wiring`
