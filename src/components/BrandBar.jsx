import React, { useContext } from "react"
import { AccountContext } from "../context/AccountContext"
import { ViewContext, ViewMode } from "../context/ViewContext"
import {
  craftSuiteUrl,
  mainPanelUrl,
  wcsHubUrl,
} from "../lib/fleet/warlordsSurfaces"

// Hydra SVG mark — three overlapping ellipses forming heads, shared with hotkeys.html
function HydraMark({ size = 20 }) {
  const h = Math.round(size * 0.8)
  return (
    <svg width={size} height={h} viewBox="0 0 40 32" fill="none" aria-hidden="true">
      <ellipse cx="9"  cy="9"  rx="6" ry="7" fill="#16b195" opacity="0.7" />
      <ellipse cx="20" cy="5"  rx="6" ry="7" fill="#16b195" />
      <ellipse cx="31" cy="9"  rx="6" ry="7" fill="#16b195" opacity="0.7" />
      <path d="M9 16 Q14 24 20 26 Q26 24 31 16"
        stroke="#16b195" strokeWidth="2.5" fill="none" strokeLinecap="round" />
    </svg>
  )
}

import { truncateWallet } from "../services/grudgeAPI"

export default function BrandBar() {
  const { connected, grudgeId, gbuxBalance, walletAddress, walletLoading, login, logout, activeCharacterId } =
    useContext(AccountContext)
  const { setViewMode } = useContext(ViewContext)
  const charId = activeCharacterId || null

  return (
    <div className="gcs-brand-bar" role="banner">
      {/* Left: mark + wordmark */}
      <a className="gcs-brand-mark" href="https://grudge-studio.com" target="_blank" rel="noopener noreferrer">
        <HydraMark size={20} />
        <span className="gcs-wordmark">GCS</span>
        <div className="gcs-divider" />
        <span className="gcs-studio-name">Grudge Character Studio</span>
      </a>

      <nav className="gcs-fleet-nav" aria-label="Warlords production" style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center', marginLeft: 12 }}>
        <button
          type="button"
          className="gcs-btn"
          style={{ fontSize: 11, padding: '4px 8px' }}
          onClick={() => setViewMode(ViewMode.WARLORDS_HUB)}
          title="Warlords 4-slot hub"
        >
          Warlords
        </button>
        <a className="gcs-btn" style={{ fontSize: 11, padding: '4px 8px', textDecoration: 'none' }} href={craftSuiteUrl(charId)} target="_blank" rel="noopener noreferrer">
          Craft
        </a>
        <a className="gcs-btn" style={{ fontSize: 11, padding: '4px 8px', textDecoration: 'none' }} href={mainPanelUrl(charId, 'craft')} target="_blank" rel="noopener noreferrer">
          Panel
        </a>
        <a className="gcs-btn" style={{ fontSize: 11, padding: '4px 8px', textDecoration: 'none' }} href={wcsHubUrl(charId)} target="_blank" rel="noopener noreferrer">
          WCS
        </a>
      </nav>

      {/* Right: account state */}
      <div className="gcs-account-area">
        {connected ? (
          <>
            <span className="gcs-grudge-id">
              {grudgeId ? `#${grudgeId}` : "Connected"}
            </span>
            {walletLoading ? (
              <span className="gcs-grudge-id">Wallet…</span>
            ) : (
              <>
                <span className="gcs-grudge-id" title="GBUX balance">
                  {Number(gbuxBalance || 0).toLocaleString()} GBUX
                </span>
                {walletAddress && (
                  <span className="gcs-grudge-id" title={walletAddress}>
                    {truncateWallet(walletAddress)}
                  </span>
                )}
              </>
            )}
            <button className="gcs-btn gcs-btn-logout" onClick={logout} title="Sign out">
              Sign Out
            </button>
          </>
        ) : (
          <button className="gcs-btn gcs-btn-login" onClick={login}>
            Sign In
          </button>
        )}
      </div>
    </div>
  )
}
