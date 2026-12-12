/**
 * Three.js PropertyBinding sanitize override.
 *
 * Fixes the /prefab PREFAB LAB animation freeze on Biped-named rigs
 * (Toon-RTS pack: "Bip001 Pelvis", "Bip001 L Thigh", etc. — bone
 * names with spaces).
 *
 * Three's default sanitize replaces \s with _ when parsing track
 * names, so `"Bip001 Pelvis.quaternion"` becomes a lookup for a node
 * named `"Bip001_Pelvis"` — which doesn't exist, because the actual
 * bone has a space. Result: mixer runs, tracks never bind, every
 * character stuck in bind pose.
 *
 * We keep whitespace and only strip the brackets/dots/colons/slashes
 * that would genuinely break Three's `parseTrackName` regex.
 *
 * Import this ONCE from your app entry (main.tsx / App.tsx) BEFORE
 * any `AnimationMixer` is constructed. Order matters because this
 * replaces the static method the mixer calls at bind time.
 */
import { PropertyBinding } from 'three';

PropertyBinding.sanitizeNodeName = (name: string) =>
  name.replace(/[\[\]\.:\/]/g, '');
