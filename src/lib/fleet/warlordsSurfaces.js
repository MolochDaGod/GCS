/**
 * Warlords-era production surfaces for GCS (character.grudge-studio.com).
 *
 * GCS owns: 4-slot account roster · create · activate · handoff connectors.
 * Does NOT re-host craft/main-panel engines — opens production SSOTs with
 * characterId + Grudge ID token. One bag (account) · XP on character UUID.
 *
 * SSOT hosts (do not invent parallel apps):
 *   craft suite  → grudgewarlords.com/craft/
 *   main panel   → ui.grudge-studio.com/main-panel.html
 *   WCS brand    → wcs.grudge-studio.com
 *   play         → grudgewarlords.com
 */

export const WARLORDS_SURFACES = {
  gcs: 'https://character.grudge-studio.com',
  play: 'https://grudgewarlords.com',
  craft: 'https://grudgewarlords.com/craft/',
  mainPanel: 'https://ui.grudge-studio.com/main-panel.html',
  mainPanelInfo: 'https://info.grudge-studio.com/main-panel.html',
  wcs: 'https://wcs.grudge-studio.com/',
  auth: 'https://id.grudge-studio.com',
  definitions: 'https://info.grudge-studio.com/api/v1',
  railway: 'https://grudge-api-production-0d46.up.railway.app',
};

/** Product: Warlords roster size on GCS hub */
export const WARLORDS_SLOT_COUNT = 4;

function readToken() {
  if (typeof localStorage === 'undefined') return null;
  return (
    localStorage.getItem('grudge_auth_token') ||
    localStorage.getItem('grudge.open.token') ||
    localStorage.getItem('sso_token') ||
    localStorage.getItem('grudge_token') ||
    localStorage.getItem('access_token') ||
    null
  );
}

function readActiveCharacterId(fallback) {
  if (fallback) return fallback;
  if (typeof localStorage === 'undefined') return null;
  return localStorage.getItem('grudge_active_character') || null;
}

/**
 * Attach era + character + optional SSO for fleet surface handoff.
 * @param {string} baseUrl
 * @param {{ characterId?: string, era?: string, tab?: string, station?: string, from?: string, embed?: boolean }} opts
 */
export function withWarlordsHandoff(baseUrl, opts = {}) {
  const u = new URL(baseUrl);
  const era = opts.era || 'warlords';
  u.searchParams.set('era', era);
  u.searchParams.set('from', opts.from || 'gcs');
  const characterId = readActiveCharacterId(opts.characterId);
  if (characterId) u.searchParams.set('characterId', characterId);
  if (opts.tab) u.searchParams.set('tab', opts.tab);
  if (opts.station) u.searchParams.set('station', opts.station);
  if (opts.embed) u.searchParams.set('embed', '1');
  const token = readToken();
  if (token && opts.sso !== false) {
    u.searchParams.set('sso_token', token);
    u.searchParams.set('grudge_token', token);
  }
  return u.toString();
}

export function craftSuiteUrl(characterId, extra = {}) {
  return withWarlordsHandoff(WARLORDS_SURFACES.craft, {
    characterId,
    tab: extra.tab,
    station: extra.station,
    from: 'gcs-craft',
  });
}

export function mainPanelUrl(characterId, tab = 'craft') {
  return withWarlordsHandoff(WARLORDS_SURFACES.mainPanel, {
    characterId,
    tab,
    from: 'gcs-main-panel',
  });
}

export function wcsHubUrl(characterId, go) {
  const url = withWarlordsHandoff(WARLORDS_SURFACES.wcs, {
    characterId,
    from: 'gcs-wcs',
  });
  if (go) {
    const u = new URL(url);
    u.searchParams.set('go', go); // suite | panel
    return u.toString();
  }
  return url;
}

export function playUrl(characterId, path = '/home-island') {
  const base = WARLORDS_SURFACES.play.replace(/\/$/, '') + (path.startsWith('/') ? path : `/${path}`);
  return withWarlordsHandoff(base, { characterId, from: 'gcs' });
}

export function foundryCreateUrl(returnTo) {
  const u = new URL(typeof window !== 'undefined' ? window.location.origin : WARLORDS_SURFACES.gcs);
  u.searchParams.set('mode', 'create');
  u.searchParams.set('era', 'warlords');
  if (returnTo) u.searchParams.set('returnTo', returnTo);
  return u.pathname + u.search;
}

/** Path/query → Warlords surface action for SPA bootstrap */
export function resolveWarlordsPathIntent() {
  if (typeof window === 'undefined') return null;
  const path = (window.location.pathname || '/').replace(/\/+$/, '') || '/';
  const q = new URLSearchParams(window.location.search);
  const mode = (q.get('mode') || '').toLowerCase();
  const surface = (q.get('surface') || '').toLowerCase();

  if (path === '/hub' || path === '/warlords' || mode === 'warlords' || mode === 'hub' || surface === 'hub') {
    return { kind: 'hub' };
  }
  if (path === '/craft' || path.startsWith('/craft/') || mode === 'craft' || surface === 'craft') {
    return { kind: 'redirect', target: 'craft', station: q.get('station') || undefined };
  }
  if (path === '/main-panel' || path === '/panel' || mode === 'main-panel' || mode === 'panel' || surface === 'main-panel') {
    return { kind: 'redirect', target: 'main-panel', tab: q.get('tab') || 'craft' };
  }
  if (path === '/wcs' || mode === 'wcs' || surface === 'wcs') {
    return { kind: 'redirect', target: 'wcs', go: q.get('go') || undefined };
  }
  return null;
}

export function openWarlordsSurface(target, characterId, extra = {}) {
  let href;
  switch (target) {
    case 'craft':
      href = craftSuiteUrl(characterId, extra);
      break;
    case 'main-panel':
      href = mainPanelUrl(characterId, extra.tab || 'craft');
      break;
    case 'wcs':
      href = wcsHubUrl(characterId, extra.go);
      break;
    case 'play':
      href = playUrl(characterId, extra.path || '/home-island');
      break;
    default:
      href = wcsHubUrl(characterId);
  }
  window.open(href, extra.newTab === false ? '_self' : '_blank', 'noopener');
  return href;
}

export default {
  WARLORDS_SURFACES,
  WARLORDS_SLOT_COUNT,
  craftSuiteUrl,
  mainPanelUrl,
  wcsHubUrl,
  playUrl,
  withWarlordsHandoff,
  resolveWarlordsPathIntent,
  openWarlordsSurface,
};
