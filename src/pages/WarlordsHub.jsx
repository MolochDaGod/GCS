/**
 * Warlords-era production hub on GCS — 4-slot account roster + connectors
 * for craft suite, main panel, WCS, and live play.
 */
import React, { useContext, useMemo } from "react"
import { AccountContext } from "../context/AccountContext"
import { ViewContext, ViewMode } from "../context/ViewContext"
import {
  WARLORDS_SLOT_COUNT,
  WARLORDS_SURFACES,
  craftSuiteUrl,
  mainPanelUrl,
  wcsHubUrl,
  playUrl,
  openWarlordsSurface,
} from "../lib/fleet/warlordsSurfaces"
import styles from "./WarlordsHub.module.css"

function shortId(id) {
  if (!id) return "—"
  const s = String(id)
  if (s.length <= 16) return s
  return `${s.slice(0, 8)}…${s.slice(-6)}`
}

export default function WarlordsHub() {
  const {
    connected,
    characters,
    activeCharacterId,
    selectCharacter,
    login,
    refreshRoster,
    gameEra,
  } = useContext(AccountContext)
  const { setViewMode, setGameEra } = useContext(ViewContext)

  const warlordsChars = useMemo(() => {
    const list = Array.isArray(characters) ? characters : []
    // Prefer era filter when API stamps gameEra
    const filtered = list.filter((c) => {
      const era = (c.gameEra || c.era || "warlords").toLowerCase()
      return era === "warlords" || !c.gameEra
    })
    return filtered.slice(0, WARLORDS_SLOT_COUNT)
  }, [characters])

  const slots = useMemo(() => {
    const arr = []
    for (let i = 0; i < WARLORDS_SLOT_COUNT; i++) {
      arr.push(warlordsChars[i] || null)
    }
    return arr
  }, [warlordsChars])

  const active =
    warlordsChars.find((c) => String(c.id) === String(activeCharacterId)) ||
    warlordsChars[0] ||
    null
  const activeId = active?.id || activeCharacterId || null

  const pickCharacter = async (char) => {
    if (!char?.id) return
    try {
      await selectCharacter?.(char.id)
    } catch {
      localStorage.setItem("grudge_active_character", char.id)
    }
  }

  const ensureEra = () => {
    setGameEra?.("warlords")
    try {
      refreshRoster?.()
    } catch {
      /* */
    }
  }

  const openSurface = (target, extra) => {
    ensureEra()
    if (!connected) {
      login?.()
      return
    }
    if (!activeId && target !== "wcs") {
      // still allow WCS hub; others need a character when roster empty → create
      setViewMode(ViewMode.CREATE)
      return
    }
    openWarlordsSurface(target, activeId, { newTab: true, ...extra })
  }

  return (
    <div className={styles.hub}>
      <div className={styles.head}>
        <div>
          <span className={styles.badge}>Warlords era · production hub</span>
          <h1>Account characters</h1>
          <p className={styles.sub}>
            GCS is the Warlords roster + connector for craft, main panel, and WCS.
            Shared <strong>account bag</strong> · profession XP on the{" "}
            <strong>active character UUID</strong> · play on grudgewarlords.com.
          </p>
        </div>
        <div className={styles.actions}>
          {!connected ? (
            <button type="button" className={styles.btnPrimary} onClick={() => login?.()}>
              Sign in with Grudge ID
            </button>
          ) : (
            <button
              type="button"
              className={styles.btnGhost}
              onClick={() => refreshRoster?.()}
            >
              Refresh roster
            </button>
          )}
          <button
            type="button"
            className={styles.btn}
            onClick={() => {
              ensureEra()
              setViewMode(ViewMode.CREATE)
            }}
          >
            Create hero
          </button>
          <button type="button" className={styles.btnGhost} onClick={() => setViewMode(ViewMode.LANDING)}>
            Studio home
          </button>
        </div>
      </div>

      {!connected && (
        <p className={styles.warn}>
          Sign in to load Railway roster (up to {WARLORDS_SLOT_COUNT} Warlords heroes). Guest can still open
          surface links without bag XP.
        </p>
      )}

      <div className={styles.slots} role="list">
        {slots.map((char, i) => {
          if (!char) {
            return (
              <button
                key={`empty-${i}`}
                type="button"
                className={`${styles.slot} ${styles.slotEmpty}`}
                onClick={() => {
                  ensureEra()
                  setViewMode(ViewMode.CREATE)
                }}
              >
                <span className={styles.slotIndex}>Slot {i + 1}</span>
                <span>+ Create hero</span>
              </button>
            )
          }
          const on = String(char.id) === String(activeId)
          return (
            <button
              key={char.id}
              type="button"
              className={`${styles.slot} ${on ? styles.slotActive : ""}`}
              onClick={() => pickCharacter(char)}
              role="listitem"
            >
              <span className={styles.slotIndex}>
                Slot {i + 1}
                {on ? " · active" : ""}
              </span>
              <span className={styles.slotName}>{char.name || "Hero"}</span>
              <span className={styles.slotMeta}>
                {(char.raceId || char.race || "?").toString()} ·{" "}
                {(char.classId || char.class || "?").toString()}
                {char.level != null ? ` · Lv ${char.level}` : ""}
              </span>
              <span className={styles.uuid} title={String(char.id)}>
                UUID {shortId(char.id)}
              </span>
            </button>
          )
        })}
      </div>

      <h2 style={{ margin: "0 0 10px", fontSize: "0.95rem", color: "#d4a84b" }}>
        Production systems
      </h2>
      <div className={styles.connectors}>
        <div className={styles.card}>
          <span className={styles.cardRole}>Full suite SSOT</span>
          <h3>Crafting · WCS stations</h3>
          <p>Stations, benches, arsenal, materials. Account bag + character XP.</p>
          <button type="button" className={styles.btnPrimary} onClick={() => openSurface("craft")}>
            Open craft suite →
          </button>
          <a
            className={styles.btnGhost}
            style={{ textAlign: "center", textDecoration: "none" }}
            href={craftSuiteUrl(activeId)}
            target="_blank"
            rel="noopener noreferrer"
          >
            Direct link
          </a>
        </div>

        <div className={styles.card}>
          <span className={styles.cardRole}>HUD · native tab</span>
          <h3>Main panel</h3>
          <p>Equipment paperdoll, inventory UUID bag, craft tab. No suite iframe.</p>
          <button
            type="button"
            className={styles.btnPrimary}
            onClick={() => openSurface("main-panel", { tab: "craft" })}
          >
            Open main panel →
          </button>
          <a
            className={styles.btnGhost}
            style={{ textAlign: "center", textDecoration: "none" }}
            href={mainPanelUrl(activeId, "equipment")}
            target="_blank"
            rel="noopener noreferrer"
          >
            Equipment tab
          </a>
        </div>

        <div className={styles.card}>
          <span className={styles.cardRole}>Brand hub</span>
          <h3>WCS gateway</h3>
          <p>wcs.grudge-studio.com — routes to suite + panel (not a second bag).</p>
          <button type="button" className={styles.btnPrimary} onClick={() => openSurface("wcs")}>
            Open WCS hub →
          </button>
          <a
            className={styles.btnGhost}
            style={{ textAlign: "center", textDecoration: "none" }}
            href={wcsHubUrl(activeId, "suite")}
            target="_blank"
            rel="noopener noreferrer"
          >
            WCS → suite
          </a>
        </div>

        <div className={styles.card}>
          <span className={styles.cardRole}>Live play</span>
          <h3>Enter Warlords</h3>
          <p>Home island / play with active characterId handoff.</p>
          <button type="button" className={styles.btnPrimary} onClick={() => openSurface("play")}>
            Enter home island →
          </button>
          <a
            className={styles.btnGhost}
            style={{ textAlign: "center", textDecoration: "none" }}
            href={playUrl(activeId, "/play?mode=lobby")}
            target="_blank"
            rel="noopener noreferrer"
          >
            Lobby
          </a>
        </div>
      </div>

      <div className={styles.ssot}>
        <strong>GCS production map</strong>
        <br />
        Hub: <code>{WARLORDS_SURFACES.gcs}/hub</code>
        <br />
        Craft: <code>{WARLORDS_SURFACES.craft}</code> · Panel:{" "}
        <code>{WARLORDS_SURFACES.mainPanel}</code> · WCS: <code>{WARLORDS_SURFACES.wcs}</code>
        <br />
        Player SSOT: Railway · definitions: ObjectStore · create only on this studio for new heroes.
      </div>
    </div>
  )
}
